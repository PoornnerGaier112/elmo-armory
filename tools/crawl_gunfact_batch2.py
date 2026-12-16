#!/usr/bin/env python3
"""
Crawl Batch 2 VN characters (21 GFL2 Live2D Dolls + 6 GFL1 / Guest characters,
covering Gun Fact Episodes 37-44 and reusable across Seasons 1-4):
- Reuses 100% of the proven Live2D / pixel-diff / 820px waist-up crop / Safari MP3
  pipeline from `tools/crawl_melee_catalog.py` and tag mapping from
  `tools/import_all_catalog_sprites.py`.
- Primary Live2D : https://0x795e69d8.github.io/live2d/
- Backup Live2D  : https://srpg-kr.github.io/live2d/
- Default Story Outfit strictly locked (forbids skins / dresses / casual / Paradeus / alt).
- Auto-copies all crawled `.webp` sprites cleanly to `assets/vn_sprites/<char_id>/`.
- Exports merged `assets/vn_sprites/manifest_vn_all.json` (Batch 1 + Batch 2) with
  `paste_y` and `crop_lock` preserved on every character so `tools/docx_to_vn.py`
  can auto-normalize head-shoulder heights.

Usage:
  python tools/crawl_gunfact_batch2.py --skip-existing
  python tools/crawl_gunfact_batch2.py --only groza,makiatto,doro
  python tools/crawl_gunfact_batch2.py --only m590,negev,ntw_20,m4a1,ots14s,doro
  python tools/crawl_gunfact_batch2.py --export-only
"""

import argparse
import json
import re
import shutil
import sys
import tempfile
import time
import urllib.request
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

from PIL import Image

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", line_buffering=True)

TOOLS_DIR = Path(__file__).resolve().parent
if str(TOOLS_DIR) not in sys.path:
    sys.path.insert(0, str(TOOLS_DIR))

import crawl_melee_catalog as cmc  # noqa: E402
import import_all_catalog_sprites as ias  # noqa: E402

ROOT = TOOLS_DIR.parent
CATALOG_DIR = ROOT / "assets" / "vn_sprites_catalog"
BATCH1_CATALOG_PATH = CATALOG_DIR / "catalog.json"
BATCH2_CATALOG_PATH = CATALOG_DIR / "catalog_batch2.json"
BATCH2_MANIFEST_PATH = CATALOG_DIR / "manifest_batch2.json"

VN_SPRITES_DIR = ROOT / "assets" / "vn_sprites"
MELEE_MANIFEST_PATH = VN_SPRITES_DIR / "manifest_melee.json"
ALL_MANIFEST_PATH = VN_SPRITES_DIR / "manifest_vn_all.json"

VOICE_DIR = ROOT / "assets" / "voices" / "vn"
VOICE_MANIFEST_PATH = VOICE_DIR / "voices_batch2.json"

TARGET_HEIGHT = cmc.TARGET_HEIGHT
FACE_TARGET_RATIO = cmc.FACE_TARGET_RATIO
WEBP_QUALITY = cmc.WEBP_QUALITY

# Canon height targets aligned with tools/docx_to_vn.py (auto-compensates paste_y)
CANON_HEIGHT_TARGETS: Dict[str, Tuple[int, int]] = {
    "groza":        (760,  4),
    "ots14s":       (760,  4),
    "makiatto":     (760,  4),
    "helen":        (775,  2),
    "mosin_nagant": (765,  4),
    "alva":         (765,  4),
    "tololo":       (745,  8),
    "sabrina":      (745,  8),
    "andoris":      (765,  4),
    "daiyan":       (760,  4),
    "m4a1":         (745,  8),
    "ntw_20":       (765,  4),
    "m590":         (755,  6),
    "negev":        (710, 20),
    "lenna":        (735, 10),
    "lainie":       (735, 10),
    "mechty":       (705, 22),
    "faelynn":      (710, 20),
    "lind":         (730, 12),
    "florence":     (735, 10),
    "sharkry":      (715, 18),
    "basti":        (715, 18),
    "faye":         (735, 10),
    "cheyanne":     (715, 18),
    "yoohee":       (735, 10),
    "cecilia":      (715, 18),
    "doro":         (620, 42),
}

