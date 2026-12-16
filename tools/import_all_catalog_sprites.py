#!/usr/bin/env python3
"""
Import all 277 catalog sprites (27 characters) from `assets/vn_sprites_catalog/catalog.json`:
1. Copy every .webp sprite -> `assets/vn_sprites/<char_id>/<filename>`
   (preserving all legacy Episode M5 files in `assets/vn_sprites/` untouched).
2. Generate `assets/vn_sprites/manifest_melee.json` with normalized character metadata
   (`id`, `name`, `short`, `faction`, `faction_tag`, `color`, `scale`, `offsetY`,
   `origin: "bottom center"`, Safari-ready `.mp3` `voice_daily`) and complete `sprites`
   mapping covering both standard tags (`neutral`, `happy`, `smug`, `angry`, `shock`,
   `shy`, `serious`, `sad`) and every extended nuance tag pointing to the same `.webp`
   file without creating duplicate files.

Usage:
  python tools/import_all_catalog_sprites.py
  python tools/import_all_catalog_sprites.py --dry-run
"""

import argparse
import json
import re
import shutil
import sys
import time
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_CATALOG = ROOT / "assets" / "vn_sprites_catalog" / "catalog.json"
DEFAULT_OUT_DIR = ROOT / "assets" / "vn_sprites"
DEFAULT_MANIFEST = DEFAULT_OUT_DIR / "manifest_melee.json"
VOICE_DIR = ROOT / "assets" / "voices" / "vn"

STANDARD_TAGS: Tuple[str, ...] = (
    "neutral",
    "happy",
    "smug",
    "angry",
    "shock",
    "shy",
    "serious",
    "sad",
)

# Priority order of normalized nuance tokens for each standard VN expression tag.
STANDARD_TAG_PRIORITIES: Dict[str, Tuple[str, ...]] = {
    "neutral": ("neutral", "idle", "normal", "whole"),
    "happy": ("happy", "smile", "excited", "laughing", "pleasant", "satisfied"),
    "smug": ("smug", "smirk", "ridicule", "proud", "wink"),
    "angry": ("angry", "rage", "mad", "fury", "furious", "annoyed", "disdain"),
    "shock": ("shock", "surprised", "panic", "scared", "astonish"),
    "shy": ("shy", "embarrassed", "bashful", "awkward", "diffident"),
    "serious": ("serious", "suppress", "solemn", "determined", "think", "thinking", "vigilant", "disagree", "damaged"),
    "sad": ("sad", "cry", "sorrow", "tear", "pain", "depression", "disappointment", "upset", "injury"),
}

# Fix official Live2D source filename typos and GFL1 short suffixes into clean nuance keys.
NUANCE_NORMALIZATION: Dict[str, str] = {
    "awkwar": "awkward",
    "disapponintment": "disappointment",
    "supperss": "suppress",
    "vigilan": "vigilant",
    "pain02": "pain_02",
    "d": "damaged",
}

# Tokens that map purely to `neutral` and do not need an extra redundant alias key.
NEUTRAL_ONLY_TOKENS = {"idle", "whole", "normal"}


def extract_nuance_key(filename: str, raw_expression: str = "") -> str:
    """
    Extract a clean lowercase nuance key from a catalog sprite filename.
    Examples:
      EMO_Mayling_NPC_Drunk_01.webp   -> 'drunk'
      EMO_Suomi_Awkwar_01.webp        -> 'awkward'
      EMO_Koleda_Panic_02.webp        -> 'panic_02'
      EMO_Colphne_N_Pain02_01.webp    -> 'pain_02'
      EMO_Voymastina_Supperss_01.webp -> 'suppress'
      Whole.webp                      -> 'whole'
      D.webp                          -> 'damaged'
    """
    stem = Path(filename).stem
    if stem == "Whole":
        return "whole"
    if stem == "D":
        return "damaged"

    m = re.match(
        r"^(?:EMO|CHA)_[A-Za-z0-9]+(?:_(?:NPC|Rest|N|02))?_([A-Za-z0-9]+)(?:_(\d+))?$",
        stem,
    )
    if m:
        word = m.group(1).lower()
        num = m.group(2)
        word = NUANCE_NORMALIZATION.get(word, word)
        if num and num != "01":
            return f"{word}_{num}"
        return word

    # Fallback for any non-standard naming pattern
    clean = re.sub(r"[^a-z0-9_]+", "_", (raw_expression or stem).lower()).strip("_")
    clean = re.sub(r"_01$", "", clean)
    return NUANCE_NORMALIZATION.get(clean, clean or "neutral")


