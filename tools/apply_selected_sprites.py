#!/usr/bin/env python3
"""
Apply curated VN sprite selections from `assets/vn_sprites_catalog/selected_sprites.json`:
1. Copy & rename chosen sprites -> `assets/vn_sprites/<char_id>_<tag>.webp`
2. Build/update `assets/vn_sprites/manifest_melee.json` with head-shoulder normalized
   `scale`, `offsetY`, `origin`, `voice_daily` (.mp3 first), and `sprites` ready for `vn_player.html`.

Usage:
  python tools/apply_selected_sprites.py
  python tools/apply_selected_sprites.py --dry-run
  python tools/apply_selected_sprites.py --input assets/vn_sprites_catalog/selected_sprites.json
"""

import argparse
import json
import re
import shutil
import sys
import time
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

from PIL import Image

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent
CATALOG_DIR = ROOT / "assets" / "vn_sprites_catalog"
DEFAULT_SELECTED = CATALOG_DIR / "selected_sprites.json"
DEFAULT_CATALOG = CATALOG_DIR / "catalog.json"
DEFAULT_OUT_DIR = ROOT / "assets" / "vn_sprites"
DEFAULT_MANIFEST = DEFAULT_OUT_DIR / "manifest_melee.json"
VOICE_DIR = ROOT / "assets" / "voices" / "vn"

REF_FACE_HEIGHT_PX = 128.0

# Calibrated visual staging anchors from Episode M5 (vn_m5.json)
CALIBRATED_STAGING: Dict[str, Tuple[float, int]] = {
    "mayling": (0.90, 28),
    "voymastina": (1.04, 0),
    "balthilde": (0.90, 20),
    "jiangyu": (0.95, 24),
    "krolik": (1.15, -4),
    "colphne": (0.90, 42),
    "leva": (0.92, 14),
    "soppo": (0.92, 4),
    "koleda": (0.99, 8),
    "vector": (0.93, 12),
}

TAG_ALIASES = {
    "smile/smug": "smug",
    "smile_smug": "smug",
    "smile": "happy",
    "idle": "neutral",
    "default": "neutral",
    "surprised": "shock",
}
SKIP_TAGS = {"", "none", "skip", "bo", "bỏ", "remove", "null"}


def normalize_tag(raw_tag: str) -> Optional[str]:
    t = (raw_tag or "").strip().lower()
    if t in SKIP_TAGS:
        return None
    t = TAG_ALIASES.get(t, t)
    t = re.sub(r"[^a-z0-9_]+", "_", t).strip("_")
    return t or None


def sanitize_stem(raw_name: str) -> str:
    s = (raw_name or "").strip()
    for suffix in (".exp3.exp3.json", ".exp3.json", ".motion3.json", ".exp3", ".motion3", ".json", ".webp"):
        if s.lower().endswith(suffix):
            s = s[: -len(suffix)]
    s = re.sub(r'[\\/:*?"<>|\s]+', "_", s)
    return re.sub(r"_+", "_", s).strip("._")