# ==============================================================================
# ALL 27 BATCH 2 CHARACTERS (21 GFL2 Live2D + 6 GFL1 / Guest)
# Default Story Outfits verified directly against 0x795e69d8 & srpg-kr registries.
# ==============================================================================
BATCH2_CHARACTERS: List[Dict[str, Any]] = [
    # --- 21 GFL2 LIVE2D DOLLS ---
    {
        "id": "groza",
        "name": "Groza (OTs-14)",
        "short": "Groza",
        "group": "gfl2_live2d",
        "doll_id": "gfl2_groza",
        "faction": "Elmo Core",
        "faction_tag": "ELMO SQUAD LEADER",
        "color": "#f07c24",
        "episodes": ["EP37", "EP38", "EP39", "EP40", "EP41", "EP42", "EP43", "EP44"],
        "primary_models": ["Groza SR"],
        "srpg_models": ["CHA_Groza_SR_01"],
        "model_keywords": ["groza"],
        "exclude_keywords": ["black", "gf1", "rest", "paradeus", "mask", "dress", "damaged", "losses", "wedding", "ots-14", "groza r"],
        "id_excludes": ["black", "ots-14"],
        "iop_image_prefixes": ["Groza_Whole", "GFL2_Groza"],
        "local_image": ROOT / "assets" / "tdolls" / "gfl2_groza_full.webp",
        "voice_prefixes": ["Groza_Daily01_JP", "Groza_Daily01_CN", "Groza_Daily01", "Groza_Greeting"],
    },
    {
        "id": "makiatto",
        "name": "Makiatto (WA2000)",
        "short": "Makiatto",
        "group": "gfl2_live2d",
        "doll_id": "gfl2_makiatto",
        "faction": "Zucchero Café",
        "faction_tag": "ZUCCHERO CAFÉ",
        "color": "#eab308",
        "episodes": ["EP37", "EP38", "EP39", "EP40", "EP41", "EP42", "EP43", "EP44"],
        "primary_models": ["Makiatto SSR"],
        "srpg_models": ["CHA_Macqiato_SSR_01"],
        "model_keywords": ["makiatto", "macqiato"],
        "exclude_keywords": ["bear", "ssr_02"],
        "iop_image_prefixes": ["Macqiato_Whole", "Makiatto_Whole", "GFL2_Makiatto"],
        "local_image": ROOT / "assets" / "tdolls" / "gfl2_makiatto_full.webp",
        "voice_prefixes": ["Makiatto_Daily01_JP", "Macqiato_Daily01_JP", "Makiatto_Daily01", "WA2000_DIALOGUE1_JP", "WA2000_HELLO_JP"],
    },
    {
        "id": "mechty",
        "name": "Mechty (G11)",
        "short": "Mechty",
        "group": "gfl2_live2d",
        "doll_id": "gfl2_mechty",
        "faction": "H.I.D.E. 404",
        "faction_tag": "H.I.D.E. 404",
        "color": "#4ea8de",
        "episodes": ["EP37", "EP38", "EP39", "EP40", "EP41", "EP42", "EP43", "EP44"],
        "primary_models": ["Mechty SSR"],
        "srpg_models": ["CHA_Mechty_SSR_01"],
        "model_keywords": ["mechty"],
        "exclude_keywords": ["maid", "suit"],
        "iop_image_prefixes": ["Mechty_Whole", "GFL2_Mechty"],
        "local_image": ROOT / "assets" / "tdolls" / "gfl2_mechty_full.webp",
        "voice_prefixes": ["Mechty_Daily01_JP", "Mechty_Daily01_CN", "Mechty_Daily01", "G11_DIALOGUE1_JP", "G11_HELLO_JP"],
    },
    {
        "id": "lenna",
        "name": "Lenna (UMP9)",
        "short": "Lenna",
        "group": "gfl2_live2d",
        "doll_id": "doll_lenna",
        "faction": "H.I.D.E. 404",
        "faction_tag": "H.I.D.E. 404",
        "color": "#4ea8de",
        "episodes": ["EP37", "EP38", "EP39", "EP40", "EP41", "EP42", "EP43", "EP44"],
        "primary_models": ["Lenna SSR"],
        "srpg_models": ["CHA_Lenna_SSR_01"],
        "model_keywords": ["lenna"],
        "exclude_keywords": ["casual", "disguise", "suit", "ssr_02"],
        "iop_image_prefixes": ["Lenna_Whole", "GFL2_Lenna"],
        "local_image": ROOT / "assets" / "tdolls" / "doll_lenna_full.webp",
        "voice_prefixes": ["Lenna_Daily01_JP", "Lenna_Daily01_CN", "Lenna_Daily01", "UMP9_DIALOGUE1_JP", "UMP9_HELLO_JP"],
    },
    {
        "id": "lainie",
        "name": "Lainie (UMP40)",
        "short": "Lainie",
        "group": "gfl2_live2d",
        "doll_id": "doll_lainie",
        "faction": "H.I.D.E. 404",
        "faction_tag": "H.I.D.E. 404",
        "color": "#60a5fa",
        "episodes": ["EP37", "EP38", "EP39", "EP40", "EP41", "EP42", "EP43", "EP44"],
        "primary_models": ["Lainie SSR"],
        "srpg_models": ["CHA_Lene_SSR_01"],
        "model_keywords": ["lainie", "lene"],
        "exclude_keywords": ["outdated", "butterfly", "suit", "ump40"],
        "iop_image_prefixes": ["Lainie_whole", "Lainie_Whole", "GFL2_Lainie"],
        "local_image": ROOT / "assets" / "tdolls" / "doll_lainie_full.webp",
        "voice_prefixes": ["Lainie_Daily01_JP", "Lainie_Daily01_CN", "Lainie_Daily01", "UMP40_DIALOGUE1_JP", "UMP40_HELLO_JP"],
    },
    {
        "id": "faelynn",
        "name": "Faelynn (G41)",
        "short": "Faelynn",
        "group": "gfl2_live2d",
        "doll_id": "doll_faelynn",
        "faction": "Elmo Squad",
        "faction_tag": "ELMO SQUAD",
        "color": "#fb923c",
        "episodes": ["EP37", "EP38", "EP39", "EP40", "EP41", "EP42", "EP43", "EP44"],
        "primary_models": ["Faelynn Playable", "Faelynn"],
        "srpg_models": ["CHA_Fuchin_01", "CHA_G41_01"],
        "model_keywords": ["faelynn", "fuchin", "g41"],
        "iop_image_prefixes": ["Faelynn_whole", "Faelynn_Whole", "GFL2_Faelynn"],
        "local_image": ROOT / "assets" / "tdolls" / "doll_faelynn_full.webp",
        "voice_prefixes": ["Faelynn_Daily01_JP", "Faelynn_Daily01_CN", "Faelynn_Daily01", "G41_DIALOGUE1_JP", "G41_HELLO_JP"],
    },
    {
        "id": "tololo",
        "name": "Tololo (AK-Alfa)",
        "short": "Tololo",
        "group": "gfl2_live2d",
        "doll_id": "doll_tololo",
        "faction": "Frostfall Squad",
        "faction_tag": "FROSTFALL SQUAD",
        "color": "#38bdf8",
        "episodes": ["EP37", "EP38", "EP39", "EP40", "EP41", "EP42", "EP43", "EP44"],
        "primary_models": ["Tololo SSR"],
        "srpg_models": ["CHA_Tololo_SSR_01"],
        "model_keywords": ["tololo"],
        "iop_image_prefixes": ["Tololo_Whole", "GFL2_Tololo"],
        "local_image": ROOT / "assets" / "tdolls" / "doll_tololo_full.webp",
        "voice_prefixes": ["Tololo_Daily01_JP", "Tololo_Daily01_CN", "Tololo_Daily01", "AK-Alfa_DIALOGUE1_JP"],
    },
    {
        "id": "lind",
        "name": "Lind (AA-12)",
        "short": "Lind",
        "group": "gfl2_live2d",
        "doll_id": "gfl2_lind",
        "faction": "Frostfall Squad",
        "faction_tag": "FROSTFALL SQUAD",
        "color": "#a855f7",
        "episodes": ["EP37", "EP38", "EP39", "EP40", "EP41", "EP42", "EP43", "EP44"],
        "primary_models": ["Lind SSR"],
        "srpg_models": ["CHA_Lind_SSR_01"],
        "model_keywords": ["lind"],
        "exclude_keywords": ["rosalind", "rosaline", "elinda", "elnida"],
        "id_excludes": ["rosalind", "rosaline", "elinda", "elnida"],
        "iop_image_prefixes": ["GFL2_Lind_whole", "Lind_Whole", "GFL2_Lind"],
        "local_image": ROOT / "assets" / "tdolls" / "gfl2_lind_full.webp",
        "voice_prefixes": ["Lind_Daily01_JP", "Lind_Daily01_CN", "Lind_Daily01", "AA-12_DIALOGUE1_JP"],
    },
    {
        "id": "sabrina",
        "name": "Sabrina (SPAS-12)",
        "short": "Sabrina",
        "group": "gfl2_live2d",
        "doll_id": "gfl2_sabrina",
        "faction": "Elmo Logistics",
        "faction_tag": "ELMO LOGISTICS",
        "color": "#f97316",
        "episodes": ["EP37", "EP38", "EP39", "EP40", "EP41", "EP42", "EP43", "EP44"],
        "primary_models": ["Sabrina SSR"],
        "srpg_models": ["CHA_Sabrina_SSR_01"],
        "model_keywords": ["sabrina"],
        "iop_image_prefixes": ["Sabrina_Whole", "GFL2_Sabrina"],
        "local_image": ROOT / "assets" / "tdolls" / "gfl2_sabrina_full.webp",
        "voice_prefixes": ["Sabrina_Daily01_JP", "Sabrina_Daily01_CN", "Sabrina_Daily01", "SPAS-12_DIALOGUE1_JP"],
    },
    {
        "id": "helen",
        "name": "Helen (DP-12)",
        "short": "Helen",
        "group": "gfl2_live2d",
        "doll_id": "doll_helen",
        "faction": "Elmo Security",
        "faction_tag": "ELMO SECURITY",
        "color": "#14b8a6",
        "episodes": ["EP37", "EP38", "EP39", "EP40", "EP41", "EP42", "EP43", "EP44"],
        "primary_models": ["Helen SSR"],
        "srpg_models": ["CHA_Helen_SSR_01"],
        "model_keywords": ["helen"],
        "exclude_keywords": ["helena", "past", "dress", "mangi", "showdown", "suit", "ssr_02"],
        "id_excludes": ["helena"],
        "iop_image_prefixes": ["GFL2_Helen_Whole", "Helen_Whole", "GFL2_Helen"],
        "local_image": ROOT / "assets" / "tdolls" / "doll_helen_full.webp",
        "voice_prefixes": ["Helen_Daily01_JP", "Helen_Daily01_CN", "Helen_Daily01", "DP-12_DIALOGUE1_JP"],
    },
    {
        "id": "alva",
        "name": "Alva (AN-94)",
        "short": "Alva",
        "group": "gfl2_live2d",
        "doll_id": "gfl2_alva",
        "faction": "DEFY",
        "faction_tag": "TASK FORCE DEFY",
        "color": "#d9534f",
        "episodes": ["EP37", "EP38", "EP39", "EP40", "EP41", "EP42", "EP43", "EP44"],
        "primary_models": ["Alva SSR"],
        "srpg_models": ["CHA_Alf_SSR_01"],
        "model_keywords": ["alva", "alf_"],
        "exclude_keywords": ["suit"],
        "iop_image_prefixes": ["GFL2_Alva_whole", "Alva_Whole", "GFL2_Alva"],
        "local_image": ROOT / "assets" / "tdolls" / "gfl2_alva_full.webp",
        "voice_prefixes": ["Alva_Daily01_JP", "Alva_Daily01_CN", "Alva_Daily01", "AN-94_DIALOGUE1_JP", "AN94_DIALOGUE1_JP"],
    },
    {
        "id": "mosin_nagant",
        "name": "Mosin-Nagant",
        "short": "Mosin-Nagant",
        "group": "gfl2_live2d",
        "doll_id": "gfl2_mosin_nagant",
        "faction": "Satellite City Police",
        "faction_tag": "SATELLITE POLICE",
        "color": "#f59e0b",
        "episodes": ["EP37", "EP38", "EP39", "EP40", "EP41", "EP42", "EP43", "EP44"],
        "primary_models": ["Mosin-Nagant SSR"],
        "srpg_models": ["CHA_Mosinnagant_SSR_01"],
        "model_keywords": ["mosin"],
        "iop_image_prefixes": ["Mosinnagant_Whole", "Mosin-Nagant_Whole", "GFL2_Mosin"],
        "local_image": ROOT / "assets" / "tdolls" / "gfl2_mosin_nagant_full.webp",
        "voice_prefixes": [
            "Mosinnagant_Daily01_JP",
            "Mosinnagant_Daily01_CN",
            "Mosinnagant_Daily01",
            "Mosin-Nagant_Daily01_JP",
            "Mosin-Nagant_DIALOGUE1_JP",
        ],
    },
    {
        "id": "florence",
        "name": "Florence (PA-15)",
        "short": "Florence",
        "group": "gfl2_live2d",
        "doll_id": "doll_florence",
        "faction": "Elmo Medical",
        "faction_tag": "ELMO MEDICAL",
        "color": "#ec4899",
        "episodes": ["EP37", "EP38", "EP39", "EP40", "EP41", "EP42", "EP43", "EP44"],
        "primary_models": ["Florence SSR"],
        "srpg_models": ["CHA_Florence_SSR_01"],
        "model_keywords": ["florence"],
        "iop_image_prefixes": ["Florence_whole", "Florence_Whole", "GFL2_Florence"],
        "local_image": ROOT / "assets" / "tdolls" / "doll_florence_full.webp",
        "voice_prefixes": ["Florence_Daily01_JP", "Florence_Daily01_CN", "Florence_Daily01", "PA-15_DIALOGUE1_JP"],
    },
    {
        "id": "sharkry",
        "name": "Sharkry",
        "short": "Sharkry",
        "group": "gfl2_live2d",
        "doll_id": "doll_sharkry",
        "faction": "Zucchero Café",
        "faction_tag": "ZUCCHERO CAFÉ",
        "color": "#f43f5e",
        "episodes": ["EP37", "EP38", "EP39", "EP40", "EP41", "EP42", "EP43", "EP44"],
        # Locked to Default Story Outfit (Sharkry SR / CHA_Sharkry_SR_01) — forbid SSR skin!
        "primary_models": ["Sharkry SR"],
        "srpg_models": ["CHA_Sharkry_SR_01"],
        "model_keywords": ["sharkry"],
        "exclude_keywords": ["ssr"],
        "iop_image_prefixes": ["Sharkry_Whole", "GFL2_Sharkry"],
        "local_image": ROOT / "assets" / "tdolls" / "doll_sharkry_full.webp",
        "voice_prefixes": ["Sharkry_Daily01_JP", "Sharkry_Daily01_CN", "Sharkry_Daily01", "Sharkry_Greeting"],
    },
    {
        "id": "basti",
        "name": "Basti (Mk23)",
        "short": "Basti",
        "group": "gfl2_live2d",
        "doll_id": "gfl2_basti",
        "faction": "Elmo Squad",
        "faction_tag": "ELMO SQUAD",
        "color": "#a78bfa",
        "episodes": ["EP37", "EP38", "EP39", "EP40", "EP41", "EP42", "EP43", "EP44"],
        "primary_models": ["Basti", "Basti Playable", "Basti SSR"],
        "srpg_models": ["CHA_Basti_01"],
        "model_keywords": ["basti"],
        "iop_image_prefixes": ["Basti_whole", "Basti_Whole", "GFL2_Basti"],
        "local_image": ROOT / "assets" / "tdolls" / "gfl2_basti_full.webp",
        "voice_prefixes": ["Basti_Daily01_JP", "Basti_Daily01_CN", "Basti_Daily01", "Mk23_DIALOGUE1_JP", "Mk23_HELLO_JP"],
    },
    {
        "id": "faye",
        "name": "Faye (CZ75)",
        "short": "Faye",
        "group": "gfl2_live2d",
        "doll_id": "doll_faye",
        "faction": "Elmo Vanguard",
        "faction_tag": "ELMO VANGUARD",
        "color": "#ef4444",
        "episodes": ["EP37", "EP38", "EP39", "EP40", "EP41", "EP42", "EP43", "EP44"],
        "primary_models": ["Faye SSR"],
        "srpg_models": ["CHA_Faye_SSR_01"],
        "model_keywords": ["faye"],
        "iop_image_prefixes": ["Faye_whole", "Faye_Whole", "GFL2_Faye"],
        "local_image": ROOT / "assets" / "tdolls" / "doll_faye_full.webp",
        "voice_prefixes": ["Faye_Daily01_JP", "Faye_Daily01_CN", "Faye_Daily01", "CZ75_DIALOGUE1_JP", "CZ75_HELLO_JP"],
    },
    {
        "id": "andoris",
        "name": "Andoris (G36K)",
        "short": "Andoris",
        "group": "gfl2_live2d",
        "doll_id": "gfl2_andoris",
        "faction": "H.I.D.E. 404",
        "faction_tag": "H.I.D.E. 404",
        "color": "#4ea8de",
        "episodes": ["EP37", "EP38", "EP39", "EP40", "EP41", "EP42", "EP43", "EP44"],
        "primary_models": ["Andoris SSR"],
        "srpg_models": ["CHA_Andoris_SSR_01"],
        "model_keywords": ["andoris"],
        "iop_image_prefixes": ["Andoris_Whole", "GFL2_Andoris"],
        "local_image": ROOT / "assets" / "tdolls" / "gfl2_andoris_full.webp",
        "voice_prefixes": ["Andoris_Daily01_JP", "Andoris_Daily01_CN", "Andoris_Daily01"],
    },
    {
        "id": "cheyanne",
        "name": "Cheyanne (M200)",
        "short": "Cheyanne",
        "group": "gfl2_live2d",
        "doll_id": "gfl2_cheyanne",
        "faction": "Elmo Recon",
        "faction_tag": "ELMO RECON",
        "color": "#60a5fa",
        "episodes": ["EP37", "EP38", "EP39", "EP40", "EP41", "EP42", "EP43", "EP44"],
        "primary_models": ["Cheyanne"],
        "srpg_models": ["CHA_Cheyanne_01"],
        "model_keywords": ["cheyanne"],
        "exclude_keywords": ["damaged", "warehouse", "_02", "_03"],
        "iop_image_prefixes": ["Cheyanne_Whole", "GFL2_Cheyanne"],
        "local_image": ROOT / "assets" / "tdolls" / "gfl2_cheyanne_full.webp",
        "voice_prefixes": ["Cheyanne_Daily01_JP", "Cheyanne_Daily01_CN", "Cheyanne_Daily01", "M200_DIALOGUE1_JP", "M200_HELLO_JP"],
    },
    {
        "id": "yoohee",
        "name": "Yoohee (K2)",
        "short": "Yoohee",
        "group": "gfl2_live2d",
        "doll_id": "gfl2_yoohee",
        "faction": "Elmo Squad",
        "faction_tag": "ELMO SQUAD",
        "color": "#f472b6",
        "episodes": ["EP37", "EP38", "EP39", "EP40", "EP41", "EP42", "EP43", "EP44"],
        "primary_models": ["Yoohee SSR"],
        "srpg_models": ["CHA_Yoohee_SSR_01"],
        "model_keywords": ["yoohee"],
        "iop_image_prefixes": ["Yoohee_Whole", "GFL2_Yoohee"],
        "local_image": ROOT / "assets" / "tdolls" / "gfl2_yoohee_full.webp",
        "voice_prefixes": ["Yoohee_Daily01_JP", "Yoohee_Daily01_CN", "Yoohee_Daily01", "K2_DIALOGUE1_JP", "K2_HELLO_JP"],
    },
    {
        "id": "cecilia",
        "name": "Cecilia (G36C)",
        "short": "Cecilia",
        "group": "gfl2_live2d",
        "doll_id": "gfl2_cecilia",
        "faction": "Elmo Defense",
        "faction_tag": "ELMO DEFENSE",
        "color": "#38bdf8",
        "episodes": ["EP37", "EP38", "EP39", "EP40", "EP41", "EP42", "EP43", "EP44"],
        "primary_models": ["Cecilia Playable", "Cecilia SSR", "Cecilia"],
        "srpg_models": ["CHA_Celia_01"],
        "model_keywords": ["cecilia", "celia"],
        "iop_image_prefixes": ["Cecilia_Whole", "GFL2_Cecilia", "Celia_Whole"],
        "local_image": ROOT / "assets" / "tdolls" / "gfl2_cecilia_full.webp",
        "voice_prefixes": ["Cecilia_Daily01_JP", "Cecilia_Daily01_CN", "Cecilia_Daily01", "G36C_DIALOGUE1_JP", "G36C_HELLO_JP"],
    },
    {
        "id": "daiyan",
        "name": "Daiyan (Type 95)",
        "short": "Daiyan",
        "group": "gfl2_live2d",
        "doll_id": "gfl2_daiyan",
        "faction": "Monsoon Squad",
        "faction_tag": "MONSOON SQUAD",
        "color": "#2fa87c",
        "episodes": ["EP37", "EP38", "EP39", "EP40", "EP41", "EP42", "EP43", "EP44"],
        "primary_models": ["Daiyan SSR"],
        "srpg_models": ["CHA_Daiyan_SSR_01"],
        "model_keywords": ["daiyan"],
        "iop_image_prefixes": ["Daiyan_Whole", "GFL2_Daiyan", "Daiyan.png"],
        "voice_prefixes": ["Daiyan_Daily01_JP", "Daiyan_Daily01_CN", "Daiyan_Daily01", "Type95_DIALOGUE1_JP"],
    },
    # --- 6 GFL1 / GUEST CHARACTERS ---
    {
        "id": "m590",
        "name": "M590",
        "short": "M590",
        "group": "gfl1_guest",
        "is_gfl1": True,
        "doll_id": "gfl1_m590",
        "faction": "Griffin Legacy",
        "faction_tag": "GRIFFIN LEGACY",
        "color": "#d97706",
        "episodes": ["EP37", "EP38", "EP39", "EP40", "EP41", "EP42", "EP43", "EP44"],
        "local_image": ROOT / "assets" / "tdolls" / "gfl1_m590_full.webp",
        "gfl1_iop_files": {
            "Whole": ["M590.png", "M590_Whole.png"],
            "D": ["M590_D.png", "M590_Whole_D.png"],
        },
        "voice_prefixes": ["M590_DIALOGUE1_JP", "M590_HELLO_JP", "M590_ACCEPT_JP", "M590_AGREE_JP"],
    },
    {
        "id": "negev",
        "name": "Negev",
        "short": "Negev",
        "group": "gfl1_guest",
        "is_gfl1": True,
        "doll_id": "doll_negev",
        "faction": "Griffin Legacy",
        "faction_tag": "GRIFFIN LEGACY",
        "color": "#ef4444",
        "episodes": ["EP37", "EP38", "EP39", "EP40", "EP41", "EP42", "EP43", "EP44"],
        "local_image": ROOT / "assets" / "tdolls" / "doll_negev_full.webp",
        "gfl1_iop_files": {
            "Whole": ["Negev.png", "Negev_Whole.png"],
            "D": ["Negev_D.png", "Negev_Whole_D.png"],
        },
        "voice_prefixes": [
            "NEGEV_DIALOGUE1_JP",
            "NEGEV_0_DIALOGUE1_JP",
            "Negev_DIALOGUE1_JP",
            "NEGEV_HELLO_JP",
            "Negev_HELLO_JP",
        ],
    },
    {
        "id": "ntw_20",
        "name": "NTW-20",
        "short": "NTW-20",
        "group": "gfl1_guest",
        "is_gfl1": True,
        "doll_id": "gfl1_ntw_20",
        "faction": "Griffin Legacy",
        "faction_tag": "GRIFFIN LEGACY",
        "color": "#d97706",
        "episodes": ["EP37", "EP38", "EP39", "EP40", "EP41", "EP42", "EP43", "EP44"],
        "local_image": ROOT / "assets" / "tdolls" / "gfl1_ntw_20_full.webp",
        "gfl1_iop_files": {
            "Whole": ["NTW-20.png", "NTW-20_Whole.png"],
            "D": ["NTW-20_D.png", "NTW-20_Whole_D.png"],
        },
        "voice_prefixes": [
            "NTW-20_DIALOGUE1_JP",
            "NTW20_DIALOGUE1_JP",
            "NTW_20_DIALOGUE1_JP",
            "NTW-20_HELLO_JP",
            "NTW20_HELLO_JP",
            "NTW-20_ACCEPT_JP",
            "NTW20_ACCEPT_JP",
        ],
    },
    {
        "id": "m4a1",
        "name": "M4A1",
        "short": "M4A1",
        "group": "gfl1_guest",
        "is_gfl1": True,
        "doll_id": "gfl1_m4a1",
        "faction": "AR Team",
        "faction_tag": "AR TEAM",
        "color": "#4ea8de",
        "episodes": ["EP37", "EP38", "EP39", "EP40", "EP41", "EP42", "EP43", "EP44"],
        "local_image": ROOT / "assets" / "tdolls" / "gfl1_m4a1_full.webp",
        "gfl1_iop_files": {
            "Whole": ["M4A1.png", "M4A1_Whole.png"],
            "D": ["M4A1_D.png", "M4A1_Whole_D.png"],
        },
        "voice_prefixes": ["M4A1_DIALOGUE1_JP", "M4A1Mod_DIALOGUE1_JP", "M4A1_HELLO_JP", "M4A1Mod_HELLO_JP"],
    },
    {
        "id": "ots14s",
        "name": "OTs-14s (Black Groza)",
        "short": "OTs-14s",
        "group": "gfl1_guest",
        # Dark-outfit OTs-14s has dedicated Black Groza Live2D on 0x795e69d8 / srpg-kr;
        # automatically falls back to her dark hooded OTs-14_(GFL2)_Whole.png if unavailable!
        "is_gfl1": False,
        "doll_id": "gfl2_ots14s",
        "faction": "Elmo / Dark Ops",
        "faction_tag": "BLACK GROZA · OTs-14s",
        "color": "#94a3b8",
        "episodes": ["EP37", "EP38", "EP39", "EP40", "EP41", "EP42", "EP43", "EP44"],
        "primary_models": ["Black Groza Playable", "Black Groza", "Black Groza Combat"],
        "srpg_models": ["CHA_OTs-14_01", "CHA_BlackGroza_NPC_01", "CHA_OTs-14_02"],
        "model_keywords": ["black groza", "blackgroza", "ots-14_01", "ots-14_02"],
        "exclude_keywords": ["wedding", "groza sr", "groza r", "rest", "paradeus", "dress", "gf1"],
        "id_excludes": ["groza sr", "groza r", "groza rest", "groza mask"],
        "iop_image_prefixes": ["OTs-14_(GFL2)_Whole", "OTs-14_Whole"],
        "local_image": ROOT / "assets" / "tdolls" / "gfl2_ots14s_full.webp",
        "voice_prefixes": ["OTs-14_Daily01_JP", "OTs-14_Daily01_CN", "OTs-14_Daily01", "Groza_Daily02_JP"],
    },
    {
        "id": "doro",
        "name": "Doro",
        "short": "Doro",
        "group": "gfl1_guest",
        "is_gfl1": True,
        "is_chibi": True,
        "doll_id": "doll_doro",
        "faction": "Special Guest",
        "faction_tag": "SPECIAL GUEST · NIKKE",
        "color": "#f472b6",
        "episodes": ["EP37", "EP38", "EP39", "EP40", "EP41", "EP42", "EP43", "EP44"],
        "local_image": ROOT / "assets" / "chibis" / "doll_doro.webp",
        "gfl1_iop_files": {},
        "voice_prefixes": [],
        "local_daily": ROOT / "assets" / "sfx" / "nikke_dorothy_voice.mp3",
        "local_daily_backup": ROOT / "assets" / "sfx" / "dorothy" / "lobby_tap.mp3",
    },
]

