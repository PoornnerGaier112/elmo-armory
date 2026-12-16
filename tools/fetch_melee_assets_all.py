#!/usr/bin/env python3
"""
Fetch & prepare all remaining visual/audio assets for Elmo Melee Fact (Episodes M1-M7):
1. Weapon images -> `assets/vn_weapons/<ep>/<weapon_key>.webp` (44 keys across M1, M2, M3, M4, M6, M7)
   - Priority: existing local images referenced in `assets/data/elmo_payload.js` / `custom_images/` / `assets/`
   - Online fallback: Fallout Wiki API (fallout.fandom.com & fallout.wiki), Cyberpunk Wiki API,
     Wikimedia Commons API, and Nexus Mods page media.
   - Clean background processing (preserves native alpha; removes uniform solid studio backgrounds
     via edge flood-fill; preserves scenic mod screenshots cleanly) -> WebP > 3 KB.
2. Real-world melee SFX -> `assets/sfx/vn/<sfx_key>.mp3` (7 files, real recordings only — NO Web Audio synth):
   `door_kick.mp3`, `sword_draw.mp3`, `sword_slash.mp3`, `chainsaw_rev.mp3`,
   `beam_ignite.mp3`, `electric_zap.mp3`, `bow_draw.mp3`
   - Priority: Mixkit free SFX, Freesound public previews, Wikimedia Commons audio API.
   - Transcoded via `imageio_ffmpeg` into compact 96 kbps Safari-ready `.mp3` (> 3 KB).
3. Additional backgrounds -> `assets/bg/vn/*.webp` (5 files):
   `elmo_deck_outside.webp`, `loc_the_pitt.webp`, `loc_mojave.webp`,
   `loc_the_divide.webp`, `loc_big_mt.webp`.
4. Outputs manifest report -> `assets/vn_weapons/melee_assets_manifest.json` clearly listing
   which items succeeded and which items (if any) need manual file drop-in.

Usage:
  python tools/fetch_melee_assets_all.py --skip-existing
  python tools/fetch_melee_assets_all.py --only weapons --ep m1,m4,m7 --skip-existing
  python tools/fetch_melee_assets_all.py --only sfx,bg --skip-existing
"""

import argparse
import collections
import html
import io
import json
import math
import re
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.parse
from pathlib import Path
from typing import Any, Dict, List, Optional, Set, Tuple

import requests
from PIL import Image

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", line_buffering=True)

ROOT = Path(__file__).resolve().parent.parent
PAYLOAD_JS_PATH = ROOT / "assets" / "data" / "elmo_payload.js"
WEAPONS_OUT_DIR = ROOT / "assets" / "vn_weapons"
SFX_OUT_DIR = ROOT / "assets" / "sfx" / "vn"
BG_OUT_DIR = ROOT / "assets" / "bg" / "vn"
MANIFEST_PATH = WEAPONS_OUT_DIR / "melee_assets_manifest.json"

MIN_FILE_BYTES = 3072  # Strictly > 3 KB
WEAPON_MAX_W = 960
WEAPON_MAX_H = 760
WEAPON_WEBP_QUALITY = 88
BG_WEBP_QUALITY = 85

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 ElmoArmoryAssetFetcher/1.0"
    ),
    "Accept-Language": "en-US,en;q=0.9",
}

FALLOUT_WIKI_APIS = (
    "https://fallout.fandom.com/api.php",
    "https://fallout.wiki/api.php",
)
CYBERPUNK_WIKI_API = "https://cyberpunk.fandom.com/api.php"
IOP_WIKI_API = "https://iopwiki.com/api.php"
COMMONS_API = "https://commons.wikimedia.org/w/api.php"


# ==============================================================================
# ASSET DEFINITIONS
# ==============================================================================

