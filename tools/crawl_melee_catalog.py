#!/usr/bin/env python3
"""
Crawl full Live2D expression + motion catalog, GFL1 portraits, and Safari-ready
Daily 01 MP3 voices for all 27 Elmo Melee Fact characters (Episodes M1 -> M7).

Outputs (never overwrites assets/vn_sprites/):
- assets/vn_sprites_catalog/<char_id>/<raw_exp_name>.webp  (820px height, WebP q=85, alpha)
- assets/vn_sprites_catalog/catalog.json
- assets/vn_sprites_catalog/manifest_catalog.json
- assets/voices/vn/<char_id>_daily01.mp3                   (96kbps MP3 for iPhone Safari)
- assets/voices/vn/voices_melee.json
- vn_expressions_picker.html

Examples:
  python tools/crawl_melee_catalog.py --skip-existing
  python tools/crawl_melee_catalog.py --only phaetusa,sweeper --skip-existing
  python tools/crawl_melee_catalog.py --rebuild-html
"""

import argparse
import base64
import io
import json
import re
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

from PIL import Image

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent
CATALOG_DIR = ROOT / "assets" / "vn_sprites_catalog"
CATALOG_JSON_PATH = CATALOG_DIR / "catalog.json"
MANIFEST_CATALOG_PATH = CATALOG_DIR / "manifest_catalog.json"
SELECTED_SPRITES_PATH = CATALOG_DIR / "selected_sprites.json"
M5_MANIFEST_PATH = ROOT / "assets" / "vn_sprites" / "manifest_m5.json"
VOICE_DIR = ROOT / "assets" / "voices" / "vn"
VOICE_MANIFEST_PATH = VOICE_DIR / "voices_melee.json"
PICKER_HTML_PATH = ROOT / "vn_expressions_picker.html"
PAYLOAD_JS_PATH = ROOT / "assets" / "data" / "elmo_payload.js"

TARGET_HEIGHT = 820
FACE_TARGET_RATIO = 0.35
REF_FACE_HEIGHT_PX = 128.0
WEBP_QUALITY = 85

SRPG_URL = "https://srpg-kr.github.io/live2d/"
BACKUP_URL = "https://0x795e69d8.github.io/live2d/"
IOP_API_URL = "https://iopwiki.com/api.php"
HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ElmoCatalog/1.0"}

VOICE_BAD_KEYWORDS = (
    "skill",
    "attack",
    "battle",
    "combat",
    "hurt",
    "damage",
    "death",
    "retreat",
    "die",
    "mvp",
    "victory",
    "defeat",
    "ult",
    "ultimate",
    "break",
    "hit",
    "reload",
    "shoot",
    "fire",
    "enemy",
    "boss",
    "formation",
    "deploy",
    "move",
    "goattack",
    "meet",
    "soulcontract",
)

MOTION_SKIP_KEYWORDS = (
    "idle",
    "breath",
    "blink",
    "none",
    "default",
    "select",
    "loop_base",
)