def measure_scale_offset(sprite_path: Path, face_y_pct: float = 35.0) -> Tuple[float, int, Dict[str, float]]:
    """Estimate head-shoulder normalized scale & offsetY directly from an 820px sprite WebP."""
    with Image.open(sprite_path) as im:
        rgba = im.convert("RGBA")
        w, h = rgba.size
        # Downscale for fast upper-region skin-tone face height estimate
        s = min(1.0, 260.0 / max(w, h))
        sw, sh = max(1, int(round(w * s))), max(1, int(round(h * s)))
        small = rgba.resize((sw, sh), Image.Resampling.BILINEAR)
        px = small.load()

        y0, y1 = int(sh * 0.08), int(sh * 0.52)
        rows = [0.0] * sh
        for y in range(y0, y1):
            sc = 0.0
            for x in range(int(sw * 0.2), int(sw * 0.8)):
                r, g, b, a = px[x, y]
                if a > 180 and r >= 185 and g >= 140 and b >= 120 and r >= g and r >= b and 6 <= (r - b) <= 85:
                    sc += 1.0
            rows[y] = sc

        peak = max(rows[y0:y1]) if y1 > y0 else 0.0
        if peak > 2.0:
            peak_y = rows.index(peak, y0, y1)
            th = peak * 0.35
            top_y, bot_y = peak_y, peak_y
            while top_y > y0 and rows[top_y] >= th:
                top_y -= 1
            while bot_y < y1 - 1 and rows[bot_y] >= th:
                bot_y += 1
            face_h_px = max((bot_y - top_y) / s, h * 0.12)
            actual_face_pct = ((top_y + bot_y) * 0.5 / sh) * 100.0
        else:
            face_h_px = REF_FACE_HEIGHT_PX
            actual_face_pct = face_y_pct

        # Measure shoulder width ~1.15 face heights below face center
        alpha = rgba.getchannel("A")
        apx = alpha.load()
        shoulder_y = min(h - 1, max(0, int(round((actual_face_pct / 100.0) * h + face_h_px * 1.15))))
        spans = []
        for y in range(max(0, shoulder_y - 6), min(h, shoulder_y + 7)):
            xs = [x for x in range(w) if apx[x, y] > 128]
            if xs:
                spans.append(xs[-1] - xs[0] + 1)
        shoulder_w = (sum(spans) / len(spans)) if spans else (w * 0.5)

    raw_scale = REF_FACE_HEIGHT_PX / max(74.0, face_h_px)
    if actual_face_pct > 38.5:
        raw_scale = max(raw_scale, min(1.15, actual_face_pct / 35.5))
    rec_scale = round(max(0.88, min(1.15, raw_scale)), 2)
    rec_offset_y = max(-8, min(42, int(round((1.0 - rec_scale) * 140))))
    metrics = {
        "face_h_px": round(face_h_px, 1),
        "shoulder_w_px": round(shoulder_w, 1),
        "face_y_pct": round(actual_face_pct, 1),
    }
    return rec_scale, rec_offset_y, metrics


def resolve_source_sprite(
    char_id: str,
    ref: str,
    catalog_char: Optional[Dict[str, Any]],
) -> Tuple[Optional[Path], Optional[Dict[str, Any]]]:
    """Resolve a filename, raw expression name, or relative path to the catalog .webp file."""
    ref_s = str(ref or "").strip()
    if not ref_s:
        return None, None

    sprites = (catalog_char or {}).get("sprites", [])
    by_fn = {sp.get("filename", "").lower(): sp for sp in sprites}
    by_raw = {sanitize_stem(sp.get("raw_expression", "")).lower(): sp for sp in sprites}

    # 1. Exact path relative to ROOT or CATALOG_DIR/<char_id>
    candidates = [
        CATALOG_DIR / char_id / ref_s,
        CATALOG_DIR / char_id / f"{ref_s}.webp",
        CATALOG_DIR / char_id / f"{sanitize_stem(ref_s)}.webp",
        ROOT / ref_s,
    ]
    for p in candidates:
        if p.exists() and p.is_file():
            meta = by_fn.get(p.name.lower()) or by_raw.get(sanitize_stem(p.name).lower())
            return p, meta

    # 2. Match via catalog metadata
    meta = by_fn.get(ref_s.lower()) or by_raw.get(sanitize_stem(ref_s).lower())
    if meta and meta.get("file"):
        p = ROOT / meta["file"]
        if p.exists():
            return p, meta

    return None, None


