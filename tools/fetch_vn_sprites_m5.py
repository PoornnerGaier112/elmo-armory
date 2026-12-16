#!/usr/bin/env python3
"""
Fetch Live2D GFL2 expression sprites for Elmo Melee Fact Episode M5 (10 characters, 25 expressions).
- Primary source: https://srpg-kr.github.io/live2d/
- Backup source : https://0x795e69d8.github.io/live2d/
- Fallback      : IOP Wiki Whole.png (from assets/data/elmo_payload.js) / local assets/tdolls/*_full.webp

Injects `preserveDrawingBuffer: true` + transparent clearColor on WebGL canvas to capture
100% alpha-transparent PNGs directly (no rembg needed), then post-processes with Pillow to
waist-up framing (height = 820px, face aligned around 35% from top) and saves as WebP q=85
to `assets/vn_sprites/<id>_<expr>.webp`.

Also writes `assets/vn_sprites/manifest_m5.json` and `vn_sprites_preview.html`.
"""

import argparse
import base64
import html
import io
import json
import os
import re
import sys
import time
import urllib.request
from pathlib import Path
from typing import Dict, List, Optional, Tuple

from PIL import Image
from playwright.sync_api import sync_playwright

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "assets" / "vn_sprites"
MANIFEST_PATH = OUT_DIR / "manifest_m5.json"
PREVIEW_HTML_PATH = ROOT / "vn_sprites_preview.html"
PAYLOAD_JS_PATH = ROOT / "assets" / "data" / "elmo_payload.js"

TARGET_HEIGHT = 820
FACE_TARGET_RATIO = 0.35
WEBP_QUALITY = 85

SRPG_URL = "https://srpg-kr.github.io/live2d/"
BACKUP_URL = "https://0x795e69d8.github.io/live2d/"

# 10 characters of Episode M5 with model IDs and expression preference lists
CHARACTERS = [
    {
        "id": "mayling",
        "name": "Mayling Shen",
        "doll_id": "doll_mayling",
        "faction": "Elmo Core",
        "srpg_models": ["CHA_Mayling_NPC_01"],
        "backup_names": ["Mayling"],
        "expressions": {
            "neutral": ["EMO_Mayling_NPC_Idle_01.exp3.json", "Idle"],
            "shock": ["EMO_Mayling_NPC_Surprised_01.exp3.json", "EMO_Mayling_NPC_Scared_01.exp3.json", "Surprised", "Scared"],
            "shy": ["EMO_Mayling_NPC_Shy_01.exp3.json", "Shy"],
            "happy": ["EMO_Mayling_NPC_Smile_01.exp3.json", "Smile", "Happy"],
        },
    },
    {
        "id": "voymastina",
        "name": "Voymastina (AK-15)",
        "doll_id": "doll_voymastina",
        "faction": "DEFY",
        "srpg_models": ["CHA_Voymastina_SSR_01"],
        "backup_names": ["Voymastina SSR"],
        "expressions": {
            "neutral": ["EMO_Voymastina_Idle_01", "Idle"],
            "serious": ["EMO_Voymastina_Supperss_01", "EMO_Voymastina_Think_01", "EMO_Voymastina_Disagree_01", "Serious"],
        },
    },
    {
        "id": "balthilde",
        "name": "Balthilde (LS/26)",
        "doll_id": "doll_balthilde",
        "faction": "Frostfall / Monsoon",
        "srpg_models": ["CHA_Bathilda_SSR_01", "CHA_Bathilda_NPC_01"],
        "backup_names": ["Bathilde SSR", "Bathilde"],
        "expressions": {
            "neutral": ["CHA_Bathilda_Idle_01.exp3.json", "EMO_Bathilda_Idle_01.exp3.json", "Idle"],
            "happy": ["CHA_Bathilda_Smile_01.exp3.json", "EMO_Bathilda_Smile_01.exp3.json", "Smile"],
            # Bathilde's official Cubism model only ships 6 expressions (Idle/Smile/Annoyed/Angry/Sad/Worried).
            # Annoyed gives her signature confident side-eye / teasing smirk; documented transparently in manifest.
            "smug": ["CHA_Bathilda_Annoyed_01.exp3.json", "EMO_Bathilda_Annoyed_01.exp3.json", "Annoyed", "Smile"],
        },
    },
    {
        "id": "jiangyu",
        "name": "Jiangyu (Type 97)",
        "doll_id": "gfl2_jiangyu",
        "faction": "Frostfall / Monsoon",
        # Prefer Jiangyu SSR (playable outfit) on backup if NPC is civilian, OR srpg CHA_Jiangyu_NPC_01
        # Wait: let's check SRPG first per prompt order; we can also check SSR!
        "srpg_models": ["CHA_Jiangyu_SSR_01", "CHA_Jiangyu_NPC_01"],
        "backup_names": ["Jiangyu SSR"],
        "expressions": {
            "neutral": ["EMO_Jiangyu_Idle_01.exp3.json", "EMO_Jiangyu_Idle_01", "Idle"],
            "happy": ["EMO_Jiangyu_Smile_01.exp3.json", "EMO_Jiangyu_Smile_01", "EMO_Jiangyu_Eager_01.exp3.json", "Smile"],
        },
    },
    {
        "id": "krolik",
        "name": "Krolik (Charolic)",
        "doll_id": "doll_krolik",
        "faction": "Elmo Core",
        "srpg_models": ["CHA_Charolic_SR_01", "CHA_Charolic_SSR_01"],
        "backup_names": ["Krolik SR", "Krolik SSR"],
        "expressions": {
            "neutral": ["EMO_Charolic_Rest_Idle_01.exp3.json", "Idle"],
            "angry": ["EMO_Charolic_Rest_Angry_01.exp3.json", "EMO_Charolic_Rest_Disdain_01.exp3.json", "Angry"],
        },
    },
    {
        "id": "colphne",
        "name": "Colphne",
        "doll_id": "doll_colphne",
        "faction": "Elmo Core",
        "prefer_backup": True,  # srpg-kr CHA_Colphne_SR_01 has a Cubism UV/mesh glitch; 0x795e69d8 Colphne SR is spotless
        "srpg_models": ["CHA_Colphne_SSR_01", "CHA_Colphne_N_01"],
        "backup_names": ["Colphne SR", "Colphne N"],
        "expressions": {
            "neutral": ["EMO_Colphne_N_Idle_01.exp3.json", "EMO_Colphne_N_Idle_01", "Idle"],
            "smug": ["EMO_Colphne_N_Ridicule_01.exp3.json", "EMO_Colphne_N_Ridicule_01", "Ridicule", "Smirk"],
            "happy": ["EMO_Colphne_N_Smile_01.exp3.json", "EMO_Colphne_N_Smile_01", "EMO_Colphne_N_Pleasant_01", "Smile"],
        },
    },
    {
        "id": "leva",
        "name": "Leva (UMP45)",
        "doll_id": "gfl2_leva",
        "faction": "H.I.D.E. 404",
        "srpg_models": ["CHA_Levva_SSR_01"],
        "backup_names": ["Leva SSR"],
        "expressions": {
            "neutral": ["EMO_Levva_Idle_01", "Idle"],
            "smug": ["EMO_Levva_Smirk_01", "EMO_Levva_Ridicule_01", "Smirk", "Ridicule"],
        },
    },
    {
        "id": "soppo",
        "name": "Soppo (M4 SOPMOD II)",
        "doll_id": "doll_soppo",
        "faction": "AR Team",
        "srpg_models": ["CHA_Soppo_02", "CHA_Sop_NPC_01"],
        "backup_names": ["Soppo Playable", "Soppo NPC"],
        "expressions": {
            "neutral": ["EMO_Soppo_02_Idle_01", "EMO_Sop_Idle_01", "Idle"],
            "happy": ["EMO_Soppo_02_Happy_01", "EMO_Sop_Happy_01", "Happy"],
            "shock": ["EMO_Soppo_02_Excited_01", "EMO_Soppo_02_Panic_01", "EMO_Sop_Excited_01", "Excited", "Panic"],
        },
    },
    {
        "id": "koleda",
        "name": "Koleda (AK-12)",
        "doll_id": "gfl2_koleda",
        "faction": "DEFY",
        "srpg_models": ["CHA_Koleda_01", "CHA_AK12_NPC_01"],
        "backup_names": ["Koleda Playable", "AK-12"],
        "expressions": {
            "neutral": ["EMO_Koleda_Idle_01.exp3.json", "Idle"],
            "smug": ["EMO_Koleda_Proud_01.exp3.json", "EMO_Koleda_Smile_01.exp3.json", "Proud", "Smile"],
        },
    },
    {
        "id": "vector",
        "name": "Vector",
        "doll_id": "gfl2_vector",
        "faction": "H.I.D.E. 404",
        "srpg_models": ["CHA_Vector_SSR_01"],
        "backup_names": ["Vector SSR"],
        "expressions": {
            "neutral": ["EMO_Vector_Idle_01.exp3.exp3.json", "EMO_Vector_Idle_01", "Idle"],
            "happy": ["EMO_Vector_Happy_01.exp3.exp3.json", "EMO_Vector_Happy_01", "Happy"],
        },
    },
]