# ==============================================================================
# ALL 27 MELEE FACT CHARACTERS (15 new GFL2 + 10 M5 expand + 2 GFL1)
# ==============================================================================
CHARACTERS: List[Dict[str, Any]] = [
    # --- 15 NEW GFL2 LIVE2D CHARACTERS ---
    {
        "id": "phaetusa",
        "name": "Phaetusa",
        "short": "Phaetusa",
        "group": "new_gfl2",
        "doll_id": "gfl2_phaetusa",
        "faction": "Elmo Squad",
        "faction_tag": "ELMO SQUAD",
        "color": "#f07c24",
        "episodes": ["M4", "M7"],
        "srpg_models": ["CHA_Phaetusa_SSR_01", "CHA_Phaetusa_01", "CHA_Phaetusa_NPC_01"],
        "srpg_keywords": ["phaetusa"],
        "backup_names": ["Phaetusa SSR", "Phaetusa"],
        "iop_image_prefixes": ["GFL2_Phaetusa_Whole", "Phaetusa_Whole", "GFL2_Phaetusa"],
        "voice_prefixes": [
            "Phaetusa_Daily01_JP",
            "Phaetusa_Daily01_CN",
            "Phaetusa_Daily01",
            "Phaetusa_Daily",
            "Phaetusa_Greeting",
            "Phaetusa_Login",
        ],
    },
    {
        "id": "sweeper",
        "name": 'Sweeper ("Nyxie")',
        "short": "Sweeper",
        "group": "new_gfl2",
        "doll_id": "npc_sweeper",
        "faction": "Elmo Squad",
        "faction_tag": "ELMO SQUAD",
        "color": "#f07c24",
        "episodes": ["M4", "M7"],
        "srpg_models": ["CHA_Sweeper_NPC_01", "CHA_Sweeper_01", "CHA_Nyxie_NPC_01"],
        "srpg_keywords": ["sweeper", "nyxie"],
        "backup_names": ["Sweeper", "Sweeper NPC", "Nyxie"],
        "iop_image_prefixes": ["GFL2_Sweeper", "Sweeper_Whole", "Sweeper_NPC", "Sweeper"],
        "fallback_doll_id": "gfl2_phaetusa",
        "voice_prefixes": [
            "Sweeper_Daily01_JP",
            "Sweeper_Daily01_CN",
            "Sweeper_Daily01",
            "Sweeper_Daily",
            "Phaetusa_Daily02_JP",
            "Phaetusa_Daily02_CN",
            "Phaetusa_Daily01_JP",
        ],
    },
    {
        "id": "welrod",
        "name": "Welrod",
        "short": "Welrod",
        "group": "new_gfl2",
        "doll_id": "gfl2_welrod",
        "faction": "Elmo / Intelligence",
        "faction_tag": "INTELLIGENCE",
        "color": "#60a5fa",
        "episodes": ["M1", "M7"],
        "srpg_models": ["CHA_Welrod_SSR_01", "CHA_Welrod_01", "CHA_Welrod_NPC_01"],
        "srpg_keywords": ["welrod"],
        "backup_names": ["Welrod SSR", "Welrod"],
        "iop_image_prefixes": ["Welrod_Whole", "GFL2_Welrod_whole", "GFL2_Welrod"],
        "voice_prefixes": [
            "Welrod_Daily01_JP",
            "Welrod_Daily01",
            "Welrod_Greeting",
            "WelrodMkII_DIALOGUE1_JP",
            "Welrod_DIALOGUE1_JP",
            "WelrodMkII_HELLO_JP",
            "Welrod_HELLO_JP",
        ],
    },
    {
        "id": "qiongjiu",
        "name": "Qiongjiu (QBZ-191)",
        "short": "Qiongjiu",
        "group": "new_gfl2",
        "doll_id": "gfl2_qiongjiu",
        "faction": "Frostfall Squad",
        "faction_tag": "FROSTFALL SQUAD",
        "color": "#2fa87c",
        "episodes": ["M4", "M7"],
        "srpg_models": ["CHA_Qiongjiu_SSR_01", "CHA_Qiongjiu_NPC_01", "CHA_Qiongjiu_01"],
        "srpg_keywords": ["qiongjiu"],
        "backup_names": ["Qiongjiu SSR", "Qiongjiu"],
        "iop_image_prefixes": ["Qiongjiu_Whole", "GFL2_Qiongjiu"],
        "voice_prefixes": [
            "Qiongjiu_Daily01_JP",
            "Qiongjiu_Daily01",
            "Qiongjiu_Greeting",
            "Qiongjiu_Login_JP",
            "QBZ-191_DIALOGUE1_JP",
        ],
    },
    {
        "id": "suomi",
        "name": "Suomi",
        "short": "Suomi",
        "group": "new_gfl2",
        "doll_id": "gfl2_suomi",
        "faction": "Doll Community",
        "faction_tag": "DOLL COMMUNITY",
        "color": "#38bdf8",
        "episodes": ["M7"],
        "srpg_models": ["CHA_Suomi_SSR_01", "CHA_Suomi_Rest_01", "CHA_Suomi_NPC_01"],
        "srpg_keywords": ["suomi"],
        "backup_names": ["Suomi SSR", "Suomi"],
        "iop_image_prefixes": ["Suomi_(GFL2)_Whole", "GFL2_Suomi", "Suomi_Whole"],
        "voice_prefixes": [
            "Suomi_Daily01_JP",
            "Suomi_Daily01",
            "Suomi_Greeting",
            "Suomi_DIALOGUE1_JP",
            "Suomi_HELLO_JP",
        ],
    },
    {
        "id": "persica",
        "name": "Tiến sĩ Persica",
        "short": "Persica",
        "group": "new_gfl2",
        "doll_id": "speaker_persica",
        "faction": "16LAB",
        "faction_tag": "16LAB",
        "color": "#c084fc",
        "episodes": ["M4", "M6", "M7"],
        "srpg_models": ["CHA_Persica_NPC_01", "CHA_Persica_01"],
        "srpg_keywords": ["persica"],
        "exclude_keywords": ["persicaria"],
        "backup_names": ["Persica", "Persica NPC", "Dr. Persica"],
        "iop_image_prefixes": ["GFL2_Persica", "Persica_Whole", "Persica_GFL2", "Persica.png", "NPC_Persica"],
        "local_image": ROOT / "assets" / "tdolls" / "speaker_persica_full.webp",
        "voice_prefixes": ["Persica_Daily01_JP", "Persica_Daily01", "Persica_Daily", "Persica_Greeting"],
        "local_daily": VOICE_DIR / "persica_coffee.ogg",
    },
    {
        "id": "springfield",
        "name": "Springfield",
        "short": "Springfield",
        "group": "new_gfl2",
        "doll_id": "gfl2_springfield",
        "faction": "Zucchero Café",
        "faction_tag": "ZUCCHERO CAFÉ",
        "color": "#eab308",
        "episodes": ["M1", "M3", "M4", "M6"],
        "srpg_models": ["CHA_Springfield_SSR_01", "CHA_Springfield_NPC_01", "CHA_Springfield_01"],
        "srpg_keywords": ["springfield"],
        "backup_names": ["Springfield SSR", "Springfield", "Springfield GF1"],
        "iop_image_prefixes": ["Springfield_(GFL2)_whole", "GFL2_Springfield", "Springfield_Whole"],
        "voice_prefixes": [
            "Springfield_Daily01_JP",
            "Springfield_Daily01",
            "Springfield_Greeting",
            "Springfield_DIALOGUE1_JP",
            "Springfield_HELLO_JP",
        ],
    },
    {
        "id": "centaureissi",
        "name": "Centaureissi (G36)",
        "short": "Centaureissi",
        "group": "new_gfl2",
        "doll_id": "gfl2_centaureissi",
        "faction": "Zucchero Café",
        "faction_tag": "ZUCCHERO CAFÉ",
        "color": "#eab308",
        "episodes": ["M1", "M3", "M6"],
        "srpg_models": ["CHA_Centaureissi_SSR_01", "CHA_Centaureissi_NPC_01", "CHA_G36_SSR_01"],
        "srpg_keywords": ["centaureissi", "g36"],
        "exclude_keywords": ["g36c"],
        "backup_names": ["Centaureissi SSR", "Centaureissi"],
        "iop_image_prefixes": ["Centaureissi_Whole", "GFL2_Centaureissi"],
        "voice_prefixes": [
            "Centaureissi_Daily01_JP",
            "Centaureissi_Daily01",
            "Centaureissi_Greeting",
            "Centaureissi_Login_JP",
            "G36_DIALOGUE1_JP",
            "G36_HELLO_JP",
        ],
    },
    {
        "id": "klukai",
        "name": "Klukai (HK416)",
        "short": "Klukai",
        "group": "new_gfl2",
        "doll_id": "gfl2_klukai",
        "faction": "H.I.D.E. 404",
        "faction_tag": "H.I.D.E. 404",
        "color": "#4ea8de",
        "episodes": ["M2", "M4", "M7"],
        "srpg_models": ["CHA_Clukay_SSR_01", "CHA_Klukai_SSR_01", "CHA_HK416_SSR_01"],
        "srpg_keywords": ["clukay", "klukai", "hk416"],
        "backup_names": ["Klukai SSR", "Clukay SSR", "Klukai"],
        "iop_image_prefixes": ["Klukai_Whole", "GFL2_Klukai"],
        "voice_prefixes": [
            "Klukai_Daily01_JP",
            "Clukay_Daily01_JP",
            "Klukai_Daily01",
            "HK416_DIALOGUE1_JP",
            "HK416_HELLO_JP",
        ],
    },
    {
        "id": "asteria",
        "name": "Asteria (ST AR-15)",
        "short": "Asteria",
        "group": "new_gfl2",
        "doll_id": "gfl2_asteria",
        "faction": "AR Team",
        "faction_tag": "AR TEAM",
        "color": "#4ea8de",
        "episodes": ["M2", "M4", "M7"],
        "srpg_models": ["CHA_Asteria_01", "CHA_Asteria_SSR_01", "CHA_AR15_NPC_01", "CHA_STAR15_NPC_01"],
        "srpg_keywords": ["asteria", "ar15", "star15"],
        "backup_names": ["Asteria Playable", "Asteria SSR", "Asteria", "ST AR-15"],
        "iop_image_prefixes": ["GFL2_Asteria_whole", "Asteria_Whole", "GFL2_Asteria"],
        "voice_prefixes": [
            "Asteria_Daily01_JP",
            "Asteria_Daily01_CN",
            "Asteria_Daily01",
            "AR15_DIALOGUE1_JP",
            "ST_AR-15_DIALOGUE1_JP",
            "AR15_HELLO_JP",
        ],
    },
    {
        "id": "cheeta",
        "name": "Cheeta (MP7)",
        "short": "Cheeta",
        "group": "new_gfl2",
        "doll_id": "gfl2_cheeta",
        "faction": "Frostfall Squad",
        "faction_tag": "FROSTFALL SQUAD",
        "color": "#2fa87c",
        "episodes": ["M3", "M4", "M6"],
        "srpg_models": ["CHA_Cheeta_SR_01", "CHA_Cheeta_SSR_01", "CHA_Cheeta_NPC_01"],
        "srpg_keywords": ["cheeta"],
        "backup_names": ["Cheeta SR", "Cheeta SSR", "Cheeta"],
        "iop_image_prefixes": ["Cheeta_Whole", "GFL2_Cheeta"],
        "voice_prefixes": [
            "Cheeta_Daily01_JP",
            "Cheeta_Daily01",
            "Cheeta_Greeting",
            "MP7_DIALOGUE1_JP",
            "MP7_HELLO_JP",
        ],
    },
    {
        "id": "papasha",
        "name": "Papasha (PPSh-41)",
        "short": "Papasha",
        "group": "new_gfl2",
        "doll_id": "gfl2_papasha",
        "faction": "Doll Community",
        "faction_tag": "DOLL COMMUNITY",
        "color": "#38bdf8",
        "episodes": ["M2"],
        "srpg_models": ["CHA_Papasha_SSR_01", "CHA_Papasha_SR_01", "CHA_Papasha_NPC_01"],
        "srpg_keywords": ["papasha"],
        "backup_names": ["Papasha SSR", "Papasha"],
        "iop_image_prefixes": ["Papasha_Whole", "GFL2_Papasha"],
        "voice_prefixes": [
            "Papasha_Daily01_JP",
            "Papasha_Daily01",
            "Papasha_Greeting",
            "PPSh-41_DIALOGUE1_JP",
            "PPSh41_DIALOGUE1_JP",
            "PPSh-41_HELLO_JP",
        ],
    },
    {
        "id": "nagant",
        "name": "Nagant (M1895)",
        "short": "Nagant",
        "group": "new_gfl2",
        "doll_id": "gfl2_nagant",
        "faction": "Satellite City Police",
        "faction_tag": "SATELLITE POLICE",
        "color": "#f59e0b",
        "episodes": ["M2"],
        "srpg_models": ["CHA_Nagant_SR_01", "CHA_Nagant_SSR_01", "CHA_Nagant_NPC_01"],
        "srpg_keywords": ["nagant"],
        "exclude_keywords": ["mosin"],
        "backup_names": ["Nagant SR", "Nagant"],
        "iop_image_prefixes": ["Nagant_Whole", "GFL2_Nagant"],
        "voice_prefixes": [
            "Nagant_Daily01_JP",
            "Nagant_Daily01",
            "Nagant_Greeting",
            "M1895_DIALOGUE1_JP",
            "M1895_HELLO_JP",
        ],
    },
    {
        "id": "peritya",
        "name": "Peritya",
        "short": "Peritya",
        "group": "new_gfl2",
        "doll_id": "doll_peritya",
        "faction": "Elmo Squad",
        "faction_tag": "ELMO SQUAD",
        "color": "#f07c24",
        "episodes": ["M2"],
        "srpg_models": ["CHA_Peritya_SSR_01", "CHA_Peritya_NPC_01", "CHA_Peritya_01"],
        "srpg_keywords": ["peritya"],
        "backup_names": ["Peritya SSR", "Peritya"],
        "iop_image_prefixes": ["Peritya_Whole", "GFL2_Peritya"],
        "voice_prefixes": [
            "Peritya_Daily01_JP",
            "Peritya_Daily01",
            "Peritya_Greeting",
            "PKP_DIALOGUE1_JP",
            "PKP_HELLO_JP",
        ],
    },
    {
        "id": "vepley",
        "name": "Vepley",
        "short": "Vepley",
        "group": "new_gfl2",
        "doll_id": "gfl2_vepley",
        "faction": "Elmo Core",
        "faction_tag": "ELMO CORE",
        "color": "#f07c24",
        "episodes": ["M3"],
        "srpg_models": ["CHA_Vepley_SSR_01", "CHA_Vepley_SR_01", "CHA_Vepley_Rest_01", "CHA_Vepley_NPC_01"],
        "srpg_keywords": ["vepley"],
        "backup_names": ["Vepley SSR", "Vepley SR", "Vepley Rest", "Vepley"],
        "iop_image_prefixes": ["Vepley_Whole", "GFL2_Vepley"],
        "voice_prefixes": [
            "Vepley_Daily01_JP",
            "Vepley_Daily01",
            "Vepley_Greeting",
            "Vepley_Login_JP",
        ],
    },
    # --- 10 M5 CHARACTERS (FULL EXPRESSION EXPANSION) ---
    {
        "id": "mayling",
        "name": "Mayling Shen",
        "short": "Mayling",
        "group": "m5_expand",
        "doll_id": "doll_mayling",
        "faction": "Elmo Core",
        "faction_tag": "ELMO ENGINEERING",
        "color": "#f07c24",
        "episodes": ["M1", "M2", "M3", "M4", "M5", "M6", "M7"],
        "srpg_models": ["CHA_Mayling_NPC_01", "CHA_Mayling_01"],
        "srpg_keywords": ["mayling"],
        "backup_names": ["Mayling"],
        "iop_image_prefixes": ["Mayling_Whole", "GFL2_Mayling"],
        "voice_prefixes": ["Mayling_Daily01_JP", "Mayling_Daily01", "Mayling_Daily", "Mayling_Lobby"],
        "local_daily": ROOT / "assets" / "sfx" / "mayling_bonus.mp3",
    },
    {
        "id": "voymastina",
        "name": "Voymastina (AK-15)",
        "short": "Voymastina",
        "group": "m5_expand",
        "doll_id": "doll_voymastina",
        "faction": "DEFY",
        "faction_tag": "TASK FORCE DEFY",
        "color": "#d9534f",
        "episodes": ["M5"],
        "srpg_models": ["CHA_Voymastina_SSR_01", "CHA_AK15_NPC_01"],
        "srpg_keywords": ["voymastina", "ak15"],
        "backup_names": ["Voymastina SSR", "Voymastina"],
        "iop_image_prefixes": ["GFL2_Voymastina_whole", "Voymastina_Whole"],
        "voice_prefixes": ["Voymastina_Daily01_JP", "Voymastina_Daily01", "AK-15_DIALOGUE1_JP", "AK15_DIALOGUE1_JP"],
    },
    {
        "id": "balthilde",
        "name": "Balthilde (LS/26)",
        "short": "Balthilde",
        "group": "m5_expand",
        "doll_id": "doll_balthilde",
        "faction": "Frostfall / Monsoon",
        "faction_tag": "FROSTFALL SQUAD",
        "color": "#2fa87c",
        "episodes": ["M5"],
        "below_ratio": 1.68,
        "srpg_models": ["CHA_Bathilda_SSR_01", "CHA_Bathilda_NPC_01", "CHA_Balthilde_SSR_01"],
        "srpg_keywords": ["bathilda", "balthilde"],
        "backup_names": ["Bathilde SSR", "Balthilde SSR", "Bathilde"],
        "iop_image_prefixes": ["GFL2_Bathilde_whole", "Bathilde_Whole"],
        "voice_prefixes": ["Balthilde_Daily01_JP", "Bathilde_Daily01_JP", "Bathilde_Daily01"],
    },
    {
        "id": "jiangyu",
        "name": "Jiangyu (Type 97)",
        "short": "Jiangyu",
        "group": "m5_expand",
        "doll_id": "gfl2_jiangyu",
        "faction": "Frostfall / Monsoon",
        "faction_tag": "MONSOON SQUAD",
        "color": "#2fa87c",
        "episodes": ["M5"],
        "srpg_models": ["CHA_Jiangyu_SSR_01", "CHA_Jiangyu_NPC_01"],
        "srpg_keywords": ["jiangyu"],
        "backup_names": ["Jiangyu SSR", "Jiangyu"],
        "iop_image_prefixes": ["Jiangyu_Whole", "GFL2_Jiangyu"],
        "voice_prefixes": ["Jiangyu_Daily01_JP", "Jiangyu_Daily01", "Type97_DIALOGUE1_JP"],
    },
    {
        "id": "krolik",
        "name": "Krolik (Charolic)",
        "short": "Krolik",
        "group": "m5_expand",
        "doll_id": "doll_krolik",
        "faction": "Elmo Core",
        "faction_tag": "ELMO VANGUARD",
        "color": "#f07c24",
        "episodes": ["M1", "M2", "M3", "M4", "M5", "M6", "M7"],
        "below_ratio": 1.12,
        "face_ratio": 0.42,
        "srpg_models": ["CHA_Charolic_SR_01", "CHA_Charolic_SSR_01", "CHA_Krolik_SR_01"],
        "srpg_keywords": ["charolic", "krolik"],
        "backup_names": ["Krolik SR", "Krolik SSR", "Charolic SR"],
        "iop_image_prefixes": ["Charolic_Whole", "Krolik_Whole"],
        "voice_prefixes": ["Krolik_Daily01_JP", "Charolic_Daily01_JP", "Krolik_Daily01"],
    },
    {
        "id": "colphne",
        "name": "Colphne",
        "short": "Colphne",
        "group": "m5_expand",
        "doll_id": "doll_colphne",
        "faction": "Elmo Core",
        "faction_tag": "ELMO MEDICAL",
        "color": "#f07c24",
        "episodes": ["M1", "M2", "M3", "M4", "M5", "M6", "M7"],
        "below_ratio": 1.78,
        "prefer_backup": True,  # srpg-kr Colphne model has broken eye UV
        "srpg_models": ["CHA_Colphne_SSR_01", "CHA_Colphne_N_01", "CHA_Colphne_SR_01"],
        "srpg_keywords": ["colphne"],
        "backup_names": ["Colphne SR", "Colphne N", "Colphne"],
        "iop_image_prefixes": ["Colphne_Whole", "GFL2_Colphne"],
        "voice_prefixes": ["Colphne_Daily01_JP", "Colphne_Daily01"],
    },
    {
        "id": "leva",
        "name": "Leva (UMP45)",
        "short": "Leva",
        "group": "m5_expand",
        "doll_id": "gfl2_leva",
        "faction": "H.I.D.E. 404",
        "faction_tag": "H.I.D.E. 404",
        "color": "#4ea8de",
        "episodes": ["M5"],
        "srpg_models": ["CHA_Levva_SSR_01", "CHA_Leva_SSR_01", "CHA_UMP45_NPC_01"],
        "srpg_keywords": ["levva", "leva"],
        "backup_names": ["Leva SSR", "Leva"],
        "iop_image_prefixes": ["Leva_whole", "GFL2_Leva"],
        "voice_prefixes": ["Leva_Daily01_JP", "Leva_Daily01", "UMP45_DIALOGUE1_JP", "UMP45_HELLO_JP"],
    },
    {
        "id": "soppo",
        "name": "Soppo (M4 SOPMOD II)",
        "short": "Soppo",
        "group": "m5_expand",
        "doll_id": "doll_soppo",
        "faction": "AR Team",
        "faction_tag": "AR TEAM",
        "color": "#4ea8de",
        "episodes": ["M5"],
        "below_ratio": 2.05,
        "srpg_models": ["CHA_Soppo_02", "CHA_Sop_NPC_01", "CHA_Soppo_SSR_01"],
        "srpg_keywords": ["soppo", "sop_npc"],
        "backup_names": ["Soppo Playable", "Soppo NPC", "Soppo"],
        "iop_image_prefixes": ["Soppo_whole", "GFL2_Soppo"],
        "voice_prefixes": ["Soppo_Daily01_JP", "Soppo_Daily01", "M4_SOPMOD_II_DIALOGUE1_JP", "M4_SOPMOD_II_HELLO_JP"],
    },
    {
        "id": "koleda",
        "name": "Koleda (AK-12)",
        "short": "Koleda",
        "group": "m5_expand",
        "doll_id": "gfl2_koleda",
        "faction": "DEFY",
        "faction_tag": "TASK FORCE DEFY",
        "color": "#d9534f",
        "episodes": ["M5"],
        "srpg_models": ["CHA_Koleda_01", "CHA_Koleda_SSR_01", "CHA_AK12_NPC_01"],
        "srpg_keywords": ["koleda", "ak12"],
        "backup_names": ["Koleda Playable", "Koleda", "AK-12"],
        "iop_image_prefixes": ["GFL2_Koleda_GFL2_whole", "Koleda_Whole"],
        "voice_prefixes": ["Koleda_Daily01_JP", "Koleda_Daily01", "AK-12_DIALOGUE1_JP", "AK12_DIALOGUE1_JP"],
    },
    {
        "id": "vector",
        "name": "Vector",
        "short": "Vector",
        "group": "m5_expand",
        "doll_id": "gfl2_vector",
        "faction": "H.I.D.E. 404",
        "faction_tag": "H.I.D.E. 404 · INCENDIARY",
        "color": "#4ea8de",
        "episodes": ["M5"],
        "srpg_models": ["CHA_Vector_SSR_01", "CHA_Vector_NPC_01"],
        "srpg_keywords": ["vector"],
        "backup_names": ["Vector SSR", "Vector"],
        "iop_image_prefixes": ["Vector_Whole", "GFL2_Vector"],
        "voice_prefixes": ["Vector_Daily01_JP", "Vector_Daily01", "Vector_DIALOGUE1_JP", "Vector_HELLO_JP"],
    },
    # --- 2 GFL1 FULL-BODY TRANSPARENT CHARACTERS ---
    {
        "id": "lee_enfield",
        "name": "Lee-Enfield",
        "short": "Lee-Enfield",
        "group": "gfl1",
        "is_gfl1": True,
        "doll_id": "gfl1_lee_enfield",
        "faction": "Griffin Legacy",
        "faction_tag": "GRIFFIN LEGACY",
        "color": "#d97706",
        "episodes": ["M1"],
        "local_image": ROOT / "assets" / "tdolls" / "gfl1_lee_enfield_full.webp",
        "gfl1_iop_files": {
            "Whole": ["Lee-Enfield.png", "Lee-Enfield_Whole.png"],
            "D": ["Lee-Enfield_D.png", "Lee-Enfield_Whole_D.png"],
        },
        "voice_prefixes": [
            "Lee-Enfield_DIALOGUE1_JP",
            "MLEMK1_DIALOGUE1_JP",
            "Lee-Enfield_HELLO_JP",
            "MLEMK1_HELLO_JP",
        ],
    },
    {
        "id": "m1_garand",
        "name": "M1 Garand",
        "short": "M1 Garand",
        "group": "gfl1",
        "is_gfl1": True,
        "doll_id": "gfl1_m1_garand",
        "faction": "Griffin Legacy",
        "faction_tag": "GRIFFIN LEGACY",
        "color": "#d97706",
        "episodes": ["M1"],
        "local_image": ROOT / "assets" / "tdolls" / "gfl1_m1_garand_full.webp",
        "gfl1_iop_files": {
            "Whole": ["M1_Garand.png", "M1_Garand_Whole.png"],
            "D": ["M1_Garand_D.png", "M1_Garand_Whole_D.png"],
        },
        "voice_prefixes": [
            "M1_Garand_DIALOGUE1_JP",
            "M1_DIALOGUE1_JP",
            "M1_Garand_HELLO_JP",
            "M1_HELLO_JP",
        ],
    },
]

CHAR_BY_ID: Dict[str, Dict[str, Any]] = {c["id"]: c for c in CHARACTERS}


# ==============================================================================
# HELPERS: NAMING, TAG SUGGESTION, IOP WIKI API, PAYLOAD LOADER
# ==============================================================================
def sanitize_filename_stem(raw_name: str) -> str:
    """Clean a raw Live2D expression/motion name into a safe filename stem."""
    s = (raw_name or "").strip()
    for suffix in (".exp3.exp3.json", ".exp3.json", ".motion3.json", ".exp3", ".motion3", ".json"):
        if s.lower().endswith(suffix):
            s = s[: -len(suffix)]
    s = re.sub(r'[\\/:*?"<>|\s]+', "_", s)
    s = re.sub(r"_+", "_", s).strip("._")
    return s or "Default"


def suggest_tag(raw_name: str, kind: str = "expression") -> Optional[str]:
    """Return a best-guess VN expression tag from the raw expression name."""
    if kind == "motion":
        return None
    low = (raw_name or "").lower()
    for suffix in (".exp3.exp3.json", ".exp3.json", ".exp3", ".json"):
        if low.endswith(suffix):
            low = low[: -len(suffix)]

    if low in ("whole", "default", "base pose", "base_pose"):
        return "neutral"
    if low == "d" or low.endswith("_d"):
        return "serious"

    rules: List[Tuple[str, Tuple[str, ...]]] = [
        ("neutral", ("idle", "normal", "default", "base", "calm")),
        ("shy", ("shy", "blush", "embarrass", "bashful", "timid", "awkward")),
        ("shock", ("surpris", "shock", "panic", "scared", "fear", "startl", "amaze", "astonish", "stun", "horr", "gasp", "fluster")),
        ("angry", ("angry", "anger", "mad", "rage", "furious", "annoy", "irritat", "disdain", "glare", "fierce", "scowl")),
        ("smug", ("smirk", "smug", "ridicule", "proud", "wink", "tease", "confident", "cocky", "sneer", "mock", "playful")),
        ("sad", ("sad", "cry", "tear", "sorrow", "depress", "gloom", "sorry", "apolog", "disappoint", "hurt", "pain", "lonely", "melanchol", "pity", "unhappy")),
        ("serious", ("serious", "think", "stern", "focus", "solemn", "cold", "disagree", "suppress", "supperss", "frown", "suspici", "doubt", "speechless", "trouble", "worry", "tired", "sigh", "determin", "alert", "intense")),
        ("happy", ("smile", "happy", "laugh", "joy", "cheer", "glad", "delight", "pleasant", "gentle", "excited", "grin")),
    ]
    for tag, keywords in rules:
        if any(kw in low for kw in keywords):
            return tag
    return None