def resolve_voice_mp3(char_id: str, catalog_char: Dict[str, Any]) -> Optional[str]:
    """Resolve Safari-ready `.mp3` voice path for a character."""
    mp3_path = VOICE_DIR / f"{char_id}_daily01.mp3"
    if mp3_path.exists() and mp3_path.stat().st_size > 256:
        return mp3_path.relative_to(ROOT).as_posix()

    cat_voice = str(catalog_char.get("voice_daily") or "").strip()
    if cat_voice.lower().endswith(".mp3") and (ROOT / cat_voice).exists():
        return cat_voice

    if cat_voice and (ROOT / cat_voice).exists():
        return cat_voice

    return None


def build_sprite_tag_map(
    sprite_records: List[Tuple[str, str, str, Optional[str]]],
) -> Dict[str, str]:
    """
    Build `sprites` tag -> relative `.webp` path dictionary.
    Each tuple in `sprite_records` is `(nuance_key, base_token, rel_dst, suggested_tag)`.
    1. Maps all applicable standard tags (`neutral`, `happy`, `smug`, `angry`,
       `shock`, `shy`, `serious`, `sad`) using smart priority matching.
    2. Preserves EVERY extended nuance tag in lowercase pointing to its exact `.webp`.
    """
    by_nuance: Dict[str, str] = {}
    by_base: Dict[str, str] = {}
    by_suggested: Dict[str, str] = {}

    for nuance_key, base_token, rel_dst, suggested_tag in sprite_records:
        by_nuance.setdefault(nuance_key, rel_dst)
        by_base.setdefault(base_token, rel_dst)
        if suggested_tag and suggested_tag in STANDARD_TAGS:
            by_suggested.setdefault(suggested_tag, rel_dst)

    sprites_map: Dict[str, str] = {}

    # 1. Standard tags first (in canonical order)
    for std_tag in STANDARD_TAGS:
        chosen: Optional[str] = None
        for cand in STANDARD_TAG_PRIORITIES[std_tag]:
            if cand in by_nuance:
                chosen = by_nuance[cand]
                break
            if cand in by_base:
                chosen = by_base[cand]
                break
        if chosen is None and std_tag in by_suggested:
            chosen = by_suggested[std_tag]
        if chosen is None and std_tag == "neutral" and sprite_records:
            chosen = sprite_records[0][2]
        if chosen is not None:
            sprites_map[std_tag] = chosen

    # 2. All extended nuance tags (sorted alphabetically, pointing to the exact same .webp)
    extended_keys = sorted(
        k for k in by_nuance.keys() if k not in NEUTRAL_ONLY_TOKENS and k not in sprites_map
    )
    for ext_key in extended_keys:
        sprites_map[ext_key] = by_nuance[ext_key]

    return sprites_map


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Copy all 277 catalog sprites into assets/vn_sprites/<char_id>/ and generate manifest_melee.json."
    )
    parser.add_argument("--catalog", type=Path, default=DEFAULT_CATALOG, help="Path to catalog.json")
    parser.add_argument("--out-dir", type=Path, default=DEFAULT_OUT_DIR, help="Output assets/vn_sprites directory")
    parser.add_argument("--manifest", type=Path, default=DEFAULT_MANIFEST, help="Output manifest_melee.json path")
    parser.add_argument("--dry-run", action="store_true", help="Preview operations without writing files")
    args = parser.parse_args()

    if not args.catalog.exists():
        raise SystemExit(f"Catalog file not found: {args.catalog}")

    catalog = json.loads(args.catalog.read_text(encoding="utf-8"))
    chars_list = catalog.get("characters", [])
    if not chars_list:
        raise SystemExit("catalog.json contains no characters.")

    manifest_characters: Dict[str, Dict[str, Any]] = {}
    total_copied = 0
    total_unique_files = 0
    total_tag_entries = 0
    missing_sources: List[str] = []
    orphaned_files: List[str] = []

    for ch in chars_list:
        cid = ch["id"]
        ch_out_dir = args.out_dir / cid
        if not args.dry_run:
            ch_out_dir.mkdir(parents=True, exist_ok=True)

        sprite_records: List[Tuple[str, str, str, Optional[str]]] = []
        sprite_files_meta: Dict[str, Dict[str, Any]] = {}
        char_copied = 0

        for sp in ch.get("sprites", []):
            filename = sp["filename"]
            src_rel = sp.get("file") or f"assets/vn_sprites_catalog/{cid}/{filename}"
            src_path = ROOT / src_rel
            if not src_path.exists():
                src_path = ROOT / "assets" / "vn_sprites_catalog" / cid / filename
            if not src_path.exists():
                missing_sources.append(f"{cid}/{filename}")
                print(f"[MISS] {cid}/{filename}")
                continue

            dst_path = ch_out_dir / filename
            rel_dst = dst_path.relative_to(ROOT).as_posix() if dst_path.is_relative_to(ROOT) else str(dst_path)

            if not args.dry_run:
                shutil.copy2(src_path, dst_path)

            char_copied += 1
            total_copied += 1
            total_unique_files += 1

            nuance_key = extract_nuance_key(filename, sp.get("raw_expression", ""))
            base_token = re.sub(r"_\d+$", "", nuance_key)
            suggested_tag = sp.get("suggested_tag")
            sprite_records.append((nuance_key, base_token, rel_dst, suggested_tag))

            sprite_files_meta[filename] = {
                "file": rel_dst,
                "nuance": nuance_key,
                "raw_expression": sp.get("raw_expression") or Path(filename).stem,
                "suggested_tag": suggested_tag,
                "source": sp.get("source") or ch.get("source") or "catalog",
                "model_id": sp.get("model_id") or ch.get("model_id") or "",
                "width": sp.get("width"),
                "height": sp.get("height"),
                "face_y_pct": sp.get("face_y_pct"),
                "size_kb": sp.get("size_kb"),
            }

        sprites_map = build_sprite_tag_map(sprite_records)
        total_tag_entries += len(sprites_map)

        # Sanity check: verify every copied file is reachable by at least one tag
        referenced = set(sprites_map.values())
        for _, _, rel_dst, _ in sprite_records:
            if rel_dst not in referenced:
                orphaned_files.append(rel_dst)

        rec_scale = round(float(ch.get("recommended_scale", 1.0)), 2)
        rec_offset_y = int(round(float(ch.get("recommended_offset_y", 0))))
        voice_daily = resolve_voice_mp3(cid, ch)

        manifest_characters[cid] = {
            "id": cid,
            "name": ch.get("name", cid),
            "short": ch.get("short", cid.title()),
            "doll_id": ch.get("doll_id", ""),
            "faction": ch.get("faction", "Elmo"),
            "faction_tag": ch.get("faction_tag", "ELMO ARMORY"),
            "color": ch.get("color", "#f07c24"),
            "episodes": ch.get("episodes", []),
            "scale": rec_scale,
            "offsetY": rec_offset_y,
            "origin": "bottom center",
            "voice_daily": voice_daily,
            "sprites": sprites_map,
            "sprite_files": sprite_files_meta,
        }

        std_present = [t for t in STANDARD_TAGS if t in sprites_map]
        ext_present = [k for k in sprites_map.keys() if k not in STANDARD_TAGS]
        prefix = "[DRY] " if args.dry_run else "[OK]  "
        print(
            f"{prefix}{cid:13s} | files={char_copied:2d} | tags={len(sprites_map):2d} "
            f"| std={len(std_present)}/8 | ext={len(ext_present):2d} "
            f"| scale={rec_scale:.2f} offY={rec_offset_y:+3d} | voice={'MP3' if (voice_daily or '').endswith('.mp3') else 'NONE'}"
        )

    manifest_doc = {
        "version": 2,
        "series": "Elmo Melee Fact (M1-M7)",
        "generated_at": time.strftime("%Y-%m-%d %H:%M:%S"),
        "source_catalog": args.catalog.relative_to(ROOT).as_posix() if args.catalog.is_relative_to(ROOT) else str(args.catalog),
        "target_height_px": catalog.get("target_height_px", 820),
        "target_face_ratio": catalog.get("target_face_ratio", 0.35),
        "summary": {
            "characters_count": len(manifest_characters),
            "unique_files_count": total_unique_files,
            "total_tag_mappings": total_tag_entries,
            "voices_mp3_ready": sum(
                1 for c in manifest_characters.values() if str(c.get("voice_daily") or "").endswith(".mp3")
            ),
            "missing_sources_count": len(missing_sources),
            "orphaned_files_count": len(orphaned_files),
        },
        "missing_sources": missing_sources,
        "orphaned_files": orphaned_files,
        "characters": manifest_characters,
    }

    if args.dry_run:
        print(
            f"\n[DRY DONE] Would copy {total_copied} sprites across {len(manifest_characters)} chars "
            f"({total_tag_entries} tag mappings, missing={len(missing_sources)}, orphaned={len(orphaned_files)})."
        )
        return

    args.manifest.parent.mkdir(parents=True, exist_ok=True)
    args.manifest.write_text(json.dumps(manifest_doc, ensure_ascii=False, indent=2), encoding="utf-8")
    print(
        f"\n[DONE] Copied {total_copied} sprites -> {args.out_dir.relative_to(ROOT).as_posix()}/<char_id>/"
        f"\n[DONE] Wrote manifest -> {args.manifest.relative_to(ROOT).as_posix()} "
        f"({len(manifest_characters)} chars, {total_unique_files} unique files, "
        f"{total_tag_entries} tag mappings, missing={len(missing_sources)}, orphaned={len(orphaned_files)})"
    )


if __name__ == "__main__":
    main()