def load_iop_fallbacks() -> Dict[str, str]:
    """Read IOP Wiki Whole.png URLs from assets/data/elmo_payload.js."""
    fallbacks: Dict[str, str] = {}
    if not PAYLOAD_JS_PATH.exists():
        return fallbacks
    raw = PAYLOAD_JS_PATH.read_text(encoding="utf-8")
    m = re.search(r"=\s*(\{.*\})\s*;?\s*$", raw, re.S)
    if not m:
        return fallbacks
    data = json.loads(m.group(1))
    roster = data.get("gacha", {}).get("dollRoster", [])
    if isinstance(roster, dict):
        roster = list(roster.values())
    for d in roster:
        did = d.get("id")
        url = d.get("full_image_url") or d.get("portrait_url")
        if did and url:
            fallbacks[did] = url
    return fallbacks


def detect_face_center_y(im: Image.Image, is_full_body: bool = False) -> Tuple[float, float]:
    """
    Estimate vertical face center (in pixels of the tightly-cropped RGBA image) and head height.
    Uses skin-tone pixel density weighted toward the horizontal center in the upper portion
    of the sprite, with robust anatomical fallback.
    """
    w, h = im.size
    # Work on a downscaled copy for speed & noise smoothing
    scale = min(1.0, 320.0 / max(w, h))
    sw = max(1, int(round(w * scale)))
    sh = max(1, int(round(h * scale)))
    small = im.resize((sw, sh), Image.Resampling.BILINEAR)
    px = small.load()

    # Search range: top 34% for waist-up Live2D (avoids bare midriff/chest pulling face_y down!),
    # top 28% for full-body IOP Wiki
    y_start = int(sh * 0.04)
    y_end = int(sh * (0.28 if is_full_body else 0.35))

    # First find the horizontal center of opaque mass in the upper region
    cx_sum = 0.0
    cx_cnt = 0
    for y in range(y_start, y_end):
        for x in range(sw):
            r, g, b, a = px[x, y]
            if a > 120:
                cx_sum += x
                cx_cnt += 1
    head_cx = (cx_sum / cx_cnt) if cx_cnt > 0 else (sw / 2.0)

    # Compute row-wise skin-tone score near head_cx (anime skin tones: bright warm low-sat peach/ivory)
    row_scores = [0.0] * sh
    for y in range(y_start, y_end):
        score = 0.0
        for x in range(sw):
            r, g, b, a = px[x, y]
            if a < 180:
                continue
            # Anime skin heuristic: light warm tone, R highest, subtle saturation
            if r >= 185 and g >= 140 and b >= 120 and r >= g and r >= b and (r - b) <= 85 and (r - g) <= 55:
                # Avoid pure gray/white highlights of clothes/hair by preferring slight warmth (r - b >= 8)
                if (r - b) >= 6:
                    dist_x = abs(x - head_cx) / max(1.0, sw * 0.25)
                    weight = max(0.0, 1.0 - 0.55 * dist_x)
                    score += weight
        row_scores[y] = score

    # Smooth row_scores with a vertical sliding window (~8% of sh for waist-up, ~4% for full-body)
    win = max(3, int(sh * (0.045 if is_full_body else 0.09)))
    best_y = None
    best_val = 0.0
    for y in range(y_start, max(y_start + 1, y_end - win)):
        val = sum(row_scores[y : y + win])
        if val > best_val:
            best_val = val
            best_y = y + win * 0.5

    if best_y is not None and best_val > (sw * 0.15):
        face_y_orig = best_y / scale
        # Estimate face vertical span around peak
        peak_row = max(row_scores[y_start:y_end]) if y_end > y_start else 1.0
        thresh = peak_row * 0.35
        top_skin = int(best_y)
        while top_skin > y_start and row_scores[top_skin] >= thresh:
            top_skin -= 1
        bot_skin = int(best_y)
        while bot_skin < y_end - 1 and row_scores[bot_skin] >= thresh:
            bot_skin += 1
        face_h_orig = max((bot_skin - top_skin) / scale, h * (0.07 if is_full_body else 0.13))
        return face_y_orig, face_h_orig

    # Fallback anatomical estimate
    if is_full_body:
        return h * 0.15, h * 0.10
    return h * 0.26, h * 0.16