CHAR_BY_ID: Dict[str, Dict[str, Any]] = {c["id"]: c for c in BATCH2_CHARACTERS}


# ==============================================================================
# HELPERS: CHIBI FRAMING, NUANCE KEYS, PASTE_Y MEASUREMENT, MODEL AUDIT
# ==============================================================================
def filter_discovered_models_batch2(all_names: List[str], char_cfg: Dict[str, Any]) -> List[str]:
    """Return all models belonging to this Batch 2 character on a site (respecting id_excludes)."""
    kws = [k.lower() for k in char_cfg.get("model_keywords", [char_cfg["id"]])]
    id_excludes = [ex.lower() for ex in char_cfg.get("id_excludes", [])]
    found = []
    for name in all_names:
        low = name.lower()
        if any(k in low for k in kws) and not any(ex in low for ex in id_excludes):
            found.append(name)
    return sorted(set(found))


def postprocess_chibi(
    raw_im: Image.Image,
    target_height: int = TARGET_HEIGHT,
    visible_height: int = 540,
) -> Tuple[Image.Image, Dict[str, float]]:
    """
    Preserve an entire chibi/mascot sprite (e.g. Doro) intact without waist-up slicing,
    placing it cleanly on the bottom-center of an 820px transparent RGBA canvas.
    """
    im = raw_im.convert("RGBA")
    alpha = im.getchannel("A")
    clean_alpha = alpha.point(lambda a: 0 if a < 8 else a)
    bbox = clean_alpha.getbbox()
    if not bbox:
        raise ValueError("Chibi image is completely transparent!")

    x0, y0, x1, y1 = bbox
    cropped = im.crop(bbox)
    cw, ch = cropped.size

    scale = float(visible_height) / float(max(1, ch))
    nw = max(1, int(round(cw * scale)))
    nh = max(1, int(round(ch * scale)))

    pad_x = 16
    out_w = nw + pad_x * 2
    paste_x = pad_x
    paste_y = max(0, target_height - nh)

    resized = cropped.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (out_w, target_height), (0, 0, 0, 0))
    canvas.paste(resized, (paste_x, paste_y), resized)

    face_y_px = paste_y + nh * 0.42
    params: Dict[str, float] = {
        "crop_x0": x0,
        "crop_y0": y0,
        "crop_x1": x1,
        "crop_y1": y1,
        "scale": scale,
        "out_w": out_w,
        "paste_x": paste_x,
        "paste_y": paste_y,
        "face_y_pct": round((face_y_px / float(target_height)) * 100.0, 1),
        "face_h_px": round(nh * 0.45, 1),
        "shoulder_w_px": round(nw * 0.72, 1),
        "recommended_scale": 1.15,
        "recommended_offset_y": 42,
    }
    return canvas, params