def sort_expressions_neutral_first(expr_items: List[Dict[str, str]]) -> List[Dict[str, str]]:
    """Put the cleanest Idle/Normal/Base pose expression first so crop framing locks on neutral."""
    def score(item: Dict[str, str]) -> Tuple[int, int, str]:
        label = (item.get("label") or item.get("value") or "").lower()
        if "idle_01" in label or label in ("idle", "base pose", "normal"):
            return (0, len(label), label)
        if "idle" in label or "normal" in label or "base" in label or "default" in label:
            return (1, len(label), label)
        return (2, len(label), label)

    return sorted(expr_items, key=score)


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


def iop_api_query(params: Dict[str, Any]) -> Dict[str, Any]:
    """Perform a MediaWiki API GET query on iopwiki.com."""
    q = dict(params)
    q["format"] = "json"
    url = f"{IOP_API_URL}?{urllib.parse.urlencode(q)}"
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


def iop_resolve_file_url(filenames: List[str]) -> Tuple[Optional[str], Optional[str]]:
    """Resolve exact File:<name> titles on IOP Wiki to their direct image URLs."""
    if not filenames:
        return None, None
    titles = "|".join(f"File:{fn}" for fn in filenames)
    try:
        data = iop_api_query({"action": "query", "titles": titles, "prop": "imageinfo", "iiprop": "url"})
        pages = data.get("query", {}).get("pages", {})
        by_title: Dict[str, str] = {}
        for page in pages.values():
            if "missing" in page:
                continue
            ii = page.get("imageinfo") or []
            if ii and ii[0].get("url"):
                by_title[(page.get("title") or "").lower()] = ii[0]["url"]
        for fn in filenames:
            key = f"file:{fn.replace('_', ' ')}".lower()
            key_u = f"file:{fn}".lower()
            if key in by_title:
                return fn, by_title[key]
            if key_u in by_title:
                return fn, by_title[key_u]
    except Exception as exc:
        print(f"  [iop warn] imageinfo failed for {filenames}: {exc}")
    return None, None


def iop_search_image_by_prefixes(prefixes: List[str]) -> Tuple[Optional[str], Optional[str]]:
    """Search IOP Wiki allimages for transparent PNG/WebP portraits matching prefixes."""
    for pref in prefixes:
        try:
            data = iop_api_query({"action": "query", "list": "allimages", "aiprefix": pref, "ailimit": 15})
            items = data.get("query", {}).get("allimages", [])
            # Prefer full/whole PNGs, avoid icons/chibi/skill thumbnails
            ranked: List[Tuple[int, str, str]] = []
            for item in items:
                name = item.get("name", "")
                url = item.get("url", "")
                low = name.lower()
                if not low.endswith((".png", ".webp")):
                    continue
                if any(bad in low for bad in ("icon", "chibi", "skill", "avatar", "head", "mini", "bg_", "card")):
                    continue
                prio = 0 if "whole" in low else (1 if low.endswith(".png") else 2)
                ranked.append((prio, name, url))
            if ranked:
                ranked.sort(key=lambda x: (x[0], len(x[1])))
                return ranked[0][1], ranked[0][2]
        except Exception as exc:
            print(f"  [iop warn] allimages failed for {pref}: {exc}")
    return None, None


def download_image_url(url: str) -> Image.Image:
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=25) as resp:
        raw = resp.read()
    return Image.open(io.BytesIO(raw)).convert("RGBA")