WEAPON_SPECS: List[Dict[str, Any]] = [
    # --- M1 (7) ---
    {
        "ep": "m1",
        "key": "cyberout_77_thermal",
        "label": "AnotherOne CyberOut 77 (Thermal Katana)",
        "payload_id": 324,
        "local_candidates": ["custom_images/p2_m1_cyberout77.png"],
        "cyberpunk_pages": ["Errata", "Thermal Katana", "Katana"],
        "cyberpunk_files": ["Errata_Icon_CP2077.png", "Thermal_Katana_CP2077.png"],
        "nexus_mod_id": 52479,
        "nexus_keywords": ["thermal", "red", "fire", "heat", "katana"],
        "commons_queries": ["futuristic katana sword"],
    },
    {
        "ep": "m1",
        "key": "cyberout_77_corrosion",
        "label": "AnotherOne CyberOut 77 (Corrosion / Chemical Katana)",
        "payload_id": None,
        "local_candidates": [
            "custom_images/p2_m1_cyberout77_corrosion.png",
            "custom_images/p2_m1_cyberout77_corrosion.webp",
            "custom_images/p2_m1_cyberout77_corrosion.jpg",
        ],
        "cyberpunk_pages": ["Tsumetogi", "Scalpel", "Cocktail Stick", "Byakko", "Katana"],
        "cyberpunk_files": [
            "Tsumetogi_Icon_CP2077.png",
            "Scalpel_Icon_CP2077.png",
            "Byakko_Icon_CP2077.png",
        ],
        "nexus_mod_id": 52479,
        "nexus_keywords": ["corros", "acid", "toxic", "green", "chem", "poison", "katana"],
        "commons_queries": ["katana blade"],
    },
    {
        "ep": "m1",
        "key": "paladin_sword",
        "label": "Paladin Sword",
        "payload_id": 325,
        "local_candidates": ["custom_images/p2_m1_paladin_sword.jpg"],
        "nexus_mod_id": 96599,
        "nexus_keywords": ["paladin", "sword"],
        "commons_queries": ["medieval longsword"],
    },
    {
        "ep": "m1",
        "key": "claymore_sword",
        "label": "Claymore Sword",
        "payload_id": 326,
        "local_candidates": ["custom_images/p2_m1_claymore.jpg"],
        "nexus_mod_id": 16470,
        "nexus_keywords": ["claymore", "sword"],
        "commons_queries": ["Scottish claymore sword"],
    },
    {
        "ep": "m1",
        "key": "militia_sabre",
        "label": "Militia Sabre",
        "payload_id": 327,
        "local_candidates": ["custom_images/p2_m1_militia_sabre.jpg"],
        "nexus_mod_id": 106622,
        "nexus_keywords": ["sabre", "saber", "militia"],
        "commons_queries": ["cavalry sabre sword"],
    },
    {
        "ep": "m1",
        "key": "select_balisong",
        "label": "Select Balisong",
        "payload_id": 328,
        "local_candidates": ["custom_images/p2_m1_balisong.jpg"],
        "nexus_mod_id": 49349,
        "nexus_keywords": ["balisong", "butterfly"],
        "commons_queries": ["balisong butterfly knife"],
    },
    {
        "ep": "m1",
        "key": "cw_auto_axe",
        "label": "Capital Wasteland Auto Axe",
        "payload_id": 329,
        "local_candidates": ["custom_images/p2_m1_auto_axe.png"],
        "fallout_pages": ["Auto axe (The Pitt)", "Auto axe"],
        "fallout_files": ["FO3_Auto_axe.png", "Auto_axe.png"],
        "nexus_mod_id": 49514,
        "nexus_keywords": ["auto axe", "axe"],
    },
    # --- M2 (7) ---
    {
        "ep": "m2",
        "key": "bowie_knife",
        "label": "The Bowie Knife",
        "payload_id": 330,
        "local_candidates": ["custom_images/p2_m2_bowie_knife.png"],
        "fallout_pages": ["Bowie knife (Lonesome Road)", "Bowie knife"],
        "fallout_files": ["FNV_Bowie_knife.png", "Bowie_knife.png"],
        "nexus_mod_id": 77287,
        "commons_queries": ["Bowie knife"],
    },
    {
        "ep": "m2",
        "key": "fire_axe",
        "label": "Fire Axe",
        "payload_id": 331,
        "local_candidates": ["custom_images/p2_m2_fire_axe.png"],
        "fallout_pages": ["Fire axe (Fallout: New Vegas)", "Fire axe"],
        "fallout_files": ["Fire_axe.png", "FNV_Fire_axe.png"],
        "nexus_mod_id": 30455,
        "commons_queries": ["fire axe"],
    },
    {
        "ep": "m2",
        "key": "hatchet_redux",
        "label": "The Hatchet (REDUX)",
        "payload_id": 332,
        "local_candidates": ["custom_images/p2_m2_hatchet.png"],
        "fallout_pages": ["Hatchet (Fallout: New Vegas)", "Hatchet"],
        "fallout_files": ["Hatchet.png", "FNV_Hatchet.png"],
        "nexus_mod_id": 108198,
        "commons_queries": ["camping hatchet axe"],
    },
    {
        "ep": "m2",
        "key": "the_chopper",
        "label": "The Chopper",
        "payload_id": 333,
        "local_candidates": ["custom_images/p2_m2_chopper.png"],
        "fallout_pages": ["Chopper", "Cleaver"],
        "fallout_files": ["Chopper.png"],
        "nexus_mod_id": 109427,
    },
    {
        "ep": "m2",
        "key": "makeshift_baton",
        "label": "Makeshift Baton",
        "payload_id": 334,
        "local_candidates": ["custom_images/p2_m2_baton.jpg"],
        "fallout_pages": ["Police baton", "Security baton"],
        "nexus_mod_id": 111098,
        "commons_queries": ["tonfa police baton"],
    },
    {
        "ep": "m2",
        "key": "the_pickaxe",
        "label": "The Pickaxe",
        "payload_id": 335,
        "local_candidates": ["custom_images/p2_m2_pickaxe.png"],
        "fallout_pages": ["Pickaxe (Fallout 76)", "Pickaxe"],
        "fallout_files": ["FO76_Pickaxe.png", "Pickaxe.png"],
        "nexus_mod_id": 102640,
        "commons_queries": ["pickaxe mining tool"],
    },
    {
        "ep": "m2",
        "key": "rebar_axe",
        "label": "The Rebar Axe",
        "payload_id": 336,
        "local_candidates": ["custom_images/p2_m2_rebar_axe.png"],
        "fallout_pages": ["Rebar club"],
        "nexus_mod_id": 101688,
    },
    # --- M3 (8) ---
    {
        "ep": "m3",
        "key": "vertiblade",
        "label": "Vertiblade",
        "payload_id": 337,
        "local_candidates": [
            "custom_images/p2_m3_vertiblade.png",
            "assets/weapons/weapon_337_vertiblade.webp",
        ],
        "fallout_pages": ["Bumper sword"],
        "nexus_mod_id": 107802,
    },
    {
        "ep": "m3",
        "key": "ripper_classic",
        "label": "Ripper (Classic FO3/FNV)",
        "payload_id": 338,
        "local_candidates": ["custom_images/p2_m3_ripper_classic.png"],
        "fallout_pages": ["Ripper (Fallout 3)", "Ripper (Fallout: New Vegas)"],
        "fallout_files": ["Ripper.png", "FO3_Ripper.png"],
        "nexus_mod_id": 59245,
    },
    {
        "ep": "m3",
        "key": "chainsaw",
        "label": "Chainsaw (Classic FNV)",
        "payload_id": 339,
        "local_candidates": ["custom_images/p2_m3_chainsaw.png"],
        "fallout_pages": ["Chainsaw (Fallout: New Vegas)", "Chainsaw"],
        "fallout_files": ["Chainsaw.png", "FNV_Chainsaw.png"],
        "nexus_mod_id": 59245,
    },
    {
        "ep": "m3",
        "key": "baseball_bat_fo3",
        "label": "Baseball Bat (Classic FO3)",
        "payload_id": 340,
        "local_candidates": ["custom_images/p2_m3_baseball_bat.png"],
        "fallout_pages": ["Baseball bat (Fallout 3)", "Baseball bat (Fallout: New Vegas)"],
        "fallout_files": ["Baseball_bat.png", "FO3_Baseball_bat.png"],
        "nexus_mod_id": 59245,
    },
    {
        "ep": "m3",
        "key": "nine_iron",
        "label": "9 Iron",
        "payload_id": 341,
        "local_candidates": ["custom_images/p2_m3_9iron.png"],
        "fallout_pages": ["9 iron", "Nephi's golf driver"],
        "fallout_files": ["9_iron.png", "FNV_9_iron.png"],
        "nexus_mod_id": 59245,
    },
    {
        "ep": "m3",
        "key": "kitchen_knife",
        "label": "Kitchen Knife",
        "payload_id": 342,
        "local_candidates": ["custom_images/p2_m3_kitchen_knife.jpg"],
        "fallout_pages": ["Kitchen knife (Fallout 3)", "Kitchen knife (Fallout: New Vegas)"],
        "fallout_files": ["Kitchen_knife.png", "FO3_Kitchen_knife.png"],
        "nexus_mod_id": 59245,
    },
    {
        "ep": "m3",
        "key": "cattleprod",
        "label": "Cattleprod",
        "payload_id": 343,
        "local_candidates": ["custom_images/p2_m3_cattleprod.png"],
        "fallout_pages": ["Cattle prod (Fallout: New Vegas)", "Cattle prod"],
        "fallout_files": ["Cattle_prod.png", "FNV_Cattle_prod.png"],
        "nexus_mod_id": 59245,
    },
    {
        "ep": "m3",
        "key": "nuka_breaker",
        "label": "Nuka-Breaker (GRA)",
        "payload_id": 344,
        "local_candidates": ["custom_images/p2_m3_nuka_breaker.png"],
        "fallout_pages": ["Nuka-Breaker (GRA)", "Nuka-Breaker"],
        "fallout_files": ["Nuka-Breaker.png", "FNV_Nuka-Breaker.png"],
        "nexus_mod_id": 59245,
    },
    # --- M4 (9) ---
    {
        "ep": "m4",
        "key": "chinese_officer_sword",
        "label": "Chinese Officer Sword (Classic)",
        "payload_id": 345,
        "local_candidates": ["custom_images/p2_m4_chinese_sword.png"],
        "fallout_pages": ["Chinese officer's sword (Fallout 3)", "Chinese officer's sword"],
        "fallout_files": ["Chinese_officer's_sword.png", "FO3_Chinese_officer_sword.png"],
        "nexus_mod_id": 59245,
    },
    {
        "ep": "m4",
        "key": "katana_gra",
        "label": "Katana (Gun Runners' Arsenal)",
        "payload_id": 346,
        "local_candidates": ["custom_images/p2_m4_katana_gra.png"],
        "fallout_pages": ["Katana (GRA)", "Katana"],
        "fallout_files": ["Katana_(GRA).png", "FNV_Katana.png"],
        "nexus_mod_id": 59245,
    },
    {
        "ep": "m4",
        "key": "shishkebab_classic",
        "label": "Shishkebab (Classic FO3/FNV)",
        "payload_id": 347,
        "local_candidates": ["custom_images/p2_m4_shishkebab.png"],
        "fallout_pages": ["Shishkebab (Fallout 3)", "Shishkebab (Fallout: New Vegas)"],
        "fallout_files": ["Shishkebab.png", "FO3_Shishkebab.png"],
        "nexus_mod_id": 59245,
    },
    {
        "ep": "m4",
        "key": "shishkebab_fo4",
        "label": "Shishkebab (Fallout 4 Comparison)",
        "payload_id": None,
        "local_candidates": [
            "custom_images/p2_m4_shishkebab_fo4.png",
            "custom_images/p2_m4_shishkebab_fo4.webp",
        ],
        "fallout_pages": ["Shishkebab (Fallout 4)", "Shishkebab (Fallout 76)"],
        "fallout_files": [
            "FO4_Shishkebab.png",
            "Fallout4_Shishkebab.png",
            "Shishkebab_FO4.png",
            "FO4_shishkebab.png",
            "FO76_Shishkebab.png",
        ],
        "fallout_search": ["FO4 Shishkebab", "Shishkebab Fallout 4"],
        "fallout_prefer_tokens": ["fo4", "fallout4", "fo76"],
        "fallout_avoid_tokens": ["fo3", "fnv", "icon", "perk", "workshop", "loading"],
    },
    {
        "ep": "m4",
        "key": "gehenna",
        "label": "Gehenna (GRA)",
        "payload_id": 348,
        "local_candidates": ["custom_images/p2_m4_gehenna.png"],
        "fallout_pages": ["Gehenna (GRA)", "Gehenna"],
        "fallout_files": ["Gehenna.png", "FNV_Gehenna.png"],
        "nexus_mod_id": 59245,
    },
    {
        "ep": "m4",
        "key": "ber2_laser_sword",
        "label": "BER2 Laser Sword (CROSS_Blades)",
        "payload_id": 349,
        "local_candidates": ["custom_images/p2_m4_ber2_laser.png"],
        "nexus_mod_id": 34501,
        "nexus_keywords": ["laser", "ber2", "sword"],
    },
    {
        "ep": "m4",
        "key": "plasma_katana",
        "label": "Plasma Katana (CROSS_Blades)",
        "payload_id": 350,
        "local_candidates": ["custom_images/p2_m4_plasma_katana.jpg"],
        "nexus_mod_id": 34501,
        "nexus_keywords": ["plasma", "katana"],
    },
    {
        "ep": "m4",
        "key": "crucible_blade",
        "label": "Crucible Blade (CROSS_Blades)",
        "payload_id": 351,
        "local_candidates": ["custom_images/p2_m4_crucible_blade.jpg"],
        "nexus_mod_id": 34501,
        "nexus_keywords": ["crucible", "blade"],
    },
    {
        "ep": "m4",
        "key": "plasma_throwing_knives",
        "label": "Plasma-Infused Throwing Knives",
        "payload_id": 352,
        "local_candidates": ["custom_images/p2_m4_plasma_knives.png"],
        "nexus_mod_id": 34501,
        "nexus_keywords": ["throwing", "knife", "knives", "plasma"],
    },
    # --- M6 (5) ---
    {
        "ep": "m6",
        "key": "industrial_hand",
        "label": "Industrial Hand",
        "payload_id": 358,
        "local_candidates": ["custom_images/p2_m6_industrial_hand.png"],
        "fallout_pages": ["Industrial hand"],
        "fallout_files": ["Industrial_hand.png", "FNV_Industrial_hand.png"],
        "nexus_mod_id": 59714,
    },
    {
        "ep": "m6",
        "key": "saturnite_fist",
        "label": "Saturnite Fist",
        "payload_id": 359,
        "local_candidates": ["custom_images/p2_m6_saturnite_fist.png"],
        "fallout_pages": ["Saturnite fist"],
        "fallout_files": ["Saturnite_fist.png", "FNV_Saturnite_fist.png"],
        "nexus_mod_id": 59714,
    },
    {
        "ep": "m6",
        "key": "super_heated_saturnite",
        "label": "Super-Heated Saturnite Fist",
        "payload_id": 360,
        "local_candidates": ["custom_images/p2_m6_saturnite_heated.png"],
        "fallout_pages": ["Saturnite fist super-heated"],
        "fallout_files": ["Saturnite_fist_super-heated.png", "Super-heated_Saturnite_fist.png"],
        "nexus_mod_id": 59714,
    },
    {
        "ep": "m6",
        "key": "mantis_gauntlet",
        "label": "Mantis Gauntlet",
        "payload_id": 361,
        "local_candidates": ["custom_images/p2_m6_mantis_gauntlet.png"],
        "fallout_pages": ["Mantis gauntlet"],
        "fallout_files": ["Mantis_gauntlet.png", "FNV_Mantis_gauntlet.png"],
        "nexus_mod_id": 59714,
    },
    {
        "ep": "m6",
        "key": "embrace_mantis_king",
        "label": "Embrace of the Mantis King!",
        "payload_id": 362,
        "local_candidates": ["custom_images/p2_m6_mantis_king.png"],
        "fallout_pages": ["Embrace of the Mantis King! (GRA)", "Embrace of the Mantis King!"],
        "fallout_files": ["Embrace_of_the_Mantis_King.png"],
        "nexus_mod_id": 59714,
    },
    # --- M7 (8) ---
    {
        "ep": "m7",
        "key": "cw_super_sledge",
        "label": "Capital Wasteland Super Sledge",
        "payload_id": 363,
        "local_candidates": ["custom_images/p2_m7_cw_super_sledge.png"],
        "fallout_pages": ["Super sledge (Fallout 3)", "Super sledge (Fallout: New Vegas)"],
        "fallout_files": ["Super_sledge.png", "FO3_Super_sledge.png"],
        "nexus_mod_id": 60640,
    },
    {
        "ep": "m7",
        "key": "fo4_super_sledge",
        "label": "Super Sledge (Fallout 4 Comparison)",
        "payload_id": None,
        "local_candidates": [
            "custom_images/p2_m7_fo4_super_sledge.png",
            "custom_images/p2_m7_fo4_super_sledge.webp",
        ],
        "fallout_pages": ["Super sledge (Fallout 4)", "Super sledge (Fallout 76)"],
        "fallout_files": [
            "FO4_Super_sledge.png",
            "Fallout4_Super_sledge.png",
            "FO4_Super_Sledge.png",
            "Super_sledge_FO4.png",
            "FO76_Super_sledge.png",
            "Fo4_Super_sledge.png",
        ],
        "fallout_search": ["FO4 Super sledge", "Super sledge Fallout 4"],
        "fallout_prefer_tokens": ["fo4", "fallout4", "fo76"],
        "fallout_avoid_tokens": ["fo3", "fnv", "fo1", "fo2", "icon", "perk", "workshop"],
    },
    {
        "ep": "m7",
        "key": "mojave_bumper_sword",
        "label": "Mojave Bumper Sword",
        "payload_id": 364,
        "local_candidates": ["custom_images/p2_m7_bumper_sword.png"],
        "fallout_pages": ["Bumper sword", "Blade of the East"],
        "fallout_files": ["Bumper_sword.png", "FNV_Bumper_sword.png"],
        "nexus_mod_id": 64136,
    },
    {
        "ep": "m7",
        "key": "tactical_crossbow",
        "label": "Tactical Crossbow",
        "payload_id": 365,
        "local_candidates": ["custom_images/p2_m7_tactical_crossbow.png"],
        "nexus_mod_id": 105271,
        "commons_queries": ["compound crossbow"],
    },
    {
        "ep": "m7",
        "key": "select_power_bow",
        "label": "Select Power Bow",
        "payload_id": 366,
        "local_candidates": ["custom_images/p2_m7_select_power_bow.png"],
        "nexus_mod_id": 89496,
        "commons_queries": ["compound bow archery"],
    },
    {
        "ep": "m7",
        "key": "select_throwing_knives",
        "label": "Select Throwing Knives",
        "payload_id": 367,
        "local_candidates": ["custom_images/p2_m7_select_throwing.jpg"],
        "nexus_mod_id": 84533,
        "commons_queries": ["throwing knife"],
    },
    {
        "ep": "m7",
        "key": "blades_of_the_wastes",
        "label": "Blades Of The Wastes",
        "payload_id": 368,
        "local_candidates": ["custom_images/p2_m7_blades_wastes.png"],
        "nexus_mod_id": 99938,
    },
    {
        "ep": "m7",
        "key": "seiryuu_beam_katana",
        "label": "AE-86 Seiryuu Beam Katana",
        "payload_id": 369,
        "local_candidates": ["custom_images/p2_m7_ae86_seiryuu.jpg"],
        "nexus_mod_id": 29456,
    },
]