def measure_alpha_paste_y(img_path: Path) -> Optional[int]:
    """Measure opaque top pixel `y0` (equivalent to `paste_y` on 820px bottom-flush canvases)."""
    if not img_path.exists():
        return None
    try:
        with Image.open(img_path) as im:
            rgba = im.convert("RGBA")
            alpha = rgba.getchannel("A").point(lambda a: 0 if a < 8 else a)
            bbox = alpha.getbbox()
            if bbox:
                return int(bbox[1])
    except Exception:
        return None
    return None


def extract_nuance_key_v2(filename: str, raw_expression: str = "") -> str:
    """
    Extended nuance extractor supporting hyphenated IDs (OTs-14, Mosin-Nagant)
    and SR/SSR/Playable qualifiers (e.g. EMO_Groza_SR_Smile_01 -> 'smile').
    """
    stem = Path(filename).stem
    if stem == "Whole":
        return "whole"
    if stem == "D":
        return "damaged"
    if stem == "IOP_Fallback_Portrait":
        return "whole"

    m = re.match(
        r"^(?:EMO|CHA)_[A-Za-z0-9-]+(?:_(?:NPC|Rest|N|R|SR|SSR|Playable|01|02))?_([A-Za-z0-9]+)(?:_(\d+))?$",
        stem,
    )
    if m:
        word = m.group(1).lower()
        num = m.group(2)
        word = ias.NUANCE_NORMALIZATION.get(word, word)
        if num and num != "01":
            return f"{word}_{num}"
        return word

    return ias.extract_nuance_key(filename, raw_expression)


def crawl_chibi_character(
    char_cfg: Dict[str, Any],
    char_dir: Path,
    skip_existing: bool,
) -> Tuple[List[Dict[str, Any]], Optional[Dict[str, float]], str]:
    """Process a transparent chibi/mascot character (e.g. Doro) intact onto an 820px canvas."""
    char_dir.mkdir(parents=True, exist_ok=True)
    filename = "Whole.webp"
    out_path = char_dir / filename

    if skip_existing and out_path.exists() and out_path.stat().st_size > 256:
        with Image.open(out_path) as im:
            ew, eh = im.size
        py = measure_alpha_paste_y(out_path) or 280
        params = {
            "paste_y": py,
            "face_y_pct": round(((py + (eh - py) * 0.42) / max(1, eh)) * 100.0, 1),
            "face_h_px": 240.0,
            "shoulder_w_px": float(ew),
            "recommended_scale": 1.15,
            "recommended_offset_y": 42,
        }
        print(f"  [CHIBI SKIP] {char_cfg['id']}/{filename} (paste_y={py})")
        return (
            [
                {
                    "id": "Whole",
                    "kind": "chibi_art",
                    "filename": filename,
                    "file": out_path.relative_to(ROOT).as_posix(),
                    "raw_expression": f"{char_cfg['name']}_Whole",
                    "suggested_tag": "neutral",
                    "source": "local_chibi",
                    "model_id": char_cfg["doll_id"],
                    "width": ew,
                    "height": eh,
                    "size_kb": round(out_path.stat().st_size / 1024.0, 1),
                    "face_y_pct": params["face_y_pct"],
                }
            ],
            params,
            "",
        )

    local_img = char_cfg.get("local_image")
    if not local_img or not Path(local_img).exists():
        return [], None, f"Local chibi image missing: {local_img}"

    raw_img = Image.open(local_img).convert("RGBA")
    out_img, used_params = postprocess_chibi(raw_img, target_height=TARGET_HEIGHT, visible_height=540)
    out_img.save(out_path, "WEBP", quality=WEBP_QUALITY, method=4)
    size_kb = round(out_path.stat().st_size / 1024.0, 1)
    sp = {
        "id": "Whole",
        "kind": "chibi_art",
        "filename": filename,
        "file": out_path.relative_to(ROOT).as_posix(),
        "raw_expression": f"{char_cfg['name']}_Whole",
        "suggested_tag": "neutral",
        "source": "local_chibi",
        "model_id": char_cfg["doll_id"],
        "source_detail": Path(local_img).relative_to(ROOT).as_posix(),
        "width": out_img.width,
        "height": out_img.height,
        "size_kb": size_kb,
        "face_y_pct": used_params["face_y_pct"],
    }
    print(
        f"  [CHIBI OK] {char_cfg['id']}/{filename} ({out_img.width}x{out_img.height}, "
        f"{size_kb} KB, paste_y={used_params['paste_y']})"
    )
    return [sp], used_params, ""


