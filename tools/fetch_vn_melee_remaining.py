#!/usr/bin/env python3
"""
Batch asset fetcher for remaining Elmo Melee Fact characters across Episodes M1, M2, M3, M4, M6, M7:
- 15 Live2D characters (srpg-kr.github.io/live2d primary -> 0x795e69d8.github.io/live2d backup -> IOP/local fallback):
  phaetusa, sweeper, welrod, qiongjiu, suomi, persica, springfield, centaureissi,
  klukai, asteria, cheeta, papasha, nagant, peritya, vepley
- 2 GFL1 static transparent full-body characters mapped directly from local assets/tdolls/*_full.webp:
  lee_enfield, m1_garand

Features:
- Captures alpha-transparent Live2D WebGL canvas (preserveDrawingBuffer + clearColor alpha=0).
- Normalizes framing to waist-up (height=820px, face ~35% from top, bottom flush at 820px) and
  measures head/shoulder proportions to compute recommended per-character scale/offsetY.
- Downloads calm Daily 01 (or GFL1 Dialogue1/Hello fallback) voice lines from IOP Wiki into
  assets/voices/vn/<id>_daily01.(ogg|mp3), never using combat/skill lines.
- Writes manifests: assets/vn_sprites/manifest_melee_remaining.json & assets/voices/vn/voices_melee_remaining.json.

Usage:
  python tools/fetch_vn_melee_remaining.py
  python tools/fetch_vn_melee_remaining.py --only phaetusa,sweeper,klukai
  python tools/fetch_vn_melee_remaining.py --skip-voices
  python tools/fetch_vn_melee_remaining.py --skip-sprites --force
"""

import argparse
import base64
import io
import json
import re
import shutil
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Dict, List, Optional, Tuple

from PIL import Image

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent
SPRITE_OUT_DIR = ROOT / "assets" / "vn_sprites"
VOICE_OUT_DIR = ROOT / "assets" / "voices" / "vn"
SPRITE_MANIFEST_PATH = SPRITE_OUT_DIR / "manifest_melee_remaining.json"
VOICE_MANIFEST_PATH = VOICE_OUT_DIR / "voices_melee_remaining.json"
PAYLOAD_JS_PATH = ROOT / "assets" / "data" / "elmo_payload.js"

TARGET_HEIGHT = 820
FACE_TARGET_RATIO = 0.35
REF_FACE_HEIGHT_PX = 128.0
WEBP_QUALITY = 85

SRPG_URL = "https://srpg-kr.github.io/live2d/"
BACKUP_URL = "https://0x795e69d8.github.io/live2d/"
HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"}