# ==============================================================================
# IMAGE PROCESSING: WAIST-UP 820px CROP + HEAD-SHOULDER METRICS (PROVEN M5)
# ==============================================================================
def detect_face_center_y(im: Image.Image, is_full_body: bool = False) -> Tuple[float, float]:
    """Estimate vertical face center and head height using upper-center anime skin density."""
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
    """Measure opaque shoulder span & compute recommended VN stage scale / offsetY."""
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

    # Account for tall ears/hats pushing face_y lower than 35% (like Krolik)
    face_pct = (face_y_px / max(1.0, float(h))) * 100.0
    raw_scale = REF_FACE_HEIGHT_PX / max(72.0, face_h_px)
    if face_pct > 38.5:
        raw_scale = max(raw_scale, min(1.15, face_pct / 35.5))
    rec_scale = round(max(0.88, min(1.15, raw_scale)), 2)
    rec_offset_y = int(round((1.0 - rec_scale) * 140))
    return {
        "face_h_px": round(face_h_px, 1),
        "shoulder_w_px": round(shoulder_w, 1),
        "recommended_scale": rec_scale,
        "recommended_offset_y": max(-8, min(42, rec_offset_y)),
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
    Trim empty margins and normalize to waist-up framing (820px height, face ~35% from top,
    bottom flush with y=820px, preserving tall ears/hats).
    Reusing locked_params from the neutral expression ensures zero jitter across expressions.
    """
    im = raw_im.convert("RGBA")

    if locked_params is not None:
        iw, ih = im.size
        cx0 = max(0, min(iw - 1, int(locked_params["crop_x0"])))
        cy0 = max(0, min(ih - 1, int(locked_params["crop_y0"])))
        cx1 = max(cx0 + 1, min(iw, int(locked_params["crop_x1"])))
        cy1 = max(cy0 + 1, min(ih, int(locked_params["crop_y1"])))
        scale = float(locked_params["scale"])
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

    # Preserve tall ears/hats (like Krolik) with at least 10px headroom at top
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

    params: Dict[str, float] = {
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


def image_visual_diff(im_a: Image.Image, im_b: Image.Image) -> float:
    """Compute mean absolute RGBA difference (0..255) on 64x64 thumbnails to detect distinct poses."""
    a_small = im_a.convert("RGBA").resize((64, 64), Image.Resampling.BILINEAR)
    b_small = im_b.convert("RGBA").resize((64, 64), Image.Resampling.BILINEAR)
    pa = a_small.tobytes()
    pb = b_small.tobytes()
    diff = sum(abs(x - y) for x, y in zip(pa, pb))
    return diff / max(1, len(pa))


# ==============================================================================
# AUDIO: DAILY 01 DOWNLOAD + FFMPEG MP3 CONVERSION (96kbps FOR SAFARI iPHONE)
# ==============================================================================
def find_ffmpeg_exe() -> Optional[str]:
    """Locate ffmpeg in PATH or via bundled imageio-ffmpeg."""
    exe = shutil.which("ffmpeg")
    if exe:
        return exe
    try:
        import imageio_ffmpeg  # type: ignore

        bundled = imageio_ffmpeg.get_ffmpeg_exe()
        if bundled and Path(bundled).exists():
            return bundled
    except Exception:
        pass
    return None


def convert_to_mp3(src_path: Path, dst_mp3: Path, ffmpeg_exe: Optional[str]) -> bool:
    """Convert any audio file (.ogg/.wav/.mp3) to Safari-compatible 96kbps MP3."""
    if not ffmpeg_exe:
        if src_path.suffix.lower() == ".mp3":
            if src_path.resolve() != dst_mp3.resolve():
                shutil.copy2(src_path, dst_mp3)
            return True
        print(f"  [voice warn] ffmpeg not found; cannot convert {src_path.name} -> {dst_mp3.name}")
        return False

    tmp_out = dst_mp3.with_suffix(".tmp.mp3")
    cmd = [
        ffmpeg_exe,
        "-y",
        "-hide_banner",
        "-loglevel",
        "error",
        "-i",
        str(src_path),
        "-vn",
        "-codec:a",
        "libmp3lame",
        "-b:a",
        "96k",
        "-ar",
        "44100",
        str(tmp_out),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode == 0 and tmp_out.exists() and tmp_out.stat().st_size > 512:
        tmp_out.replace(dst_mp3)
        return True
    if tmp_out.exists():
        tmp_out.unlink(missing_ok=True)
    print(f"  [voice warn] ffmpeg failed for {src_path.name}: {res.stderr.strip()}")
    return False


def find_iop_daily_audio(prefixes: List[str]) -> Tuple[Optional[str], Optional[str]]:
    """Query IOP Wiki MediaWiki API for calm Daily 01 / Dialogue 1 / Greeting audio (no combat/skill)."""
    for pref in prefixes:
        try:
            data = iop_api_query({"action": "query", "list": "allimages", "aiprefix": pref, "ailimit": 12})
            for item in data.get("query", {}).get("allimages", []):
                name = item.get("name", "")
                low = name.lower()
                if not low.endswith((".ogg", ".mp3", ".wav", ".m4a")):
                    continue
                if any(bad in low for bad in VOICE_BAD_KEYWORDS):
                    continue
                return name, item["url"]
        except Exception as exc:
            print(f"  [voice warn] IOP query failed for {pref}: {exc}")
    return None, None


def sync_all_voices(selected_chars: List[Dict[str, Any]], skip_existing: bool = True) -> Dict[str, Dict[str, Any]]:
    """
    Ensure every selected character has assets/voices/vn/<char_id>_daily01.mp3 (96kbps).
    Also converts existing M5 .ogg files to .mp3 so iPhone Safari plays all voices reliably.
    """
    VOICE_DIR.mkdir(parents=True, exist_ok=True)
    ffmpeg_exe = find_ffmpeg_exe()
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

    # First: convert any legacy M5 *_daily01.ogg already present in assets/voices/vn/ to .mp3
    for ogg_file in sorted(VOICE_DIR.glob("*_daily01.ogg")):
        mp3_file = ogg_file.with_suffix(".mp3")
        if mp3_file.exists() and mp3_file.stat().st_size > 1024 and skip_existing:
            continue
        if convert_to_mp3(ogg_file, mp3_file, ffmpeg_exe):
            cid_legacy = ogg_file.stem.replace("_daily01", "")
            rel = mp3_file.relative_to(ROOT).as_posix()
            kb = round(mp3_file.stat().st_size / 1024.0, 1)
            results[cid_legacy] = {"file": rel, "source": f"converted:{ogg_file.name}", "size_kb": kb}
            print(f"[VOICE M5->MP3] {cid_legacy:14s} -> {rel} ({kb} KB)")

    for cfg in selected_chars:
        cid = cfg["id"]
        dst_mp3 = VOICE_DIR / f"{cid}_daily01.mp3"
        legacy_ogg = VOICE_DIR / f"{cid}_daily01.ogg"

        if dst_mp3.exists() and dst_mp3.stat().st_size > 1024 and skip_existing:
            rel = dst_mp3.relative_to(ROOT).as_posix()
            results.setdefault(
                cid,
                {"file": rel, "source": "existing_mp3", "size_kb": round(dst_mp3.stat().st_size / 1024.0, 1)},
            )
            print(f"[VOICE SKIP]    {cid:14s} -> {rel}")
            continue

        if legacy_ogg.exists() and legacy_ogg.stat().st_size > 1024:
            if convert_to_mp3(legacy_ogg, dst_mp3, ffmpeg_exe):
                rel = dst_mp3.relative_to(ROOT).as_posix()
                kb = round(dst_mp3.stat().st_size / 1024.0, 1)
                results[cid] = {"file": rel, "source": f"converted:{legacy_ogg.name}", "size_kb": kb}
                print(f"[VOICE CONV]    {cid:14s} -> {rel} ({kb} KB)")
                continue

        fname, audio_url = find_iop_daily_audio(cfg.get("voice_prefixes", []))
        if audio_url and fname:
            try:
                req = urllib.request.Request(audio_url, headers=HEADERS)
                raw = urllib.request.urlopen(req, timeout=25).read()
                ext = Path(fname).suffix.lower() or ".ogg"
                with tempfile.NamedTemporaryFile(delete=False, suffix=ext) as tf:
                    tf.write(raw)
                    tmp_in = Path(tf.name)
                try:
                    ok = convert_to_mp3(tmp_in, dst_mp3, ffmpeg_exe)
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

        local_daily = cfg.get("local_daily")
        if local_daily and Path(local_daily).exists():
            src = Path(local_daily)
            if convert_to_mp3(src, dst_mp3, ffmpeg_exe):
                rel = dst_mp3.relative_to(ROOT).as_posix()
                kb = round(dst_mp3.stat().st_size / 1024.0, 1)
                results[cid] = {"file": rel, "source": f"local:{src.name}", "size_kb": kb}
                print(f"[VOICE LOCAL]   {cid:14s} -> {rel} ({kb} KB, {src.name})")
                continue

        # Fallback record if only legacy ogg exists and ffmpeg failed
        if legacy_ogg.exists():
            rel = legacy_ogg.relative_to(ROOT).as_posix()
            results[cid] = {"file": rel, "source": "legacy_ogg", "size_kb": round(legacy_ogg.stat().st_size / 1024.0, 1)}
            print(f"[VOICE OGG]     {cid:14s} -> {rel} (ffmpeg missing)")
        else:
            print(f"[VOICE MISS]    {cid}")

    VOICE_MANIFEST_PATH.write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[audio] Saved voice manifest -> {VOICE_MANIFEST_PATH.relative_to(ROOT).as_posix()} ({len(results)} entries)")
    return results


# ==============================================================================
# PLAYWRIGHT LIVE2D CRAWLER (ALL EXPRESSIONS + DISTINCT MOTIONS)
# ==============================================================================
WEBGL_INIT_SCRIPT = """
localStorage.setItem('bgcolor', '#00000000');
const origGetContext = HTMLCanvasElement.prototype.getContext;
HTMLCanvasElement.prototype.getContext = function(type, attrs) {
    if (type && (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl')) {
        attrs = Object.assign({}, attrs, { preserveDrawingBuffer: true, alpha: true });
    }
    return origGetContext.call(this, type, attrs);
};
"""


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
            kw: Dict[str, Any] = {"headless": True, "args": args}
            if ch:
                kw["channel"] = ch
            browser = p.chromium.launch(**kw)
            print(f"[browser] Launched Playwright Chromium (channel={ch or 'bundled'})")
            return browser
        except Exception:
            continue
    raise RuntimeError("Could not launch Edge, Chrome, or Playwright Chromium!")


def capture_canvas_png(page) -> Image.Image:
    """Capture current transparent WebGL canvas as a PIL RGBA Image."""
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


def disable_eye_blink(page) -> None:
    """Turn off Eye Blink checkbox on Live2D viewer pages so eyes are never caught mid-blink."""
    page.evaluate(
        """() => {
            const headings = Array.from(document.querySelectorAll('h2, h3, h4, label, span'));
            for (const h of headings) {
                const txt = (h.textContent || '').trim().toLowerCase();
                if (!txt || txt.length > 40) continue;
                if (txt.includes('eye blink') || txt === 'blink' || txt.includes('eyeblink')) {
                    let cb = h.nextElementSibling;
                    if (!cb || cb.tagName !== 'INPUT') {
                        cb = h.querySelector('input[type="checkbox"]');
                    }
                    if (!cb && h.parentElement) {
                        cb = h.parentElement.querySelector('input[type="checkbox"]');
                    }
                    if (cb && cb.type === 'checkbox' && cb.checked) {
                        cb.click();
                    }
                }
            }
        }"""
    )


def inspect_viewer_controls(page, is_backup: bool = False) -> Dict[str, Any]:
    """
    Discover Expression <select> and Motion <select>/buttons dynamically on either
    srpg-kr.github.io/live2d/ or 0x795e69d8.github.io/live2d/.
    """
    return page.evaluate(
        """(isBackup) => {
            const getContextLabel = (el) => {
                const parts = [];
                if (el.id) parts.push(el.id);
                if (el.name) parts.push(el.name);
                if (el.getAttribute('aria-label')) parts.push(el.getAttribute('aria-label'));
                let prev = el.previousElementSibling;
                let hops = 0;
                while (prev && hops < 3) {
                    const t = (prev.textContent || '').trim();
                    if (t && t.length < 60) parts.push(t);
                    prev = prev.previousElementSibling;
                    hops++;
                }
                if (el.parentElement) {
                    const h = el.parentElement.querySelector('h2, h3, h4, label');
                    if (h) parts.push((h.textContent || '').trim());
                }
                return parts.join(' ').toLowerCase();
            };

            const selects = Array.from(document.querySelectorAll('select')).map((s, idx) => {
                const label = getContextLabel(s);
                const opts = Array.from(s.options).map(o => ({
                    value: o.value,
                    label: (o.text || o.value || '').trim(),
                }));
                return { idx, label, opts };
            });

            let bgIdx = -1;
            let expIdx = -1;
            let motIdx = -1;

            for (const s of selects) {
                const optJoined = s.opts.map(o => (o.label + ' ' + o.value).toLowerCase()).join(' ');
                if (s.label.includes('background') || s.label.includes('bg') || optJoined.includes('no background')) {
                    if (bgIdx < 0) bgIdx = s.idx;
                }
            }
            if (isBackup && bgIdx < 0 && selects.length >= 2) {
                bgIdx = 0;
            }

            // Locate Expression select
            for (const s of selects) {
                if (s.idx === bgIdx) continue;
                const optJoined = s.opts.map(o => o.label + ' ' + o.value).join(' ');
                if (
                    s.label.includes('expression') ||
                    optJoined.includes('EMO_') ||
                    optJoined.includes('.exp3') ||
                    optJoined.includes('Base pose')
                ) {
                    expIdx = s.idx;
                    break;
                }
            }
            if (expIdx < 0) {
                const cand = selects.find(s => s.idx !== bgIdx && s.opts.length > 1);
                if (cand) expIdx = cand.idx;
            }

            // Locate Motion select (different from bg and expression)
            for (const s of selects) {
                if (s.idx === bgIdx || s.idx === expIdx) continue;
                const optJoined = s.opts.map(o => (o.label + ' ' + o.value).toLowerCase()).join(' ');
                if (
                    s.label.includes('motion') ||
                    s.label.includes('animation') ||
                    s.label.includes('pose') ||
                    optJoined.includes('.motion3') ||
                    optJoined.includes('tap') ||
                    optJoined.includes('act_') ||
                    optJoined.includes('idle')
                ) {
                    motIdx = s.idx;
                    break;
                }
            }

            // Also check for Motion buttons under a Motion heading if no motion <select>
            const motionButtons = [];
            if (motIdx < 0) {
                const headings = Array.from(document.querySelectorAll('h2, h3, h4'));
                for (const h of headings) {
                    const ht = (h.textContent || '').trim().toLowerCase();
                    if (ht.includes('motion') || ht.includes('animation') || ht.includes('pose')) {
                        const container = h.nextElementSibling || h.parentElement;
                        if (container) {
                            container.querySelectorAll('button').forEach((b, bi) => {
                                const bt = (b.textContent || b.title || '').trim();
                                if (bt && !bt.toLowerCase().includes('reset')) {
                                    motionButtons.push({ idx: bi, label: bt, heading: ht });
                                }
                            });
                        }
                        break;
                    }
                }
            }

            const filterRealOpts = (arr) => arr.filter(o => {
                const l = (o.label || '').toLowerCase();
                const v = (o.value || '').trim();
                if (!v && !l) return false;
                if (l === 'select...' || l === 'none' || l === '---' || l === 'select expression' || l === 'select motion') {
                    return false;
                }
                return v !== '' || l === 'base pose';
            });

            return {
                bgIdx,
                expIdx,
                motIdx,
                expressions: expIdx >= 0 ? filterRealOpts(selects[expIdx].opts) : [],
                motions: motIdx >= 0 ? filterRealOpts(selects[motIdx].opts) : [],
                motionButtons,
            };
        }""",
        is_backup,
    )


def select_option_by_index(page, sel_idx: int, value: str) -> bool:
    """Select an option on the N-th <select> element cleanly (with React/Vue event dispatch fallback)."""
    try:
        page.locator("select").nth(sel_idx).select_option(value=value, timeout=5000)
        return True
    except Exception:
        return bool(
            page.evaluate(
                """({selIdx, val}) => {
                    const sels = Array.from(document.querySelectorAll('select'));
                    const sel = sels[selIdx];
                    if (!sel) return false;
                    const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
                    setter.call(sel, val);
                    sel.dispatchEvent(new Event('input', { bubbles: true }));
                    sel.dispatchEvent(new Event('change', { bubbles: true }));
                    return true;
                }""",
                {"selIdx": sel_idx, "val": value},
            )
        )


def pick_distinct_motions(motion_items: List[Dict[str, str]], max_motions: int = 3) -> List[Dict[str, str]]:
    """Select up to `max_motions` non-Idle, varied motion/pose candidates."""
    if max_motions <= 0 or not motion_items:
        return []
    candidates: List[Dict[str, str]] = []
    seen_roots = set()
    for item in motion_items:
        lbl = (item.get("label") or item.get("value") or "").strip()
        low = lbl.lower()
        if not lbl or any(skip in low for skip in MOTION_SKIP_KEYWORDS):
            continue
        # Group numbered variants like TapBody_01 / TapBody_02 so we favor distinct pose categories first
        root = re.sub(r"[\s_\-]?\d+(\.motion3\.json)?$", "", low)
        if root in seen_roots:
            continue
        seen_roots.add(root)
        candidates.append(item)
        if len(candidates) >= max_motions:
            break
    return candidates


def select_srpg_model(page, char_cfg: Dict[str, Any]) -> Optional[str]:
    """Expand groups and click the matching Live2D model button on srpg-kr.github.io/live2d/."""
    page.evaluate(
        """() => {
            document.querySelectorAll('.l2d-group-toggle').forEach(btn => {
                if (btn.getAttribute('aria-expanded') === 'false') btn.click();
            });
        }"""
    )
    page.wait_for_timeout(250)

    # Tier 1: exact title match from curated list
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
            return mid

    # Tier 2: guarded keyword fallback (with explicit exclusions)
    keywords = [k.lower() for k in char_cfg.get("srpg_keywords", [])]
    excludes = [k.lower() for k in char_cfg.get("exclude_keywords", [])] + ["enemy", "boss", "chibi"]
    if not keywords:
        return None

    matched = page.evaluate(
        """({keywords, excludes}) => {
            const btns = Array.from(document.querySelectorAll('button.l2d-model-option'));
            const cands = [];
            for (const b of btns) {
                const title = (b.getAttribute('title') || '').trim();
                const text = (b.textContent || '').trim();
                const low = (title + ' ' + text).toLowerCase();
                if (!keywords.some(k => low.includes(k))) continue;
                if (excludes.some(ex => low.includes(ex))) continue;
                let prio = 5;
                if (low.includes('_ssr_01')) prio = 0;
                else if (low.includes('_sr_01')) prio = 1;
                else if (low.endsWith('_01') || low.includes('_01 ')) prio = 2;
                else if (low.includes('_02')) prio = 3;
                else if (low.includes('_npc_01')) prio = 4;
                if (low.includes('skin') || low.includes('swim') || low.includes('costume')) prio += 10;
                cands.push({ prio, len: title.length, title, btn: b });
            }
            if (!cands.length) return null;
            cands.sort((a, b) => a.prio - b.prio || a.len - b.len);
            cands[0].btn.click();
            return cands[0].title || (cands[0].btn.textContent || '').trim();
        }""",
        {"keywords": keywords, "excludes": excludes},
    )
    return matched


def select_backup_model(page, char_cfg: Dict[str, Any]) -> Optional[str]:
    """Click the matching Live2D model button on 0x795e69d8.github.io/live2d/."""
    # Tier 1: exact text match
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
            return bname

    # Tier 2: guarded keyword fallback
    keywords = [k.lower() for k in char_cfg.get("srpg_keywords", [])]
    excludes = [k.lower() for k in char_cfg.get("exclude_keywords", [])] + ["enemy", "boss", "chibi"]
    if not keywords:
        return None

    return page.evaluate(
        """({keywords, excludes}) => {
            const btns = Array.from(document.querySelectorAll('button'));
            const cands = [];
            for (const b of btns) {
                const txt = (b.textContent || '').trim();
                const low = txt.toLowerCase();
                if (!txt || txt.length > 45) continue;
                if (!keywords.some(k => low.includes(k))) continue;
                if (excludes.some(ex => low.includes(ex))) continue;
                let prio = 4;
                if (low.includes('ssr')) prio = 0;
                else if (low.includes('sr')) prio = 1;
                else if (low.includes('playable')) prio = 2;
                else if (low.includes('npc')) prio = 3;
                if (low.includes('skin') || low.includes('swim')) prio += 10;
                cands.push({ prio, len: txt.length, txt, btn: b });
            }
            if (!cands.length) return null;
            cands.sort((a, b) => a.prio - b.prio || a.len - b.len);
            cands[0].btn.click();
            return cands[0].txt;
        }""",
        {"keywords": keywords, "excludes": excludes},
    )


def wait_for_model_ready(page, prev_expr_sig: str, is_backup: bool) -> Dict[str, Any]:
    """Wait until the new model's expression menu updates and the WebGL canvas is ready."""
    page.wait_for_timeout(1800)
    controls: Dict[str, Any] = {}
    for _ in range(24):
        controls = inspect_viewer_controls(page, is_backup=is_backup)
        exprs = controls.get("expressions") or []
        sig = "|".join(e.get("label", "") for e in exprs)
        canvas_ok = page.evaluate(
            """() => {
                const c = document.querySelector('canvas.l2d-canvas') || document.querySelector('canvas');
                return !!(c && c.width >= 100 && c.height >= 100);
            }"""
        )
        if canvas_ok and exprs and (sig != prev_expr_sig or prev_expr_sig == ""):
            break
        page.wait_for_timeout(500)

    # Settle Cubism textures + physics
    page.wait_for_timeout(1200)
    disable_eye_blink(page)
    if is_backup and controls.get("bgIdx", -1) >= 0:
        select_option_by_index(page, controls["bgIdx"], "")
    page.wait_for_timeout(350)
    return inspect_viewer_controls(page, is_backup=is_backup)


def crawl_live2d_character(
    page,
    char_cfg: Dict[str, Any],
    source_tag: str,
    is_backup: bool,
    char_dir: Path,
    skip_existing: bool,
    prev_entry: Optional[Dict[str, Any]],
    max_motions: int = 3,
) -> Tuple[Optional[str], List[Dict[str, Any]], List[str], Optional[Dict[str, float]]]:
    """
    Select the Live2D model on srpg-kr or 0x795e69d8, capture ALL expressions + up to
    `max_motions` distinct non-Idle poses, post-process to 820px WebP, and save into
    assets/vn_sprites_catalog/<char_id>/<raw_exp_name>.webp.
    """
    before_controls = inspect_viewer_controls(page, is_backup=is_backup)
    prev_sig = "|".join(e.get("label", "") for e in (before_controls.get("expressions") or []))

    model_id = select_backup_model(page, char_cfg) if is_backup else select_srpg_model(page, char_cfg)
    if not model_id:
        return None, [], [], None

    controls = wait_for_model_ready(page, prev_sig, is_backup=is_backup)
    exp_idx = controls.get("expIdx", -1)
    raw_exprs = controls.get("expressions") or []
    mot_idx = controls.get("motIdx", -1)
    raw_motions = controls.get("motions") or []
    motion_buttons = controls.get("motionButtons") or []

    all_motion_names = [m.get("label") or m.get("value") for m in raw_motions] or [
        b.get("label") for b in motion_buttons
    ]

    if not raw_exprs:
        # Model exists with default pose only (no named expressions)
        raw_exprs = [{"value": "", "label": "Default"}]

    ordered_exprs = sort_expressions_neutral_first(raw_exprs)

    # Prepare unique safe stems for every expression
    used_stems: Dict[str, int] = {}
    planned_exprs: List[Tuple[Dict[str, str], str]] = []
    for item in ordered_exprs:
        raw_lbl = item.get("label") or item.get("value") or "Default"
        stem = sanitize_filename_stem(raw_lbl)
        if stem in used_stems:
            used_stems[stem] += 1
            stem = f"{stem}_{used_stems[stem]}"
        else:
            used_stems[stem] = 1
        planned_exprs.append((item, stem))

    prev_meta_by_file: Dict[str, Dict[str, Any]] = {}
    if prev_entry:
        for sp in prev_entry.get("sprites", []):
            prev_meta_by_file[sp.get("filename", "")] = sp

    locked_params: Optional[Dict[str, float]] = None
    if prev_entry and prev_entry.get("model_id") == model_id and prev_entry.get("crop_lock"):
        locked_params = dict(prev_entry["crop_lock"])

    char_dir.mkdir(parents=True, exist_ok=True)
    sprites_out: List[Dict[str, Any]] = []
    neutral_raw_img: Optional[Image.Image] = None
    neutral_item: Optional[Dict[str, str]] = None

    print(f"  [{source_tag}] Model={model_id} | Expressions={len(planned_exprs)} | Motions={len(all_motion_names)}")

    for idx_i, (item, stem) in enumerate(planned_exprs):
        raw_lbl = item.get("label") or item.get("value") or "Default"
        val = item.get("value", "")
        filename = f"{stem}.webp"
        out_path = char_dir / filename

        # Skip already-captured expression when resuming (unless we still need neutral_raw_img to lock crop)
        need_crop_lock = locked_params is None and idx_i == 0
        if skip_existing and out_path.exists() and out_path.stat().st_size > 256 and not need_crop_lock:
            try:
                with Image.open(out_path) as existing_im:
                    ew, eh = existing_im.size
                prev_sp = prev_meta_by_file.get(filename, {})
                sprites_out.append(
                    {
                        "id": stem,
                        "kind": "expression",
                        "filename": filename,
                        "file": out_path.relative_to(ROOT).as_posix(),
                        "raw_expression": raw_lbl,
                        "suggested_tag": suggest_tag(raw_lbl, "expression"),
                        "source": source_tag,
                        "model_id": model_id,
                        "width": ew,
                        "height": eh,
                        "size_kb": round(out_path.stat().st_size / 1024.0, 1),
                        "face_y_pct": prev_sp.get("face_y_pct", char_cfg.get("face_ratio", FACE_TARGET_RATIO) * 100.0),
                    }
                )
                if neutral_item is None:
                    neutral_item = item
                continue
            except Exception:
                pass

        if exp_idx >= 0 and val != "":
            select_option_by_index(page, exp_idx, val)
            page.wait_for_timeout(1100)
        elif idx_i == 0:
            page.wait_for_timeout(600)

        raw_img = capture_canvas_png(page)
        if raw_img.getchannel("A").getbbox() is None:
            page.wait_for_timeout(1600)
            raw_img = capture_canvas_png(page)
        if raw_img.getchannel("A").getbbox() is None:
            print(f"    [blank] {char_cfg['id']} / {raw_lbl} — skipped")
            continue

        if neutral_raw_img is None:
            neutral_raw_img = raw_img
            neutral_item = item

        out_img, used_params = postprocess_waist_up(
            raw_img,
            is_full_body=False,
            target_height=TARGET_HEIGHT,
            face_ratio=char_cfg.get("face_ratio", FACE_TARGET_RATIO),
            below_ratio=char_cfg.get("below_ratio"),
            locked_params=locked_params,
        )
        if locked_params is None:
            locked_params = used_params

        if not (skip_existing and out_path.exists() and out_path.stat().st_size > 256):
            out_img.save(out_path, "WEBP", quality=WEBP_QUALITY, method=6)
        size_kb = round(out_path.stat().st_size / 1024.0, 1)

        sprites_out.append(
            {
                "id": stem,
                "kind": "expression",
                "filename": filename,
                "file": out_path.relative_to(ROOT).as_posix(),
                "raw_expression": raw_lbl,
                "suggested_tag": suggest_tag(raw_lbl, "expression"),
                "source": source_tag,
                "model_id": model_id,
                "width": out_img.width,
                "height": out_img.height,
                "size_kb": size_kb,
                "face_y_pct": used_params["face_y_pct"],
            }
        )
        print(f"    [OK] {filename} ({out_img.width}x{out_img.height}, {size_kb} KB)")

    # Check for distinct non-Idle Motions / Poses (max 2-3)
    motion_source = raw_motions if mot_idx >= 0 else motion_buttons
    distinct_motions = pick_distinct_motions(motion_source, max_motions=max_motions)
    if distinct_motions and (mot_idx >= 0 or motion_buttons) and locked_params is not None:
        # Reset expression to neutral before capturing poses
        if exp_idx >= 0 and neutral_item is not None and neutral_item.get("label") != "Default":
            select_option_by_index(page, exp_idx, neutral_item.get("value", ""))
            page.wait_for_timeout(700)
        if neutral_raw_img is None:
            neutral_raw_img = capture_canvas_png(page)

        for m_item in distinct_motions:
            m_lbl = m_item.get("label") or m_item.get("value") or "Motion"
            m_val = m_item.get("value", "")
            m_stem = f"POSE_{sanitize_filename_stem(m_lbl)}"
            m_filename = f"{m_stem}.webp"
            m_path = char_dir / m_filename

            if skip_existing and m_path.exists() and m_path.stat().st_size > 256:
                with Image.open(m_path) as existing_im:
                    ew, eh = existing_im.size
                sprites_out.append(
                    {
                        "id": m_stem,
                        "kind": "motion",
                        "filename": m_filename,
                        "file": m_path.relative_to(ROOT).as_posix(),
                        "raw_expression": f"[POSE] {m_lbl}",
                        "suggested_tag": None,
                        "source": source_tag,
                        "model_id": model_id,
                        "width": ew,
                        "height": eh,
                        "size_kb": round(m_path.stat().st_size / 1024.0, 1),
                        "face_y_pct": locked_params.get("face_y_pct", 35.0),
                    }
                )
                continue

            if mot_idx >= 0:
                if not select_option_by_index(page, mot_idx, m_val):
                    continue
            else:
                clicked = page.evaluate(
                    """(targetLabel) => {
                        const btns = Array.from(document.querySelectorAll('button'));
                        const b = btns.find(el => (el.textContent || el.title || '').trim() === targetLabel);
                        if (b) { b.click(); return true; }
                        return false;
                    }""",
                    m_lbl,
                )
                if not clicked:
                    continue
            page.wait_for_timeout(950)
            pose_raw = capture_canvas_png(page)
            if pose_raw.getchannel("A").getbbox() is None:
                continue

            diff_score = image_visual_diff(neutral_raw_img, pose_raw)
            if diff_score < 1.8:
                print(f"    [pose skip] {m_lbl} (diff={diff_score:.2f} too close to Idle)")
                continue

            pose_img, used_params = postprocess_waist_up(
                pose_raw,
                is_full_body=False,
                target_height=TARGET_HEIGHT,
                face_ratio=char_cfg.get("face_ratio", FACE_TARGET_RATIO),
                below_ratio=char_cfg.get("below_ratio"),
                locked_params=locked_params,
            )
            pose_img.save(m_path, "WEBP", quality=WEBP_QUALITY, method=6)
            size_kb = round(m_path.stat().st_size / 1024.0, 1)
            sprites_out.append(
                {
                    "id": m_stem,
                    "kind": "motion",
                    "filename": m_filename,
                    "file": m_path.relative_to(ROOT).as_posix(),
                    "raw_expression": f"[POSE] {m_lbl}",
                    "suggested_tag": None,
                    "source": source_tag,
                    "model_id": model_id,
                    "width": pose_img.width,
                    "height": pose_img.height,
                    "size_kb": size_kb,
                    "face_y_pct": used_params["face_y_pct"],
                }
            )
            print(f"    [POSE OK] {m_filename} (diff={diff_score:.2f}, {size_kb} KB)")

    return model_id, sprites_out, all_motion_names, locked_params


# ==============================================================================
# GFL1 & FALLBACK IMAGE CRAWLERS
# ==============================================================================
def crawl_gfl1_character(
    char_cfg: Dict[str, Any],
    iop_fallbacks: Dict[str, str],
    char_dir: Path,
    skip_existing: bool,
) -> Tuple[List[Dict[str, Any]], Optional[Dict[str, float]], str]:
    """Download GFL1 Whole.png (+ D.png damaged art if available) from elmo_payload.js / IOP Wiki."""
    char_dir.mkdir(parents=True, exist_ok=True)
    sprites_out: List[Dict[str, Any]] = []
    primary_params: Optional[Dict[str, float]] = None
    notes: List[str] = []

    gfl1_files: Dict[str, List[str]] = char_cfg.get("gfl1_iop_files", {})
    payload_url = iop_fallbacks.get(char_cfg["doll_id"])

    for variant in ("Whole", "D"):
        filename = f"{variant}.webp"
        out_path = char_dir / filename
        if skip_existing and out_path.exists() and out_path.stat().st_size > 256:
            with Image.open(out_path) as im:
                ew, eh = im.size
            sprites_out.append(
                {
                    "id": variant,
                    "kind": "gfl1_art",
                    "filename": filename,
                    "file": out_path.relative_to(ROOT).as_posix(),
                    "raw_expression": f"{char_cfg['name']}_{variant}",
                    "suggested_tag": "neutral" if variant == "Whole" else "serious",
                    "source": "gfl1_iop_wiki",
                    "model_id": char_cfg["doll_id"],
                    "width": ew,
                    "height": eh,
                    "size_kb": round(out_path.stat().st_size / 1024.0, 1),
                    "face_y_pct": 35.0,
                }
            )
            print(f"  [GFL1 SKIP] {char_cfg['id']}/{filename}")
            continue

        raw_img: Optional[Image.Image] = None
        src_label = ""
        src_type = "gfl1_iop_wiki"

        if variant == "Whole" and payload_url:
            try:
                raw_img = download_image_url(payload_url)
                src_label = payload_url
            except Exception as exc:
                print(f"  [GFL1 warn] payload URL failed for {char_cfg['id']}: {exc}")

        if raw_img is None and variant in gfl1_files:
            fn, iop_url = iop_resolve_file_url(gfl1_files[variant])
            if iop_url:
                try:
                    raw_img = download_image_url(iop_url)
                    src_label = f"iop_wiki:{fn}"
                except Exception as exc:
                    print(f"  [GFL1 warn] IOP download failed for {fn}: {exc}")

        if raw_img is None and variant == "Whole":
            local_img = char_cfg.get("local_image")
            if local_img and Path(local_img).exists():
                raw_img = Image.open(local_img).convert("RGBA")
                src_label = Path(local_img).relative_to(ROOT).as_posix()
                src_type = "gfl1_local_fallback"

        if raw_img is None:
            notes.append(f"{variant}.png not found")
            continue

        # Each GFL1 pose (Whole vs D) can have different framing -> crop independently
        out_img, used_params = postprocess_waist_up(
            raw_img,
            is_full_body=True,
            target_height=TARGET_HEIGHT,
            face_ratio=FACE_TARGET_RATIO,
            locked_params=None,
        )
        if primary_params is None:
            primary_params = used_params

        out_img.save(out_path, "WEBP", quality=WEBP_QUALITY, method=6)
        size_kb = round(out_path.stat().st_size / 1024.0, 1)
        sprites_out.append(
            {
                "id": variant,
                "kind": "gfl1_art",
                "filename": filename,
                "file": out_path.relative_to(ROOT).as_posix(),
                "raw_expression": f"{char_cfg['name']}_{variant}",
                "suggested_tag": "neutral" if variant == "Whole" else "serious",
                "source": src_type,
                "model_id": char_cfg["doll_id"],
                "source_detail": src_label,
                "width": out_img.width,
                "height": out_img.height,
                "size_kb": size_kb,
                "face_y_pct": used_params["face_y_pct"],
            }
        )
        print(f"  [GFL1 OK] {char_cfg['id']}/{filename} ({out_img.width}x{out_img.height}, {size_kb} KB) <- {src_label}")

    return sprites_out, primary_params, "; ".join(notes)


def crawl_iop_portrait_fallback(
    char_cfg: Dict[str, Any],
    iop_fallbacks: Dict[str, str],
    char_dir: Path,
    skip_existing: bool,
) -> Tuple[List[Dict[str, Any]], Optional[Dict[str, float]], str]:
    """
    Automatic fallback when a character (e.g. persica or sweeper) has no dedicated
    Live2D model on either srpg-kr or 0x795e69d8: fetch full-body / portrait from IOP Wiki or local assets.
    """
    char_dir.mkdir(parents=True, exist_ok=True)
    filename = "IOP_Fallback_Portrait.webp"
    out_path = char_dir / filename

    if skip_existing and out_path.exists() and out_path.stat().st_size > 256:
        with Image.open(out_path) as im:
            ew, eh = im.size
        sp = {
            "id": "IOP_Fallback_Portrait",
            "kind": "fallback",
            "filename": filename,
            "file": out_path.relative_to(ROOT).as_posix(),
            "raw_expression": "IOP_Fallback_Portrait",
            "suggested_tag": "neutral",
            "source": "iop_wiki_fallback",
            "model_id": char_cfg["doll_id"],
            "width": ew,
            "height": eh,
            "size_kb": round(out_path.stat().st_size / 1024.0, 1),
            "face_y_pct": 35.0,
        }
        return [sp], None, "Reused existing fallback portrait"

    raw_img: Optional[Image.Image] = None
    src_detail = ""
    src_type = "iop_wiki_fallback"

    # 1. Try direct payload URL for own doll_id
    payload_url = iop_fallbacks.get(char_cfg["doll_id"])
    if payload_url:
        try:
            raw_img = download_image_url(payload_url)
            src_detail = payload_url
        except Exception as exc:
            print(f"  [fallback warn] payload URL failed for {char_cfg['id']}: {exc}")

    # 2. Search IOP Wiki API by character-specific prefixes
    if raw_img is None and char_cfg.get("iop_image_prefixes"):
        fn, iop_url = iop_search_image_by_prefixes(char_cfg["iop_image_prefixes"])
        if iop_url:
            try:
                raw_img = download_image_url(iop_url)
                src_detail = f"iop_wiki:{fn} ({iop_url})"
            except Exception as exc:
                print(f"  [fallback warn] IOP API image download failed for {fn}: {exc}")

    # 3. Try local transparent asset
    if raw_img is None:
        local_candidates = []
        if char_cfg.get("local_image"):
            local_candidates.append(Path(char_cfg["local_image"]))
        local_candidates.append(ROOT / "assets" / "tdolls" / f"{char_cfg['doll_id']}_full.webp")
        for lp in local_candidates:
            if lp.exists():
                raw_img = Image.open(lp).convert("RGBA")
                src_detail = lp.relative_to(ROOT).as_posix()
                src_type = "local_fallback"
                break

    # 4. Last-resort shared doll_id fallback (e.g., Sweeper sharing Phaetusa's artwork if Sweeper has no standalone IOP image)
    if raw_img is None and char_cfg.get("fallback_doll_id"):
        fb_did = char_cfg["fallback_doll_id"]
        fb_url = iop_fallbacks.get(fb_did)
        if fb_url:
            try:
                raw_img = download_image_url(fb_url)
                src_detail = f"shared_fallback({fb_did}):{fb_url}"
            except Exception:
                pass
        if raw_img is None:
            lp = ROOT / "assets" / "tdolls" / f"{fb_did}_full.webp"
            if lp.exists():
                raw_img = Image.open(lp).convert("RGBA")
                src_detail = f"shared_local({fb_did}):{lp.relative_to(ROOT).as_posix()}"
                src_type = "local_fallback"

    if raw_img is None:
        return [], None, "No Live2D model and no IOP Wiki / local portrait image found"

    out_img, used_params = postprocess_waist_up(
        raw_img,
        is_full_body=True,
        target_height=TARGET_HEIGHT,
        face_ratio=FACE_TARGET_RATIO,
        locked_params=None,
    )
    out_img.save(out_path, "WEBP", quality=WEBP_QUALITY, method=6)
    size_kb = round(out_path.stat().st_size / 1024.0, 1)
    sp = {
        "id": "IOP_Fallback_Portrait",
        "kind": "fallback",
        "filename": filename,
        "file": out_path.relative_to(ROOT).as_posix(),
        "raw_expression": "IOP_Fallback_Portrait",
        "suggested_tag": "neutral",
        "source": src_type,
        "model_id": char_cfg["doll_id"],
        "source_detail": src_detail,
        "width": out_img.width,
        "height": out_img.height,
        "size_kb": size_kb,
        "face_y_pct": used_params["face_y_pct"],
    }
    print(f"  [FALLBACK OK] {char_cfg['id']}/{filename} ({out_img.width}x{out_img.height}, {size_kb} KB) <- {src_detail}")
    return [sp], used_params, src_detail


# ==============================================================================
# CATALOG + MANIFEST WRITERS
# ==============================================================================
def load_existing_catalog() -> Dict[str, Dict[str, Any]]:
    if not CATALOG_JSON_PATH.exists():
        return {}
    try:
        data = json.loads(CATALOG_JSON_PATH.read_text(encoding="utf-8"))
        return {c["id"]: c for c in data.get("characters", []) if c.get("id")}
    except Exception:
        return {}


def resolve_voice_path(char_id: str, voice_results: Dict[str, Dict[str, Any]]) -> Optional[str]:
    mp3 = VOICE_DIR / f"{char_id}_daily01.mp3"
    if mp3.exists() and mp3.stat().st_size > 256:
        return mp3.relative_to(ROOT).as_posix()
    rec = voice_results.get(char_id)
    if rec and rec.get("file") and (ROOT / rec["file"]).exists():
        return rec["file"]
    ogg = VOICE_DIR / f"{char_id}_daily01.ogg"
    if ogg.exists() and ogg.stat().st_size > 256:
        return ogg.relative_to(ROOT).as_posix()
    return None


def save_catalog_and_manifest(
    char_entries_by_id: Dict[str, Dict[str, Any]],
    voice_results: Dict[str, Dict[str, Any]],
) -> Dict[str, Any]:
    """Write both assets/vn_sprites_catalog/catalog.json and manifest_catalog.json."""
    CATALOG_DIR.mkdir(parents=True, exist_ok=True)
    ordered_chars: List[Dict[str, Any]] = []
    missing_live2d: List[Dict[str, Any]] = []
    summary = {
        "total_characters": len(CHARACTERS),
        "crawled_characters": 0,
        "live2d_characters": 0,
        "gfl1_characters": 0,
        "fallback_characters": 0,
        "pending_characters": 0,
        "total_sprites": 0,
        "expression_sprites": 0,
        "motion_sprites": 0,
        "voices_mp3_ready": 0,
    }

    for cfg in CHARACTERS:
        cid = cfg["id"]
        entry = char_entries_by_id.get(cid)
        voice_rel = resolve_voice_path(cid, voice_results)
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
                "fallback_reason": "",
                "available_motions": [],
                "recommended_scale": 1.0,
                "recommended_offset_y": 0,
                "sprites": [],
            }
            summary["pending_characters"] += 1
        else:
            entry = dict(entry)
            entry["voice_daily"] = voice_rel
            entry["group"] = cfg["group"]
            entry["short"] = cfg["short"]
            entry["faction_tag"] = cfg["faction_tag"]
            entry["color"] = cfg["color"]
            entry["episodes"] = cfg["episodes"]
            if entry.get("sprites"):
                summary["crawled_characters"] += 1
                if entry.get("live2d_found"):
                    summary["live2d_characters"] += 1
                elif cfg.get("is_gfl1"):
                    summary["gfl1_characters"] += 1
                else:
                    summary["fallback_characters"] += 1
                    missing_live2d.append(
                        {
                            "id": cid,
                            "name": cfg["name"],
                            "checked_sources": [SRPG_URL, BACKUP_URL],
                            "fallback_source": entry.get("source"),
                            "fallback_reason": entry.get("fallback_reason") or "No dedicated Live2D model on srpg-kr or 0x795e69d8",
                            "sprites": [s["file"] for s in entry["sprites"]],
                        }
                    )
            else:
                summary["pending_characters"] += 1
                if not cfg.get("is_gfl1") and entry.get("status") != "pending":
                    missing_live2d.append(
                        {
                            "id": cid,
                            "name": cfg["name"],
                            "checked_sources": [SRPG_URL, BACKUP_URL],
                            "fallback_source": "none",
                            "fallback_reason": entry.get("fallback_reason") or "Capture failed",
                            "sprites": [],
                        }
                    )

            for sp in entry.get("sprites", []):
                summary["total_sprites"] += 1
                if sp.get("kind") == "motion":
                    summary["motion_sprites"] += 1
                else:
                    summary["expression_sprites"] += 1

        ordered_chars.append(entry)

    now_str = time.strftime("%Y-%m-%d %H:%M:%S")
    catalog_doc = {
        "version": 1,
        "generated_at": now_str,
        "target_height_px": TARGET_HEIGHT,
        "target_face_ratio": FACE_TARGET_RATIO,
        "webp_quality": WEBP_QUALITY,
        "sources": {"primary": SRPG_URL, "backup": BACKUP_URL},
        "summary": summary,
        "characters": ordered_chars,
    }
    CATALOG_JSON_PATH.write_text(json.dumps(catalog_doc, ensure_ascii=False, indent=2), encoding="utf-8")

    manifest_doc = {
        "version": 1,
        "generated_at": now_str,
        "catalog_file": CATALOG_JSON_PATH.relative_to(ROOT).as_posix(),
        "picker_html": PICKER_HTML_PATH.relative_to(ROOT).as_posix(),
        "sources": {"primary": SRPG_URL, "backup": BACKUP_URL},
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
                "sprite_count": len(c.get("sprites", [])),
                "available_motions": c.get("available_motions", []),
                "voice_daily": c.get("voice_daily"),
                "recommended_scale": c.get("recommended_scale", 1.0),
                "recommended_offset_y": c.get("recommended_offset_y", 0),
                "fallback_reason": c.get("fallback_reason", ""),
            }
            for c in ordered_chars
        ],
    }
    MANIFEST_CATALOG_PATH.write_text(json.dumps(manifest_doc, ensure_ascii=False, indent=2), encoding="utf-8")
    return catalog_doc