SFX_SPECS: List[Dict[str, Any]] = [
    {
        "key": "door_kick",
        "filename": "door_kick.mp3",
        "label": "Đá bật / đập mạnh cửa kho kim loại hoặc gỗ",
        "max_duration": 2.4,
        "mixkit_pages": [
            "https://mixkit.co/free-sound-effects/door/",
            "https://mixkit.co/free-sound-effects/impact/",
            "https://mixkit.co/free-sound-effects/hit/",
        ],
        "keywords": ["kick", "slam", "bang", "door", "smash", "crash", "heavy", "break", "thud"],
        "avoid": ["bell", "knock gentle", "creak", "open slow", "chime", "lock", "key"],
        "freesound_queries": ["door kick open", "heavy door slam", "door bang crash"],
        "commons_queries": ["door slam", "door bang", "heavy impact thud"],
    },
    {
        "key": "sword_draw",
        "filename": "sword_draw.mp3",
        "label": "Tuốt kiếm / rút lưỡi thép khỏi vỏ",
        "max_duration": 2.2,
        "mixkit_pages": [
            "https://mixkit.co/free-sound-effects/sword/",
            "https://mixkit.co/free-sound-effects/metal/",
        ],
        "keywords": ["draw", "unsheath", "blade", "metal", "scrape", "sword", "knife", "sharpen", "shing"],
        "avoid": ["crowd", "battle", "music", "ambient", "voice", "scream"],
        "freesound_queries": ["sword draw unsheathe", "katana unsheathe", "blade metal draw"],
        "commons_queries": ["sword draw", "knife sharpen metal", "blade metal"],
    },
    {
        "key": "sword_slash",
        "filename": "sword_slash.mp3",
        "label": "Chém gió / vung lưỡi sắc ngọt",
        "max_duration": 1.8,
        "mixkit_pages": [
            "https://mixkit.co/free-sound-effects/sword/",
            "https://mixkit.co/free-sound-effects/whoosh/",
        ],
        "keywords": ["slash", "slice", "cut", "swing", "whoosh", "strike", "blade", "swoosh", "sword"],
        "avoid": ["draw", "sheath", "crowd", "music", "ambient", "loop"],
        "freesound_queries": ["sword slash whoosh", "katana slash slice", "sword swing"],
        "commons_queries": ["sword slash", "whoosh swing", "whip crack"],
    },
    {
        "key": "chainsaw_rev",
        "filename": "chainsaw_rev.mp3",
        "label": "Rồ ga cưa máy / Auto Axe khởi động",
        "max_duration": 3.2,
        "mixkit_pages": [
            "https://mixkit.co/free-sound-effects/tools/",
            "https://mixkit.co/free-sound-effects/engine/",
            "https://mixkit.co/free-sound-effects/machine/",
        ],
        "keywords": ["chainsaw", "saw", "rev", "motor", "engine", "power", "drill", "grinder"],
        "avoid": ["car horn", "siren", "music", "speech", "airplane"],
        "freesound_queries": ["chainsaw rev", "chainsaw start", "chainsaw engine"],
        "commons_queries": ["chainsaw", "chainsaw cutting"],
    },
    {
        "key": "beam_ignite",
        "filename": "beam_ignite.mp3",
        "label": "Kích hoạt lưỡi kiếm năng lượng / Laser & Plasma Blade",
        "max_duration": 2.5,
        "mixkit_pages": [
            "https://mixkit.co/free-sound-effects/sci-fi/",
            "https://mixkit.co/free-sound-effects/laser/",
        ],
        "keywords": ["laser", "plasma", "beam", "ignite", "saber", "energy", "power", "charge", "hum"],
        "avoid": ["voice", "music", "alarm", "ring", "ui", "beep"],
        "freesound_queries": ["lightsaber ignite", "plasma blade ignite", "energy sword power up"],
        "commons_queries": ["laser sound", "sci-fi beam", "plasma hum"],
    },
    {
        "key": "electric_zap",
        "filename": "electric_zap.mp3",
        "label": "Phóng tia điện / gậy chích điện Cattleprod",
        "max_duration": 2.0,
        "mixkit_pages": [
            "https://mixkit.co/free-sound-effects/electricity/",
            "https://mixkit.co/free-sound-effects/sci-fi/",
        ],
        "keywords": ["electric", "zap", "spark", "shock", "taser", "arc", "buzz", "volt", "crackle"],
        "avoid": ["music", "guitar", "voice", "song", "storm rain"],
        "freesound_queries": ["electric zap spark", "taser electric shock", "electricity arc"],
        "commons_queries": ["electric spark", "electricity arc", "tesla coil"],
    },
    {
        "key": "bow_draw",
        "filename": "bow_draw.mp3",
        "label": "Kéo dây cung / lên dây nỏ chiến thuật",
        "max_duration": 2.2,
        "mixkit_pages": [
            "https://mixkit.co/free-sound-effects/arrow/",
            "https://mixkit.co/free-sound-effects/medieval/",
            "https://mixkit.co/free-sound-effects/weapons/",
        ],
        "keywords": ["bow", "arrow", "string", "draw", "stretch", "crossbow", "twang", "archery"],
        "avoid": ["violin", "cello", "music", "applause", "crowd"],
        "freesound_queries": ["bow draw string", "archery bow draw", "crossbow draw"],
        "commons_queries": ["archery bow", "bow arrow", "crossbow"],
    },
]