def postprocess_waist_up(
    raw_im: Image.Image,
    is_full_body: bool = False,
    target_height: int = TARGET_HEIGHT,
    face_ratio: float = FACE_TARGET_RATIO,
    locked_params: Optional[Dict[str, float]] = None,
) -> Tuple[Image.Image, Dict[str, float]]:
    """
    Trim empty margins, frame to waist-up with height=820px and face centered at 35% from top,
    while keeping waist/bottom flush with y=820px (never floating) and preserving top of head/ears.

    If `locked_params` is supplied (from the character's neutral expression on the same Live2D model),
    reuses the exact same crop/scale/offset so switching expressions has ZERO jitter or jump!
    """
    im = raw_im.convert("RGBA")

    if locked_params is not None:
        # Apply identical transform from neutral so expressions never shift by even 1px!
        cx0 = int(locked_params["crop_x0"])
        cy0 = int(locked_params["crop_y0"])
        cx1 = int(locked_params["crop_x1"])
        cy1 = int(locked_params["crop_y1"])
        scale = locked_params["scale"]
        out_w = int(locked_params["out_w"])
        paste_x = int(locked_params["paste_x"])
        paste_y = int(locked_params["paste_y"])
        cropped = im.crop((cx0, cy0, cx1, cy1))
        nw = max(1, int(round(cropped.width * scale)))
        nh = max(1, int(round(cropped.height * scale)))
        resized = cropped.resize((nw, nh), Image.Resampling.LANCZOS)
        canvas = Image.new("RGBA", (out_w, target_height), (0, 0, 0, 0))
        canvas.paste(resized, (paste_x, paste_y), resized)
        return canvas, locked_params

    # Clean faint WebGL alpha noise (< 8) before tight bbox crop
    alpha = im.getchannel("A")
    clean_alpha = alpha.point(lambda a: 0 if a < 8 else a)
    bbox = clean_alpha.getbbox()
    if not bbox:
        raise ValueError("Captured image is completely transparent!")

    x0, y0, x1, y1 = bbox
    tight = im.crop(bbox)
    tw, th = tight.size

    face_y_rel, face_h = detect_face_center_y(tight, is_full_body=is_full_body)
    face_y_abs = y0 + face_y_rel

    # Determine waist-up bottom cutoff in original image coordinates
    # For full-body IOP Wiki art, crop around ~50% of body (waist/hips, ~3.4x face_h below face)
    # For Live2D story art (already waist-up/thigh-up), cap at waist-up (~3.7x face_h below face)
    # unless the Live2D bottom is already above that.
    if is_full_body:
        desired_below = max(face_h * 3.4, th * 0.34)
        crop_y1 = min(y1, int(round(face_y_abs + desired_below)))
    else:
        # Live2D models in GFL2 are mostly waist-up, though some (like Soppo) extend to mid-thigh.
        # Cap below-face height at ~2.25x above-face height so all characters share uniform waist-up scale!
        src_above_est = max(face_h * 0.9, face_y_abs - y0)
        max_below = max(face_h * 3.1, src_above_est * 2.25)
        crop_y1 = min(y1, int(round(face_y_abs + max_below)))
        if y1 - crop_y1 < th * 0.06:
            crop_y1 = y1

    crop_y0 = y0
    crop_x0 = x0
    crop_x1 = x1

    # Re-tighten horizontal bounds inside [crop_y0:crop_y1] so trailing lower skirts don't add empty sides
    sub_alpha = clean_alpha.crop((crop_x0, crop_y0, crop_x1, crop_y1))
    sub_bbox = sub_alpha.getbbox()
    if sub_bbox:
        crop_x0 = crop_x0 + sub_bbox[0]
        crop_x1 = x0 + sub_bbox[2]

    # Compute scale so face sits at 35% of 820px (287px) and bottom sits flush at 820px!
    target_face_y = target_height * face_ratio  # 287.0
    avail_below = target_height - target_face_y  # 533.0
    src_below = max(1.0, crop_y1 - face_y_abs)
    src_above = max(1.0, face_y_abs - crop_y0)

    scale = avail_below / src_below

    # Ensure top of head/hair/ears is NOT clipped (keep at least 10px headroom at top)
    max_above_px = target_face_y - 10.0
    if src_above * scale > max_above_px:
        # If we scale down slightly to fit tall ears/hat (like Krolik), keep bottom flush at 820px
        # by allowing face_y to drop slightly (e.g. 37-39%) OR extending crop_y1 if source has more torso.
        scale_fit_top = max_above_px / src_above
        # Try keeping scale close to avail_below/src_below if we can adjust paste_y without clipping top
        new_scale = max(scale_fit_top, (target_height - 10.0) / max(1.0, crop_y1 - crop_y0))
        # Use scale_fit_top if bottom still touches 820 when extended; otherwise fit whole [crop_y0..crop_y1] to 810px
        needed_below_src = avail_below / scale_fit_top
        if face_y_abs + needed_below_src <= y1:
            crop_y1 = int(round(face_y_abs + needed_below_src))
            scale = scale_fit_top
        else:
            # Fit full cropped height flush to bottom of 820px with 10px top margin
            scale = (target_height - 10.0) / max(1.0, crop_y1 - crop_y0)

    # Also cap horizontal width to reasonable VN sprite proportion (max ~860px wide)
    cropped = im.crop((crop_x0, crop_y0, crop_x1, crop_y1))
    nw = max(1, int(round(cropped.width * scale)))
    nh = max(1, int(round(cropped.height * scale)))

    # Keep small horizontal padding (12px each side) so drop-shadows / anti-aliased edges never clip
    pad_x = 12
    out_w = nw + pad_x * 2
    paste_x = pad_x
    # Anchor bottom flush with target_height (820px) so character never floats!
    paste_y = target_height - nh

    # Actual final face_y percentage on the 820px canvas
    actual_face_y = paste_y + (face_y_abs - crop_y0) * scale
    actual_face_pct = round((actual_face_y / target_height) * 100.0, 1)

    resized = cropped.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (out_w, target_height), (0, 0, 0, 0))
    canvas.paste(resized, (paste_x, paste_y), resized)

    params = {
        "crop_x0": crop_x0,
        "crop_y0": crop_y0,
        "crop_x1": crop_x1,
        "crop_y1": crop_y1,
        "scale": scale,
        "out_w": out_w,
        "paste_x": paste_x,
        "paste_y": paste_y,
        "face_y_pct": actual_face_pct,
    }
    return canvas, params