def sync_batch2_voices(
    selected_chars: List[Dict[str, Any]],
    skip_existing: bool = True,
    force_voices: bool = False,
) -> Dict[str, Dict[str, Any]]:
    """Download/convert Daily 01 / Dialogue 1 voices -> 96kbps MP3 for Safari iPhone."""
    VOICE_DIR.mkdir(parents=True, exist_ok=True)
    ffmpeg_exe = cmc.find_ffmpeg_exe()
    if ffmpeg_exe:
        print(f"[audio] Using ffmpeg: {ffmpeg_exe}")
    else:
        print("[audio WARN] ffmpeg not found (install ffmpeg or `pip install imageio-ffmpeg`).")

    results: Dict[str, Dict[str, Any]] = {}
    if VOICE_MANIFEST_PATH.exists():
        try:
            results = json.loads(VOICE_MANIFEST_PATH.read_text(encoding="utf-8"))
        except Exception:
            results = {}

    for cfg in selected_chars:
        cid = cfg["id"]
        dst_mp3 = VOICE_DIR / f"{cid}_daily01.mp3"

        if dst_mp3.exists() and dst_mp3.stat().st_size > 1024 and not force_voices and skip_existing:
            rel = dst_mp3.relative_to(ROOT).as_posix()
            results.setdefault(
                cid,
                {"file": rel, "source": "existing_mp3", "size_kb": round(dst_mp3.stat().st_size / 1024.0, 1)},
            )
            print(f"[VOICE SKIP]    {cid:14s} -> {rel}")
            continue

        fname, audio_url = cmc.find_iop_daily_audio(cfg.get("voice_prefixes", []))
        if audio_url and fname:
            try:
                req = urllib.request.Request(audio_url, headers=cmc.HEADERS)
                raw = urllib.request.urlopen(req, timeout=25).read()
                ext = Path(fname).suffix.lower() or ".ogg"
                with tempfile.NamedTemporaryFile(delete=False, suffix=ext) as tf:
                    tf.write(raw)
                    tmp_in = Path(tf.name)
                try:
                    ok = cmc.convert_to_mp3(tmp_in, dst_mp3, ffmpeg_exe)
                finally:
                    tmp_in.unlink(missing_ok=True)
                if ok:
                    rel = dst_mp3.relative_to(ROOT).as_posix()
                    kb = round(dst_mp3.stat().st_size / 1024.0, 1)
                    results[cid] = {"file": rel, "source": fname, "size_kb": kb}
                    print(f"[VOICE OK]      {cid:14s} -> {rel} ({kb} KB, {fname})")
                    continue
            except Exception as exc:
                print(f"  [voice warn] Download failed for {cid} ({audio_url}): {exc}")

        # Local voice fallback (e.g. Doro)
        converted_local = False
        for key in ("local_daily", "local_daily_backup"):
            local_daily = cfg.get(key)
            if local_daily and Path(local_daily).exists():
                src = Path(local_daily)
                if cmc.convert_to_mp3(src, dst_mp3, ffmpeg_exe):
                    rel = dst_mp3.relative_to(ROOT).as_posix()
                    kb = round(dst_mp3.stat().st_size / 1024.0, 1)
                    results[cid] = {"file": rel, "source": f"local:{src.name}", "size_kb": kb}
                    print(f"[VOICE LOCAL]   {cid:14s} -> {rel} ({kb} KB, {src.name})")
                    converted_local = True
                    break
        if not converted_local:
            print(f"[VOICE MISS]    {cid}")

    VOICE_MANIFEST_PATH.write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[audio] Saved voice manifest -> {VOICE_MANIFEST_PATH.relative_to(ROOT).as_posix()} ({len(results)} entries)")
    return results


# ==============================================================================
# CATALOG SAVE + AUTO-COPY TO assets/vn_sprites/<char_id>/ + manifest_vn_all.json
# ==============================================================================
def load_existing_batch2_catalog() -> Dict[str, Dict[str, Any]]:
    if not BATCH2_CATALOG_PATH.exists():
        return {}
    try:
        data = json.loads(BATCH2_CATALOG_PATH.read_text(encoding="utf-8"))
        return {c["id"]: c for c in data.get("characters", []) if c.get("id")}
    except Exception:
        return {}


def resolve_entry_paste_y(entry: Dict[str, Any], fallback_path: Optional[Path] = None) -> Optional[int]:
    """Always extract or measure integer `paste_y` from `crop_lock` or the neutral `.webp`."""
    if isinstance(entry.get("paste_y"), (int, float)):
        return int(round(entry["paste_y"]))
    cl = entry.get("crop_lock")
    if isinstance(cl, dict) and isinstance(cl.get("paste_y"), (int, float)):
        return int(round(cl["paste_y"]))
    if fallback_path is not None:
        return measure_alpha_paste_y(fallback_path)
    sprites = entry.get("sprites")
    if isinstance(sprites, list) and sprites:
        rel = sprites[0].get("file")
        if rel:
            return measure_alpha_paste_y(ROOT / rel)
    elif isinstance(sprites, dict):
        rel = sprites.get("neutral") or next(iter(sprites.values()), None)
        if rel:
            return measure_alpha_paste_y(ROOT / rel)
    return None


def save_batch2_catalog(
    char_entries_by_id: Dict[str, Dict[str, Any]],
    voice_results: Dict[str, Dict[str, Any]],
) -> Dict[str, Any]:
    """Write `assets/vn_sprites_catalog/catalog_batch2.json` and `manifest_batch2.json`."""
    CATALOG_DIR.mkdir(parents=True, exist_ok=True)
    ordered_chars: List[Dict[str, Any]] = []
    missing_live2d: List[Dict[str, Any]] = []
    summary = {
        "total_characters": len(BATCH2_CHARACTERS),
        "crawled_characters": 0,
        "live2d_characters": 0,
        "gfl1_guest_characters": 0,
        "fallback_characters": 0,
        "pending_characters": 0,
        "total_sprites": 0,
        "voices_mp3_ready": 0,
    }

    for cfg in BATCH2_CHARACTERS:
        cid = cfg["id"]
        entry = char_entries_by_id.get(cid)
        voice_rel = cmc.resolve_voice_path(cid, voice_results)
        if voice_rel and voice_rel.endswith(".mp3"):
            summary["voices_mp3_ready"] += 1

        if entry is None:
            entry = {
                "id": cid,
                "name": cfg["name"],
                "short": cfg["short"],
                "group": cfg["group"],
                "doll_id": cfg["doll_id"],
                "faction": cfg["faction"],
                "faction_tag": cfg["faction_tag"],
                "color": cfg["color"],
                "episodes": cfg["episodes"],
                "voice_daily": voice_rel,
                "status": "pending",
                "live2d_found": False,
                "source": "pending",
                "model_id": "",
                "discovered_models": {},
                "face_diff_check": {},
                "fallback_reason": "",
                "recommended_scale": 1.0,
                "recommended_offset_y": 0,
                "paste_y": None,
                "crop_lock": None,
                "sprites": [],
            }
            summary["pending_characters"] += 1
        else:
            entry = dict(entry)
            entry["voice_daily"] = voice_rel
            entry["group"] = cfg["group"]
            entry["short"] = cfg["short"]
            entry["faction"] = cfg["faction"]
            entry["faction_tag"] = cfg["faction_tag"]
            entry["color"] = cfg["color"]
            entry["episodes"] = cfg["episodes"]
            py = resolve_entry_paste_y(entry)
            if py is not None:
                entry["paste_y"] = py
                if isinstance(entry.get("crop_lock"), dict):
                    entry["crop_lock"]["paste_y"] = py
                else:
                    entry["crop_lock"] = {"paste_y": py}

            if entry.get("sprites"):
                summary["crawled_characters"] += 1
                if entry.get("live2d_found"):
                    summary["live2d_characters"] += 1
                elif cfg.get("is_gfl1"):
                    summary["gfl1_guest_characters"] += 1
                else:
                    summary["fallback_characters"] += 1
                    missing_live2d.append(
                        {
                            "id": cid,
                            "name": cfg["name"],
                            "checked_sources": [cmc.PRIMARY_URL, cmc.BACKUP_URL],
                            "fallback_source": entry.get("source"),
                            "fallback_reason": entry.get("fallback_reason")
                            or "No valid Live2D model on 0x795e69d8 or srpg-kr",
                            "sprites": [s["file"] for s in entry["sprites"]],
                        }
                    )
            else:
                summary["pending_characters"] += 1

            summary["total_sprites"] += len(entry.get("sprites", []))

        ordered_chars.append(entry)

    now_str = time.strftime("%Y-%m-%d %H:%M:%S")
    catalog_doc = {
        "version": 2,
        "batch": "gunfact_batch2",
        "generated_at": now_str,
        "target_height_px": TARGET_HEIGHT,
        "target_face_ratio": FACE_TARGET_RATIO,
        "webp_quality": WEBP_QUALITY,
        "sources": {"primary": cmc.PRIMARY_URL, "backup": cmc.BACKUP_URL},
        "summary": summary,
        "characters": ordered_chars,
    }
    BATCH2_CATALOG_PATH.write_text(json.dumps(catalog_doc, ensure_ascii=False, indent=2), encoding="utf-8")

    manifest_doc = {
        "version": 2,
        "batch": "gunfact_batch2",
        "generated_at": now_str,
        "catalog_file": BATCH2_CATALOG_PATH.relative_to(ROOT).as_posix(),
        "sources": {"primary": cmc.PRIMARY_URL, "backup": cmc.BACKUP_URL},
        "summary": summary,
        "missing_live2d": missing_live2d,
        "characters": [
            {
                "id": c["id"],
                "name": c["name"],
                "group": c["group"],
                "status": c.get("status", "ok"),
                "live2d_found": c.get("live2d_found", False),
                "source": c.get("source"),
                "model_id": c.get("model_id"),
                "discovered_models": c.get("discovered_models", {}),
                "sprite_count": len(c.get("sprites", [])),
                "face_diff_check": c.get("face_diff_check", {}),
                "voice_daily": c.get("voice_daily"),
                "paste_y": c.get("paste_y"),
                "recommended_scale": c.get("recommended_scale", 1.0),
                "recommended_offset_y": c.get("recommended_offset_y", 0),
                "fallback_reason": c.get("fallback_reason", ""),
            }
            for c in ordered_chars
        ],
    }
    BATCH2_MANIFEST_PATH.write_text(json.dumps(manifest_doc, ensure_ascii=False, indent=2), encoding="utf-8")
    return catalog_doc