BG_SPECS: List[Dict[str, Any]] = [
    {
        "key": "elmo_deck_outside",
        "filename": "elmo_deck_outside.webp",
        "label": "Boong ngoài trời & bãi tập tàu MBV Elmo",
        "target_size": (1920, 1080),
        "iop_queries": [
            "Elmo exterior GFL2",
            "MBV Elmo GFL2",
            "GFL2 Elmo deck",
            "GFL2 desert yellow zone",
        ],
        "local_fallback": "assets/bg/bg_gfl2.webp",
    },
    {
        "key": "loc_the_pitt",
        "filename": "loc_the_pitt.webp",
        "label": "The Pitt — Xưởng Thép Pittsburgh (Fallout 3)",
        "target_size": (960, 540),
        "fallout_pages": [
            "The Pitt (location)",
            "The Pitt",
            "The Steelyard",
            "Downtown (The Pitt)",
            "The Pitt (add-on)",
        ],
        "fallout_files": [
            "The_Pitt_bridge.jpg",
            "The_Pitt.jpg",
            "Pitt_Downtown.jpg",
            "Steelyard.jpg",
            "FO3_The_Pitt.jpg",
        ],
        "fallout_search": ["The Pitt bridge", "The Pitt Steelyard", "The Pitt Downtown"],
        "commons_queries": ["Pittsburgh steel mill industrial dusk"],
    },
    {
        "key": "loc_mojave",
        "filename": "loc_mojave.webp",
        "label": "Hoang Mạc Mojave — New Vegas",
        "target_size": (960, 540),
        "fallout_pages": [
            "Mojave Wasteland",
            "Mojave Outpost",
            "Goodsprings",
            "New Vegas",
        ],
        "fallout_files": [
            "Mojave_Wasteland.jpg",
            "FNV_Mojave_Wasteland.jpg",
            "Mojave_Outpost.jpg",
        ],
        "fallout_search": ["Mojave Wasteland", "Mojave Outpost"],
        "commons_queries": ["Mojave Desert sunset landscape"],
    },
    {
        "key": "loc_the_divide",
        "filename": "loc_the_divide.webp",
        "label": "The Divide — Lonesome Road",
        "target_size": (960, 540),
        "fallout_pages": [
            "The Divide",
            "High Road",
            "Hopeville",
            "Lonesome Road (add-on)",
        ],
        "fallout_files": [
            "The_Divide.jpg",
            "High_Road.jpg",
            "Hopeville.jpg",
            "FNV_The_Divide.jpg",
        ],
        "fallout_search": ["The Divide", "High Road Lonesome Road", "Hopeville"],
        "commons_queries": ["ruined highway desert canyon storm"],
    },
    {
        "key": "loc_big_mt",
        "filename": "loc_big_mt.webp",
        "label": "Big MT — Hố Nghiên Cứu Old World Blues",
        "target_size": (960, 540),
        "fallout_pages": [
            "Big MT",
            "The Think Tank",
            "Old World Blues (add-on)",
            "The Sink",
        ],
        "fallout_files": [
            "Big_MT.jpg",
            "Big_Empty.jpg",
            "The_Think_Tank_exterior.jpg",
            "FNV_Big_MT.jpg",
        ],
        "fallout_search": ["Big MT crater", "Big MT Think Tank", "Old World Blues Big MT"],
        "commons_queries": ["desert radar dome facility night"],
    },
]


# ==============================================================================
# HELPERS: HTTP, FFMPEG, PAYLOAD INDEX, IMAGE & AUDIO PROCESSING
# ==============================================================================

SESSION = requests.Session()
SESSION.headers.update(HEADERS)


def get_ffmpeg_bin() -> Optional[str]:
    """Locate ffmpeg executable (system PATH first, then bundled imageio_ffmpeg)."""
    found = shutil.which("ffmpeg")
    if found:
        return found
    try:
        import imageio_ffmpeg  # type: ignore

        exe = imageio_ffmpeg.get_ffmpeg_exe()
        if exe and Path(exe).exists():
            return exe
    except Exception:
        pass
    return None


def http_get_json(url: str, params: Optional[Dict[str, Any]] = None, timeout: int = 20) -> Optional[Dict[str, Any]]:
    try:
        r = SESSION.get(url, params=params, timeout=timeout)
        if r.status_code == 200:
            return r.json()
    except Exception:
        pass
    return None


def http_get_bytes(url: str, timeout: int = 25, referer: Optional[str] = None) -> Optional[bytes]:
    try:
        hdrs = dict(HEADERS)
        if referer:
            hdrs["Referer"] = referer
        r = SESSION.get(url, headers=hdrs, timeout=timeout, allow_redirects=True)
        if r.status_code == 200 and r.content:
            return r.content
    except Exception:
        pass
    return None


def http_get_text(url: str, timeout: int = 20) -> Optional[str]:
    try:
        r = SESSION.get(url, timeout=timeout, allow_redirects=True)
        if r.status_code == 200:
            return r.text
    except Exception:
        pass
    return None


def load_payload_weapons() -> Dict[int, Dict[str, Any]]:
    """Index weapons by ID from `assets/data/elmo_payload.js`."""
    if not PAYLOAD_JS_PATH.exists():
        return {}
    try:
        raw = PAYLOAD_JS_PATH.read_text(encoding="utf-8")
        m = re.search(r"=\s*(\{.*\})\s*;?\s*$", raw, re.S)
        if not m:
            return {}
        data = json.loads(m.group(1))
        out: Dict[int, Dict[str, Any]] = {}
        for w in data.get("weapons", []):
            wid = w.get("id")
            if isinstance(wid, int):
                out[wid] = w
        return out
    except Exception as exc:
        print(f"[warn] Could not parse {PAYLOAD_JS_PATH.name}: {exc}")
        return {}


def is_valid_existing_file(path: Path, min_bytes: int = MIN_FILE_BYTES, kind: str = "webp") -> bool:
    if not path.exists() or not path.is_file():
        return False
    size = path.stat().st_size
    if size <= min_bytes:
        return False
    if kind == "webp":
        try:
            with Image.open(path) as im:
                im.verify()
            return True
        except Exception:
            return False
    return True