def match_expression(options: List[str], preferences: List[str]) -> Optional[str]:
    """Match the best available expression option string against preference patterns."""
    # Exact match first
    for pref in preferences:
        for opt in options:
            if opt == pref:
                return opt
    # Case-insensitive exact match without extension
    for pref in preferences:
        p_clean = pref.lower().replace(".exp3.json", "").replace(".exp3", "")
        for opt in options:
            o_clean = opt.lower().replace(".exp3.json", "").replace(".exp3", "")
            if o_clean == p_clean:
                return opt
    # Substring keyword match
    for pref in preferences:
        p_low = pref.lower().replace(".exp3.json", "")
        for opt in options:
            if p_low in opt.lower():
                return opt
    return None


def launch_browser(p):
    """Launch Chromium/Edge/Chrome with WebGL SwiftShader enabled."""
    args = [
        "--use-gl=angle",
        "--use-angle=swiftshader",
        "--enable-webgl",
        "--ignore-gpu-blocklist",
    ]
    for ch in ("msedge", "chrome", None):
        try:
            kw = {"headless": True, "args": args}
            if ch:
                kw["channel"] = ch
            browser = p.chromium.launch(**kw)
            print(f"[browser] Launched Playwright Chromium (channel={ch or 'bundled'})")
            return browser
        except Exception:
            continue
    raise RuntimeError("Could not launch Edge, Chrome, or Playwright Chromium!")


def capture_canvas_png(page) -> Image.Image:
    """Read current transparent WebGL canvas as a PIL RGBA Image."""
    data_url = page.evaluate(
        """() => {
            const c = document.querySelector('canvas.l2d-canvas') || document.querySelector('canvas');
            return c ? c.toDataURL('image/png') : null;
        }"""
    )
    if not data_url or "," not in data_url:
        raise RuntimeError("Canvas toDataURL returned empty")
    raw = base64.b64decode(data_url.split(",", 1)[1])
    return Image.open(io.BytesIO(raw)).convert("RGBA")