def copy_sprites_and_export_manifest_all(catalog_doc: Dict[str, Any]) -> Dict[str, Any]:
    """
    1. Clean-copy all crawled Batch 2 `.webp` sprites -> `assets/vn_sprites/<char_id>/`.
    2. Merge Batch 1 (`manifest_melee.json` + Batch 1 `crop_lock`/`paste_y`) and Batch 2
       into `assets/vn_sprites/manifest_vn_all.json` with `paste_y` and `crop_lock` stored
       on every character for `tools/docx_to_vn.py` head-shoulder auto-calibration.
    """
    VN_SPRITES_DIR.mkdir(parents=True, exist_ok=True)
    merged_characters: Dict[str, Dict[str, Any]] = {}

    # Load Batch 1 crop_lock lookup so Batch 1 entries also carry paste_y in manifest_vn_all.json
    batch1_crop_locks: Dict[str, Dict[str, Any]] = {}
    if BATCH1_CATALOG_PATH.exists():
        try:
            b1_cat = json.loads(BATCH1_CATALOG_PATH.read_text(encoding="utf-8"))
            for c in b1_cat.get("characters", []):
                if c.get("id") and isinstance(c.get("crop_lock"), dict):
                    batch1_crop_locks[c["id"]] = c["crop_lock"]
        except Exception:
            pass

    # 1. Seed with all existing Batch 1 characters from manifest_melee.json
    if MELEE_MANIFEST_PATH.exists():
        try:
            mf1 = json.loads(MELEE_MANIFEST_PATH.read_text(encoding="utf-8"))
            chars1 = mf1.get("characters", {})
            if isinstance(chars1, dict):
                for cid, cdata in chars1.items():
                    if not isinstance(cdata, dict):
                        continue
                    entry = json.loads(json.dumps(cdata))
                    if cid in batch1_crop_locks and not entry.get("crop_lock"):
                        entry["crop_lock"] = batch1_crop_locks[cid]
                    py = resolve_entry_paste_y(entry)
                    if py is not None:
                        entry["paste_y"] = py
                        if not isinstance(entry.get("crop_lock"), dict):
                            entry["crop_lock"] = {"paste_y": py}
                        else:
                            entry["crop_lock"].setdefault("paste_y", py)
                    merged_characters[cid] = entry
        except Exception as exc:
            print(f"[export warn] Could not read {MELEE_MANIFEST_PATH.name}: {exc}")

    # 2. Clean-copy Batch 2 sprites -> assets/vn_sprites/<char_id>/ & build normalized entries
    batch2_copied_files = 0
    batch2_exported_chars = 0
    missing_sources: List[str] = []

    for ch in catalog_doc.get("characters", []):
        cid = ch["id"]
        sprites_list = ch.get("sprites") or []
        if not sprites_list:
            continue

        ch_out_dir = VN_SPRITES_DIR / cid
        # Clean stale .webp files in assets/vn_sprites/<char_id>/ before copying fresh Batch 2 sprites
        if ch_out_dir.exists():
            for old_f in list(ch_out_dir.glob("*.webp")):
                try:
                    old_f.unlink()
                except PermissionError:
                    pass
        ch_out_dir.mkdir(parents=True, exist_ok=True)

        sprite_records: List[Tuple[str, str, str, Optional[str]]] = []
        sprite_files_meta: Dict[str, Dict[str, Any]] = {}
        first_dst_path: Optional[Path] = None

        for sp in sprites_list:
            filename = sp["filename"]
            src_rel = sp.get("file") or f"assets/vn_sprites_catalog/{cid}/{filename}"
            src_path = ROOT / src_rel
            if not src_path.exists():
                src_path = CATALOG_DIR / cid / filename
            if not src_path.exists():
                missing_sources.append(f"{cid}/{filename}")
                print(f"  [EXPORT MISS] {cid}/{filename}")
                continue

            dst_path = ch_out_dir / filename
            shutil.copy2(src_path, dst_path)
            if first_dst_path is None:
                first_dst_path = dst_path
            batch2_copied_files += 1

            rel_dst = dst_path.relative_to(ROOT).as_posix()
            nuance_key = extract_nuance_key_v2(filename, sp.get("raw_expression", ""))
            base_token = re.sub(r"_\d+$", "", nuance_key)
            suggested_tag = sp.get("suggested_tag")
            sprite_records.append((nuance_key, base_token, rel_dst, suggested_tag))

            sprite_files_meta[filename] = {
                "file": rel_dst,
                "nuance": nuance_key,
                "raw_expression": sp.get("raw_expression") or Path(filename).stem,
                "suggested_tag": suggested_tag,
                "source": sp.get("source") or ch.get("source") or "batch2",
                "model_id": sp.get("model_id") or ch.get("model_id") or "",
                "width": sp.get("width"),
                "height": sp.get("height"),
                "face_y_pct": sp.get("face_y_pct"),
                "size_kb": sp.get("size_kb"),
            }

        if not sprite_records:
            continue

        sprites_map = ias.build_sprite_tag_map(sprite_records)
        voice_daily = ias.resolve_voice_mp3(cid, ch)

        crop_lock = dict(ch["crop_lock"]) if isinstance(ch.get("crop_lock"), dict) else {}
        paste_y = resolve_entry_paste_y(ch, fallback_path=first_dst_path)
        if paste_y is not None:
            crop_lock["paste_y"] = paste_y

        # Auto-calibrate canon head-shoulder scale from paste_y (matches tools/docx_to_vn.py)
        tgt_h, canon_off_y = CANON_HEIGHT_TARGETS.get(cid, (740, 10))
        if isinstance(paste_y, (int, float)):
            vis_h = max(480, TARGET_HEIGHT - paste_y)
            scale_val = round(max(0.88, min(1.25, tgt_h / vis_h)), 2)
            offset_y_val = canon_off_y
        else:
            scale_val = round(float(ch.get("recommended_scale", 0.98)), 2)
            offset_y_val = int(round(float(ch.get("recommended_offset_y", canon_off_y))))

        merged_characters[cid] = {
            "id": cid,
            "name": ch.get("name", cid),
            "short": ch.get("short", cid.title()),
            "group": ch.get("group", "gfl2_live2d"),
            "doll_id": ch.get("doll_id", ""),
            "faction": ch.get("faction", "Elmo"),
            "faction_tag": ch.get("faction_tag", "ELMO ARMORY"),
            "color": ch.get("color", "#f07c24"),
            "episodes": ch.get("episodes", []),
            "source": ch.get("source", ""),
            "model_id": ch.get("model_id", ""),
            "paste_y": paste_y,
            "crop_lock": crop_lock or None,
            "scale": scale_val,
            "offsetY": offset_y_val,
            "origin": "bottom center",
            "voice_daily": voice_daily,
            "sprites": sprites_map,
            "sprite_files": sprite_files_meta,
        }
        batch2_exported_chars += 1
        print(
            f"[EXPORT] {cid:14s} | files={len(sprite_records):2d} | tags={len(sprites_map):2d} "
            f"| paste_y={str(paste_y):>3s} | scale={scale_val:.2f} offY={offset_y_val:+3d} "
            f"| voice={'MP3' if (voice_daily or '').endswith('.mp3') else 'NONE'}"
        )

    total_unique_files = sum(len(c.get("sprite_files", {})) for c in merged_characters.values())
    total_tag_mappings = sum(len(c.get("sprites", {})) for c in merged_characters.values())
    voices_ready = sum(
        1 for c in merged_characters.values() if str(c.get("voice_daily") or "").endswith(".mp3")
    )
    paste_y_ready = sum(1 for c in merged_characters.values() if isinstance(c.get("paste_y"), (int, float)))

    manifest_all = {
        "version": 3,
        "series": "Elmo Armory VN All (Melee M1-M7 + Gun Fact Batch 2)",
        "generated_at": time.strftime("%Y-%m-%d %H:%M:%S"),
        "target_height_px": TARGET_HEIGHT,
        "target_face_ratio": FACE_TARGET_RATIO,
        "sources": {
            "batch1_manifest": MELEE_MANIFEST_PATH.relative_to(ROOT).as_posix(),
            "batch2_catalog": BATCH2_CATALOG_PATH.relative_to(ROOT).as_posix(),
        },
        "summary": {
            "characters_count": len(merged_characters),
            "batch2_exported_characters": batch2_exported_chars,
            "batch2_copied_files": batch2_copied_files,
            "unique_files_count": total_unique_files,
            "total_tag_mappings": total_tag_mappings,
            "paste_y_ready_count": paste_y_ready,
            "voices_mp3_ready": voices_ready,
            "missing_sources_count": len(missing_sources),
        },
        "missing_sources": missing_sources,
        "characters": merged_characters,
    }

    ALL_MANIFEST_PATH.write_text(json.dumps(manifest_all, ensure_ascii=False, indent=2), encoding="utf-8")
    print(
        f"\n[MANIFEST ALL] Wrote {ALL_MANIFEST_PATH.relative_to(ROOT).as_posix()} "
        f"({len(merged_characters)} chars total, {batch2_exported_chars} Batch 2 exported, "
        f"{batch2_copied_files} Batch 2 .webp copied, paste_y={paste_y_ready}/{len(merged_characters)}, "
        f"MP3 voices={voices_ready}/{len(merged_characters)})"
    )
    return manifest_all