def find_voice_daily(char_id: str, catalog_char: Optional[Dict[str, Any]]) -> Optional[str]:
    """Prefer Safari-compatible .mp3 in assets/voices/vn/, fallback to catalog record or .ogg."""
    mp3 = VOICE_DIR / f"{char_id}_daily01.mp3"
    if mp3.exists() and mp3.stat().st_size > 256:
        return mp3.relative_to(ROOT).as_posix()
    if catalog_char and catalog_char.get("voice_daily") and (ROOT / catalog_char["voice_daily"]).exists():
        return catalog_char["voice_daily"]
    ogg = VOICE_DIR / f"{char_id}_daily01.ogg"
    if ogg.exists() and ogg.stat().st_size > 256:
        return ogg.relative_to(ROOT).as_posix()
    return None


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Copy chosen catalog sprites into assets/vn_sprites/ and update manifest_melee.json."
    )
    parser.add_argument("--input", type=Path, default=DEFAULT_SELECTED, help="Path to selected_sprites.json")
    parser.add_argument("--catalog", type=Path, default=DEFAULT_CATALOG, help="Path to catalog.json")
    parser.add_argument("--out-dir", type=Path, default=DEFAULT_OUT_DIR, help="Output sprites directory")
    parser.add_argument("--manifest", type=Path, default=DEFAULT_MANIFEST, help="Output manifest_melee.json path")
    parser.add_argument("--replace", action="store_true", help="Replace manifest_melee.json instead of merging existing entries")
    parser.add_argument("--dry-run", action="store_true", help="Preview copy operations without writing files")
    args = parser.parse_args()

    if not args.input.exists():
        raise SystemExit(
            f"Selection file not found: {args.input}\n"
            "Open vn_expressions_picker.html, pick expressions, and export selected_sprites.json first."
        )

    raw_sel = json.loads(args.input.read_text(encoding="utf-8"))
    char_selections: Dict[str, Dict[str, str]] = (
        raw_sel.get("characters", raw_sel) if isinstance(raw_sel, dict) else {}
    )
    if not isinstance(char_selections, dict) or not char_selections:
        raise SystemExit("selected_sprites.json contains no character selections.")

    catalog_by_id: Dict[str, Dict[str, Any]] = {}
    if args.catalog.exists():
        try:
            cat_doc = json.loads(args.catalog.read_text(encoding="utf-8"))
            catalog_by_id = {c["id"]: c for c in cat_doc.get("characters", []) if c.get("id")}
        except Exception as exc:
            print(f"[warn] Could not read {args.catalog}: {exc}")

    merged_characters: Dict[str, Dict[str, Any]] = {}
    if not args.replace and args.manifest.exists():
        try:
            prev = json.loads(args.manifest.read_text(encoding="utf-8"))
            if isinstance(prev.get("characters"), dict):
                merged_characters = dict(prev["characters"])
        except Exception:
            pass

    if not args.dry_run:
        args.out_dir.mkdir(parents=True, exist_ok=True)

    copied_count = 0
    missing_refs: List[str] = []

    for cid, tag_map in char_selections.items():
        if not isinstance(tag_map, dict):
            continue
        cat_ch = catalog_by_id.get(cid)
        prev_ch = merged_characters.get(cid, {})
        sprites_dict: Dict[str, str] = {}
        sprite_meta: Dict[str, Dict[str, Any]] = {}
        first_sprite_path: Optional[Path] = None
        neutral_sprite_path: Optional[Path] = None

        for raw_tag, src_ref in tag_map.items():
            tag = normalize_tag(raw_tag)
            if not tag or not src_ref:
                continue
            src_path, cat_sp = resolve_source_sprite(cid, src_ref, cat_ch)
            if src_path is None:
                msg = f"{cid}:{tag} -> {src_ref}"
                missing_refs.append(msg)
                print(f"[MISS] {msg}")
                continue

            dst_name = f"{cid}_{tag}.webp"
            dst_path = args.out_dir / dst_name
            rel_dst = dst_path.relative_to(ROOT).as_posix() if dst_path.is_relative_to(ROOT) else str(dst_path)

            if args.dry_run:
                print(f"[DRY]  {src_path.relative_to(ROOT).as_posix()} -> {rel_dst}")
            else:
                shutil.copy2(src_path, dst_path)
                print(f"[COPY] {src_path.name} -> {rel_dst}")

            copied_count += 1
            sprites_dict[tag] = rel_dst
            if first_sprite_path is None:
                first_sprite_path = src_path
            if tag == "neutral":
                neutral_sprite_path = src_path

            with Image.open(src_path) as im:
                w, h = im.size
            sprite_meta[tag] = {
                "source_file": src_path.name,
                "raw_expression": (cat_sp or {}).get("raw_expression") or src_path.stem,
                "source": (cat_sp or {}).get("source") or (cat_ch or {}).get("source") or "catalog",
                "model_id": (cat_sp or {}).get("model_id") or (cat_ch or {}).get("model_id") or "",
                "width": w,
                "height": h,
                "size_kb": round(src_path.stat().st_size / 1024.0, 1),
                "face_y_pct": (cat_sp or {}).get("face_y_pct", 35.0),
            }

        if not sprites_dict:
            continue

        # Determine head-shoulder normalized scale & offsetY for vn_player.html
        ref_path = neutral_sprite_path or first_sprite_path
        measured_metrics: Dict[str, float] = {}
        if cid in CALIBRATED_STAGING:
            rec_scale, rec_offset_y = CALIBRATED_STAGING[cid]
            if cat_ch:
                measured_metrics = {
                    "face_h_px": cat_ch.get("face_h_px", REF_FACE_HEIGHT_PX),
                    "shoulder_w_px": cat_ch.get("shoulder_w_px", 360.0),
                }
        elif cat_ch and isinstance(cat_ch.get("recommended_scale"), (int, float)):
            rec_scale = round(float(cat_ch["recommended_scale"]), 2)
            rec_offset_y = int(round(float(cat_ch.get("recommended_offset_y", 0))))
            measured_metrics = {
                "face_h_px": cat_ch.get("face_h_px", REF_FACE_HEIGHT_PX),
                "shoulder_w_px": cat_ch.get("shoulder_w_px", 360.0),
            }
        elif ref_path is not None:
            rec_scale, rec_offset_y, measured_metrics = measure_scale_offset(ref_path)
        else:
            rec_scale, rec_offset_y = 1.0, 0

        merged_characters[cid] = {
            "id": cid,
            "name": (cat_ch or {}).get("name") or prev_ch.get("name") or cid,
            "short": (cat_ch or {}).get("short") or prev_ch.get("short") or cid.title(),
            "doll_id": (cat_ch or {}).get("doll_id") or prev_ch.get("doll_id") or "",
            "faction": (cat_ch or {}).get("faction") or prev_ch.get("faction") or "Elmo",
            "faction_tag": (cat_ch or {}).get("faction_tag") or prev_ch.get("faction_tag") or "ELMO ARMORY",
            "color": (cat_ch or {}).get("color") or prev_ch.get("color") or "#f07c24",
            "episodes": (cat_ch or {}).get("episodes") or prev_ch.get("episodes") or [],
            "scale": rec_scale,
            "offsetY": rec_offset_y,
            "origin": "bottom center",
            "voice_daily": find_voice_daily(cid, cat_ch) or prev_ch.get("voice_daily"),
            "sprites": sprites_dict,
            "sprite_meta": sprite_meta,
            "head_shoulder_metrics": measured_metrics,
        }

    total_sprites = sum(len(ch.get("sprites", {})) for ch in merged_characters.values())
    manifest_doc = {
        "version": 1,
        "series": "Elmo Melee Fact (M1-M7)",
        "generated_at": time.strftime("%Y-%m-%d %H:%M:%S"),
        "source_selection": args.input.relative_to(ROOT).as_posix() if args.input.is_relative_to(ROOT) else str(args.input),
        "target_height_px": 820,
        "summary": {
            "characters_count": len(merged_characters),
            "sprites_count": total_sprites,
            "copied_this_run": copied_count,
            "missing_count": len(missing_refs),
        },
        "missing": missing_refs,
        "characters": merged_characters,
    }

    if args.dry_run:
        print(f"\n[DRY DONE] Would copy {copied_count} sprites across {len(merged_characters)} chars (missing={len(missing_refs)}).")
        return

    args.manifest.parent.mkdir(parents=True, exist_ok=True)
    args.manifest.write_text(json.dumps(manifest_doc, ensure_ascii=False, indent=2), encoding="utf-8")
    print(
        f"\n[DONE] Copied {copied_count} sprites -> {args.out_dir.relative_to(ROOT).as_posix()}/"
        f"\n[DONE] Updated manifest -> {args.manifest.relative_to(ROOT).as_posix()} "
        f"({len(merged_characters)} chars, {total_sprites} sprites, missing={len(missing_refs)})"
    )


if __name__ == "__main__":
    main()