def scrape_from_srpg(page, char_cfg: dict) -> Tuple[Optional[str], Dict[str, Tuple[Image.Image, str]]]:
    """
    Select character model on srpg-kr.github.io/live2d/ and capture requested expressions.
    Returns (selected_model_id, {expr_key: (raw_PIL_image, matched_exp_name)}).
    """
    # Ensure all category groups are expanded so model buttons exist in DOM
    page.evaluate(
        """() => {
            document.querySelectorAll('.l2d-group-toggle').forEach(btn => {
                if (btn.getAttribute('aria-expanded') === 'false') btn.click();
            });
        }"""
    )
    page.wait_for_timeout(250)

    selected_model = None
    for mid in char_cfg["srpg_models"]:
        found = page.evaluate(
            """(modelId) => {
                const btn = document.querySelector(`button.l2d-model-option[title="${modelId}"]`);
                if (btn) { btn.click(); return true; }
                return false;
            }""",
            mid,
        )
        if found:
            selected_model = mid
            break

    if not selected_model:
        return None, {}

    # Wait until the expression <select> updates and the canvas has non-empty alpha pixels
    page.wait_for_timeout(2600)
    for _ in range(12):
        ready = page.evaluate(
            """() => {
                const c = document.querySelector('canvas.l2d-canvas') || document.querySelector('canvas');
                if (!c || c.width < 100) return false;
                const sel = document.querySelector('select');
                return sel && sel.options.length > 1;
            }"""
        )
        if ready:
            break
        page.wait_for_timeout(500)

    # Extra settle for Cubism textures + physics
    page.wait_for_timeout(1200)

    # Disable Eye Blink via <h2>Eye Blink</h2> + nextElementSibling checkbox so characters are never caught mid-blink
    page.evaluate(
        """() => {
            const headings = Array.from(document.querySelectorAll('h2, h3'));
            for (const h of headings) {
                if ((h.textContent || '').toLowerCase().includes('eye blink')) {
                    const cb = h.nextElementSibling;
                    if (cb && cb.tagName === 'INPUT' && cb.type === 'checkbox' && cb.checked) {
                        cb.click();
                    }
                }
            }
        }"""
    )
    page.wait_for_timeout(400)

    options = page.evaluate(
        """() => {
            const sel = document.querySelector('select');
            if (!sel) return [];
            return Array.from(sel.options).map(o => o.value).filter(Boolean);
        }"""
    )

    captures: Dict[str, Tuple[Image.Image, str]] = {}
    sel_locator = page.locator("select").first

    # Always capture 'neutral' first so its crop/scale locks the character's framing
    ordered_exprs = sorted(char_cfg["expressions"].keys(), key=lambda k: (0 if k == "neutral" else 1, k))

    for expr_key in ordered_exprs:
        prefs = char_cfg["expressions"][expr_key]
        matched = match_expression(options, prefs)
        if not matched:
            print(f"  [srpg] {char_cfg['id']}:{expr_key} -> no matching expression in {options}")
            continue
        try:
            sel_locator.select_option(matched, timeout=5000)
        except Exception:
            page.evaluate(
                """(val) => {
                    const sel = document.querySelector('select');
                    if (sel) {
                        const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
                        setter.call(sel, val);
                        sel.dispatchEvent(new Event('change', { bubbles: true }));
                    }
                }""",
                matched,
            )
        # Wait for Live2D expression fade-in (default Cubism fade is ~0.5s)
        page.wait_for_timeout(1200)

        # Capture canvas; retry once if completely blank
        img = capture_canvas_png(page)
        if img.getchannel("A").getbbox() is None:
            page.wait_for_timeout(1800)
            img = capture_canvas_png(page)
        if img.getchannel("A").getbbox() is not None:
            captures[expr_key] = (img, matched)
            print(f"  [srpg OK] {char_cfg['id']}_{expr_key} <- {selected_model} / {matched}")
        else:
            print(f"  [srpg BLANK] {char_cfg['id']}_{expr_key} ({selected_model})")

    return selected_model, captures


def scrape_from_backup(page, char_cfg: dict, needed_exprs: List[str]) -> Tuple[Optional[str], Dict[str, Tuple[Image.Image, str]]]:
    """Backup scraper on https://0x795e69d8.github.io/live2d/."""
    selected_name = None
    for bname in char_cfg["backup_names"]:
        found = page.evaluate(
            """(target) => {
                const btns = Array.from(document.querySelectorAll('button'));
                const btn = btns.find(b => (b.textContent || '').trim() === target);
                if (btn) { btn.click(); return true; }
                return false;
            }""",
            bname,
        )
        if found:
            selected_name = bname
            break
    if not selected_name:
        return None, {}

    page.wait_for_timeout(3500)

    # On 0x795e69d8, selects[0] is background, selects[1] is expressions (option.value is index, option.text is name!)
    sel_info = page.evaluate(
        """() => {
            const sels = Array.from(document.querySelectorAll('select'));
            let expIdx = -1;
            let opts = [];
            sels.forEach((s, i) => {
                const arr = Array.from(s.options).map(o => ({v: o.value, t: (o.text || '').trim()}));
                if (arr.some(o => o.t.includes('Base pose') || o.t.includes('EMO_') || o.t.includes('Idle'))) {
                    expIdx = i;
                    opts = arr.filter(o => o.v !== '');
                }
            });
            return {expIdx, opts};
        }"""
    )
    exp_idx = sel_info["expIdx"]
    opt_items = sel_info["opts"]
    if exp_idx < 0:
        return selected_name, {}

    text_to_val = {o["t"]: o["v"] for o in opt_items}
    opt_names = [o["t"] for o in opt_items]

    # Clear background so canvas stays transparent
    page.evaluate(
        """() => {
            const sels = Array.from(document.querySelectorAll('select'));
            if (sels[0]) {
                sels[0].value = '';
                sels[0].dispatchEvent(new Event('change', { bubbles: true }));
            }
        }"""
    )

    captures: Dict[str, Tuple[Image.Image, str]] = {}
    sel_loc = page.locator("select").nth(exp_idx)
    ordered_needed = sorted(needed_exprs, key=lambda k: (0 if k == "neutral" else 1, k))
    for expr_key in ordered_needed:
        prefs = char_cfg["expressions"][expr_key]
        matched_name = match_expression(opt_names, prefs)
        if not matched_name:
            print(f"  [0x] {char_cfg['id']}:{expr_key} -> no match in {opt_names[:10]}")
            continue
        matched_val = text_to_val[matched_name]
        try:
            sel_loc.select_option(value=matched_val, timeout=5000)
        except Exception:
            continue
        page.wait_for_timeout(1400)
        img = capture_canvas_png(page)
        if img.getchannel("A").getbbox() is not None:
            captures[expr_key] = (img, matched_name)
            print(f"  [0x OK] {char_cfg['id']}_{expr_key} <- {selected_name} / {matched_name}")
    return selected_name, captures