# ==============================================================================
# MAIN ORCHESTRATION
# ==============================================================================
def main() -> None:
    parser = argparse.ArgumentParser(
        description=(
            "Crawl Batch 2 VN characters (21 GFL2 Live2D + 6 GFL1/Guest), download Daily 01 MP3 voices, "
            "copy .webp sprites to assets/vn_sprites/<char_id>/, and export assets/vn_sprites/manifest_vn_all.json."
        )
    )
    parser.add_argument(
        "--only",
        help="Comma-separated character IDs to crawl (e.g. groza,makiatto,doro)",
    )
    parser.add_argument(
        "--force",
        action="store_true",
        help="Wipe existing sprites of selected characters and re-capture cleanly (ignores --skip-existing)",
    )
    parser.add_argument(
        "--skip-existing",
        action="store_true",
        help="Skip characters whose cached catalog sprites are already valid (auto-invalidates broken or skin captures)",
    )
    parser.add_argument("--skip-voices", action="store_true", help="Skip Daily 01 audio download/conversion")
    parser.add_argument("--force-voices", action="store_true", help="Re-download and re-encode voices even if MP3 exists")
    parser.add_argument("--skip-sprites", action="store_true", help="Skip Live2D/GFL1 image capture")
    parser.add_argument(
        "--export-only",
        action="store_true",
        help="Only copy existing catalog_batch2 sprites to assets/vn_sprites/ and rebuild manifest_vn_all.json",
    )
    args = parser.parse_args()

    only_ids = {x.strip().lower() for x in args.only.split(",") if x.strip()} if args.only else None
    if only_ids:
        unknown = sorted(only_ids - set(CHAR_BY_ID.keys()))
        if unknown:
            raise SystemExit(f"Unknown character IDs in --only: {', '.join(unknown)}")
        selected_chars = [c for c in BATCH2_CHARACTERS if c["id"] in only_ids]
    else:
        selected_chars = list(BATCH2_CHARACTERS)

    effective_skip = bool(args.skip_existing and not args.force)
    should_wipe_old = bool(args.force or (only_ids is not None and not effective_skip))

    CATALOG_DIR.mkdir(parents=True, exist_ok=True)
    existing_catalog = load_existing_batch2_catalog()

    if args.export_only:
        voice_results: Dict[str, Dict[str, Any]] = {}
        if VOICE_MANIFEST_PATH.exists():
            try:
                voice_results = json.loads(VOICE_MANIFEST_PATH.read_text(encoding="utf-8"))
            except Exception:
                voice_results = {}
        catalog_doc = save_batch2_catalog(existing_catalog, voice_results)
        copy_sprites_and_export_manifest_all(catalog_doc)
        return

    print(f"[plan] Batch 2 selected   : {len(selected_chars)}/{len(BATCH2_CHARACTERS)}")
    print(f"[plan] Primary Live2D     : {cmc.PRIMARY_URL}")
    print(f"[plan] Backup Live2D      : {cmc.BACKUP_URL}")
    print(f"[plan] Skip valid cached  : {effective_skip} | Force clean: {should_wipe_old}")

    # Step 1: Daily 01 / Dialogue 1 voices -> 96kbps MP3 (Safari iPhone compatible)
    voice_results = {}
    if not args.skip_voices:
        voice_results = sync_batch2_voices(
            selected_chars,
            skip_existing=not args.force_voices,
            force_voices=args.force_voices,
        )
    elif VOICE_MANIFEST_PATH.exists():
        try:
            voice_results = json.loads(VOICE_MANIFEST_PATH.read_text(encoding="utf-8"))
        except Exception:
            voice_results = {}

    if args.skip_sprites:
        catalog_doc = save_batch2_catalog(existing_catalog, voice_results)
        copy_sprites_and_export_manifest_all(catalog_doc)
        return

    # Step 2: Sprites (0x795e69d8 primary -> srpg-kr backup -> IOP/local fallback; GFL1 & Chibi static)
    iop_fallbacks = cmc.load_iop_fallbacks()

    chars_needing_live2d = [
        c
        for c in selected_chars
        if not c.get("is_gfl1")
        and not (effective_skip and cmc.is_character_valid_cached(existing_catalog.get(c["id"]), c))
    ]

    pw_cm = None
    browser = None
    ctx = None
    ox_page = None
    srpg_page = None
    ox_model_count = 0
    srpg_model_count = 0
    ox_all_models_cache: Optional[List[str]] = None
    srpg_all_models_cache: Optional[List[str]] = None

    def reset_ox_page():
        nonlocal ox_page, ox_model_count
        if ox_page is not None:
            try:
                ox_page.close()
            except Exception:
                pass
            ox_page = None
        ox_model_count = 0

    def reset_srpg_page():
        nonlocal srpg_page, srpg_model_count
        if srpg_page is not None:
            try:
                srpg_page.close()
            except Exception:
                pass
            srpg_page = None
        srpg_model_count = 0

    def ensure_ox():
        nonlocal ox_page, ox_model_count, ox_all_models_cache
        if ox_page is not None and ox_model_count >= 8:
            reset_ox_page()
        if ox_page is None:
            ox_page = ctx.new_page()
            ox_page.add_init_script(cmc.WEBGL_INIT_SCRIPT)
            print(f"[0x] Loading {cmc.PRIMARY_URL} ...")
            ox_page.goto(cmc.PRIMARY_URL, wait_until="domcontentloaded", timeout=50000)
            ox_page.wait_for_selector("button", timeout=25000)
            ox_page.wait_for_timeout(1500)
            if ox_all_models_cache is None:
                ox_all_models_cache = cmc.list_0x_all_models(ox_page)
        ox_page.bring_to_front()
        ox_model_count += 1
        return ox_page

    def ensure_srpg():
        nonlocal srpg_page, srpg_model_count, srpg_all_models_cache
        if srpg_page is not None and srpg_model_count >= 8:
            reset_srpg_page()
        if srpg_page is None:
            srpg_page = ctx.new_page()
            srpg_page.add_init_script(cmc.WEBGL_INIT_SCRIPT)
            print(f"[srpg] Loading {cmc.BACKUP_URL} ...")
            srpg_page.goto(cmc.BACKUP_URL, wait_until="domcontentloaded", timeout=50000)
            srpg_page.wait_for_selector(".l2d-group-toggle, button.l2d-model-option", timeout=25000)
            srpg_page.wait_for_timeout(1500)
            if srpg_all_models_cache is None:
                srpg_all_models_cache = cmc.list_srpg_all_models(srpg_page)
        srpg_page.bring_to_front()
        srpg_model_count += 1
        return srpg_page

    try:
        if chars_needing_live2d:
            from playwright.sync_api import sync_playwright

            pw_cm = sync_playwright()
            p = pw_cm.__enter__()
            browser = cmc.launch_browser(p)
            ctx = browser.new_context(viewport={"width": 1600, "height": 1600}, device_scale_factor=1)
            # Load rosters once for audit, then close idle srpg tab so only 1 WebGL context uses CPU
            ensure_srpg()
            reset_srpg_page()
            ensure_ox()
            ox_model_count = 0
            srpg_model_count = 0

        for char_cfg in selected_chars:
            cid = char_cfg["id"]
            prev_entry = existing_catalog.get(cid)
            if effective_skip and cmc.is_character_valid_cached(prev_entry, char_cfg):
                print(
                    f"[SKIP] {cid:14s} (valid cached: {prev_entry.get('model_id')} · "
                    f"{len(prev_entry.get('sprites', []))} expressions)"
                )
                continue

            print(f"\n=== [{cid}] {char_cfg['name']} ===")
            char_dir = CATALOG_DIR / cid

            if should_wipe_old or not cmc.is_character_valid_cached(prev_entry, char_cfg):
                cmc.clean_character_dir(char_dir)

            # --- Chibi guest branch (e.g. Doro) ---
            if char_cfg.get("is_chibi"):
                sprites_out, primary_params, note = crawl_chibi_character(
                    char_cfg, char_dir, skip_existing=effective_skip
                )
                paste_y = int(round(primary_params["paste_y"])) if primary_params and "paste_y" in primary_params else None
                existing_catalog[cid] = {
                    "id": cid,
                    "name": char_cfg["name"],
                    "short": char_cfg["short"],
                    "group": char_cfg["group"],
                    "doll_id": char_cfg["doll_id"],
                    "faction": char_cfg["faction"],
                    "faction_tag": char_cfg["faction_tag"],
                    "color": char_cfg["color"],
                    "episodes": char_cfg["episodes"],
                    "voice_daily": cmc.resolve_voice_path(cid, voice_results),
                    "status": "ok" if sprites_out else "error",
                    "live2d_found": False,
                    "source": sprites_out[0]["source"] if sprites_out else "chibi_missing",
                    "model_id": char_cfg["doll_id"],
                    "discovered_models": {},
                    "face_diff_check": {},
                    "fallback_reason": note,
                    "recommended_scale": (primary_params or {}).get("recommended_scale", 1.15),
                    "recommended_offset_y": (primary_params or {}).get("recommended_offset_y", 42),
                    "face_h_px": (primary_params or {}).get("face_h_px", 240.0),
                    "shoulder_w_px": (primary_params or {}).get("shoulder_w_px", 360.0),
                    "paste_y": paste_y,
                    "crop_lock": primary_params,
                    "sprites": sprites_out,
                }
                save_batch2_catalog(existing_catalog, voice_results)
                continue

            # --- GFL1 static transparent full-body branch (m590, negev, ntw_20, m4a1) ---
            if char_cfg.get("is_gfl1"):
                sprites_out, primary_params, gfl1_note = cmc.crawl_gfl1_character(
                    char_cfg, iop_fallbacks, char_dir, skip_existing=effective_skip
                )
                first_file = ROOT / sprites_out[0]["file"] if sprites_out else None
                if primary_params is None and first_file is not None:
                    py_meas = measure_alpha_paste_y(first_file)
                    if py_meas is not None:
                        primary_params = {"paste_y": py_meas, "recommended_scale": 1.0, "recommended_offset_y": 8}
                paste_y = int(round(primary_params["paste_y"])) if primary_params and "paste_y" in primary_params else None
                existing_catalog[cid] = {
                    "id": cid,
                    "name": char_cfg["name"],
                    "short": char_cfg["short"],
                    "group": char_cfg["group"],
                    "doll_id": char_cfg["doll_id"],
                    "faction": char_cfg["faction"],
                    "faction_tag": char_cfg["faction_tag"],
                    "color": char_cfg["color"],
                    "episodes": char_cfg["episodes"],
                    "voice_daily": cmc.resolve_voice_path(cid, voice_results),
                    "status": "ok" if sprites_out else "error",
                    "live2d_found": False,
                    "source": sprites_out[0]["source"] if sprites_out else "gfl1_missing",
                    "model_id": char_cfg["doll_id"],
                    "discovered_models": {},
                    "face_diff_check": {},
                    "fallback_reason": gfl1_note,
                    "recommended_scale": (primary_params or {}).get("recommended_scale", 1.0),
                    "recommended_offset_y": (primary_params or {}).get("recommended_offset_y", 8),
                    "face_h_px": (primary_params or {}).get("face_h_px", 128.0),
                    "shoulder_w_px": (primary_params or {}).get("shoulder_w_px", 360.0),
                    "paste_y": paste_y,
                    "crop_lock": primary_params,
                    "sprites": sprites_out,
                }
                save_batch2_catalog(existing_catalog, voice_results)
                continue

            # --- Live2D branch: 0x795e69d8 PRIMARY -> srpg-kr BACKUP -> IOP/local fallback ---
            discovered_models = {
                "0x795e69d8": filter_discovered_models_batch2(ox_all_models_cache or [], char_cfg),
                "srpg_kr": filter_discovered_models_batch2(srpg_all_models_cache or [], char_cfg),
            }
            print(f"  [models] 0x795e69d8={discovered_models['0x795e69d8']} | srpg_kr={discovered_models['srpg_kr']}")

            model_id: Optional[str] = None
            captured_best: List[Tuple[Dict[str, Any], Image.Image]] = []
            locked_params: Optional[Dict[str, float]] = None
            diff_report: Dict[str, Any] = {}
            source_used = ""
            errors: List[str] = []

            attempt_order = [("live2d_0x795e69d8", True), ("live2d_srpg", False)]

            for src_tag, use_0x in attempt_order:
                try:
                    page = ensure_ox() if use_0x else ensure_srpg()
                    m_id, cap_list, lock_p, d_rep = cmc.crawl_live2d_character(
                        page=page,
                        char_cfg=char_cfg,
                        source_tag=src_tag,
                        is_0x=use_0x,
                    )
                    if not m_id or not cap_list:
                        print(f"  [{src_tag}] No default-outfit Live2D model/captures for {cid}")
                        continue

                    if d_rep.get("all_identical") and len(cap_list) >= 2:
                        print(
                            f"  [DUP WARNING] {cid} on {src_tag} ({m_id}): ALL {len(cap_list)} expressions "
                            f"have identical face pixels (max_diff={d_rep['max_face_diff']})! Trying backup..."
                        )
                        errors.append(f"{src_tag}({m_id}): identical face pixels across {len(cap_list)} captures")
                        continue

                    model_id = m_id
                    captured_best = cap_list
                    locked_params = lock_p
                    diff_report = d_rep
                    source_used = src_tag
                    print(
                        f"  [VERIFY OK] {cid} <- {src_tag} ({m_id}) | "
                        f"Count={d_rep['total']} | Distinct={d_rep['distinct_from_base']}/{d_rep['total']} | "
                        f"FaceDiff max={d_rep['max_face_diff']} avg={d_rep['avg_face_diff']} "
                        f"(max changed px={d_rep['max_changed_pct']}%)"
                    )
                    break
                except Exception as exc:
                    errors.append(f"{src_tag}: {exc}")
                    print(f"  [ERROR] {cid} on {src_tag}: {exc}")
                    if use_0x:
                        reset_ox_page()
                    else:
                        reset_srpg_page()

            live2d_found = bool(model_id and captured_best)
            fallback_reason = ""
            sprites_out: List[Dict[str, Any]] = []

            if live2d_found:
                sprites_out = cmc.write_captured_sprites(char_dir, captured_best)
            else:
                print(f"  [fallback] {cid}: no valid Live2D expressions on 0x795e69d8 or srpg-kr -> IOP/local portrait")
                fb_sprites, fb_params, fb_detail = cmc.crawl_iop_portrait_fallback(char_cfg, iop_fallbacks, char_dir)
                sprites_out = fb_sprites
                locked_params = fb_params
                source_used = fb_sprites[0]["source"] if fb_sprites else "missing"
                model_id = char_cfg["doll_id"]
                err_suffix = f" (errors: {'; '.join(errors)})" if errors else ""
                fallback_reason = (
                    f"No valid Live2D model on 0x795e69d8 or srpg-kr; fallback={fb_detail}{err_suffix}"
                )

            paste_y = int(round(locked_params["paste_y"])) if locked_params and "paste_y" in locked_params else None
            existing_catalog[cid] = {
                "id": cid,
                "name": char_cfg["name"],
                "short": char_cfg["short"],
                "group": char_cfg["group"],
                "doll_id": char_cfg["doll_id"],
                "faction": char_cfg["faction"],
                "faction_tag": char_cfg["faction_tag"],
                "color": char_cfg["color"],
                "episodes": char_cfg["episodes"],
                "voice_daily": cmc.resolve_voice_path(cid, voice_results),
                "status": "ok" if sprites_out else "error",
                "live2d_found": live2d_found,
                "source": source_used,
                "model_id": model_id or "",
                "discovered_models": discovered_models,
                "face_diff_check": diff_report,
                "fallback_reason": fallback_reason,
                "recommended_scale": (locked_params or {}).get("recommended_scale", 1.0),
                "recommended_offset_y": (locked_params or {}).get("recommended_offset_y", 0),
                "face_h_px": (locked_params or {}).get("face_h_px", 128.0),
                "shoulder_w_px": (locked_params or {}).get("shoulder_w_px", 360.0),
                "paste_y": paste_y,
                "crop_lock": locked_params,
                "sprites": sprites_out,
            }
            save_batch2_catalog(existing_catalog, voice_results)

    finally:
        if browser is not None:
            try:
                browser.close()
            except Exception:
                pass
        if pw_cm is not None:
            try:
                pw_cm.__exit__(None, None, None)
            except Exception:
                pass

    # Final save + auto-copy .webp -> assets/vn_sprites/<char_id>/ + export manifest_vn_all.json
    catalog_doc = save_batch2_catalog(existing_catalog, voice_results)
    copy_sprites_and_export_manifest_all(catalog_doc)

    s = catalog_doc["summary"]
    print(
        f"\n[DONE] Batch 2 crawled {s['crawled_characters']}/{s['total_characters']} chars | "
        f"Sprites={s['total_sprites']} | Live2D={s['live2d_characters']}, "
        f"GFL1/Guest={s['gfl1_guest_characters']}, Fallback={s['fallback_characters']} | "
        f"MP3 Voices={s['voices_mp3_ready']}/{s['total_characters']}"
    )


if __name__ == "__main__":
    main()