# 15 Live2D characters + 2 local transparent full-body characters (M1, M2, M3, M4, M6, M7)
CHARACTERS = [
    {
        "id": "phaetusa",
        "name": "Phaetusa",
        "doll_id": "gfl2_phaetusa",
        "faction": "Elmo Squad",
        "episodes": ["M4", "M7"],
        "srpg_models": ["CHA_Phaetusa_SSR_01"],
        "backup_names": ["Phaetusa SSR"],
        "expressions": {
            "neutral": ["EMO_Phaetusa_Idle_01", "Idle", "Normal"],
            "happy": ["EMO_Phaetusa_Smile_01", "EMO_Phaetusa_Happy_01", "Smile", "Happy"],
            "serious": ["EMO_Phaetusa_Serious_01", "EMO_Phaetusa_Think_01", "Serious", "Think", "Disagree", "Frown"],
        },
        "voice_prefixes": ["Phaetusa_Daily01_JP", "Phaetusa_Daily01", "Phaetusa_Login_JP"],
    },
    {
        "id": "sweeper",
        "name": "Sweeper (\"Nyxie\")",
        "doll_id": "gfl2_phaetusa",
        "faction": "Elmo Squad",
        "episodes": ["M4", "M7"],
        "srpg_models": ["CHA_Sweeper_NPC_01"],
        "backup_names": ["Sweeper"],
        "expressions": {
            "neutral": ["EMO_Sweeper_Idle_01", "Idle", "Normal"],
            "smug": ["EMO_Sweeper_Smirk_01", "EMO_Sweeper_Smile_01", "EMO_Sweeper_Ridicule_01", "Smirk", "Ridicule", "Smile", "Happy"],
            "angry": ["EMO_Sweeper_Angry_01", "EMO_Sweeper_Annoyed_01", "Angry", "Annoyed", "Serious"],
        },
        "voice_prefixes": ["Sweeper_Daily01_JP", "Phaetusa_Daily02_JP", "Phaetusa_Daily01_JP", "Phaetusa_Login_JP"],
    },
    {
        "id": "welrod",
        "name": "Welrod",
        "doll_id": "gfl2_welrod",
        "faction": "Elmo / Intelligence",
        "episodes": ["M1", "M7"],
        "srpg_models": ["CHA_Welrod_SSR_01"],
        "backup_names": ["Welrod SSR"],
        "expressions": {
            "neutral": ["EMO_Welrod_Idle_01", "Idle", "Normal"],
            "serious": ["EMO_Welrod_Serious_01", "EMO_Welrod_Think_01", "Serious", "Think", "Disagree", "Stern"],
            "happy": ["EMO_Welrod_Smile_01", "EMO_Welrod_Happy_01", "Smile", "Happy"],
        },
        "voice_prefixes": ["Welrod_Daily01_JP", "Welrod_Daily01", "Welrod_DIALOGUE1_JP", "Welrod_HELLO_JP"],
    },
    {
        "id": "qiongjiu",
        "name": "Qiongjiu (QBZ-191)",
        "doll_id": "gfl2_qiongjiu",
        "faction": "Frostfall Squad",
        "episodes": ["M4", "M7"],
        "srpg_models": ["CHA_Qiongjiu_SSR_01"],
        "backup_names": ["Qiongjiu SSR"],
        "expressions": {
            "neutral": ["EMO_Qiongjiu_Idle_01", "Idle", "Normal"],
            "serious": ["EMO_Qiongjiu_Serious_01", "EMO_Qiongjiu_Think_01", "Serious", "Think", "Disagree"],
            "happy": ["EMO_Qiongjiu_Smile_01", "EMO_Qiongjiu_Happy_01", "Smile", "Happy"],
        },
        "voice_prefixes": ["Qiongjiu_Daily01_JP", "Qiongjiu_Daily01", "Qiongjiu_Login_JP"],
    },
    {
        "id": "suomi",
        "name": "Suomi",
        "doll_id": "gfl2_suomi",
        "faction": "Doll Community",
        "episodes": ["M7"],
        "srpg_models": ["CHA_Suomi_SSR_01", "CHA_Suomi_Rest_01"],
        "backup_names": ["Suomi SSR"],
        "expressions": {
            "neutral": ["EMO_Suomi_Idle_01", "Idle", "Normal"],
            "happy": ["EMO_Suomi_Smile_01", "EMO_Suomi_Happy_01", "Smile", "Happy"],
            "shock": ["EMO_Suomi_Surprised_01", "EMO_Suomi_Panic_01", "Surprised", "Panic", "Scared"],
        },
        "voice_prefixes": ["Suomi_Daily01_JP", "Suomi_Daily01", "Suomi_DIALOGUE1_JP"],
    },
    {
        "id": "persica",
        "name": "Tiến sĩ Persica",
        "doll_id": "speaker_persica",
        "faction": "16LAB",
        "episodes": ["M4", "M6", "M7"],
        "srpg_models": ["CHA_Persicaria_NPC_01", "CHA_PersicariaDoll_NPC_01"],
        "backup_names": ["Persica", "Persicaria Doll"],
        "local_image": ROOT / "assets" / "tdolls" / "speaker_persica_full.webp",
        "expressions": {
            "neutral": ["EMO_Persicaria_Idle_01", "Idle", "Normal"],
            "happy": ["EMO_Persicaria_Smile_01", "EMO_Persicaria_Happy_01", "Smile", "Happy"],
            "serious": ["EMO_Persicaria_Think_01", "EMO_Persicaria_Serious_01", "Think", "Serious", "Tired"],
        },
        "voice_prefixes": ["Persica_Daily01_JP", "Persicaria_Daily01_JP"],
        "local_daily": ROOT / "assets" / "voices" / "vn" / "persica_coffee.ogg",
    },
    {
        "id": "springfield",
        "name": "Springfield",
        "doll_id": "gfl2_springfield",
        "faction": "Zucchero Café",
        "episodes": ["M1", "M3", "M4", "M6"],
        "srpg_models": ["CHA_Springfield_SSR_01", "CHA_Springfield_NPC_01"],
        "backup_names": ["Springfield SSR", "Springfield GF1"],
        "expressions": {
            "neutral": ["EMO_Springfield_Idle_01", "Idle", "Normal"],
            "happy": ["EMO_Springfield_Smile_01", "EMO_Springfield_Happy_01", "Smile", "Happy", "Gentle"],
            "smug": ["EMO_Springfield_Smirk_01", "EMO_Springfield_Wink_01", "Smirk", "Wink", "Proud", "Smile"],
        },
        "voice_prefixes": ["Springfield_Daily01_JP", "Springfield_Daily01", "Springfield_DIALOGUE1_JP"],
    },
    {
        "id": "centaureissi",
        "name": "Centaureissi (G36)",
        "doll_id": "gfl2_centaureissi",
        "faction": "Zucchero Café",
        "episodes": ["M1", "M3", "M6"],
        "srpg_models": ["CHA_Centaureissi_SSR_01"],
        "backup_names": ["Centaureissi SSR"],
        "expressions": {
            "neutral": ["EMO_Centaureissi_Idle_01", "Idle", "Normal"],
            "happy": ["EMO_Centaureissi_Smile_01", "EMO_Centaureissi_Happy_01", "Smile", "Happy"],
            "serious": ["EMO_Centaureissi_Serious_01", "EMO_Centaureissi_Angry_01", "Serious", "Angry", "Annoyed", "Stern"],
        },
        "voice_prefixes": ["Centaureissi_Daily01_JP", "Centaureissi_Daily01", "Centaureissi_Login_JP"],
    },
    {
        "id": "klukai",
        "name": "Klukai (HK416)",
        "doll_id": "gfl2_klukai",
        "faction": "H.I.D.E. 404",
        "episodes": ["M2", "M4", "M7"],
        "srpg_models": ["CHA_Clukay_SSR_01"],
        "backup_names": ["Klukai SSR"],
        "expressions": {
            "neutral": ["EMO_Clukay_Idle_01", "EMO_Klukai_Idle_01", "Idle", "Normal"],
            "smug": ["EMO_Clukay_Proud_01", "EMO_Clukay_Smirk_01", "EMO_Clukay_Smile_01", "Proud", "Smirk", "Smile"],
            "angry": ["EMO_Clukay_Angry_01", "EMO_Clukay_Annoyed_01", "Angry", "Annoyed", "Disdain", "Serious"],
        },
        "voice_prefixes": ["Klukai_Daily01_JP", "Clukay_Daily01_JP", "HK416_DIALOGUE1_JP", "HK416_HELLO_JP"],
    },
    {
        "id": "asteria",
        "name": "Asteria (ST AR-15)",
        "doll_id": "gfl2_asteria",
        "faction": "AR Team",
        "episodes": ["M2", "M4", "M7"],
        "srpg_models": ["CHA_Asteria_01"],
        "backup_names": ["Asteria Playable"],
        "expressions": {
            "neutral": ["EMO_Asteria_Idle_01", "Idle", "Normal"],
            "serious": ["EMO_Asteria_Serious_01", "EMO_Asteria_Think_01", "EMO_Asteria_Cold_01", "Serious", "Think", "Disagree"],
            "happy": ["EMO_Asteria_Smile_01", "EMO_Asteria_Happy_01", "Smile", "Happy"],
        },
        "voice_prefixes": ["Asteria_Daily01_JP", "Asteria_Daily01", "AR15_DIALOGUE1_JP", "AR15_HELLO_JP"],
    },
    {
        "id": "cheeta",
        "name": "Cheeta (MP7)",
        "doll_id": "gfl2_cheeta",
        "faction": "Frostfall Squad",
        "episodes": ["M3", "M4", "M6"],
        "srpg_models": ["CHA_Cheeta_SR_01"],
        "backup_names": ["Cheeta SR"],
        "expressions": {
            "neutral": ["EMO_Cheeta_Idle_01", "Idle", "Normal"],
            "happy": ["EMO_Cheeta_Smile_01", "EMO_Cheeta_Happy_01", "Smile", "Happy", "Excited"],
            "smug": ["EMO_Cheeta_Proud_01", "EMO_Cheeta_Smirk_01", "Proud", "Smirk", "Ridicule", "Smile"],
        },
        "voice_prefixes": ["Cheeta_Daily01_JP", "Cheeta_Daily01", "MP7_DIALOGUE1_JP", "MP7_HELLO_JP"],
    },
    {
        "id": "papasha",
        "name": "Papasha (PPSh-41)",
        "doll_id": "gfl2_papasha",
        "faction": "Doll Community",
        "episodes": ["M2"],
        "srpg_models": ["CHA_Papasha_SSR_01"],
        "backup_names": ["Papasha SSR"],
        "expressions": {
            "neutral": ["EMO_Papasha_Idle_01", "Idle", "Normal"],
            "happy": ["EMO_Papasha_Smile_01", "EMO_Papasha_Happy_01", "Smile", "Happy"],
            "serious": ["EMO_Papasha_Serious_01", "EMO_Papasha_Think_01", "Serious", "Think"],
        },
        "voice_prefixes": ["Papasha_Daily01_JP", "Papasha_Daily01", "PPSh-41_DIALOGUE1_JP"],
    },
    {
        "id": "nagant",
        "name": "Nagant (M1895)",
        "doll_id": "gfl2_nagant",
        "faction": "Satellite City Police",
        "episodes": ["M2"],
        "srpg_models": ["CHA_Nagant_SR_01"],
        "backup_names": ["Nagant SR"],
        "expressions": {
            "neutral": ["EMO_Nagant_Idle_01", "Idle", "Normal"],
            "smug": ["EMO_Nagant_Proud_01", "EMO_Nagant_Smirk_01", "EMO_Nagant_Smile_01", "Proud", "Smirk", "Smile"],
            "serious": ["EMO_Nagant_Serious_01", "EMO_Nagant_Angry_01", "Serious", "Angry", "Think"],
        },
        "voice_prefixes": ["Nagant_Daily01_JP", "Nagant_Daily01", "M1895_DIALOGUE1_JP", "M1895_HELLO_JP"],
    },
    {
        "id": "peritya",
        "name": "Peritya",
        "doll_id": "doll_peritya",
        "faction": "Elmo Squad",
        "episodes": ["M2"],
        "srpg_models": ["CHA_Peritya_SSR_01"],
        "backup_names": ["Peritya SSR"],
        "expressions": {
            "neutral": ["EMO_Peritya_Idle_01", "Idle", "Normal"],
            "happy": ["EMO_Peritya_Smile_01", "EMO_Peritya_Happy_01", "Smile", "Happy"],
            "serious": ["EMO_Peritya_Serious_01", "EMO_Peritya_Think_01", "Serious", "Think"],
        },
        "voice_prefixes": ["Peritya_Daily01_JP", "Peritya_Daily01", "PKP_DIALOGUE1_JP", "PKP_HELLO_JP"],
    },
    {
        "id": "vepley",
        "name": "Vepley",
        "doll_id": "gfl2_vepley",
        "faction": "Elmo Core",
        "episodes": ["M3"],
        "srpg_models": ["CHA_Vepley_SSR_01", "CHA_Vepley_SR_01", "CHA_Vepley_Rest_01"],
        "backup_names": ["Vepley SSR", "Vepley SR", "Vepley Rest"],
        "expressions": {
            "neutral": ["EMO_Vepley_Idle_01", "Idle", "Normal"],
            "happy": ["EMO_Vepley_Smile_01", "EMO_Vepley_Happy_01", "Smile", "Happy", "Excited"],
            "shock": ["EMO_Vepley_Surprised_01", "EMO_Vepley_Panic_01", "Surprised", "Panic", "Shock"],
        },
        "voice_prefixes": ["Vepley_Daily01_JP", "Vepley_Daily01", "Vepley_Login_JP"],
    },
    {
        "id": "lee_enfield",
        "name": "Lee-Enfield",
        "doll_id": "gfl1_lee_enfield",
        "faction": "Griffin Legacy",
        "episodes": ["M1"],
        "static_full_body": ROOT / "assets" / "tdolls" / "gfl1_lee_enfield_full.webp",
        "expressions": {"neutral": []},
        "voice_prefixes": ["MLEMK1_DIALOGUE1_JP", "MLEMK1_HELLO_JP"],
    },
    {
        "id": "m1_garand",
        "name": "M1 Garand",
        "doll_id": "gfl1_m1_garand",
        "faction": "Griffin Legacy",
        "episodes": ["M1"],
        "static_full_body": ROOT / "assets" / "tdolls" / "gfl1_m1_garand_full.webp",
        "expressions": {"neutral": []},
        "voice_prefixes": ["M1_DIALOGUE1_JP", "M1_HELLO_JP"],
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
    Uses skin-tone pixel density weighted toward the horizontal center in the upper region.
    """
    w, h = im.size
    scale = min(1.0, 320.0 / max(w, h))
    sw = max(1, int(round(w * scale)))
    sh = max(1, int(round(h * scale)))
    small = im.resize((sw, sh), Image.Resampling.BILINEAR)
    px = small.load()

    y_start = int(sh * 0.04)
    y_end = int(sh * (0.28 if is_full_body else 0.35))

    cx_sum = 0.0
    cx_cnt = 0
    for y in range(y_start, y_end):
        for x in range(sw):
            _, _, _, a = px[x, y]
            if a > 120:
                cx_sum += x
                cx_cnt += 1
    head_cx = (cx_sum / cx_cnt) if cx_cnt > 0 else (sw / 2.0)

    row_scores = [0.0] * sh
    for y in range(y_start, y_end):
        score = 0.0
        for x in range(sw):
            r, g, b, a = px[x, y]
            if a < 180:
                continue
            if r >= 185 and g >= 140 and b >= 120 and r >= g and r >= b and (r - b) <= 85 and (r - g) <= 55:
                if (r - b) >= 6:
                    dist_x = abs(x - head_cx) / max(1.0, sw * 0.25)
                    weight = max(0.0, 1.0 - 0.55 * dist_x)
                    score += weight
        row_scores[y] = score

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

    if is_full_body:
        return h * 0.15, h * 0.10
    return h * 0.26, h * 0.16


def measure_head_shoulder_metrics(canvas: Image.Image, face_y_px: float, face_h_px: float) -> Dict[str, float]:
    """
    Measure opaque shoulder span below the face and compute recommended VN stage
    scale / offsetY so characters share consistent head-shoulder proportions.
    """
    w, h = canvas.size
    alpha = canvas.getchannel("A")
    shoulder_y = min(h - 1, max(0, int(round(face_y_px + face_h_px * 1.15))))
    band_top = max(0, shoulder_y - 8)
    band_bot = min(h, shoulder_y + 9)

    spans = []
    px = alpha.load()
    for y in range(band_top, band_bot):
        xs = [x for x in range(w) if px[x, y] > 128]
        if xs:
            spans.append(xs[-1] - xs[0] + 1)
    shoulder_w = (sum(spans) / len(spans)) if spans else (w * 0.5)

    # Recommend gentle scale clamping [0.88, 1.12] around REF_FACE_HEIGHT_PX
    raw_scale = REF_FACE_HEIGHT_PX / max(72.0, face_h_px)
    rec_scale = round(max(0.88, min(1.12, raw_scale)), 2)
    rec_offset_y = int(round((1.0 - rec_scale) * 140))
    return {
        "face_h_px": round(face_h_px, 1),
        "shoulder_w_px": round(shoulder_w, 1),
        "recommended_scale": rec_scale,
        "recommended_offset_y": max(-12, min(42, rec_offset_y)),
    }


def postprocess_waist_up(
    raw_im: Image.Image,
    is_full_body: bool = False,
    target_height: int = TARGET_HEIGHT,
    face_ratio: float = FACE_TARGET_RATIO,
    below_ratio: Optional[float] = None,
    locked_params: Optional[Dict[str, float]] = None,
) -> Tuple[Image.Image, Dict[str, float]]:
    """
    Trim empty margins, normalize framing to waist-up (height=820px, face ~35% from top,
    bottom flush with y=820px), and preserve top of head/ears.
    Reusing `locked_params` from `neutral` guarantees zero jitter across expressions.
    """
    im = raw_im.convert("RGBA")

    if locked_params is not None:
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

    alpha = im.getchannel("A")
    clean_alpha = alpha.point(lambda a: 0 if a < 8 else a)
    bbox = clean_alpha.getbbox()
    if not bbox:
        raise ValueError("Captured image is completely transparent!")

    x0, y0, x1, y1 = bbox
    tight = im.crop(bbox)
    _, th = tight.size

    face_y_rel, face_h = detect_face_center_y(tight, is_full_body=is_full_body)
    face_y_abs = y0 + face_y_rel

    if is_full_body:
        desired_below = max(face_h * 3.4, th * 0.34)
        crop_y1 = min(y1, int(round(face_y_abs + desired_below)))
    else:
        src_above_est = max(face_h * 0.9, face_y_abs - y0)
        ratio = below_ratio if below_ratio is not None else 2.25
        max_below = src_above_est * ratio
        if below_ratio is None:
            max_below = max(face_h * 3.1, max_below)
        crop_y1 = min(y1, int(round(face_y_abs + max_below)))
        if below_ratio is None and (y1 - crop_y1 < th * 0.06):
            crop_y1 = y1

    crop_y0 = y0
    crop_x0 = x0
    crop_x1 = x1

    sub_alpha = clean_alpha.crop((crop_x0, crop_y0, crop_x1, crop_y1))
    sub_bbox = sub_alpha.getbbox()
    if sub_bbox:
        crop_x0 = crop_x0 + sub_bbox[0]
        crop_x1 = x0 + sub_bbox[2]

    target_face_y = target_height * face_ratio
    avail_below = target_height - target_face_y
    src_below = max(1.0, crop_y1 - face_y_abs)
    src_above = max(1.0, face_y_abs - crop_y0)

    scale = avail_below / src_below

    max_above_px = target_face_y - 10.0
    if src_above * scale > max_above_px:
        scale_fit_top = max_above_px / src_above
        needed_below_src = avail_below / scale_fit_top
        if face_y_abs + needed_below_src <= y1:
            crop_y1 = int(round(face_y_abs + needed_below_src))
            scale = scale_fit_top
        else:
            scale = (target_height - 10.0) / max(1.0, crop_y1 - crop_y0)

    cropped = im.crop((crop_x0, crop_y0, crop_x1, crop_y1))
    nw = max(1, int(round(cropped.width * scale)))
    nh = max(1, int(round(cropped.height * scale)))

    pad_x = 12
    out_w = nw + pad_x * 2
    paste_x = pad_x
    paste_y = target_height - nh

    actual_face_y = paste_y + (face_y_abs - crop_y0) * scale
    actual_face_pct = round((actual_face_y / target_height) * 100.0, 1)
    scaled_face_h = face_h * scale

    resized = cropped.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (out_w, target_height), (0, 0, 0, 0))
    canvas.paste(resized, (paste_x, paste_y), resized)

    hs_metrics = measure_head_shoulder_metrics(canvas, actual_face_y, scaled_face_h)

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
        **hs_metrics,
    }
    return canvas, params


def match_expression(options: List[str], preferences: List[str], fallback_first: bool = False) -> Optional[str]:
    """Match the best available Live2D expression string against preference patterns."""
    for pref in preferences:
        for opt in options:
            if opt == pref:
                return opt
    for pref in preferences:
        p_clean = pref.lower().replace(".exp3.json", "").replace(".exp3", "")
        for opt in options:
            o_clean = opt.lower().replace(".exp3.json", "").replace(".exp3", "")
            if o_clean == p_clean:
                return opt
    for pref in preferences:
        p_low = pref.lower().replace(".exp3.json", "")
        for opt in options:
            if p_low in opt.lower():
                return opt
    if fallback_first and options:
        return options[0]
    return None


def launch_browser(p):
    """Launch Edge/Chrome/Chromium with WebGL SwiftShader enabled."""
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
    """Select character model on srpg-kr.github.io/live2d/ and capture requested expressions."""
    page.evaluate(
        """() => {
            document.querySelectorAll('.l2d-group-toggle').forEach(btn => {
                if (btn.getAttribute('aria-expanded') === 'false') btn.click();
            });
        }"""
    )
    page.wait_for_timeout(250)

    selected_model = None
    for mid in char_cfg.get("srpg_models", []):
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

    page.wait_for_timeout(1200)

    # Disable Eye Blink so portraits are never caught mid-blink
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
    ordered_exprs = sorted(char_cfg["expressions"].keys(), key=lambda k: (0 if k == "neutral" else 1, k))

    for expr_key in ordered_exprs:
        prefs = char_cfg["expressions"][expr_key]
        matched = match_expression(options, prefs, fallback_first=(expr_key == "neutral"))
        if not matched:
            print(f"  [srpg] {char_cfg['id']}:{expr_key} -> no match in {options[:12]}")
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
        page.wait_for_timeout(1200)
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
    """Backup Live2D scraper on https://0x795e69d8.github.io/live2d/."""
    selected_name = None
    for bname in char_cfg.get("backup_names", []):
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
        matched_name = match_expression(opt_names, prefs, fallback_first=(expr_key == "neutral"))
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


def download_fallback_image(char_cfg: dict, iop_url: Optional[str]) -> Tuple[Image.Image, str]:
    """Load local transparent full-body art or download IOP Wiki Whole.png fallback."""
    local_override = char_cfg.get("local_image") or char_cfg.get("static_full_body")
    if local_override and Path(local_override).exists():
        p = Path(local_override)
        return Image.open(p).convert("RGBA"), f"local_transparent:{p.relative_to(ROOT).as_posix()}"

    doll_id = char_cfg["doll_id"]
    local_tdoll = ROOT / "assets" / "tdolls" / f"{doll_id}_full.webp"
    if local_tdoll.exists():
        return Image.open(local_tdoll).convert("RGBA"), f"local_transparent:{local_tdoll.relative_to(ROOT).as_posix()}"

    if iop_url:
        req = urllib.request.Request(iop_url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=20) as resp:
            raw = resp.read()
        return Image.open(io.BytesIO(raw)).convert("RGBA"), f"iop_wiki:{iop_url}"

    raise RuntimeError(f"No fallback image available for {char_cfg['id']} ({doll_id})")


def find_iop_audio(prefixes: List[str]) -> Tuple[Optional[str], Optional[str]]:
    """Query IOP Wiki MediaWiki API for official Daily 01 / Dialogue1 calm voice audio."""
    for pref in prefixes:
        params = urllib.parse.urlencode(
            {"action": "query", "list": "allimages", "aiprefix": pref, "ailimit": 10, "format": "json"}
        )
        url = f"https://iopwiki.com/api.php?{params}"
        try:
            req = urllib.request.Request(url, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=20) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            for item in data.get("query", {}).get("allimages", []):
                name = item["name"]
                low = name.lower()
                if not low.endswith((".ogg", ".mp3", ".wav")):
                    continue
                if any(bad in low for bad in ("skill", "attack", "battle", "hurt", "death", "retreat")):
                    continue
                return name, item["url"]
        except Exception as exc:
            print(f"  [voice warn] IOP query failed for {pref}: {exc}")
    return None, None


def fetch_voices(selected_chars: List[dict], force: bool = False) -> Dict[str, dict]:
    """Download Daily 01 calm voices from IOP Wiki into assets/voices/vn/<id>_daily01.(ogg|mp3)."""
    VOICE_OUT_DIR.mkdir(parents=True, exist_ok=True)
    results: Dict[str, dict] = {}
    if VOICE_MANIFEST_PATH.exists():
        try:
            results = json.loads(VOICE_MANIFEST_PATH.read_text(encoding="utf-8"))
        except Exception:
            results = {}

    for cfg in selected_chars:
        cid = cfg["id"]
        existing = next(
            (VOICE_OUT_DIR / f"{cid}_daily01{ext}" for ext in (".ogg", ".mp3") if (VOICE_OUT_DIR / f"{cid}_daily01{ext}").exists()),
            None,
        )
        if existing and not force:
            rel = existing.relative_to(ROOT).as_posix()
            results.setdefault(
                cid,
                {"file": rel, "source": "existing", "size_kb": round(existing.stat().st_size / 1024, 1)},
            )
            print(f"[VOICE SKIP] {cid:14s} -> {rel}")
            continue

        fname, audio_url = find_iop_audio(cfg.get("voice_prefixes", []))
        if audio_url:
            ext = Path(fname).suffix.lower() or ".ogg"
            dest = VOICE_OUT_DIR / f"{cid}_daily01{ext}"
            req = urllib.request.Request(audio_url, headers=HEADERS)
            raw = urllib.request.urlopen(req, timeout=25).read()
            dest.write_bytes(raw)
            rel = dest.relative_to(ROOT).as_posix()
            results[cid] = {"file": rel, "source": fname, "size_kb": round(len(raw) / 1024, 1)}
            print(f"[VOICE OK]   {cid:14s} -> {rel} ({results[cid]['size_kb']} KB, {fname})")
        elif cfg.get("local_daily") and Path(cfg["local_daily"]).exists():
            src = Path(cfg["local_daily"])
            dest = VOICE_OUT_DIR / f"{cid}_daily01{src.suffix.lower()}"
            shutil.copy2(src, dest)
            rel = dest.relative_to(ROOT).as_posix()
            results[cid] = {"file": rel, "source": src.name, "size_kb": round(dest.stat().st_size / 1024, 1)}
            print(f"[VOICE LOC]  {cid:14s} -> {rel} ({results[cid]['size_kb']} KB, local {src.name})")
        else:
            print(f"[VOICE MISS] {cid}")

    VOICE_MANIFEST_PATH.write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[voices] Manifest saved -> {VOICE_MANIFEST_PATH} ({len(results)} entries)")
    return results


def fetch_sprites(selected_chars: List[dict], voice_results: Dict[str, dict], force: bool = False):
    """Capture Live2D sprites (15 chars) and normalize static transparent full-body art (2 chars)."""
    SPRITE_OUT_DIR.mkdir(parents=True, exist_ok=True)
    iop_fallbacks = load_iop_fallbacks()

    existing_chars: Dict[str, dict] = {}
    if SPRITE_MANIFEST_PATH.exists():
        try:
            prev = json.loads(SPRITE_MANIFEST_PATH.read_text(encoding="utf-8"))
            for c in prev.get("characters", []):
                existing_chars[c["id"]] = c
        except Exception:
            existing_chars = {}

    live2d_needed = [
        c for c in selected_chars
        if not c.get("static_full_body")
        and (force or any(not (SPRITE_OUT_DIR / f"{c['id']}_{ex}.webp").exists() for ex in c["expressions"]))
    ]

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

    browser = None
    ctx = None
    srpg_page = None
    backup_page = None
    pw_cm = None

    try:
        if live2d_needed:
            from playwright.sync_api import sync_playwright

            pw_cm = sync_playwright()
            p = pw_cm.__enter__()
            browser = launch_browser(p)
            ctx = browser.new_context(viewport={"width": 1600, "height": 1600}, device_scale_factor=1)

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

        for char_cfg in selected_chars:
            cid = char_cfg["id"]
            all_exist = all((SPRITE_OUT_DIR / f"{cid}_{ex}.webp").exists() for ex in char_cfg["expressions"])
            if all_exist and not force and cid in existing_chars:
                print(f"[SPRITE SKIP] {cid} (all expressions already exist)")
                continue

            print(f"\n=== Processing {cid} ({char_cfg['name']}) ===")
            source_map: Dict[str, Tuple[Image.Image, str, str, str]] = {}

            if char_cfg.get("static_full_body"):
                # Direct mapping from existing transparent full-body image (Lee-Enfield, M1 Garand)
                im, src_label = download_fallback_image(char_cfg, iop_fallbacks.get(char_cfg["doll_id"]))
                for expr_key in char_cfg["expressions"]:
                    source_map[expr_key] = (im, "static_full_body", char_cfg["doll_id"], src_label)
                print(f"  [static OK] {cid} <- {src_label}")
            else:
                model_id, captures = scrape_from_srpg(ensure_srpg(), char_cfg)
                for expr_key, (img, raw_exp) in captures.items():
                    source_map[expr_key] = (img, "live2d_srpg", model_id or "", raw_exp)

                missing = [k for k in char_cfg["expressions"] if k not in source_map]
                if missing:
                    print(f"  [backup] Trying {BACKUP_URL} for {cid} missing={missing}")
                    b_model, b_caps = scrape_from_backup(ensure_backup(), char_cfg, missing)
                    for expr_key, (img, raw_exp) in b_caps.items():
                        source_map[expr_key] = (img, "live2d_backup", b_model or "", raw_exp)

                still_missing = [k for k in char_cfg["expressions"] if k not in source_map]
                if still_missing:
                    if "neutral" in source_map:
                        # Reuse Live2D neutral if only a minor secondary expression wasn't in the model
                        n_img, n_src, n_mod, n_raw = source_map["neutral"]
                        for expr_key in still_missing:
                            source_map[expr_key] = (n_img, n_src, n_mod, f"{n_raw} (neutral fallback)")
                        print(f"  [reuse neutral] {cid} missing={still_missing}")
                    else:
                        print(f"  [fallback] Using local/IOP transparent art for {cid}")
                        fb_img, fb_label = download_fallback_image(char_cfg, iop_fallbacks.get(char_cfg["doll_id"]))
                        for expr_key in still_missing:
                            source_map[expr_key] = (fb_img, "iop_wiki_fallback", char_cfg["doll_id"], fb_label)

            locked_by_model: Dict[str, Dict[str, float]] = {}
            char_entry = {
                "id": cid,
                "name": char_cfg["name"],
                "doll_id": char_cfg["doll_id"],
                "faction": char_cfg["faction"],
                "episodes": char_cfg["episodes"],
                "voice_daily": (voice_results.get(cid) or {}).get("file"),
                "sprites": [],
            }

            ordered_keys = sorted(char_cfg["expressions"].keys(), key=lambda k: (0 if k == "neutral" else 1, k))
            for expr_key in ordered_keys:
                raw_img, src_type, mod_id, raw_exp = source_map[expr_key]
                is_fb = src_type in ("iop_wiki_fallback", "static_full_body")
                lock_key = f"{src_type}:{mod_id}"
                out_img, used_params = postprocess_waist_up(
                    raw_img,
                    is_full_body=is_fb,
                    target_height=TARGET_HEIGHT,
                    face_ratio=char_cfg.get("face_ratio", FACE_TARGET_RATIO),
                    below_ratio=char_cfg.get("below_ratio"),
                    locked_params=locked_by_model.get(lock_key),
                )
                if lock_key not in locked_by_model:
                    locked_by_model[lock_key] = used_params

                out_file = SPRITE_OUT_DIR / f"{cid}_{expr_key}.webp"
                out_img.save(out_file, "WEBP", quality=WEBP_QUALITY, method=6)
                size_kb = round(out_file.stat().st_size / 1024.0, 1)

                char_entry["sprites"].append(
                    {
                        "expr": expr_key,
                        "file": f"assets/vn_sprites/{cid}_{expr_key}.webp",
                        "source": src_type,
                        "model_id": mod_id,
                        "raw_expression": raw_exp,
                        "width": out_img.width,
                        "height": out_img.height,
                        "size_kb": size_kb,
                        "face_y_pct": used_params["face_y_pct"],
                        "face_h_px": used_params["face_h_px"],
                        "shoulder_w_px": used_params["shoulder_w_px"],
                    }
                )

            primary_lock = next(iter(locked_by_model.values()), {})
            char_entry["recommended_scale"] = primary_lock.get("recommended_scale", 1.0)
            char_entry["recommended_offset_y"] = primary_lock.get("recommended_offset_y", 0)
            existing_chars[cid] = char_entry
    finally:
        if browser is not None:
            browser.close()
        if pw_cm is not None:
            pw_cm.__exit__(None, None, None)

    ordered_chars = [existing_chars[c["id"]] for c in CHARACTERS if c["id"] in existing_chars]
    summary = {"total_sprites": 0, "live2d_count": 0, "static_mapped_count": 0, "fallback_count": 0}
    for ch in ordered_chars:
        for sp in ch["sprites"]:
            summary["total_sprites"] += 1
            if sp["source"].startswith("live2d"):
                summary["live2d_count"] += 1
            elif sp["source"] == "static_full_body":
                summary["static_mapped_count"] += 1
            else:
                summary["fallback_count"] += 1

    manifest = {
        "episodes": ["M1", "M2", "M3", "M4", "M6", "M7"],
        "generated_at": time.strftime("%Y-%m-%d %H:%M:%S"),
        "target_height_px": TARGET_HEIGHT,
        "target_face_ratio": FACE_TARGET_RATIO,
        "ref_face_height_px": REF_FACE_HEIGHT_PX,
        "webp_quality": WEBP_QUALITY,
        "sources": {"primary": SRPG_URL, "backup": BACKUP_URL},
        "summary": summary,
        "characters": ordered_chars,
    }
    SPRITE_MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(
        f"\n[done] Wrote {SPRITE_MANIFEST_PATH} | Total={summary['total_sprites']} "
        f"(Live2D={summary['live2d_count']}, Static={summary['static_mapped_count']}, Fallback={summary['fallback_count']})"
    )


def main():
    parser = argparse.ArgumentParser(
        description="Fetch Live2D sprites + IOP Wiki Daily 01 voices for remaining Melee Fact characters (M1-M4, M6-M7)."
    )
    parser.add_argument("--only", help="Comma-separated character IDs (e.g. phaetusa,sweeper,klukai)")
    parser.add_argument("--skip-sprites", action="store_true", help="Only fetch Daily 01 voices")
    parser.add_argument("--skip-voices", action="store_true", help="Only fetch Live2D/static sprites")
    parser.add_argument("--force", action="store_true", help="Overwrite existing sprites/voices")
    args = parser.parse_args()

    only_ids = {x.strip().lower() for x in args.only.split(",") if x.strip()} if args.only else None
    selected = [c for c in CHARACTERS if not only_ids or c["id"] in only_ids]
    if not selected:
        raise SystemExit(f"No matching characters for --only={args.only}")

    print(f"[plan] Selected {len(selected)}/{len(CHARACTERS)} characters: {', '.join(c['id'] for c in selected)}")
    voice_results = {}
    if not args.skip_voices:
        voice_results = fetch_voices(selected, force=args.force)
    elif VOICE_MANIFEST_PATH.exists():
        voice_results = json.loads(VOICE_MANIFEST_PATH.read_text(encoding="utf-8"))

    if not args.skip_sprites:
        fetch_sprites(selected, voice_results, force=args.force)


if __name__ == "__main__":
    main()