def build_initial_selection(catalog_doc: Dict[str, Any]) -> Dict[str, Dict[str, str]]:
    """
    Seed the picker with existing selected_sprites.json if present, otherwise pre-match
    known M5 expressions from assets/vn_sprites/manifest_m5.json when their raw name exists in catalog.
    """
    if SELECTED_SPRITES_PATH.exists():
        try:
            raw = json.loads(SELECTED_SPRITES_PATH.read_text(encoding="utf-8"))
            chars = raw.get("characters", raw) if isinstance(raw, dict) else {}
            if isinstance(chars, dict):
                return chars
        except Exception:
            pass

    initial: Dict[str, Dict[str, str]] = {}
    if not M5_MANIFEST_PATH.exists():
        return initial

    try:
        m5 = json.loads(M5_MANIFEST_PATH.read_text(encoding="utf-8"))
        cat_by_id = {c["id"]: c for c in catalog_doc.get("characters", [])}
        for ch in m5.get("characters", []):
            cid = ch.get("id")
            cat_ch = cat_by_id.get(cid)
            if not cat_ch or not cat_ch.get("sprites"):
                continue
            by_raw = {
                sanitize_filename_stem(sp.get("raw_expression", "")).lower(): sp["filename"]
                for sp in cat_ch["sprites"]
            }
            picked: Dict[str, str] = {}
            for sp in ch.get("sprites", []):
                tag = sp.get("expr")
                stem = sanitize_filename_stem(sp.get("raw_expression", "")).lower()
                if tag and stem in by_raw:
                    picked[tag] = by_raw[stem]
            if picked:
                initial[cid] = picked
    except Exception:
        pass
    return initial