def download_iop_fallback(doll_id: str, iop_url: Optional[str]) -> Tuple[Image.Image, str]:
    """Download IOP Wiki Whole.png fallback (or local assets/tdolls/<doll_id>_full.webp)."""
    if iop_url:
        try:
            req = urllib.request.Request(
                iop_url,
                headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) ElmoArmoryPilot/1.0"},
            )
            with urllib.request.urlopen(req, timeout=20) as resp:
                raw = resp.read()
            im = Image.open(io.BytesIO(raw)).convert("RGBA")
            return im, f"iop_wiki:{iop_url}"
        except Exception as e:
            print(f"  [fallback warn] Failed IOP download {iop_url}: {e}")

    local_path = ROOT / "assets" / "tdolls" / f"{doll_id}_full.webp"
    if local_path.exists():
        im = Image.open(local_path).convert("RGBA")
        return im, f"local_tdoll:{local_path.relative_to(ROOT).as_posix()}"

    raise RuntimeError(f"No fallback image available for {doll_id}")


def build_preview_html(manifest: dict):
    """Generate vn_sprites_preview.html on a transparent checkerboard background for visual QA."""
    cards_html = []
    for char in manifest["characters"]:
        cid = char["id"]
        cname = html.escape(char["name"])
        faction = html.escape(char["faction"])
        expr_tiles = []
        for ex in char["sprites"]:
            src = ex["file"]
            expr = ex["expr"]
            source_type = ex["source"]
            badge_cls = "badge-live2d" if source_type.startswith("live2d") else "badge-fallback"
            badge_txt = (
                f"Live2D · {ex.get('model_id', '')}"
                if source_type.startswith("live2d")
                else "IOP Wiki Fallback"
            )
            exp_raw = html.escape(ex.get("raw_expression") or "-")
            note = html.escape(ex.get("note") or "")
            note_html = f'<div class="tile-note">{note}</div>' if note else ""
            expr_tiles.append(
                f"""
                <div class="sprite-tile">
                    <div class="checker-box">
                        <div class="guide-line" title="Đường căn mặt chuẩn 35%"><span>35% FACE</span></div>
                        <img src="{src}" alt="{cid}_{expr}" loading="lazy">
                    </div>
                    <div class="tile-meta">
                        <div class="tile-head">
                            <span class="expr-tag">{cid}_{expr}.webp</span>
                            <span class="badge {badge_cls}">{html.escape(badge_txt)}</span>
                        </div>
                        <div class="tile-specs">
                            {ex['width']}×{ex['height']}px · {ex['size_kb']} KB · Face@{ex['face_y_pct']}%
                        </div>
                        <div class="tile-raw" title="{exp_raw}">Exp: {exp_raw}</div>
                        {note_html}
                    </div>
                </div>
                """
            )
        cards_html.append(
            f"""
            <section class="char-section">
                <header class="char-header">
                    <h2>{cname} <span class="char-id">({cid})</span></h2>
                    <span class="faction-pill">{faction}</span>
                </header>
                <div class="tile-grid">
                    {''.join(expr_tiles)}
                </div>
            </section>
            """
        )

    total = manifest["summary"]["total_sprites"]
    live2d_cnt = manifest["summary"]["live2d_count"]
    fallback_cnt = manifest["summary"]["fallback_count"]

    page_html = f"""<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<link rel="icon" type="image/png" href="assets/logo_elmo.png">
<title>VN Sprites Preview — Tập M5 (Elmo Tactical QA)</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Chakra+Petch:wght@600;700&display=swap" rel="stylesheet">
<style>
  :root {{
    --bg: #0b0e14;
    --panel: #131823;
    --border: rgba(255, 107, 43, 0.28);
    --accent: #ff6b2b;
    --cyan: #38bdf8;
    --emerald: #10b981;
    --text: #e2e8f0;
    --muted: #94a3b8;
  }}
  * {{ box-sizing: border-box; }}
  body {{
    margin: 0;
    background: var(--bg);
    color: var(--text);
    font-family: 'Be Vietnam Pro', system-ui, sans-serif;
    padding: 20px 24px 60px;
  }}
  .top-bar {{
    position: sticky;
    top: 0;
    z-index: 20;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    background: rgba(11, 14, 20, 0.92);
    backdrop-filter: blur(10px);
    border: 1px solid var(--border);
    border-left: 4px solid var(--accent);
    padding: 12px 18px;
    margin-bottom: 24px;
  }}
  .top-bar h1 {{
    margin: 0;
    font-family: 'Chakra Petch', sans-serif;
    font-size: 1.25rem;
    letter-spacing: 0.04em;
    color: #fff;
  }}
  .stats {{
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    align-items: center;
    font-size: 0.85rem;
  }}
  .pill {{
    padding: 4px 10px;
    border-radius: 4px;
    background: rgba(255,255,255,0.06);
    border: 1px solid rgba(255,255,255,0.12);
    font-weight: 600;
  }}
  .pill.ok {{ color: var(--emerald); border-color: rgba(16,185,129,0.4); }}
  .pill.warn {{ color: #fbbf24; border-color: rgba(251,191,36,0.4); }}
  .toggle-btn {{
    cursor: pointer;
    background: rgba(255, 107, 43, 0.16);
    color: #fff;
    border: 1px solid var(--accent);
    padding: 6px 12px;
    font-family: 'Chakra Petch', sans-serif;
    font-weight: 700;
    font-size: 0.82rem;
    text-transform: uppercase;
  }}
  .toggle-btn:hover {{ background: rgba(255, 107, 43, 0.32); }}
  .char-section {{
    margin-bottom: 28px;
    background: var(--panel);
    border: 1px solid rgba(255,255,255,0.08);
    padding: 16px;
  }}
  .char-header {{
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid rgba(255,255,255,0.08);
    padding-bottom: 10px;
    margin-bottom: 16px;
  }}
  .char-header h2 {{
    margin: 0;
    font-family: 'Chakra Petch', sans-serif;
    font-size: 1.1rem;
    color: #fff;
  }}
  .char-id {{ color: var(--muted); font-size: 0.88rem; font-weight: 500; }}
  .faction-pill {{
    font-family: 'Chakra Petch', sans-serif;
    font-size: 0.78rem;
    padding: 3px 10px;
    border: 1px solid rgba(56,189,248,0.4);
    color: var(--cyan);
    background: rgba(56,189,248,0.1);
  }}
  .tile-grid {{
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
    gap: 16px;
  }}
  .sprite-tile {{
    background: #0e131c;
    border: 1px solid rgba(255,255,255,0.1);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }}
  .checker-box {{
    position: relative;
    height: 360px;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    overflow: hidden;
    background-color: #cbd5e1;
    background-image:
      linear-gradient(45deg, #94a3b8 25%, transparent 25%),
      linear-gradient(-45deg, #94a3b8 25%, transparent 25%),
      linear-gradient(45deg, transparent 75%, #94a3b8 75%),
      linear-gradient(-45deg, transparent 75%, #94a3b8 75%);
    background-size: 20px 20px;
    background-position: 0 0, 0 10px, 10px -10px, -10px 0;
  }}
  body.dark-checker .checker-box {{
    background-color: #1e293b;
    background-image:
      linear-gradient(45deg, #0f172a 25%, transparent 25%),
      linear-gradient(-45deg, #0f172a 25%, transparent 25%),
      linear-gradient(45deg, transparent 75%, #0f172a 75%),
      linear-gradient(-45deg, transparent 75%, #0f172a 75%);
  }}
  .checker-box img {{
    height: 100%;
    width: auto;
    max-width: 100%;
    object-fit: contain;
    object-position: bottom center;
    display: block;
  }}
  .guide-line {{
    position: absolute;
    top: 35%;
    left: 0;
    right: 0;
    border-top: 1.5px dashed rgba(255, 107, 43, 0.85);
    pointer-events: none;
    z-index: 3;
  }}
  .guide-line span {{
    position: absolute;
    right: 6px;
    top: -16px;
    font-size: 0.65rem;
    font-family: 'Chakra Petch', sans-serif;
    background: rgba(11,14,20,0.85);
    color: var(--accent);
    padding: 1px 5px;
  }}
  body.hide-guides .guide-line {{ display: none; }}
  .tile-meta {{
    padding: 10px 12px;
    font-size: 0.78rem;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }}
  .tile-head {{
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    flex-wrap: wrap;
  }}
  .expr-tag {{
    font-family: 'Chakra Petch', sans-serif;
    font-weight: 700;
    color: #fff;
    font-size: 0.84rem;
  }}
  .badge {{
    font-size: 0.68rem;
    padding: 2px 6px;
    font-weight: 600;
    border-radius: 3px;
  }}
  .badge-live2d {{ background: rgba(16,185,129,0.18); color: #34d399; border: 1px solid rgba(16,185,129,0.35); }}
  .badge-fallback {{ background: rgba(251,191,36,0.18); color: #fbbf24; border: 1px solid rgba(251,191,36,0.35); }}
  .tile-specs {{ color: var(--muted); }}
  .tile-raw {{
    color: #64748b;
    font-size: 0.72rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }}
  .tile-note {{
    color: #fbbf24;
    font-size: 0.72rem;
    margin-top: 2px;
  }}
</style>
</head>
<body>
  <div class="top-bar">
    <div>
      <h1>ELMO VN SPRITES QA // TẬP M5 (10 NHÂN VẬT · {total} BIỂU CẢM)</h1>
    </div>
    <div class="stats">
      <span class="pill ok">Live2D: {live2d_cnt} / {total}</span>
      <span class="pill warn">IOP Fallback: {fallback_cnt}</span>
      <button type="button" class="toggle-btn" onclick="document.body.classList.toggle('hide-guides')">Toggle 35% Face Line</button>
      <button type="button" class="toggle-btn" onclick="document.body.classList.toggle('dark-checker')">Toggle Dark/Light Caro</button>
      <a href="vn_pilot_m5.html" class="toggle-btn" style="text-decoration:none;">▶ Mở Pilot Tập M5</a>
    </div>
  </div>
  {''.join(cards_html)}
</body>
</html>
"""
    PREVIEW_HTML_PATH.write_text(page_html, encoding="utf-8")
    print(f"[preview] Wrote {PREVIEW_HTML_PATH}")