def strip_uniform_border_bg(im: Image.Image, tolerance: int = 30) -> Tuple[Image.Image, str]:
    """
    Clean background of a weapon image safely:
    - If image already has real alpha transparency, preserve it and trim empty margins.
    - If opaque RGB has a uniform studio border (>= 80% perimeter within tolerance of
      median border color, e.g. pure white/light gray/solid black), run edge-connected
      BFS flood-fill with soft 1px edge feathering.
    - Otherwise (scenic in-game mod screenshot), preserve the photo cleanly without damage.
    """
    rgba = im.convert("RGBA")
    w, h = rgba.size
    if max(w, h) > 1280:
        pre_scale = 1280.0 / max(w, h)
        rgba = rgba.resize(
            (max(1, int(round(w * pre_scale))), max(1, int(round(h * pre_scale)))),
            Image.Resampling.LANCZOS,
        )
        w, h = rgba.size
    alpha = rgba.getchannel("A")
    a_min, _ = alpha.getextrema()
    if a_min < 235:
        return rgba, "alpha_native"

    # Sample border pixels
    px = rgba.load()
    border_colors: List[Tuple[int, int, int]] = []
    step_x = max(1, w // 60)
    step_y = max(1, h // 60)
    for x in range(0, w, step_x):
        border_colors.append(px[x, 0][:3])
        border_colors.append(px[x, h - 1][:3])
    for y in range(0, h, step_y):
        border_colors.append(px[0, y][:3])
        border_colors.append(px[w - 1, y][:3])

    if not border_colors:
        return rgba, "photo_preserved"

    rs = sorted(c[0] for c in border_colors)
    gs = sorted(c[1] for c in border_colors)
    bs = sorted(c[2] for c in border_colors)
    mid = len(border_colors) // 2
    bg_r, bg_g, bg_b = rs[mid], gs[mid], bs[mid]

    tol_sq = tolerance * tolerance
    uniform_hits = sum(
        1
        for (r, g, b) in border_colors
        if (r - bg_r) ** 2 + (g - bg_g) ** 2 + (b - bg_b) ** 2 <= tol_sq
    )
    uniform_ratio = uniform_hits / len(border_colors)
    if uniform_ratio < 0.80:
        return rgba, "photo_preserved"

    # Edge-connected flood-fill on uniform solid background
    visited = bytearray(w * h)
    removed = bytearray(w * h)
    q: collections.deque[Tuple[int, int]] = collections.deque()

    def is_bg_pixel(x: int, y: int, limit_sq: int) -> bool:
        r, g, b, _ = px[x, y]
        dr = r - bg_r
        dg = g - bg_g
        db = b - bg_b
        return (dr * dr + dg * dg + db * db) <= limit_sq

    for x in range(w):
        for y in (0, h - 1):
            idx = y * w + x
            if not visited[idx] and is_bg_pixel(x, y, tol_sq):
                visited[idx] = 1
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            idx = y * w + x
            if not visited[idx] and is_bg_pixel(x, y, tol_sq):
                visited[idx] = 1
                q.append((x, y))

    removed_count = 0
    while q:
        cx, cy = q.popleft()
        cidx = cy * w + cx
        removed[cidx] = 1
        removed_count += 1
        for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                nidx = ny * w + nx
                if not visited[nidx] and is_bg_pixel(nx, ny, tol_sq):
                    visited[nidx] = 1
                    q.append((nx, ny))

    # Safety guard: abort if flood-fill ate almost the entire image or nothing
    removed_frac = removed_count / max(1, w * h)
    if removed_frac < 0.05 or removed_frac > 0.94:
        return rgba, "photo_preserved"

    # Apply transparency + gentle 1px feathering on boundary pixels close to bg color
    feather_sq = int((tolerance * 1.85) ** 2)
    out = rgba.copy()
    opx = out.load()
    for y in range(h):
        row_off = y * w
        for x in range(w):
            idx = row_off + x
            if removed[idx]:
                r, g, b, _ = opx[x, y]
                opx[x, y] = (r, g, b, 0)
            else:
                # Soften 1px halo touching removed background
                touches_bg = (
                    (x > 0 and removed[idx - 1])
                    or (x + 1 < w and removed[idx + 1])
                    or (y > 0 and removed[idx - w])
                    or (y + 1 < h and removed[idx + w])
                )
                if touches_bg:
                    r, g, b, a = opx[x, y]
                    d2 = (r - bg_r) ** 2 + (g - bg_g) ** 2 + (b - bg_b) ** 2
                    if d2 <= feather_sq:
                        frac = max(0.0, min(1.0, (math.sqrt(d2) - tolerance * 0.7) / max(1.0, tolerance * 1.15)))
                        opx[x, y] = (r, g, b, int(round(a * frac)))

    return out, "edge_floodfill"


def save_weapon_webp(im: Image.Image, dst_path: Path, min_bytes: int = MIN_FILE_BYTES) -> Tuple[int, int, str, int]:
    """Clean weapon background, crop & resize nicely, save as `.webp` > min_bytes."""
    cleaned, bg_mode = strip_uniform_border_bg(im)

    if bg_mode in ("alpha_native", "edge_floodfill"):
        alpha = cleaned.getchannel("A")
        trim_alpha = alpha.point(lambda a: 0 if a < 10 else a)
        bbox = trim_alpha.getbbox()
        if bbox:
            cleaned = cleaned.crop(bbox)
        # Upscale small crisp transparent icons slightly so they look clean on VN cards
        cw, ch = cleaned.size
        if max(cw, ch) < 560:
            up_scale = min(1.8, 640.0 / max(1, max(cw, ch)))
            cleaned = cleaned.resize(
                (max(1, int(round(cw * up_scale))), max(1, int(round(ch * up_scale)))),
                Image.Resampling.LANCZOS,
            )
        # Resize down if larger than target bounds
        cw, ch = cleaned.size
        scale = min(1.0, WEAPON_MAX_W / max(1, cw), WEAPON_MAX_H / max(1, ch))
        if scale < 1.0:
            cleaned = cleaned.resize(
                (max(1, int(round(cw * scale))), max(1, int(round(ch * scale)))),
                Image.Resampling.LANCZOS,
            )
        # Add subtle 14px transparent margin
        pad = 14
        canvas = Image.new("RGBA", (cleaned.width + pad * 2, cleaned.height + pad * 2), (0, 0, 0, 0))
        canvas.paste(cleaned, (pad, pad), cleaned)
        final_im = canvas
    else:
        rgb = cleaned.convert("RGB")
        cw, ch = rgb.size
        scale = min(1.0, WEAPON_MAX_W / max(1, cw), WEAPON_MAX_H / max(1, ch))
        if scale < 1.0:
            rgb = rgb.resize(
                (max(1, int(round(cw * scale))), max(1, int(round(ch * scale)))),
                Image.Resampling.LANCZOS,
            )
        final_im = rgb

    dst_path.parent.mkdir(parents=True, exist_ok=True)
    tmp_path = dst_path.with_suffix(".webp.tmp")

    # Try lossy high quality first; fallback to lossless if small icon falls under min_bytes
    final_im.save(tmp_path, format="WEBP", quality=WEAPON_WEBP_QUALITY, method=6)
    size = tmp_path.stat().st_size
    if size <= min_bytes:
        final_im.save(tmp_path, format="WEBP", lossless=True, quality=100, method=6)
        size = tmp_path.stat().st_size

    if size <= min_bytes:
        tmp_path.unlink(missing_ok=True)
        raise ValueError(f"Output WebP too small ({size} bytes <= {min_bytes})")

    tmp_path.replace(dst_path)
    return final_im.width, final_im.height, bg_mode, size


def save_background_webp(
    im: Image.Image,
    dst_path: Path,
    target_size: Tuple[int, int],
    min_bytes: int = MIN_FILE_BYTES,
) -> Tuple[int, int, int]:
    """Center-crop & resize a landscape background to target 16:9 size and save as `.webp`."""
    rgb = im.convert("RGB")
    tw, th = target_size
    sw, sh = rgb.size
    target_aspect = tw / th
    src_aspect = sw / max(1, sh)

    if src_aspect > target_aspect * 1.02:
        # Source is wider -> crop width
        new_w = int(round(sh * target_aspect))
        x0 = max(0, (sw - new_w) // 2)
        rgb = rgb.crop((x0, 0, x0 + new_w, sh))
    elif src_aspect < target_aspect * 0.98:
        # Source is taller -> crop height
        new_h = int(round(sw / target_aspect))
        y0 = max(0, (sh - new_h) // 2)
        rgb = rgb.crop((0, y0, sw, y0 + new_h))

    # Do not massively upscale tiny images beyond 1.25x
    out_w = min(tw, int(round(rgb.width * 1.25)))
    out_h = max(1, int(round(out_w / target_aspect)))
    if rgb.width >= tw and rgb.height >= th:
        out_w, out_h = tw, th

    resized = rgb.resize((out_w, out_h), Image.Resampling.LANCZOS)
    dst_path.parent.mkdir(parents=True, exist_ok=True)
    tmp_path = dst_path.with_suffix(".webp.tmp")
    resized.save(tmp_path, format="WEBP", quality=BG_WEBP_QUALITY, method=6)
    size = tmp_path.stat().st_size
    if size <= min_bytes:
        tmp_path.unlink(missing_ok=True)
        raise ValueError(f"Background WebP too small ({size} bytes <= {min_bytes})")
    tmp_path.replace(dst_path)
    return out_w, out_h, size


# ==============================================================================
# ONLINE IMAGE PROVIDERS (MEDIAWIKI APIS + NEXUS MODS)
# ==============================================================================

def clean_fandom_image_url(url: str) -> str:
    """Strip Fandom `/revision/latest/scale-to-width-down/...` resizing suffix for full resolution."""
    if not url:
        return url
    m = re.match(r"^(https?://[^/]+/.+?\.(?:png|webp|jpe?g))/revision/latest", url, re.I)
    if m:
        return m.group(1)
    return url


def mediawiki_fetch_file_urls(api_url: str, file_titles: List[str]) -> List[Tuple[str, str, int, int]]:
    """Query MediaWiki `imageinfo` for explicit File: titles. Returns list of (title, url, w, h)."""
    if not file_titles:
        return []
    titles_param = "|".join(t if t.startswith("File:") else f"File:{t}" for t in file_titles[:15])
    data = http_get_json(
        api_url,
        {
            "action": "query",
            "titles": titles_param,
            "prop": "imageinfo",
            "iiprop": "url|size|mime",
            "format": "json",
        },
    )
    if not data:
        return []
    out: List[Tuple[str, str, int, int]] = []
    for page in (data.get("query", {}).get("pages", {}) or {}).values():
        infos = page.get("imageinfo") or []
        if not infos:
            continue
        info = infos[0]
        url = clean_fandom_image_url(info.get("url") or "")
        mime = str(info.get("mime") or "")
        if url and mime.startswith("image/") and "svg" not in mime:
            out.append((page.get("title", ""), url, int(info.get("width") or 0), int(info.get("height") or 0)))
    return out


def mediawiki_fetch_page_images(
    api_url: str,
    page_titles: List[str],
    prefer_tokens: Optional[List[str]] = None,
    avoid_tokens: Optional[List[str]] = None,
    require_landscape: bool = False,
) -> List[Tuple[str, str, int, int]]:
    """Query MediaWiki pageimages + embedded images on given wiki pages."""
    results: List[Tuple[str, str, int, int]] = []
    seen_urls: Set[str] = set()
    prefer = [t.lower() for t in (prefer_tokens or [])]
    avoid = [t.lower() for t in (avoid_tokens or [])] + [
        "icon",
        "logo",
        "stub",
        "wiki",
        "button",
        "flag",
        "map",
        "pipboy",
        "vaultboy",
        "perk",
        "caps",
        "bottle",
        "hud",
        ".svg",
        ".gif",
    ]

    for ptitle in page_titles:
        # 1. Main pageimage (usually the infobox render!)
        d1 = http_get_json(
            api_url,
            {
                "action": "query",
                "titles": ptitle,
                "prop": "pageimages",
                "piprop": "original",
                "redirects": 1,
                "format": "json",
            },
        )
        if d1:
            for pg in (d1.get("query", {}).get("pages", {}) or {}).values():
                orig = pg.get("original")
                if orig and orig.get("source"):
                    u = clean_fandom_image_url(orig["source"])
                    w, h = int(orig.get("width") or 0), int(orig.get("height") or 0)
                    if u not in seen_urls and (not require_landscape or (w >= 480 and w >= h * 1.2)):
                        seen_urls.add(u)
                        results.append((ptitle, u, w, h))

        # 2. All images embedded on the page
        d2 = http_get_json(
            api_url,
            {
                "action": "query",
                "titles": ptitle,
                "generator": "images",
                "gimlimit": 20,
                "prop": "imageinfo",
                "iiprop": "url|size|mime",
                "redirects": 1,
                "format": "json",
            },
        )
        if d2:
            scored: List[Tuple[int, str, str, int, int]] = []
            for pg in (d2.get("query", {}).get("pages", {}) or {}).values():
                title = str(pg.get("title") or "")
                low = title.lower()
                if any(b in low for b in avoid):
                    continue
                infos = pg.get("imageinfo") or []
                if not infos:
                    continue
                info = infos[0]
                mime = str(info.get("mime") or "")
                if not mime.startswith("image/") or "svg" in mime or "gif" in mime:
                    continue
                w, h = int(info.get("width") or 0), int(info.get("height") or 0)
                if w < 220 or h < 120:
                    continue
                if require_landscape and (w < 500 or w < h * 1.25):
                    continue
                u = clean_fandom_image_url(info.get("url") or "")
                if not u or u in seen_urls:
                    continue
                score = 0
                if not require_landscape and low.endswith(".png"):
                    score += 30
                if any(tok in low for tok in prefer):
                    score += 40
                if w >= 600:
                    score += 15
                scored.append((score, title, u, w, h))
            scored.sort(key=lambda x: (-x[0], -x[3]))
            for _, title, u, w, h in scored[:6]:
                seen_urls.add(u)
                results.append((title, u, w, h))

    return results


def mediawiki_search_files(
    api_url: str,
    queries: List[str],
    prefer_tokens: Optional[List[str]] = None,
    avoid_tokens: Optional[List[str]] = None,
    require_landscape: bool = False,
) -> List[Tuple[str, str, int, int]]:
    """Search MediaWiki File namespace (ns=6) for matching image files."""
    out: List[Tuple[str, str, int, int]] = []
    seen: Set[str] = set()
    prefer = [t.lower() for t in (prefer_tokens or [])]
    avoid = [t.lower() for t in (avoid_tokens or [])] + [
        "icon",
        "logo",
        "map",
        "perk",
        "hud",
        ".svg",
        ".gif",
        ".ogg",
        ".mp3",
        ".wav",
    ]

    for q in queries:
        data = http_get_json(
            api_url,
            {
                "action": "query",
                "generator": "search",
                "gsrnamespace": 6,
                "gsrsearch": q,
                "gsrlimit": 12,
                "prop": "imageinfo",
                "iiprop": "url|size|mime",
                "format": "json",
            },
        )
        if not data:
            continue
        scored: List[Tuple[int, str, str, int, int]] = []
        for pg in (data.get("query", {}).get("pages", {}) or {}).values():
            title = str(pg.get("title") or "")
            low = title.lower()
            if any(b in low for b in avoid):
                continue
            infos = pg.get("imageinfo") or []
            if not infos:
                continue
            info = infos[0]
            mime = str(info.get("mime") or "")
            if not mime.startswith("image/") or "svg" in mime or "gif" in mime:
                continue
            w, h = int(info.get("width") or 0), int(info.get("height") or 0)
            if w < 240 or h < 120:
                continue
            if require_landscape and (w < 540 or w < h * 1.25):
                continue
            u = clean_fandom_image_url(info.get("url") or "")
            if not u or u in seen:
                continue
            score = 0
            if not require_landscape and low.endswith(".png"):
                score += 25
            if any(tok in low for tok in prefer):
                score += 45
            if w >= 640:
                score += 15
            scored.append((score, title, u, w, h))
        scored.sort(key=lambda x: (-x[0], -x[3]))
        for _, title, u, w, h in scored[:5]:
            seen.add(u)
            out.append((title, u, w, h))
    return out


def nexus_scrape_mod_images(mod_id: int, keywords: Optional[List[str]] = None) -> List[Tuple[str, str]]:
    """
    Attempt lightweight public HTML extraction of Nexus Mods Fallout 4 mod gallery / og:image URLs.
    Returns list of `(label, url)` sorted by keyword relevance.
    """
    url = f"https://www.nexusmods.com/fallout4/mods/{mod_id}"
    page_html = http_get_text(url, timeout=18)
    if not page_html:
        return []
    page_html = page_html.replace("\\/", "/")

    kws = [k.lower() for k in (keywords or [])]
    candidates: List[Tuple[int, str, str]] = []
    seen: Set[str] = set()

    # 1. Gallery / staticdelivery image URLs
    img_matches = re.finditer(
        r"""(https://staticdelivery\.nexusmods\.com/mods/1151/images/[^"'\\\s<>]+?\.(?:png|jpe?g|webp))""",
        page_html,
        re.I,
    )
    for m in img_matches:
        img_url = html.unescape(m.group(1))
        if "/thumbnails/" in img_url.lower():
            continue
        if img_url in seen:
            continue
        seen.add(img_url)
        ctx = page_html[max(0, m.start() - 220) : min(len(page_html), m.end() + 220)].lower()
        score = sum(20 for kw in kws if kw in ctx or kw in img_url.lower())
        if img_url.lower().endswith(".png"):
            score += 10
        candidates.append((score, f"nexus:{mod_id}", img_url))

    # 2. Fallback og:image
    og = re.search(r'<meta[^>]+property=["\']og:image["\'][^>]+content=["\']([^"\']+)["\']', page_html, re.I)
    if og:
        og_url = html.unescape(og.group(1))
        if og_url not in seen:
            seen.add(og_url)
            candidates.append((1, f"nexus:{mod_id}:og", og_url))

    candidates.sort(key=lambda x: -x[0])
    return [(lbl, u) for _, lbl, u in candidates[:8]]


def download_pil_image(url: str, referer: Optional[str] = None) -> Optional[Image.Image]:
    raw = http_get_bytes(url, timeout=25, referer=referer)
    if not raw or len(raw) < 1024:
        return None
    try:
        im = Image.open(io.BytesIO(raw))
        im.load()
        return im
    except Exception:
        return None


# ==============================================================================
# PART 1: WEAPON ASSETS PIPELINE
# ==============================================================================

def fetch_single_weapon(
    spec: Dict[str, Any],
    payload_weapons: Dict[int, Dict[str, Any]],
    skip_existing: bool,
    min_bytes: int,
) -> Dict[str, Any]:
    ep = spec["ep"]
    key = spec["key"]
    dst_path = WEAPONS_OUT_DIR / ep / f"{key}.webp"
    rel_dst = dst_path.relative_to(ROOT).as_posix()

    if skip_existing and is_valid_existing_file(dst_path, min_bytes=min_bytes, kind="webp"):
        with Image.open(dst_path) as im:
            w, h = im.size
        kb = round(dst_path.stat().st_size / 1024.0, 1)
        print(f"  [SKIP] {ep}/{key:24s} -> {rel_dst} ({w}x{h}, {kb} KB)")
        return {
            "ep": ep,
            "key": key,
            "label": spec["label"],
            "status": "skipped",
            "path": rel_dst,
            "source": "existing",
            "width": w,
            "height": h,
            "size_kb": kb,
        }

    # --- Priority 1: Local existing images (elmo_payload.js + custom_images/ + assets/) ---
    local_paths: List[Path] = []
    pid = spec.get("payload_id")
    if pid and pid in payload_weapons:
        pw = payload_weapons[pid]
        for field in ("weapon_image_url", "fallout_image_url"):
            val = str(pw.get(field) or "").strip()
            if val and not val.startswith("http"):
                local_paths.append(ROOT / val)

    for rel in spec.get("local_candidates", []):
        p = ROOT / rel
        if p not in local_paths:
            local_paths.append(p)

    for lp in local_paths:
        if lp.exists() and lp.is_file() and lp.stat().st_size > 1024:
            try:
                with Image.open(lp) as im:
                    im.load()
                    w, h, bg_mode, size = save_weapon_webp(im, dst_path, min_bytes=min_bytes)
                rel_src = lp.relative_to(ROOT).as_posix() if lp.is_relative_to(ROOT) else str(lp)
                kb = round(size / 1024.0, 1)
                print(f"  [LOC]  {ep}/{key:24s} -> {rel_dst} ({w}x{h}, {kb} KB, {bg_mode}) <= {rel_src}")
                return {
                    "ep": ep,
                    "key": key,
                    "label": spec["label"],
                    "status": "ok",
                    "path": rel_dst,
                    "source": f"local:{rel_src}",
                    "bg_mode": bg_mode,
                    "width": w,
                    "height": h,
                    "size_kb": kb,
                }
            except Exception as exc:
                print(f"  [warn] Local image failed for {ep}/{key} ({lp.name}): {exc}")

    # --- Priority 2: Online Wiki APIs (Fallout Wiki / Cyberpunk Wiki / Wikimedia Commons) ---
    remote_candidates: List[Tuple[str, str]] = []

    if spec.get("fallout_files") or spec.get("fallout_pages") or spec.get("fallout_search"):
        for api in FALLOUT_WIKI_APIS:
            for title, u, _, _ in mediawiki_fetch_file_urls(api, spec.get("fallout_files", [])):
                remote_candidates.append((f"fallout_wiki:{title}", u))
            for title, u, _, _ in mediawiki_fetch_page_images(
                api,
                spec.get("fallout_pages", []),
                prefer_tokens=spec.get("fallout_prefer_tokens"),
                avoid_tokens=spec.get("fallout_avoid_tokens"),
            ):
                remote_candidates.append((f"fallout_wiki:{title}", u))
            for title, u, _, _ in mediawiki_search_files(
                api,
                spec.get("fallout_search", []),
                prefer_tokens=spec.get("fallout_prefer_tokens"),
                avoid_tokens=spec.get("fallout_avoid_tokens"),
            ):
                remote_candidates.append((f"fallout_wiki:{title}", u))

    if spec.get("cyberpunk_files") or spec.get("cyberpunk_pages"):
        for title, u, _, _ in mediawiki_fetch_file_urls(CYBERPUNK_WIKI_API, spec.get("cyberpunk_files", [])):
            remote_candidates.append((f"cyberpunk_wiki:{title}", u))
        for title, u, _, _ in mediawiki_fetch_page_images(CYBERPUNK_WIKI_API, spec.get("cyberpunk_pages", [])):
            remote_candidates.append((f"cyberpunk_wiki:{title}", u))

    if spec.get("nexus_mod_id"):
        for lbl, u in nexus_scrape_mod_images(int(spec["nexus_mod_id"]), spec.get("nexus_keywords")):
            remote_candidates.append((lbl, u))

    if spec.get("commons_queries"):
        for title, u, _, _ in mediawiki_search_files(COMMONS_API, spec["commons_queries"]):
            remote_candidates.append((f"commons:{title}", u))

    tried_urls: Set[str] = set()
    for src_label, url in remote_candidates:
        if url in tried_urls:
            continue
        tried_urls.add(url)
        im = download_pil_image(url)
        if im is None:
            continue
        try:
            w, h, bg_mode, size = save_weapon_webp(im, dst_path, min_bytes=min_bytes)
            kb = round(size / 1024.0, 1)
            print(f"  [WEB]  {ep}/{key:24s} -> {rel_dst} ({w}x{h}, {kb} KB, {bg_mode}) <= {src_label}")
            return {
                "ep": ep,
                "key": key,
                "label": spec["label"],
                "status": "ok",
                "path": rel_dst,
                "source": src_label,
                "source_url": url,
                "bg_mode": bg_mode,
                "width": w,
                "height": h,
                "size_kb": kb,
            }
        except Exception as exc:
            print(f"  [warn] Candidate rejected for {ep}/{key} ({src_label}): {exc}")

    # --- Clean Fallback: Report manual drop-in needed ---
    hint = (
        f"https://www.nexusmods.com/fallout4/mods/{spec['nexus_mod_id']}"
        if spec.get("nexus_mod_id")
        else (
            f"Fallout Wiki: {(spec.get('fallout_pages') or [spec['label']])[0]}"
            if spec.get("fallout_pages")
            else spec["label"]
        )
    )
    print(f"  [MISS] {ep}/{key:24s} -> DROP MANUAL FILE AT: {rel_dst} ({hint})")
    return {
        "ep": ep,
        "key": key,
        "label": spec["label"],
        "status": "manual_needed",
        "path": rel_dst,
        "reason": "No local file found and online wiki/Nexus candidates failed or were blocked.",
        "suggested_source": hint,
    }


# ==============================================================================
# PART 2: REAL MELEE SFX PIPELINE (NO SYNTHESIS)
# ==============================================================================

def find_mixkit_sfx_candidates(
    pages: List[str],
    keywords: List[str],
    avoid: List[str],
    used_urls: Set[str],
) -> List[Tuple[int, str, str]]:
    """Scrape public Mixkit free sound effect category pages for real MP3 preview URLs."""
    found: List[Tuple[int, str, str]] = []
    seen_local: Set[str] = set()
    kws = [k.lower() for k in keywords]
    avoids = [a.lower() for a in avoid]

    for page_url in pages:
        body = http_get_text(page_url, timeout=18)
        if not body:
            continue
        body = body.replace("\\/", "/")
        for m in re.finditer(
            r"https://assets\.mixkit\.co/active_storage/sfx/(\d+)/\1-preview\.mp3",
            body,
            re.I,
        ):
            mp3_url = m.group(0)
            if mp3_url in used_urls or mp3_url in seen_local:
                continue
            seen_local.add(mp3_url)
            ctx = body[max(0, m.start() - 550) : min(len(body), m.end() + 550)].lower()
            ctx_clean = re.sub(r"<[^>]+>", " ", ctx)
            score = 0
            for kw in kws:
                if kw in ctx_clean:
                    score += 18
            for bad in avoids:
                if bad in ctx_clean:
                    score -= 22
            if score > 0:
                found.append((score, f"mixkit:{m.group(1)}", mp3_url))

    found.sort(key=lambda x: -x[0])
    return found[:8]


def find_freesound_candidates(
    queries: List[str],
    keywords: List[str],
    avoid: List[str],
    used_urls: Set[str],
) -> List[Tuple[int, str, str]]:
    """Search Freesound public pages for real HQ/LQ MP3 preview recordings (no API key needed)."""
    found: List[Tuple[int, str, str]] = []
    seen_local: Set[str] = set()
    kws = [k.lower() for k in keywords]
    avoids = [a.lower() for a in avoid]

    for q in queries:
        qs = urllib.parse.urlencode({"q": q, "f": "duration:[0.2 TO 6.0]"})
        body = http_get_text(f"https://freesound.org/search/?{qs}", timeout=18)
        if not body:
            continue
        body = body.replace("\\/", "/")
        for m in re.finditer(
            r"https://cdn\.freesound\.org/previews/\d+/(\d+)_\d+-(?:hq|lq)\.mp3",
            body,
            re.I,
        ):
            mp3_url = m.group(0)
            if mp3_url in used_urls or mp3_url in seen_local:
                continue
            seen_local.add(mp3_url)
            ctx = body[max(0, m.start() - 420) : min(len(body), m.end() + 420)].lower()
            ctx_clean = re.sub(r"<[^>]+>", " ", ctx)
            score = 10 + (6 if "-hq.mp3" in mp3_url.lower() else 0)
            for kw in kws:
                if kw in ctx_clean:
                    score += 15
            for bad in avoids:
                if bad in ctx_clean:
                    score -= 20
            if score > 0:
                found.append((score, f"freesound:{m.group(1)}", mp3_url))

    found.sort(key=lambda x: -x[0])
    return found[:8]


def find_commons_audio_candidates(
    queries: List[str],
    used_urls: Set[str],
) -> List[Tuple[int, str, str]]:
    """Query Wikimedia Commons JSON API for real open-licensed audio recordings."""
    found: List[Tuple[int, str, str]] = []
    seen_local: Set[str] = set()

    for q in queries:
        data = http_get_json(
            COMMONS_API,
            {
                "action": "query",
                "generator": "search",
                "gsrnamespace": 6,
                "gsrsearch": f"{q} filetype:audio",
                "gsrlimit": 10,
                "prop": "imageinfo",
                "iiprop": "url|size|mime",
                "format": "json",
            },
        )
        if not data:
            continue
        for pg in (data.get("query", {}).get("pages", {}) or {}).values():
            title = str(pg.get("title") or "")
            infos = pg.get("imageinfo") or []
            if not infos:
                continue
            info = infos[0]
            mime = str(info.get("mime") or "")
            size = int(info.get("size") or 0)
            u = info.get("url") or ""
            if not u or u in used_urls or u in seen_local:
                continue
            if not (mime.startswith("audio/") or mime == "application/ogg"):
                continue
            if size < 4000 or size > 6_000_000:
                continue
            seen_local.add(u)
            score = 15 if size < 400_000 else 8
            found.append((score, f"commons:{title}", u))

    found.sort(key=lambda x: -x[0])
    return found[:6]


def transcode_to_compact_mp3(
    raw_bytes: bytes,
    src_ext: str,
    dst_path: Path,
    max_duration: float,
    ffmpeg_bin: Optional[str],
    min_bytes: int = MIN_FILE_BYTES,
) -> int:
    """Transcode real audio bytes into a compact 96 kbps Safari-ready `.mp3` > min_bytes."""
    dst_path.parent.mkdir(parents=True, exist_ok=True)
    tmp_out = dst_path.with_name(f"{dst_path.stem}.tmp.mp3")

    if ffmpeg_bin:
        with tempfile.TemporaryDirectory() as td:
            in_file = Path(td) / f"in{src_ext or '.audio'}"
            in_file.write_bytes(raw_bytes)
            cmd = [
                ffmpeg_bin,
                "-y",
                "-hide_banner",
                "-loglevel",
                "error",
                "-i",
                str(in_file),
                "-t",
                f"{max_duration:.2f}",
                "-vn",
                "-ar",
                "44100",
                "-ac",
                "2",
                "-b:a",
                "96k",
                "-f",
                "mp3",
                str(tmp_out),
            ]
            proc = subprocess.run(cmd, capture_output=True, text=True, timeout=30)
            if proc.returncode != 0 or not tmp_out.exists():
                tmp_out.unlink(missing_ok=True)
                raise RuntimeError(f"ffmpeg failed: {proc.stderr.strip()}")
    else:
        # Without ffmpeg, only accept genuine MP3 input directly
        if src_ext.lower() != ".mp3":
            raise RuntimeError("ffmpeg not found to transcode non-MP3 audio")
        tmp_out.write_bytes(raw_bytes)

    size = tmp_out.stat().st_size
    if size <= min_bytes:
        tmp_out.unlink(missing_ok=True)
        raise ValueError(f"Output MP3 too small ({size} bytes <= {min_bytes})")

    tmp_out.replace(dst_path)
    return size


def fetch_single_sfx(
    spec: Dict[str, Any],
    ffmpeg_bin: Optional[str],
    used_urls: Set[str],
    skip_existing: bool,
    min_bytes: int,
) -> Dict[str, Any]:
    key = spec["key"]
    dst_path = SFX_OUT_DIR / spec["filename"]
    rel_dst = dst_path.relative_to(ROOT).as_posix()

    if skip_existing and is_valid_existing_file(dst_path, min_bytes=min_bytes, kind="mp3"):
        kb = round(dst_path.stat().st_size / 1024.0, 1)
        print(f"  [SKIP] sfx/{key:18s} -> {rel_dst} ({kb} KB)")
        return {
            "key": key,
            "label": spec["label"],
            "status": "skipped",
            "path": rel_dst,
            "source": "existing",
            "size_kb": kb,
        }

    candidates: List[Tuple[int, str, str]] = []
    candidates.extend(
        find_mixkit_sfx_candidates(spec["mixkit_pages"], spec["keywords"], spec["avoid"], used_urls)
    )
    candidates.extend(
        find_freesound_candidates(spec["freesound_queries"], spec["keywords"], spec["avoid"], used_urls)
    )
    candidates.extend(find_commons_audio_candidates(spec["commons_queries"], used_urls))

    for _, src_label, url in candidates:
        if url in used_urls:
            continue
        raw = http_get_bytes(url, timeout=25)
        if not raw or len(raw) < 2048:
            continue
        ext = Path(urllib.parse.urlparse(url).path).suffix.lower() or ".mp3"
        try:
            size = transcode_to_compact_mp3(
                raw,
                ext,
                dst_path,
                max_duration=float(spec.get("max_duration", 2.5)),
                ffmpeg_bin=ffmpeg_bin,
                min_bytes=min_bytes,
            )
            used_urls.add(url)
            kb = round(size / 1024.0, 1)
            print(f"  [SFX]  sfx/{key:18s} -> {rel_dst} ({kb} KB) <= {src_label}")
            return {
                "key": key,
                "label": spec["label"],
                "status": "ok",
                "path": rel_dst,
                "source": src_label,
                "source_url": url,
                "size_kb": kb,
            }
        except Exception as exc:
            print(f"  [warn] SFX candidate failed for {key} ({src_label}): {exc}")

    print(f"  [MISS] sfx/{key:18s} -> DROP MANUAL REAL MP3 AT: {rel_dst}")
    return {
        "key": key,
        "label": spec["label"],
        "status": "manual_needed",
        "path": rel_dst,
        "reason": "Could not download real SFX from Mixkit, Freesound, or Wikimedia Commons (synthesis disabled).",
        "suggested_source": f"Mixkit / Freesound search: {spec['freesound_queries'][0]}",
    }


# ==============================================================================
# PART 3: ADDITIONAL BACKGROUNDS PIPELINE
# ==============================================================================

def fetch_single_bg(
    spec: Dict[str, Any],
    skip_existing: bool,
    min_bytes: int,
) -> Dict[str, Any]:
    key = spec["key"]
    dst_path = BG_OUT_DIR / spec["filename"]
    rel_dst = dst_path.relative_to(ROOT).as_posix()
    target_size = tuple(spec["target_size"])

    if skip_existing and is_valid_existing_file(dst_path, min_bytes=min_bytes, kind="webp"):
        with Image.open(dst_path) as im:
            w, h = im.size
        kb = round(dst_path.stat().st_size / 1024.0, 1)
        print(f"  [SKIP] bg/{key:20s} -> {rel_dst} ({w}x{h}, {kb} KB)")
        return {
            "key": key,
            "label": spec["label"],
            "status": "skipped",
            "path": rel_dst,
            "source": "existing",
            "width": w,
            "height": h,
            "size_kb": kb,
        }

    candidates: List[Tuple[str, str]] = []

    if spec.get("iop_queries"):
        for title, u, w, h in mediawiki_search_files(
            IOP_WIKI_API,
            spec["iop_queries"],
            prefer_tokens=["elmo", "bg", "cg", "deck", "exterior", "yellow"],
            avoid_tokens=["chibi", "icon", "doll", "avatar", "sprite", "skill", "whole"],
            require_landscape=True,
        ):
            if w >= 1000:
                candidates.append((f"iopwiki:{title}", u))

    if spec.get("fallout_files") or spec.get("fallout_pages") or spec.get("fallout_search"):
        for api in FALLOUT_WIKI_APIS:
            for title, u, w, h in mediawiki_fetch_file_urls(api, spec.get("fallout_files", [])):
                if w >= 500 and w >= h * 1.2:
                    candidates.append((f"fallout_wiki:{title}", u))
            for title, u, _, _ in mediawiki_fetch_page_images(
                api,
                spec.get("fallout_pages", []),
                avoid_tokens=["map", "icon", "logo", "cover", "poster", "badge", "marker"],
                require_landscape=True,
            ):
                candidates.append((f"fallout_wiki:{title}", u))
            for title, u, _, _ in mediawiki_search_files(
                api,
                spec.get("fallout_search", []),
                avoid_tokens=["map", "icon", "logo", "cover", "poster", "badge", "marker"],
                require_landscape=True,
            ):
                candidates.append((f"fallout_wiki:{title}", u))

    if spec.get("commons_queries"):
        for title, u, _, _ in mediawiki_search_files(
            COMMONS_API,
            spec["commons_queries"],
            require_landscape=True,
        ):
            candidates.append((f"commons:{title}", u))

    tried: Set[str] = set()
    for src_label, url in candidates:
        if url in tried:
            continue
        tried.add(url)
        im = download_pil_image(url)
        if im is None:
            continue
        if im.width < 480 or im.width < im.height * 1.15:
            continue
        try:
            w, h, size = save_background_webp(im, dst_path, target_size, min_bytes=min_bytes)
            kb = round(size / 1024.0, 1)
            print(f"  [WEB]  bg/{key:20s} -> {rel_dst} ({w}x{h}, {kb} KB) <= {src_label}")
            return {
                "key": key,
                "label": spec["label"],
                "status": "ok",
                "path": rel_dst,
                "source": src_label,
                "source_url": url,
                "width": w,
                "height": h,
                "size_kb": kb,
            }
        except Exception as exc:
            print(f"  [warn] BG candidate rejected for {key} ({src_label}): {exc}")

    # Clean local fallback (e.g. official 1920x1080 MBV Elmo exterior in assets/bg/bg_gfl2.webp)
    local_fb = spec.get("local_fallback")
    if local_fb:
        fb_path = ROOT / local_fb
        if fb_path.exists() and fb_path.stat().st_size > min_bytes:
            try:
                with Image.open(fb_path) as im:
                    im.load()
                    w, h, size = save_background_webp(im, dst_path, target_size, min_bytes=min_bytes)
                kb = round(size / 1024.0, 1)
                print(f"  [LOC]  bg/{key:20s} -> {rel_dst} ({w}x{h}, {kb} KB) <= local:{local_fb}")
                return {
                    "key": key,
                    "label": spec["label"],
                    "status": "ok",
                    "path": rel_dst,
                    "source": f"local:{local_fb}",
                    "width": w,
                    "height": h,
                    "size_kb": kb,
                }
            except Exception as exc:
                print(f"  [warn] Local BG fallback failed for {key}: {exc}")

    print(f"  [MISS] bg/{key:20s} -> DROP MANUAL WEBP AT: {rel_dst}")
    return {
        "key": key,
        "label": spec["label"],
        "status": "manual_needed",
        "path": rel_dst,
        "reason": "All wiki/Commons background queries failed.",
        "suggested_source": (spec.get("fallout_pages") or [spec["label"]])[0],
    }


# ==============================================================================
# MAIN ENTRYPOINT
# ==============================================================================

def main() -> None:
    parser = argparse.ArgumentParser(
        description="Fetch & normalize all melee weapons, real SFX, and backgrounds for Elmo Melee Fact M1-M7."
    )
    parser.add_argument(
        "--skip-existing",
        action="store_true",
        help="Skip target files that already exist and pass > 3 KB integrity validation.",
    )
    parser.add_argument(
        "--only",
        type=str,
        default="weapons,sfx,bg",
        help="Comma-separated asset groups to process: weapons,sfx,bg (default: all).",
    )
    parser.add_argument(
        "--ep",
        type=str,
        default="",
        help="Optional comma-separated episode filter for weapons, e.g. m1,m4,m7.",
    )
    parser.add_argument(
        "--min-bytes",
        type=int,
        default=MIN_FILE_BYTES,
        help="Minimum valid output file size in bytes (default: 3072 = 3 KB).",
    )
    args = parser.parse_args()

    groups = {g.strip().lower() for g in args.only.split(",") if g.strip()}
    ep_filter = {e.strip().lower() for e in args.ep.split(",") if e.strip()}

    # Load existing manifest to preserve records when running with `--only` or `--ep`
    weapons_report: Dict[str, Dict[str, Any]] = {}
    sfx_report: Dict[str, Dict[str, Any]] = {}
    bg_report: Dict[str, Dict[str, Any]] = {}
    if MANIFEST_PATH.exists():
        try:
            prev = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
            weapons_report.update(prev.get("weapons") or {})
            sfx_report.update(prev.get("sfx") or {})
            bg_report.update(prev.get("backgrounds") or {})
        except Exception:
            pass

    if "weapons" in groups:
        print("\n=== [1/3] WEAPON IMAGES -> assets/vn_weapons/<ep>/<key>.webp ===")
        payload_weapons = load_payload_weapons()
        print(f"[info] Indexed {len(payload_weapons)} weapons from assets/data/elmo_payload.js")
        for spec in WEAPON_SPECS:
            if ep_filter and spec["ep"] not in ep_filter:
                continue
            rec = fetch_single_weapon(spec, payload_weapons, args.skip_existing, args.min_bytes)
            weapons_report[f"{spec['ep']}/{spec['key']}"] = rec

    if "sfx" in groups:
        print("\n=== [2/3] REAL MELEE SFX -> assets/sfx/vn/*.mp3 ===")
        ffmpeg_bin = get_ffmpeg_bin()
        print(f"[info] ffmpeg: {ffmpeg_bin or 'NOT FOUND (MP3-only fallback)'}")
        used_sfx_urls: Set[str] = set()
        for spec in SFX_SPECS:
            rec = fetch_single_sfx(spec, ffmpeg_bin, used_sfx_urls, args.skip_existing, args.min_bytes)
            sfx_report[spec["key"]] = rec

    if "bg" in groups:
        print("\n=== [3/3] ADDITIONAL BACKGROUNDS -> assets/bg/vn/*.webp ===")
        for spec in BG_SPECS:
            rec = fetch_single_bg(spec, args.skip_existing, args.min_bytes)
            bg_report[spec["key"]] = rec

    # Assemble manual drop-in checklist
    manual_drop_list: List[Dict[str, str]] = []
    for kind, bucket in (("weapon", weapons_report), ("sfx", sfx_report), ("background", bg_report)):
        for item_key, rec in bucket.items():
            if rec.get("status") == "manual_needed":
                manual_drop_list.append(
                    {
                        "kind": kind,
                        "key": item_key,
                        "label": str(rec.get("label") or item_key),
                        "target_path": str(rec.get("path") or ""),
                        "reason": str(rec.get("reason") or ""),
                        "suggested_source": str(rec.get("suggested_source") or ""),
                    }
                )

    def count_ok(bucket: Dict[str, Dict[str, Any]]) -> int:
        return sum(1 for r in bucket.values() if r.get("status") in ("ok", "skipped"))

    def count_miss(bucket: Dict[str, Dict[str, Any]]) -> int:
        return sum(1 for r in bucket.values() if r.get("status") == "manual_needed")

    manifest_doc = {
        "version": 1,
        "series": "Elmo Melee Fact (M1-M7)",
        "generated_at": time.strftime("%Y-%m-%d %H:%M:%S"),
        "min_file_bytes": args.min_bytes,
        "summary": {
            "weapons_total": len(WEAPON_SPECS),
            "weapons_ok": count_ok(weapons_report),
            "weapons_manual_needed": count_miss(weapons_report),
            "sfx_total": len(SFX_SPECS),
            "sfx_ok": count_ok(sfx_report),
            "sfx_manual_needed": count_miss(sfx_report),
            "backgrounds_total": len(BG_SPECS),
            "backgrounds_ok": count_ok(bg_report),
            "backgrounds_manual_needed": count_miss(bg_report),
            "total_manual_needed": len(manual_drop_list),
        },
        "manual_drop_list": manual_drop_list,
        "weapons": weapons_report,
        "sfx": sfx_report,
        "backgrounds": bg_report,
    }

    MANIFEST_PATH.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST_PATH.write_text(json.dumps(manifest_doc, ensure_ascii=False, indent=2), encoding="utf-8")

    s = manifest_doc["summary"]
    print("\n============================================================")
    print(f"[REPORT] {MANIFEST_PATH.relative_to(ROOT).as_posix()}")
    print(f"  Weapons    : {s['weapons_ok']}/{s['weapons_total']} ready (manual_needed={s['weapons_manual_needed']})")
    print(f"  SFX        : {s['sfx_ok']}/{s['sfx_total']} ready (manual_needed={s['sfx_manual_needed']})")
    print(f"  Backgrounds: {s['backgrounds_ok']}/{s['backgrounds_total']} ready (manual_needed={s['backgrounds_manual_needed']})")
    if manual_drop_list:
        print("\n[MANUAL DROP-IN NEEDED]")
        for item in manual_drop_list:
            print(f"  - [{item['kind']}] {item['key']} -> {item['target_path']}  ({item['suggested_source']})")
    else:
        print("\n[ALL CLEAR] Every requested asset is ready (> 3 KB)!")
    print("============================================================")


if __name__ == "__main__":
    main()