# ==============================================================================
# HTML PICKER GENERATOR: vn_expressions_picker.html
# ==============================================================================
PICKER_HTML_TEMPLATE = r"""<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<link rel="icon" type="image/png" href="assets/logo_elmo.png">
<title>Elmo Armory — Chọn Biểu Cảm VN (M1–M7)</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Chakra+Petch:wght@600;700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
<style>
  :root {
    --bg: #0b0e14;
    --panel: #131823;
    --panel-2: #0f141e;
    --border: rgba(255, 255, 255, 0.1);
    --accent: #ff6b2b;
    --cyan: #38bdf8;
    --emerald: #10b981;
    --amber: #f59e0b;
    --rose: #f43f5e;
    --violet: #a78bfa;
    --text: #e2e8f0;
    --muted: #94a3b8;
  }
  * { box-sizing: border-box; }
  html { scroll-behavior: smooth; }
  body {
    margin: 0;
    background: var(--bg);
    color: var(--text);
    font-family: 'Be Vietnam Pro', system-ui, sans-serif;
    padding: 0 0 104px;
  }

  /* Sticky Top Toolbar */
  .top-header {
    position: sticky;
    top: 0;
    z-index: 40;
    background: rgba(11, 14, 20, 0.94);
    backdrop-filter: blur(12px);
    border-bottom: 1px solid rgba(255, 107, 43, 0.32);
    padding: 12px 20px 10px;
  }
  .top-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }
  .brand-title {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .brand-title h1 {
    margin: 0;
    font-family: 'Chakra Petch', sans-serif;
    font-size: 1.15rem;
    letter-spacing: 0.05em;
    color: #fff;
  }
  .stat-pill {
    padding: 4px 10px;
    border-radius: 4px;
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.12);
    font-size: 0.78rem;
    font-weight: 600;
    color: #cbd5e1;
  }
  .toolbar-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  .search-input {
    background: #0f141e;
    border: 1px solid rgba(255, 255, 255, 0.16);
    color: #fff;
    padding: 6px 11px;
    border-radius: 5px;
    font-family: inherit;
    font-size: 0.82rem;
    width: 210px;
    outline: none;
  }
  .search-input:focus { border-color: var(--accent); }
  .ctrl-btn {
    cursor: pointer;
    background: rgba(255, 255, 255, 0.06);
    color: #e2e8f0;
    border: 1px solid rgba(255, 255, 255, 0.16);
    padding: 6px 11px;
    border-radius: 5px;
    font-family: 'Chakra Petch', sans-serif;
    font-weight: 600;
    font-size: 0.78rem;
    letter-spacing: 0.02em;
    transition: background 0.15s, border-color 0.15s, color 0.15s;
  }
  .ctrl-btn:hover { background: rgba(255, 107, 43, 0.18); border-color: var(--accent); color: #fff; }
  .ctrl-btn.active { background: rgba(255, 107, 43, 0.24); border-color: var(--accent); color: #fff; }

  .filter-strip {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    margin-top: 10px;
  }
  .group-chip {
    cursor: pointer;
    border: 1px solid rgba(255, 255, 255, 0.14);
    background: rgba(255, 255, 255, 0.04);
    color: #cbd5e1;
    padding: 4px 10px;
    border-radius: 999px;
    font-size: 0.74rem;
    font-weight: 600;
  }
  .group-chip.active {
    background: rgba(56, 189, 248, 0.2);
    border-color: var(--cyan);
    color: #fff;
  }
  .char-jump-strip {
    display: flex;
    gap: 6px;
    overflow-x: auto;
    padding: 8px 0 2px;
    scrollbar-width: thin;
  }
  .char-jump-chip {
    flex-shrink: 0;
    cursor: pointer;
    background: #131823;
    border: 1px solid rgba(255, 255, 255, 0.12);
    color: #cbd5e1;
    padding: 4px 9px;
    border-radius: 4px;
    font-size: 0.74rem;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    text-decoration: none;
  }
  .char-jump-chip:hover { border-color: var(--accent); color: #fff; }
  .char-jump-chip .cnt {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.68rem;
    padding: 1px 5px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.08);
    color: #94a3b8;
  }
  .char-jump-chip.has-picks { border-color: rgba(16, 185, 129, 0.5); }
  .char-jump-chip.has-picks .cnt { background: rgba(16, 185, 129, 0.22); color: #34d399; }

  /* Main Container */
  .main-wrap {
    max-width: 1640px;
    margin: 18px auto 0;
    padding: 0 20px;
  }
  .char-section {
    margin-bottom: 26px;
    background: var(--panel);
    border: 1px solid var(--border);
    border-left: 4px solid var(--char-color, var(--accent));
    border-radius: 6px;
    padding: 14px 16px 16px;
    scroll-margin-top: 150px;
  }
  .char-section.hidden { display: none; }
  .char-header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    padding-bottom: 10px;
    margin-bottom: 14px;
  }
  .char-head-left {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  .char-header h2 {
    margin: 0;
    font-family: 'Chakra Petch', sans-serif;
    font-size: 1.08rem;
    color: #fff;
  }
  .char-id {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.8rem;
    color: var(--muted);
  }
  .pill-tag {
    font-family: 'Chakra Petch', sans-serif;
    font-size: 0.72rem;
    font-weight: 600;
    padding: 2px 8px;
    border-radius: 3px;
    border: 1px solid rgba(56, 189, 248, 0.35);
    color: var(--cyan);
    background: rgba(56, 189, 248, 0.1);
  }
  .pill-ep {
    border-color: rgba(255, 107, 43, 0.35);
    color: #fdba74;
    background: rgba(255, 107, 43, 0.12);
  }
  .pill-src {
    border-color: rgba(16, 185, 129, 0.35);
    color: #34d399;
    background: rgba(16, 185, 129, 0.1);
  }
  .pill-src.fallback {
    border-color: rgba(245, 158, 11, 0.45);
    color: #fbbf24;
    background: rgba(245, 158, 11, 0.14);
  }
  .char-head-right {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  .picked-summary {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }
  .picked-mini {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.68rem;
    padding: 2px 6px;
    border-radius: 3px;
    background: rgba(16, 185, 129, 0.18);
    border: 1px solid rgba(16, 185, 129, 0.45);
    color: #6ee7b7;
  }
  .voice-btn {
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: rgba(56, 189, 248, 0.14);
    border: 1px solid rgba(56, 189, 248, 0.48);
    color: #e0f2fe;
    padding: 5px 11px;
    border-radius: 5px;
    font-family: 'Chakra Petch', sans-serif;
    font-size: 0.78rem;
    font-weight: 700;
  }
  .voice-btn:hover:not(:disabled) { background: rgba(56, 189, 248, 0.28); color: #fff; }
  .voice-btn.playing {
    background: rgba(255, 107, 43, 0.28);
    border-color: var(--accent);
    color: #fff;
  }
  .voice-btn:disabled {
    opacity: 0.42;
    cursor: not-allowed;
    border-color: rgba(255, 255, 255, 0.15);
    color: #94a3b8;
    background: rgba(255, 255, 255, 0.04);
  }

  /* Sprite Cards Grid */
  .tile-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(252px, 1fr));
    gap: 14px;
  }
  .sprite-card {
    background: var(--panel-2);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 6px;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    transition: border-color 0.15s, box-shadow 0.15s;
  }
  .sprite-card.assigned {
    border-color: var(--emerald);
    box-shadow: 0 0 0 1px rgba(16, 185, 129, 0.5), 0 8px 24px rgba(16, 185, 129, 0.12);
  }
  .checker-box {
    position: relative;
    height: 300px;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    overflow: hidden;
    cursor: zoom-in;
    background-color: #cbd5e1;
    background-image:
      linear-gradient(45deg, #94a3b8 25%, transparent 25%),
      linear-gradient(-45deg, #94a3b8 25%, transparent 25%),
      linear-gradient(45deg, transparent 75%, #94a3b8 75%),
      linear-gradient(-45deg, transparent 75%, #94a3b8 75%);
    background-size: 20px 20px;
    background-position: 0 0, 0 10px, 10px -10px, -10px 0;
  }
  body.dark-checker .checker-box {
    background-color: #1e293b;
    background-image:
      linear-gradient(45deg, #0f172a 25%, transparent 25%),
      linear-gradient(-45deg, #0f172a 25%, transparent 25%),
      linear-gradient(45deg, transparent 75%, #0f172a 75%),
      linear-gradient(-45deg, transparent 75%, #0f172a 75%);
  }
  .checker-box img {
    height: 100%;
    width: auto;
    max-width: 100%;
    object-fit: contain;
    object-position: bottom center;
    display: block;
  }
  .guide-line {
    position: absolute;
    top: 35%;
    left: 0;
    right: 0;
    border-top: 1.5px dashed rgba(255, 107, 43, 0.88);
    pointer-events: none;
    z-index: 3;
  }
  .guide-line span {
    position: absolute;
    right: 6px;
    top: -15px;
    font-size: 0.62rem;
    font-family: 'Chakra Petch', sans-serif;
    background: rgba(11, 14, 20, 0.85);
    color: var(--accent);
    padding: 1px 4px;
  }
  body.hide-guides .guide-line { display: none; }

  .card-badge-tl {
    position: absolute;
    top: 6px;
    left: 6px;
    z-index: 4;
    font-family: 'Chakra Petch', sans-serif;
    font-size: 0.66rem;
    font-weight: 700;
    padding: 2px 6px;
    border-radius: 3px;
    background: rgba(167, 139, 250, 0.92);
    color: #0b0e14;
  }
  .card-badge-tr {
    position: absolute;
    top: 6px;
    right: 6px;
    z-index: 4;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.7rem;
    font-weight: 700;
    padding: 2px 7px;
    border-radius: 4px;
    background: #10b981;
    color: #052e16;
    display: none;
  }
  .sprite-card.assigned .card-badge-tr { display: inline-block; }

  .card-body {
    padding: 9px 10px 10px;
    display: flex;
    flex-direction: column;
    gap: 6px;
    flex: 1;
  }
  .raw-name {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.74rem;
    font-weight: 600;
    color: #f8fafc;
    word-break: break-all;
    line-height: 1.32;
  }
  .card-specs {
    font-size: 0.7rem;
    color: var(--muted);
  }
  .tag-row {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    margin-top: auto;
    padding-top: 4px;
  }
  .tag-btn {
    cursor: pointer;
    border: 1px solid rgba(255, 255, 255, 0.14);
    background: rgba(255, 255, 255, 0.05);
    color: #cbd5e1;
    padding: 3px 6px;
    border-radius: 4px;
    font-family: 'Be Vietnam Pro', sans-serif;
    font-size: 0.69rem;
    font-weight: 600;
    transition: all 0.12s;
  }
  .tag-btn:hover { border-color: var(--cyan); color: #fff; background: rgba(56, 189, 248, 0.16); }
  .tag-btn.active {
    background: var(--emerald);
    border-color: var(--emerald);
    color: #042f2e;
    font-weight: 700;
  }
  .tag-btn.clear-btn {
    border-color: rgba(244, 63, 94, 0.35);
    color: #fda4af;
    background: rgba(244, 63, 94, 0.08);
  }
  .tag-btn.clear-btn:hover {
    background: rgba(244, 63, 94, 0.25);
    color: #fff;
  }
  .empty-note {
    padding: 16px;
    border: 1px dashed rgba(255, 255, 255, 0.16);
    border-radius: 5px;
    color: var(--muted);
    font-size: 0.84rem;
  }

  /* Floating Bottom Bar */
  .bottom-bar {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 50;
    background: rgba(11, 14, 20, 0.96);
    backdrop-filter: blur(12px);
    border-top: 1px solid rgba(255, 107, 43, 0.45);
    padding: 11px 22px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    box-shadow: 0 -10px 32px rgba(0, 0, 0, 0.65);
  }
  .bottom-stats {
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 0.85rem;
    color: #cbd5e1;
  }
  .bottom-stats strong {
    font-family: 'Chakra Petch', sans-serif;
    color: #34d399;
    font-size: 0.98rem;
  }
  .bottom-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
  }
  .btn-primary {
    cursor: pointer;
    background: var(--accent);
    color: #fff;
    border: 1px solid #ff8c57;
    padding: 8px 16px;
    border-radius: 5px;
    font-family: 'Chakra Petch', sans-serif;
    font-weight: 700;
    font-size: 0.85rem;
    letter-spacing: 0.03em;
  }
  .btn-primary:hover { background: #ff7f45; }
  .btn-secondary {
    cursor: pointer;
    background: rgba(16, 185, 129, 0.18);
    color: #6ee7b7;
    border: 1px solid rgba(16, 185, 129, 0.6);
    padding: 8px 16px;
    border-radius: 5px;
    font-family: 'Chakra Petch', sans-serif;
    font-weight: 700;
    font-size: 0.85rem;
  }
  .btn-secondary:hover { background: rgba(16, 185, 129, 0.32); color: #fff; }

  /* Lightbox Zoom */
  .lightbox {
    display: none;
    position: fixed;
    inset: 0;
    z-index: 90;
    background: rgba(5, 8, 13, 0.88);
    backdrop-filter: blur(6px);
    align-items: center;
    justify-content: center;
    flex-direction: column;
    gap: 12px;
    padding: 20px;
  }
  .lightbox.open { display: flex; }
  .lightbox img {
    max-height: 82vh;
    max-width: 92vw;
    object-fit: contain;
    background: repeating-conic-gradient(#1e293b 0% 25%, #0f172a 0% 50%) 50% / 24px 24px;
    border: 1px solid rgba(255, 255, 255, 0.2);
    border-radius: 6px;
  }
  .lightbox-caption {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.85rem;
    color: #e2e8f0;
  }
</style>
</head>
<body class="dark-checker">
  <header class="top-header">
    <div class="top-row">
      <div class="brand-title">
        <h1>ELMO VN EXPRESSIONS PICKER</h1>
        <span class="stat-pill" id="headerStats">__STATS_CHARS__ nhân vật · __STATS_SPRITES__ ảnh</span>
      </div>
      <div class="toolbar-actions">
        <input type="search" id="searchInput" class="search-input" placeholder="Lọc tên nhân vật, phe, tập...">
        <button type="button" class="ctrl-btn active" id="btnToggleChecker">Caro: Tối</button>
        <button type="button" class="ctrl-btn active" id="btnToggleGuide">Đường mặt 35%</button>
        <button type="button" class="ctrl-btn" id="btnAutoSuggest">Gợi ý tự động</button>
        <button type="button" class="ctrl-btn" id="btnImportJson">Nhập JSON</button>
        <input type="file" id="importFileInput" accept=".json,application/json" style="display:none">
      </div>
    </div>
    <div class="filter-strip" id="groupStrip">
      <button type="button" class="group-chip active" data-group="all">Tất cả (27)</button>
      <button type="button" class="group-chip" data-group="new_gfl2">15 GFL2 Mới</button>
      <button type="button" class="group-chip" data-group="m5_expand">10 Tập M5</button>
      <button type="button" class="group-chip" data-group="gfl1">2 GFL1</button>
      <button type="button" class="group-chip" data-group="unpicked">Chưa chọn nhãn</button>
    </div>
    <div class="char-jump-strip" id="charJumpStrip"></div>
  </header>

  <main class="main-wrap" id="catalogRoot"></main>

  <footer class="bottom-bar">
    <div class="bottom-stats">
      <span>Đã chọn: <strong id="pickedCount">0</strong> ảnh / <strong id="pickedCharCount">0</strong> nhân vật</span>
      <span id="statusToast" style="color:#38bdf8; font-size:0.8rem;"></span>
    </div>
    <div class="bottom-actions">
      <button type="button" class="ctrl-btn" id="btnClearAll">Xóa chọn tất cả</button>
      <button type="button" class="btn-secondary" id="btnCopyJson">Copy JSON Đã Chọn</button>
      <button type="button" class="btn-primary" id="btnExportJson">Xuất file selected_sprites.json</button>
    </div>
  </footer>

  <div class="lightbox" id="lightbox">
    <img id="lightboxImg" src="" alt="">
    <div class="lightbox-caption" id="lightboxCaption"></div>
  </div>

<script>
(function () {
  'use strict';

  const CATALOG = __CATALOG_JSON__;
  const INITIAL_SELECTION = __INITIAL_SELECTION_JSON__;
  const STORAGE_KEY = 'elmo_melee_selected_sprites_v1';

  const TAGS = [
    { key: 'neutral', label: 'neutral' },
    { key: 'happy',   label: 'happy' },
    { key: 'smug',    label: 'smile/smug' },
    { key: 'angry',   label: 'angry' },
    { key: 'shock',   label: 'shock' },
    { key: 'shy',     label: 'shy' },
    { key: 'serious', label: 'serious' },
    { key: 'sad',     label: 'sad' },
  ];

  // selection: { [char_id]: { [tag_key]: filename } }
  let selection = {};
  let activeGroup = 'all';
  let searchTerm = '';
  let currentAudio = null;
  let currentAudioBtn = null;

  function loadSelection() {
    const base = JSON.parse(JSON.stringify(INITIAL_SELECTION || {}));
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          selection = Object.assign({}, base, parsed);
          return;
        }
      }
    } catch (_) {}
    selection = base;
  }

  function saveSelection() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(selection));
    } catch (_) {}
  }

  function getAssignedTag(charId, filename) {
    const map = selection[charId];
    if (!map) return null;
    for (const [tag, fn] of Object.entries(map)) {
      if (fn === filename) return tag;
    }
    return null;
  }

  function setCardTag(charId, filename, tagKey) {
    if (!selection[charId]) selection[charId] = {};
    const map = selection[charId];

    const currentTag = getAssignedTag(charId, filename);
    if (currentTag) {
      delete map[currentTag];
    }
    if (tagKey && tagKey !== currentTag) {
      map[tagKey] = filename;
    }
    if (Object.keys(map).length === 0) {
      delete selection[charId];
    }
    saveSelection();
    refreshCharacterUI(charId);
    refreshGlobalStats();
    if (activeGroup === 'unpicked') applyFilters();
  }

  function buildExportObject() {
    const orderedChars = {};
    for (const ch of CATALOG.characters || []) {
      const map = selection[ch.id];
      if (!map) continue;
      const clean = {};
      for (const t of TAGS) {
        if (map[t.key]) clean[t.key] = map[t.key];
      }
      for (const [k, v] of Object.entries(map)) {
        if (!clean[k] && v) clean[k] = v;
      }
      if (Object.keys(clean).length > 0) {
        orderedChars[ch.id] = clean;
      }
    }
    return {
      version: 1,
      generated_at: new Date().toISOString(),
      catalog_dir: 'assets/vn_sprites_catalog',
      characters: orderedChars,
    };
  }

  function showToast(msg) {
    const el = document.getElementById('statusToast');
    el.textContent = msg;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => { el.textContent = ''; }, 3200);
  }

  function stopVoicePlayback() {
    if (currentAudio) {
      try { currentAudio.pause(); currentAudio.currentTime = 0; } catch (_) {}
      currentAudio = null;
    }
    if (currentAudioBtn) {
      currentAudioBtn.classList.remove('playing');
      currentAudioBtn.textContent = '▶ Daily 01';
      currentAudioBtn = null;
    }
  }

  function toggleVoice(src, btn) {
    if (!src) return;
    if (currentAudioBtn === btn && currentAudio && !currentAudio.paused) {
      stopVoicePlayback();
      return;
    }
    stopVoicePlayback();
    const audio = new Audio(src);
    currentAudio = audio;
    currentAudioBtn = btn;
    btn.classList.add('playing');
    btn.textContent = '■ Dừng';
    audio.addEventListener('ended', () => {
      if (currentAudio === audio) stopVoicePlayback();
    }, { once: true });
    audio.play().catch(() => {
      stopVoicePlayback();
      showToast('Không phát được file giọng: ' + src);
    });
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderAll() {
    const root = document.getElementById('catalogRoot');
    const jumpStrip = document.getElementById('charJumpStrip');
    root.innerHTML = '';
    jumpStrip.innerHTML = '';

    for (const ch of CATALOG.characters || []) {
      // Jump chip
      const chip = document.createElement('a');
      chip.className = 'char-jump-chip';
      chip.id = 'jump_' + ch.id;
      chip.href = '#char_' + ch.id;
      chip.innerHTML = `<span>${escapeHtml(ch.short || ch.name)}</span><span class="cnt" id="jcnt_${ch.id}">0</span>`;
      jumpStrip.appendChild(chip);

      // Section
      const sec = document.createElement('section');
      sec.className = 'char-section';
      sec.id = 'char_' + ch.id;
      sec.dataset.charId = ch.id;
      sec.dataset.group = ch.group || 'new_gfl2';
      sec.dataset.search = `${ch.id} ${ch.name} ${ch.faction} ${(ch.episodes || []).join(' ')}`.toLowerCase();
      sec.style.setProperty('--char-color', ch.color || '#ff6b2b');

      const srcLabel = ch.live2d_found
        ? `Live2D · ${ch.model_id || ch.source}`
        : (ch.source === 'gfl1_iop_wiki' || ch.source === 'gfl1_local_fallback'
            ? 'GFL1 Static'
            : (ch.source === 'pending' ? 'Chưa cào' : 'IOP Fallback'));
      const srcCls = ch.live2d_found ? 'pill-src' : 'pill-src fallback';
      const voiceBtnHtml = ch.voice_daily
        ? `<button type="button" class="voice-btn" data-voice="${escapeHtml(ch.voice_daily)}">▶ Daily 01</button>`
        : `<button type="button" class="voice-btn" disabled title="Chưa có file giọng Daily 01">Chưa có giọng</button>`;

      const epsStr = (ch.episodes || []).join(', ');
      sec.innerHTML = `
        <header class="char-header">
          <div class="char-head-left">
            <h2>${escapeHtml(ch.name)} <span class="char-id">(${escapeHtml(ch.id)})</span></h2>
            <span class="pill-tag">${escapeHtml(ch.faction)}</span>
            ${epsStr ? `<span class="pill-tag pill-ep">${escapeHtml(epsStr)}</span>` : ''}
            <span class="pill-tag ${srcCls}">${escapeHtml(srcLabel)}</span>
            <span class="stat-pill">${(ch.sprites || []).length} ảnh</span>
          </div>
          <div class="char-head-right">
            <div class="picked-summary" id="psum_${ch.id}"></div>
            ${voiceBtnHtml}
          </div>
        </header>
      `;

      const vBtn = sec.querySelector('.voice-btn[data-voice]');
      if (vBtn) {
        vBtn.addEventListener('click', () => toggleVoice(vBtn.dataset.voice, vBtn));
      }

      if (!ch.sprites || ch.sprites.length === 0) {
        const note = document.createElement('div');
        note.className = 'empty-note';
        note.textContent = ch.fallback_reason || 'Chưa có ảnh trong kho catalog.';
        sec.appendChild(note);
      } else {
        const grid = document.createElement('div');
        grid.className = 'tile-grid';

        for (const sp of ch.sprites) {
          const card = document.createElement('article');
          card.className = 'sprite-card';
          card.dataset.charId = ch.id;
          card.dataset.filename = sp.filename;

          const poseBadge = sp.kind === 'motion' ? '<span class="card-badge-tl">POSE</span>' : '';
          const tagBtnsHtml = TAGS.map(t =>
            `<button type="button" class="tag-btn" data-tag="${t.key}">${t.label}</button>`
          ).join('') + `<button type="button" class="tag-btn clear-btn" data-tag="">Bỏ</button>`;

          card.innerHTML = `
            <div class="checker-box">
              ${poseBadge}
              <span class="card-badge-tr"></span>
              <div class="guide-line"><span>35% FACE</span></div>
              <img src="${escapeHtml(sp.file)}" alt="${escapeHtml(sp.raw_expression)}" loading="lazy">
            </div>
            <div class="card-body">
              <div class="raw-name" title="${escapeHtml(sp.raw_expression)}">${escapeHtml(sp.raw_expression)}</div>
              <div class="card-specs">${sp.width}×${sp.height}px · ${sp.size_kb} KB · Face@${sp.face_y_pct}%</div>
              <div class="tag-row">${tagBtnsHtml}</div>
            </div>
          `;

          card.querySelector('.checker-box').addEventListener('click', () => {
            document.getElementById('lightboxImg').src = sp.file;
            document.getElementById('lightboxCaption').textContent = `${ch.name} (${ch.id}) — ${sp.raw_expression}`;
            document.getElementById('lightbox').classList.add('open');
          });

          card.querySelectorAll('.tag-btn').forEach(btn => {
            btn.addEventListener('click', () => {
              setCardTag(ch.id, sp.filename, btn.dataset.tag || '');
            });
          });

          grid.appendChild(card);
        }
        sec.appendChild(grid);
      }

      root.appendChild(sec);
      refreshCharacterUI(ch.id);
    }

    refreshGlobalStats();
    applyFilters();
  }

  function refreshCharacterUI(charId) {
    const sec = document.getElementById('char_' + charId);
    if (!sec) return;
    const map = selection[charId] || {};
    const count = Object.keys(map).length;

    // Update cards
    sec.querySelectorAll('.sprite-card').forEach(card => {
      const fn = card.dataset.filename;
      const assigned = getAssignedTag(charId, fn);
      card.classList.toggle('assigned', !!assigned);
      const badge = card.querySelector('.card-badge-tr');
      if (badge) badge.textContent = assigned ? assigned.toUpperCase() : '';
      card.querySelectorAll('.tag-btn[data-tag]').forEach(btn => {
        btn.classList.toggle('active', !!assigned && btn.dataset.tag === assigned);
      });
    });

    // Update header summary pills
    const psum = document.getElementById('psum_' + charId);
    if (psum) {
      psum.innerHTML = Object.keys(map)
        .map(tag => `<span class="picked-mini">${escapeHtml(tag)}</span>`)
        .join('');
    }

    // Update jump chip
    const jchip = document.getElementById('jump_' + charId);
    const jcnt = document.getElementById('jcnt_' + charId);
    if (jcnt) jcnt.textContent = String(count);
    if (jchip) jchip.classList.toggle('has-picks', count > 0);
  }

  function refreshGlobalStats() {
    let imgCount = 0;
    let charCount = 0;
    for (const map of Object.values(selection)) {
      const n = Object.keys(map || {}).length;
      if (n > 0) {
        charCount++;
        imgCount += n;
      }
    }
    document.getElementById('pickedCount').textContent = String(imgCount);
    document.getElementById('pickedCharCount').textContent = String(charCount);
  }

  function applyFilters() {
    const q = searchTerm.trim().toLowerCase();
    document.querySelectorAll('.char-section').forEach(sec => {
      const cid = sec.dataset.charId;
      const grp = sec.dataset.group;
      const hay = sec.dataset.search || '';
      const hasPicks = selection[cid] && Object.keys(selection[cid]).length > 0;

      let groupOk = true;
      if (activeGroup === 'unpicked') groupOk = !hasPicks;
      else if (activeGroup !== 'all') groupOk = (grp === activeGroup);

      const searchOk = !q || hay.includes(q);
      sec.classList.toggle('hidden', !(groupOk && searchOk));
    });
  }

  function autoSuggestMissing() {
    let added = 0;
    for (const ch of CATALOG.characters || []) {
      if (!ch.sprites || ch.sprites.length === 0) continue;
      if (selection[ch.id] && Object.keys(selection[ch.id]).length > 0) continue;
      const picked = {};
      for (const sp of ch.sprites) {
        const tag = sp.suggested_tag;
        if (tag && !picked[tag]) {
          picked[tag] = sp.filename;
          added++;
        }
      }
      if (!picked.neutral && ch.sprites[0]) {
        picked.neutral = ch.sprites[0].filename;
        added++;
      }
      if (Object.keys(picked).length > 0) {
        selection[ch.id] = picked;
        refreshCharacterUI(ch.id);
      }
    }
    saveSelection();
    refreshGlobalStats();
    applyFilters();
    showToast(added > 0 ? `Đã gợi ý thêm ${added} nhãn cho nhân vật chưa chọn.` : 'Tất cả nhân vật có ảnh đều đã có nhãn.');
  }

  // Event bindings
  document.getElementById('searchInput').addEventListener('input', (e) => {
    searchTerm = e.target.value || '';
    applyFilters();
  });

  document.querySelectorAll('#groupStrip .group-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#groupStrip .group-chip').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeGroup = btn.dataset.group || 'all';
      applyFilters();
    });
  });

  document.getElementById('btnToggleChecker').addEventListener('click', (e) => {
    const isDark = document.body.classList.toggle('dark-checker');
    e.currentTarget.textContent = isDark ? 'Caro: Tối' : 'Caro: Sáng';
    e.currentTarget.classList.toggle('active', isDark);
  });

  document.getElementById('btnToggleGuide').addEventListener('click', (e) => {
    const hidden = document.body.classList.toggle('hide-guides');
    e.currentTarget.classList.toggle('active', !hidden);
  });

  document.getElementById('btnAutoSuggest').addEventListener('click', autoSuggestMissing);

  document.getElementById('btnClearAll').addEventListener('click', () => {
    if (!confirm('Xóa toàn bộ nhãn đã chọn trên trang này?')) return;
    selection = {};
    saveSelection();
    for (const ch of CATALOG.characters || []) refreshCharacterUI(ch.id);
    refreshGlobalStats();
    applyFilters();
    showToast('Đã xóa toàn bộ lựa chọn.');
  });

  document.getElementById('btnCopyJson').addEventListener('click', () => {
    const jsonText = JSON.stringify(buildExportObject(), null, 2);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(jsonText).then(() => {
        showToast('Đã copy JSON vào clipboard!');
      }).catch(() => fallbackCopy(jsonText));
    } else {
      fallbackCopy(jsonText);
    }
  });

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast('Đã copy JSON vào clipboard!');
    } catch (_) {
      showToast('Không thể copy tự động — hãy dùng nút Xuất file.');
    }
    ta.remove();
  }

  document.getElementById('btnExportJson').addEventListener('click', () => {
    const jsonText = JSON.stringify(buildExportObject(), null, 2);
    const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'selected_sprites.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Đã xuất file selected_sprites.json — lưu vào assets/vn_sprites_catalog/');
  });

  document.getElementById('btnImportJson').addEventListener('click', () => {
    document.getElementById('importFileInput').click();
  });

  document.getElementById('importFileInput').addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        const chars = parsed.characters && typeof parsed.characters === 'object' ? parsed.characters : parsed;
        if (chars && typeof chars === 'object') {
          selection = chars;
          saveSelection();
          for (const ch of CATALOG.characters || []) refreshCharacterUI(ch.id);
          refreshGlobalStats();
          applyFilters();
          showToast('Đã nhập file lựa chọn thành công!');
        }
      } catch (_) {
        showToast('File JSON không hợp lệ.');
      }
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  });

  document.getElementById('lightbox').addEventListener('click', () => {
    document.getElementById('lightbox').classList.remove('open');
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.getElementById('lightbox').classList.remove('open');
    }
  });

  loadSelection();
  renderAll();
})();
</script>
</body>
</html>
"""