def main():
    parser = argparse.ArgumentParser(description="Fetch Live2D VN sprites for Episode M5")
    parser.add_argument("--only", help="Comma-separated character IDs to re-scrape and merge into existing manifest")
    args = parser.parse_args()
    only_ids = set(x.strip().lower() for x in args.only.split(",")) if args.only else None

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    iop_fallbacks = load_iop_fallbacks()

    existing_chars = {}
    if only_ids and MANIFEST_PATH.exists():
        prev = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
        for c in prev.get("characters", []):
            existing_chars[c["id"]] = c

    manifest = {
        "episode": "M5",
        "generated_at": time.strftime("%Y-%m-%d %H:%M:%S"),
        "target_height_px": TARGET_HEIGHT,
        "target_face_ratio": FACE_TARGET_RATIO,
        "webp_quality": WEBP_QUALITY,
        "sources": {"primary": SRPG_URL, "backup": BACKUP_URL},
        "summary": {"total_sprites": 0, "live2d_count": 0, "fallback_count": 0},
        "characters": [],
    }

    init_script = """
        localStorage.setItem('bgcolor', '#00000000');
        const origGetContext = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function(type, attrs) {
            if (type && (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl')) {
                attrs = Object.assign({}, attrs, { preserveDrawingBuffer: true, alpha: true });
            }
            return origGetContext.call(this, type, attrs);
        };
    """

    with sync_playwright() as p:
        browser = launch_browser(p)
        ctx = browser.new_context(viewport={"width": 1600, "height": 1600}, device_scale_factor=1)
        srpg_page = None
        backup_page = None

        def ensure_srpg():
            nonlocal srpg_page
            if srpg_page is None:
                srpg_page = ctx.new_page()
                srpg_page.add_init_script(init_script)
                print(f"[srpg] Loading {SRPG_URL} ...")
                srpg_page.goto(SRPG_URL, wait_until="networkidle", timeout=45000)
                srpg_page.wait_for_timeout(2000)
            return srpg_page

        def ensure_backup():
            nonlocal backup_page
            if backup_page is None:
                backup_page = ctx.new_page()
                backup_page.add_init_script(init_script)
                print(f"[0x] Loading {BACKUP_URL} ...")
                backup_page.goto(BACKUP_URL, wait_until="networkidle", timeout=45000)
                backup_page.wait_for_timeout(2000)
            return backup_page

        for char_cfg in CHARACTERS:
            cid = char_cfg["id"]
            if only_ids and cid not in only_ids:
                if cid in existing_chars:
                    manifest["characters"].append(existing_chars[cid])
                continue

            print(f"\n=== Processing {cid} ({char_cfg['name']}) ===")
            source_map: Dict[str, Tuple[Image.Image, str, str, str]] = {}

            if char_cfg.get("prefer_backup"):
                b_model, b_caps = scrape_from_backup(
                    ensure_backup(), char_cfg, list(char_cfg["expressions"].keys())
                )
                for expr_key, (img, raw_exp) in b_caps.items():
                    source_map[expr_key] = (img, "live2d_backup", b_model or "", raw_exp)

            missing_primary = [k for k in char_cfg["expressions"] if k not in source_map]
            if missing_primary:
                model_id, captures = scrape_from_srpg(ensure_srpg(), char_cfg)
                for expr_key, (img, raw_exp) in captures.items():
                    if expr_key not in source_map:
                        source_map[expr_key] = (img, "live2d_srpg", model_id or "", raw_exp)

            # Check missing expressions -> try backup Live2D site
            missing = [k for k in char_cfg["expressions"] if k not in source_map]
            if missing and not char_cfg.get("prefer_backup"):
                print(f"  [backup] Trying {BACKUP_URL} for {cid} missing={missing}")
                b_model, b_caps = scrape_from_backup(ensure_backup(), char_cfg, missing)
                for expr_key, (img, raw_exp) in b_caps.items():
                    source_map[expr_key] = (img, "live2d_backup", b_model or "", raw_exp)

            # Check remaining missing -> IOP Wiki Whole.png fallback
            still_missing = [k for k in char_cfg["expressions"] if k not in source_map]
            if still_missing:
                print(f"  [fallback] Using IOP Wiki fallback for {cid} missing={still_missing}")
                iop_img_cache, iop_src_label = download_iop_fallback(
                    char_cfg["doll_id"], iop_fallbacks.get(char_cfg["doll_id"])
                )
                for expr_key in still_missing:
                    source_map[expr_key] = (iop_img_cache, "iop_wiki_fallback", char_cfg["doll_id"], iop_src_label)

            # Post-process all expressions for this character
            locked_by_model: Dict[str, Dict[str, float]] = {}
            char_entry = {
                "id": cid,
                "name": char_cfg["name"],
                "doll_id": char_cfg["doll_id"],
                "faction": char_cfg["faction"],
                "sprites": [],
            }

            ordered_keys = sorted(char_cfg["expressions"].keys(), key=lambda k: (0 if k == "neutral" else 1, k))
            for expr_key in ordered_keys:
                raw_img, src_type, mod_id, raw_exp = source_map[expr_key]
                is_fb = src_type == "iop_wiki_fallback"
                lock_key = f"{src_type}:{mod_id}"
                out_img, used_params = postprocess_waist_up(
                    raw_img,
                    is_full_body=is_fb,
                    target_height=TARGET_HEIGHT,
                    face_ratio=FACE_TARGET_RATIO,
                    locked_params=locked_by_model.get(lock_key),
                )
                if lock_key not in locked_by_model:
                    locked_by_model[lock_key] = used_params

                out_file = OUT_DIR / f"{cid}_{expr_key}.webp"
                out_img.save(out_file, "WEBP", quality=WEBP_QUALITY, method=6)
                size_kb = round(out_file.stat().st_size / 1024.0, 1)

                note = ""
                if cid == "balthilde" and expr_key == "smug" and "Annoyed" in raw_exp:
                    note = "Live2D Bathilde không có file Smirk riêng; ánh xạ từ Annoyed (liếc tự tin/cà khịa)"
                elif cid == "colphne" and src_type == "live2d_backup":
                    note = "Lấy từ nguồn dự phòng 0x795e69d8 (bản srpg-kr CHA_Colphne_SR_01 bị lỗi mesh/UV)"
                elif is_fb:
                    note = f"Fallback toàn thân cắt waist-up từ {raw_exp}"

                sprite_meta = {
                    "expr": expr_key,
                    "file": f"assets/vn_sprites/{cid}_{expr_key}.webp",
                    "source": src_type,
                    "model_id": mod_id,
                    "raw_expression": raw_exp,
                    "width": out_img.width,
                    "height": out_img.height,
                    "size_kb": size_kb,
                    "face_y_pct": used_params["face_y_pct"],
                    "note": note,
                }
                char_entry["sprites"].append(sprite_meta)

            manifest["characters"].append(char_entry)

        browser.close()

    # Recompute summary across all characters
    for ch in manifest["characters"]:
        for sp in ch["sprites"]:
            manifest["summary"]["total_sprites"] += 1
            if sp["source"].startswith("live2d"):
                manifest["summary"]["live2d_count"] += 1
            else:
                manifest["summary"]["fallback_count"] += 1

    MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\n[done] Wrote {MANIFEST_PATH}")
    print(
        f"[summary] Total: {manifest['summary']['total_sprites']} | "
        f"Live2D: {manifest['summary']['live2d_count']} | "
        f"Fallback: {manifest['summary']['fallback_count']}"
    )
    build_preview_html(manifest)


if __name__ == "__main__":
    main()