def build_picker_html(catalog_doc: Dict[str, Any]) -> None:
    """Write standalone offline-compatible vn_expressions_picker.html."""
    initial_sel = build_initial_selection(catalog_doc)
    catalog_json = json.dumps(catalog_doc, ensure_ascii=False).replace("</", "<\\/")
    initial_json = json.dumps(initial_sel, ensure_ascii=False).replace("</", "<\\/")

    html_out = (
        PICKER_HTML_TEMPLATE.replace("__CATALOG_JSON__", catalog_json)
        .replace("__INITIAL_SELECTION_JSON__", initial_json)
        .replace("__STATS_CHARS__", str(catalog_doc["summary"]["total_characters"]))
        .replace("__STATS_SPRITES__", str(catalog_doc["summary"]["total_sprites"]))
    )
    PICKER_HTML_PATH.write_text(html_out, encoding="utf-8")
    print(f"[picker] Wrote {PICKER_HTML_PATH.relative_to(ROOT).as_posix()}")


# ==============================================================================
# MAIN ORCHESTRATION
# ==============================================================================
def is_character_already_crawled(prev_entry: Optional[Dict[str, Any]]) -> bool:
    """Return True if a character already completed crawling and all its files exist on disk."""
    if not prev_entry or prev_entry.get("status") != "ok":
        return False
    sprites = prev_entry.get("sprites") or []
    if not sprites:
        return False
    return all((ROOT / sp["file"]).exists() and (ROOT / sp["file"]).stat().st_size > 256 for sp in sprites)


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Crawl full Live2D expression catalog, GFL1 portraits, and MP3 Daily 01 voices for 27 Melee Fact characters."
    )
    parser.add_argument(
        "--only",
        help="Comma-separated character IDs to crawl (e.g. phaetusa,sweeper,colphne)",
    )
    parser.add_argument(
        "--skip-existing",
        action="store_true",
        help="Skip already-captured sprites and already-converted MP3 voices (safe resume on network drop)",
    )
    parser.add_argument("--skip-voices", action="store_true", help="Skip Daily 01 audio download/conversion")
    parser.add_argument("--skip-sprites", action="store_true", help="Skip Live2D/GFL1 image capture")
    parser.add_argument(
        "--rebuild-html",
        action="store_true",
        help="Only rebuild vn_expressions_picker.html and manifests from existing catalog.json",
    )
    parser.add_argument(
        "--max-motions",
        type=int,
        default=3,
        help="Maximum distinct non-Idle motions/poses to capture per Live2D model (default: 3)",
    )
    args = parser.parse_args()

    only_ids = {x.strip().lower() for x in args.only.split(",") if x.strip()} if args.only else None
    if only_ids:
        unknown = sorted(only_ids - set(CHAR_BY_ID.keys()))
        if unknown:
            raise SystemExit(f"Unknown character IDs in --only: {', '.join(unknown)}")
        selected_chars = [c for c in CHARACTERS if c["id"] in only_ids]
    else:
        selected_chars = list(CHARACTERS)

    CATALOG_DIR.mkdir(parents=True, exist_ok=True)
    existing_catalog = load_existing_catalog()

    if args.rebuild_html:
        voice_results: Dict[str, Dict[str, Any]] = {}
        if VOICE_MANIFEST_PATH.exists():
            try:
                voice_results = json.loads(VOICE_MANIFEST_PATH.read_text(encoding="utf-8"))
            except Exception:
                voice_results = {}
        catalog_doc = save_catalog_and_manifest(existing_catalog, voice_results)
        build_picker_html(catalog_doc)
        return

    print(f"[plan] Characters selected: {len(selected_chars)}/{len(CHARACTERS)}")
    print(f"[plan] Output catalog dir : {CATALOG_DIR.relative_to(ROOT).as_posix()}")
    print(f"[plan] Skip existing      : {args.skip_existing}")

    # Step 1: Voices (.mp3 96kbps for Safari iPhone)
    voice_results = {}
    if not args.skip_voices:
        voice_results = sync_all_voices(selected_chars, skip_existing=args.skip_existing)
    elif VOICE_MANIFEST_PATH.exists():
        try:
            voice_results = json.loads(VOICE_MANIFEST_PATH.read_text(encoding="utf-8"))
        except Exception:
            voice_results = {}

    if args.skip_sprites:
        catalog_doc = save_catalog_and_manifest(existing_catalog, voice_results)
        build_picker_html(catalog_doc)
        return

    # Step 2: Sprites (Live2D + GFL1 + IOP Fallback)
    iop_fallbacks = load_iop_fallbacks()

    chars_needing_live2d = [
        c
        for c in selected_chars
        if not c.get("is_gfl1")
        and not (args.skip_existing and is_character_already_crawled(existing_catalog.get(c["id"])))
    ]

    pw_cm = None
    browser = None
    ctx = None
    srpg_page = None
    backup_page = None
    srpg_model_count = 0
    backup_model_count = 0

    def reset_srpg_page():
        nonlocal srpg_page, srpg_model_count
        if srpg_page is not None:
            try:
                srpg_page.close()
            except Exception:
                pass
            srpg_page = None
        srpg_model_count = 0

    def reset_backup_page():
        nonlocal backup_page, backup_model_count
        if backup_page is not None:
            try:
                backup_page.close()
            except Exception:
                pass
            backup_page = None
        backup_model_count = 0

    def ensure_srpg():
        nonlocal srpg_page, srpg_model_count
        if srpg_page is not None and srpg_model_count >= 8:
            # Periodically recycle page to avoid SwiftShader WebGL memory bloat
            reset_srpg_page()
        if srpg_page is None:
            srpg_page = ctx.new_page()
            srpg_page.add_init_script(WEBGL_INIT_SCRIPT)
            print(f"[srpg] Loading {SRPG_URL} ...")
            srpg_page.goto(SRPG_URL, wait_until="networkidle", timeout=50000)
            srpg_page.wait_for_timeout(2000)
        srpg_model_count += 1
        return srpg_page

    def ensure_backup():
        nonlocal backup_page, backup_model_count
        if backup_page is not None and backup_model_count >= 8:
            reset_backup_page()
        if backup_page is None:
            backup_page = ctx.new_page()
            backup_page.add_init_script(WEBGL_INIT_SCRIPT)
            print(f"[0x] Loading {BACKUP_URL} ...")
            backup_page.goto(BACKUP_URL, wait_until="networkidle", timeout=50000)
            backup_page.wait_for_timeout(2000)
        backup_model_count += 1
        return backup_page

    try:
        if chars_needing_live2d:
            from playwright.sync_api import sync_playwright

            pw_cm = sync_playwright()
            p = pw_cm.__enter__()
            browser = launch_browser(p)
            ctx = browser.new_context(viewport={"width": 1600, "height": 1600}, device_scale_factor=1)

        for char_cfg in selected_chars:
            cid = char_cfg["id"]
            prev_entry = existing_catalog.get(cid)
            if args.skip_existing and is_character_already_crawled(prev_entry):
                print(f"[SKIP] {cid:14s} (already crawled: {len(prev_entry['sprites'])} files)")
                continue

            print(f"\n=== [{cid}] {char_cfg['name']} ===")
            char_dir = CATALOG_DIR / cid

            # --- GFL1 static transparent full-body branch ---
            if char_cfg.get("is_gfl1"):
                sprites_out, primary_params, gfl1_note = crawl_gfl1_character(
                    char_cfg, iop_fallbacks, char_dir, skip_existing=args.skip_existing
                )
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
                    "voice_daily": resolve_voice_path(cid, voice_results),
                    "status": "ok" if sprites_out else "error",
                    "live2d_found": False,
                    "source": sprites_out[0]["source"] if sprites_out else "gfl1_missing",
                    "model_id": char_cfg["doll_id"],
                    "fallback_reason": gfl1_note,
                    "available_motions": [],
                    "recommended_scale": (primary_params or {}).get("recommended_scale", 1.0),
                    "recommended_offset_y": (primary_params or {}).get("recommended_offset_y", 0),
                    "face_h_px": (primary_params or {}).get("face_h_px", 128.0),
                    "shoulder_w_px": (primary_params or {}).get("shoulder_w_px", 360.0),
                    "sprites": sprites_out,
                }
                save_catalog_and_manifest(existing_catalog, voice_results)
                continue

            # --- Live2D branch (srpg-kr primary / 0x795e69d8 backup; colphne prefers backup) ---
            model_id: Optional[str] = None
            sprites_out: List[Dict[str, Any]] = []
            motions_found: List[str] = []
            locked_params: Optional[Dict[str, float]] = None
            source_used = ""
            errors: List[str] = []

            attempt_order = (
                [("live2d_backup", True), ("live2d_srpg", False)]
                if char_cfg.get("prefer_backup")
                else [("live2d_srpg", False), ("live2d_backup", True)]
            )

            for src_tag, use_backup in attempt_order:
                try:
                    page = ensure_backup() if use_backup else ensure_srpg()
                    m_id, s_list, m_names, lock_p = crawl_live2d_character(
                        page=page,
                        char_cfg=char_cfg,
                        source_tag=src_tag,
                        is_backup=use_backup,
                        char_dir=char_dir,
                        skip_existing=args.skip_existing,
                        prev_entry=prev_entry,
                        max_motions=args.max_motions,
                    )
                    if m_id and s_list:
                        model_id = m_id
                        sprites_out = s_list
                        motions_found = m_names
                        locked_params = lock_p
                        source_used = src_tag
                        break
                    else:
                        print(f"  [{src_tag}] No Live2D model/captures for {cid}")
                except Exception as exc:
                    err_msg = f"{src_tag}: {exc}"
                    errors.append(err_msg)
                    print(f"  [ERROR] {cid} on {src_tag}: {exc}")
                    if use_backup:
                        reset_backup_page()
                    else:
                        reset_srpg_page()

            live2d_found = bool(model_id and sprites_out)
            fallback_reason = ""

            if not live2d_found:
                print(f"  [fallback] {cid}: no dedicated Live2D model on srpg-kr or 0x795e69d8 -> IOP Wiki portrait")
                fb_sprites, fb_params, fb_detail = crawl_iop_portrait_fallback(
                    char_cfg, iop_fallbacks, char_dir, skip_existing=args.skip_existing
                )
                sprites_out = fb_sprites
                locked_params = fb_params
                source_used = fb_sprites[0]["source"] if fb_sprites else "missing"
                model_id = char_cfg["doll_id"]
                err_suffix = f" (errors: {'; '.join(errors)})" if errors else ""
                fallback_reason = (
                    f"No dedicated Live2D model on srpg-kr or 0x795e69d8; fallback={fb_detail}{err_suffix}"
                )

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
                "voice_daily": resolve_voice_path(cid, voice_results),
                "status": "ok" if sprites_out else "error",
                "live2d_found": live2d_found,
                "source": source_used,
                "model_id": model_id or "",
                "fallback_reason": fallback_reason,
                "available_motions": motions_found,
                "recommended_scale": (locked_params or {}).get("recommended_scale", 1.0),
                "recommended_offset_y": (locked_params or {}).get("recommended_offset_y", 0),
                "face_h_px": (locked_params or {}).get("face_h_px", 128.0),
                "shoulder_w_px": (locked_params or {}).get("shoulder_w_px", 360.0),
                "crop_lock": locked_params if live2d_found else None,
                "sprites": sprites_out,
            }
            # Incremental checkpoint after every character so network drop never loses progress
            save_catalog_and_manifest(existing_catalog, voice_results)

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

    catalog_doc = save_catalog_and_manifest(existing_catalog, voice_results)
    build_picker_html(catalog_doc)
    s = catalog_doc["summary"]
    print(
        f"\n[DONE] Crawled {s['crawled_characters']}/{s['total_characters']} chars | "
        f"Sprites={s['total_sprites']} (Expr={s['expression_sprites']}, Pose={s['motion_sprites']}) | "
        f"Live2D={s['live2d_characters']}, GFL1={s['gfl1_characters']}, Fallback={s['fallback_characters']} | "
        f"MP3 Voices={s['voices_mp3_ready']}/{s['total_characters']}"
    )
    print(f"[OPEN] {PICKER_HTML_PATH.relative_to(ROOT).as_posix()}")


if __name__ == "__main__":
    main()
