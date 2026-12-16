#!/usr/bin/env python3
# -*- coding: utf-8 -*-
r"""
Elmo Armory — DOCX to Visual Novel JSON/JS Converter v5 (Melee M1-M7 + Gun Fact Tập 37-44+)
Không cần cài thư viện ngoài. Tự đọc .docx, tự tra ảnh súng từ assets/data/elmo_payload.js,
tự nạp thêm nhân vật mới từ assets/vn_sprites/manifest_vn_all.json (và manifest_melee.json),
áp dụng luật 18 OST không lời (v4) và 25 SFX thật (Cận chiến + Súng + Hài Deadpan).

Cách dùng trên Terminal (tại E:\elmo-armory):
  # Đúc trọn bộ Gun Fact Mùa 5-6 (Tập 37 -> 44) từ gunfact_expansions:
  python tools/docx_to_vn.py --series gunfact

  # Hoặc chỉ định rõ thư mục chứa file .docx:
  python tools/docx_to_vn.py --series gunfact --docx-dir "E:\Wabbajack Modlist\Elmo Gun Fact\gunfact_expansions"

  # Đúc lại Melee Fact (bỏ qua M5, M7 tinh chỉnh tay):
  python tools/docx_to_vn.py --series melee --skip m5,m7
"""

import argparse
import json
import os
import re
import sys
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

# =====================================================================
# 1. KHO 18 OST KHÔNG LỜI CHIA 5 NHÓM (KHÓA CỨNG LUẬT V4 — 0 BÀI CÓ LỜI)
# =====================================================================
VOCAL_EXCLUDED_IDS = {"moon_bright", "frontline", "prometheus", "clandestine", "sparking_dream"}

BGM_CATALOG = {
    # [Chính] — 1 bài duy nhất chạy xuyên suốt mỗi tập & quay lại khi chuyển cảnh thường
    "gfl1_base":          {"id": "gfl1_base",          "mood": "main_daily",     "title": "[Chính] GFL1 — Base / Logistics Ambient",       "src": "assets/bgm/story/story_gfl1_base.mp3"},
    "oasis":              {"id": "oasis",              "mood": "main_daily",     "title": "[Chính] Oasis — Neural Cloud OST",              "src": "assets/bgm/arcade/bgm_puzzle.mp3"},
    "cafe_springfield":   {"id": "cafe_springfield",   "mood": "main_daily",     "title": "[Chính] Café De Springfield — GFL1 OST",        "src": "assets/bgm/arcade/bgm_zucchero.mp3"},
    "zucchero":           {"id": "zucchero",           "mood": "main_daily",     "title": "[Chính] Zucchero Café — Amidst Wings of Gray",  "src": "assets/bgm/calm/zucchero_cafe.mp3"},

    # [Vui/Hài] — Chỉ bật khi có đại cảnh tấu hài dài
    "vn_banter":          {"id": "vn_banter",          "mood": "banter_comedy",  "title": "[Vui/Hài] Lightleap Pickup — Elmo Lounge",      "src": "assets/bgm/vn/elmo_banter_light.mp3"},
    "miss_courier":       {"id": "miss_courier",       "mood": "banter_comedy",  "title": "[Vui/Hài] Advance! Miss Courier!",              "src": "assets/bgm/calm/advance_miss_courier.mp3"},
    "kalina_shop":        {"id": "kalina_shop",        "mood": "banter_comedy",  "title": "[Vui/Hài] Kalina's Shop — GFL1 OST",            "src": "assets/bgm/arcade/bgm_quiz.mp3"},

    # [Êm/Kết] — Mỗi tập chỉ chọn đúng 1 bài cho đoạn kết
    "vn_calm":            {"id": "vn_calm",            "mood": "calm_emotional", "title": "[Êm/Kết] Rest Time — Elmo Crew Deck",           "src": "assets/bgm/vn/elmo_daily_calm.mp3"},
    "reboot_complete":    {"id": "reboot_complete",    "mood": "calm_emotional", "title": "[Êm/Kết] Reboot Complete — Neural Cloud OST",   "src": "assets/bgm/arcade/bgm_2048.mp3"},
    "your_story":         {"id": "your_story",         "mood": "calm_emotional", "title": "[Êm/Kết] Your Story — Rest Room",               "src": "assets/bgm/calm/your_story.mp3"},
    "lunar_phase":        {"id": "lunar_phase",        "mood": "calm_emotional", "title": "[Êm/Kết] Shifting Lunar Phase — Rest Room",     "src": "assets/bgm/calm/shifting_lunar_phase.mp3"},
    "whisper":            {"id": "whisper",            "mood": "calm_emotional", "title": "[Êm/Kết] Whisper — Rest Room",                  "src": "assets/bgm/calm/whisper.mp3"},
    "gfl1_dorm":          {"id": "gfl1_dorm",          "mood": "calm_emotional", "title": "[Êm/Kết] GFL1 — Dormitory / Café Calm",         "src": "assets/bgm/story/story_gfl1_dorm.mp3"},

    # [Công Nghệ] — Xưởng khí tài, vũ khí năng lượng, Big MT, khoa học
    "refitting":          {"id": "refitting",          "mood": "tech_mystery",   "title": "[Công Nghệ] Refitting Room — Elmo Armory",      "src": "assets/bgm/refitting_room.mp3"},
    "science_secrecy":    {"id": "science_secrecy",    "mood": "tech_mystery",   "title": "[Công Nghệ] Science & Secrecy — Fallout 4 OST", "src": "assets/bgm/arcade/bgm_robco.mp3"},
    "synthesis_catalyst": {"id": "synthesis_catalyst", "mood": "tech_mystery",   "title": "[Công Nghệ] Synthesis Catalyst — Neural Cloud", "src": "assets/bgm/arcade/bgm_weapon_quiz.mp3"},

    # [Cao Trào] — Kịch tính, hỏa lực nặng, pháo quỹ đạo, kèo đọ súng lớn
    "vn_tension":         {"id": "vn_tension",         "mood": "tension_climax", "title": "[Cao Trào] Enemies at Hand — Tactical Tension", "src": "assets/bgm/vn/elmo_tension_beat.mp3"},
    "gfl2_lounge":        {"id": "gfl2_lounge",        "mood": "tension_climax", "title": "[Cao Trào] GFL2 — Elmo Lounge / Tactical",      "src": "assets/bgm/story/story_gfl2_lounge.mp3"},
}

EPISODE_BGM_PALETTES = {
    # Melee Fact (M1-M7)
    "m1":   {"main": "zucchero",         "tech": "refitting",          "tension": "vn_tension",  "outro": "your_story"},
    "m2":   {"main": "gfl1_base",        "tech": "science_secrecy",    "tension": "gfl2_lounge", "outro": "gfl1_dorm"},
    "m3":   {"main": "cafe_springfield", "tech": "synthesis_catalyst", "tension": "vn_tension",  "outro": "vn_calm"},
    "m4":   {"main": "oasis",            "tech": "synthesis_catalyst", "tension": "gfl2_lounge", "outro": "lunar_phase"},
    "m5":   {"main": "gfl1_base",        "tech": "refitting",          "tension": "vn_tension",  "outro": "reboot_complete"},
    "m6":   {"main": "cafe_springfield", "tech": "science_secrecy",    "tension": "gfl2_lounge", "outro": "whisper"},
    "m7":   {"main": "oasis",            "tech": "refitting",          "tension": "gfl2_lounge", "outro": "vn_calm"},
    # Gun Fact Mùa 5 & Mùa 6 (Tập 37-44) — ưu tiên Café/Zucchero cho tập trà bánh & ngoài trời!
    "ep37": {"main": "gfl1_base",        "tech": "synthesis_catalyst", "tension": "vn_tension",  "outro": "reboot_complete"},
    "ep38": {"main": "cafe_springfield", "tech": "science_secrecy",    "tension": "gfl2_lounge", "outro": "vn_calm"},
    "ep39": {"main": "oasis",            "tech": "refitting",          "tension": "vn_tension",  "outro": "your_story"},
    "ep40": {"main": "zucchero",         "tech": "refitting",          "tension": "gfl2_lounge", "outro": "lunar_phase"},
    "ep41": {"main": "gfl1_base",        "tech": "science_secrecy",    "tension": "vn_tension",  "outro": "gfl1_dorm"},
    "ep42": {"main": "oasis",            "tech": "synthesis_catalyst", "tension": "gfl2_lounge", "outro": "whisper"},
    "ep43": {"main": "zucchero",         "tech": "refitting",          "tension": "vn_tension",  "outro": "vn_calm"},
    "ep44": {"main": "cafe_springfield", "tech": "synthesis_catalyst", "tension": "gfl2_lounge", "outro": "reboot_complete"},
}

DEFAULT_BACKGROUNDS = {
    "armory_main":       {"label": "Khoang Khí Tài Tàu Elmo",         "path": "assets/bg/vn/armory_main.webp",       "position": "50% 48%"},
    "armory_workbench":  {"label": "Bàn Cơ Khí — Xưởng Kiểm Kê",     "path": "assets/bg/vn/armory_workbench.webp",  "position": "50% 52%"},
    "armory_ordnance":   {"label": "Khu Khí Tài Đặc Chủng",           "path": "assets/bg/vn/armory_ordnance.webp",   "position": "50% 50%"},
    "elmo_deck_outside": {"label": "Boong Sau Tàu Elmo",              "path": "assets/bg/vn/elmo_deck_outside.webp", "position": "50% 45%"},
    "zucchero_cafe":     {"label": "Café Zucchero — Sau Giờ Đóng Cửa","path": "assets/bg/vn/zucchero_cafe.webp",    "position": "50% 50%"},
    "sanctuary_hills":   {"label": "Sanctuary Hills — Commonwealth",  "path": "assets/bg/vn/sanctuary_hills.webp",  "position": "50% 46%"},
    "vault111_outside":  {"label": "Sườn Đồi Vault 111",              "path": "assets/bg/vn/vault111_outside.webp", "position": "50% 48%"},
    "firing_range":      {"label": "Bãi Bắn Ngoài Trời — Mạn Elmo",   "path": "assets/bg/vn/firing_range.webp",     "position": "50% 45%"},
    "elmo_lab":          {"label": "Khoang Lab & Máy Chủ Tàu Elmo",   "path": "assets/bg/vn/elmo_lab.webp",         "position": "50% 50%"},
}

ALL_SFX = {
    # Melee & General Foley
    "metal_clang_heavy": "assets/sfx/vn/metal_clang_heavy.mp3",
    "pneumatic_hiss":    "assets/sfx/vn/pneumatic_hiss.mp3",
    "crate_latch_open":  "assets/sfx/vn/crate_latch_open.mp3",
    "book_slam":         "assets/sfx/vn/book_slam.mp3",
    "shotgun_rack":      "assets/sfx/vn/shotgun_rack.mp3",
    "ui_click_soft":     "assets/sfx/vn/ui_click_soft.mp3",
    "door_kick":         "assets/sfx/vn/door_kick.mp3",
    "sword_draw":        "assets/sfx/vn/sword_draw.mp3",
    "sword_slash":       "assets/sfx/vn/sword_slash.mp3",
    "chainsaw_rev":      "assets/sfx/vn/chainsaw_rev.mp3",
    "beam_ignite":       "assets/sfx/vn/beam_ignite.mp3",
    "electric_zap":      "assets/sfx/vn/electric_zap.mp3",
    "bow_draw":          "assets/sfx/vn/bow_draw.mp3",
    # Deadpan & Comedy Foley
    "glare_chill":       "assets/sfx/vn/glare_chill.mp3",
    "record_cut":        "assets/sfx/vn/record_cut.mp3",
    "shock_boom":        "assets/sfx/vn/shock_boom.mp3",
    "awkward_cricket":   "assets/sfx/vn/awkward_cricket.mp3",
    "table_slap":        "assets/sfx/vn/table_slap.mp3",
    "sweat_drop":        "assets/sfx/vn/sweat_drop.mp3",
    # Gun Mechanical Foley (Batch 2 for Gun Fact)
    "gun_rack":          "assets/sfx/vn/gun_rack.mp3",
    "mag_insert":        "assets/sfx/vn/mag_insert.mp3",
    "revolver_spin":     "assets/sfx/vn/revolver_spin.mp3",
    "safety_click":      "assets/sfx/vn/safety_click.mp3",
    "laser_charge":      "assets/sfx/vn/laser_charge.mp3",
    "shell_drop":        "assets/sfx/vn/shell_drop.mp3",
}

# =====================================================================
# 2. BẢNG 27 NHÂN VẬT MELEE ĐÃ HIỆU CHỈNH + TỰ NẠP ĐỢT 2 (GUN FACT)
# =====================================================================
CALIBRATED_CHARACTERS = {
  "phaetusa": {
    "id": "phaetusa",
    "name": "Phaetusa",
    "short": "Phaetusa",
    "faction": "Elmo Squad",
    "faction_tag": "DUAL DSI-9 · PHAETUSA",
    "color": "#34d399",
    "scale": 0.98,
    "offsetY": 4,
    "origin": "bottom center",
    "voice_daily": "assets/voices/vn/phaetusa_daily01.mp3",
    "sprites": {
      "idle": "assets/vn_sprites/phaetusa/EMO_Phaetusa_Idle_01.webp",
      "neutral": "assets/vn_sprites/phaetusa/EMO_Phaetusa_Idle_01.webp",
      "sad": "assets/vn_sprites/phaetusa/EMO_Phaetusa_Sad_01.webp",
      "shy": "assets/vn_sprites/phaetusa/EMO_Phaetusa_Shy_01.webp",
      "angry": "assets/vn_sprites/phaetusa/EMO_Phaetusa_Angry_01.webp",
      "eager": "assets/vn_sprites/phaetusa/EMO_Phaetusa_Eager_01.webp",
      "happy": "assets/vn_sprites/phaetusa/EMO_Phaetusa_Happy_01.webp",
      "upset": "assets/vn_sprites/phaetusa/EMO_Phaetusa_Upset_01.webp",
      "serious": "assets/vn_sprites/phaetusa/EMO_Phaetusa_Serious_01.webp",
      "helpless": "assets/vn_sprites/phaetusa/EMO_Phaetusa_Helpless_01.webp",
      "surprised": "assets/vn_sprites/phaetusa/EMO_Phaetusa_Surprised_01.webp",
      "shock": "assets/vn_sprites/phaetusa/EMO_Phaetusa_Surprised_01.webp"
    }
  },
  "sweeper": {
    "id": "sweeper",
    "name": "Sweeper (\"Nyxie\")",
    "short": "Sweeper",
    "faction": "Elmo Squad",
    "faction_tag": "DUAL DSI-9 · SWEEPER",
    "color": "#e11d48",
    "scale": 1.01,
    "offsetY": 2,
    "origin": "bottom center",
    "voice_daily": "assets/voices/vn/sweeper_daily01.mp3",
    "sprites": {
      "idle": "assets/vn_sprites/sweeper/EMO_Sweeper_Idle_01.webp",
      "neutral": "assets/vn_sprites/sweeper/EMO_Sweeper_Idle_01.webp",
      "cry": "assets/vn_sprites/sweeper/EMO_Sweeper_Cry_01.webp",
      "sad": "assets/vn_sprites/sweeper/EMO_Sweeper_Cry_01.webp",
      "shy": "assets/vn_sprites/sweeper/EMO_Sweeper_Shy_01.webp",
      "angry": "assets/vn_sprites/sweeper/EMO_Sweeper_Angry_01.webp",
      "bored": "assets/vn_sprites/sweeper/EMO_Sweeper_Bored_01.webp",
      "happy": "assets/vn_sprites/sweeper/EMO_Sweeper_Happy_01.webp",
      "smile": "assets/vn_sprites/sweeper/EMO_Sweeper_Smile_01.webp",
      "injury": "assets/vn_sprites/sweeper/EMO_Sweeper_Injury_01.webp",
      "sorrow": "assets/vn_sprites/sweeper/EMO_Sweeper_Sorrow_01.webp",
      "serious": "assets/vn_sprites/sweeper/EMO_Sweeper_Serious_01.webp",
      "ridicule": "assets/vn_sprites/sweeper/EMO_Sweeper_Ridicule_01.webp",
      "smug": "assets/vn_sprites/sweeper/EMO_Sweeper_Ridicule_01.webp",
      "surprised": "assets/vn_sprites/sweeper/EMO_Sweeper_Surprised_01.webp",
      "shock": "assets/vn_sprites/sweeper/EMO_Sweeper_Surprised_01.webp"
    }
  },
  "welrod": {
    "id": "welrod",
    "name": "Welrod",
    "short": "Welrod",
    "faction": "Elmo / Intelligence",
    "faction_tag": "H.I.D.E. 404 · INTELLIGENCE",
    "color": "#4ea8de",
    "scale": 1.19,
    "offsetY": 6,
    "origin": "bottom center",
    "voice_daily": "assets/voices/vn/welrod_daily01.mp3",
    "sprites": {
      "idle": "assets/vn_sprites/welrod/EMO_Welrod_Idle_01.webp",
      "neutral": "assets/vn_sprites/welrod/EMO_Welrod_Idle_01.webp",
      "shy": "assets/vn_sprites/welrod/EMO_Welrod_Shy_01.webp",
      "angry": "assets/vn_sprites/welrod/EMO_Welrod_Angry_01.webp",
      "bored": "assets/vn_sprites/welrod/EMO_Welrod_Bored_01.webp",
      "smile": "assets/vn_sprites/welrod/EMO_Welrod_Smile_01.webp",
      "happy": "assets/vn_sprites/welrod/EMO_Welrod_Smile_01.webp",
      "sorrow": "assets/vn_sprites/welrod/EMO_Welrod_Sorrow_01.webp",
      "sad": "assets/vn_sprites/welrod/EMO_Welrod_Sorrow_01.webp",
      "serious": "assets/vn_sprites/welrod/EMO_Welrod_Serious_01.webp",
      "ridicule": "assets/vn_sprites/welrod/EMO_Welrod_Ridicule_01.webp",
      "smug": "assets/vn_sprites/welrod/EMO_Welrod_Ridicule_01.webp",
      "surprised": "assets/vn_sprites/welrod/EMO_Welrod_Surprised_01.webp",
      "shock": "assets/vn_sprites/welrod/EMO_Welrod_Surprised_01.webp"
    }
  },
  "qiongjiu": {
    "id": "qiongjiu",
    "name": "Qiongjiu (QBZ-191)",
    "short": "Qiongjiu",
    "faction": "Frostfall Squad",
    "faction_tag": "FROSTFALL SQUAD",
    "color": "#2fa87c",
    "scale": 0.99,
    "offsetY": 10,
    "origin": "bottom center",
    "voice_daily": "assets/voices/vn/qiongjiu_daily01.mp3",
    "sprites": {
      "idle": "assets/vn_sprites/qiongjiu/EMO_Qiongjiu_Idle_01.webp",
      "neutral": "assets/vn_sprites/qiongjiu/EMO_Qiongjiu_Idle_01.webp",
      "sad": "assets/vn_sprites/qiongjiu/EMO_Qiongjiu_Sad_01.webp",
      "shy": "assets/vn_sprites/qiongjiu/EMO_Qiongjiu_Shy_01.webp",
      "angry": "assets/vn_sprites/qiongjiu/EMO_Qiongjiu_Angry_01.webp",
      "happy": "assets/vn_sprites/qiongjiu/EMO_Qiongjiu_Happy_01.webp",
      "smile": "assets/vn_sprites/qiongjiu/EMO_Qiongjiu_Smile_01.webp",
      "think": "assets/vn_sprites/qiongjiu/EMO_Qiongjiu_Think_01.webp",
      "serious": "assets/vn_sprites/qiongjiu/EMO_Qiongjiu_Think_01.webp",
      "surprised": "assets/vn_sprites/qiongjiu/EMO_Qiongjiu_Surprised_01.webp",
      "shock": "assets/vn_sprites/qiongjiu/EMO_Qiongjiu_Surprised_01.webp"
    }
  },
  "suomi": {
    "id": "suomi",
    "name": "Suomi",
    "short": "Suomi",
    "faction": "Doll Community",
    "faction_tag": "DOLL COMMUNITY",
    "color": "#38bdf8",
    "scale": 1.12,
    "offsetY": 20,
    "origin": "bottom center",
    "voice_daily": "assets/voices/vn/suomi_daily01.mp3",
    "sprites": {
      "idle": "assets/vn_sprites/suomi/EMO_Suomi_Idle_01.webp",
      "neutral": "assets/vn_sprites/suomi/EMO_Suomi_Idle_01.webp",
      "cry": "assets/vn_sprites/suomi/EMO_Suomi_Cry_01.webp",
      "sad": "assets/vn_sprites/suomi/EMO_Suomi_Cry_01.webp",
      "eager": "assets/vn_sprites/suomi/EMO_Suomi_Eager_01.webp",
      "panic": "assets/vn_sprites/suomi/EMO_Suomi_Panic_01.webp",
      "shock": "assets/vn_sprites/suomi/EMO_Suomi_Panic_01.webp",
      "smile": "assets/vn_sprites/suomi/EMO_Suomi_Smile_01.webp",
      "happy": "assets/vn_sprites/suomi/EMO_Suomi_Smile_01.webp",
      "think": "assets/vn_sprites/suomi/EMO_Suomi_Think_01.webp",
      "serious": "assets/vn_sprites/suomi/EMO_Suomi_Think_01.webp",
      "awkwar": "assets/vn_sprites/suomi/EMO_Suomi_Awkwar_01.webp",
      "confused": "assets/vn_sprites/suomi/EMO_Suomi_Confused_01.webp",
      "disapponintment": "assets/vn_sprites/suomi/EMO_Suomi_Disapponintment_01.webp"
    }
  },
  "persica": {
    "id": "persica",
    "name": "Tiến sĩ Persica",
    "short": "Persica",
    "faction": "16LAB",
    "faction_tag": "16LAB · RESEARCH",
    "color": "#c084fc",
    "scale": 1.18,
    "offsetY": 12,
    "origin": "bottom center",
    "voice_daily": "assets/voices/vn/persica_daily01.mp3",
    "sprites": {
      "idle": "assets/vn_sprites/persica/EMO_Persicaria_Idle_01.webp",
      "neutral": "assets/vn_sprites/persica/EMO_Persicaria_Idle_01.webp",
      "sad": "assets/vn_sprites/persica/EMO_Persicaria_Sad_01.webp",
      "happy": "assets/vn_sprites/persica/EMO_Persicaria_Happy_01.webp",
      "smile": "assets/vn_sprites/persica/EMO_Persicaria_Smile_01.webp",
      "think": "assets/vn_sprites/persica/EMO_Persicaria_Think_01.webp",
      "serious": "assets/vn_sprites/persica/EMO_Persicaria_Think_01.webp",
      "ridicule": "assets/vn_sprites/persica/EMO_Persicaria_Ridicule_01.webp",
      "smug": "assets/vn_sprites/persica/EMO_Persicaria_Ridicule_01.webp",
      "surprised": "assets/vn_sprites/persica/EMO_Persicaria_Surprised_01.webp",
      "shock": "assets/vn_sprites/persica/EMO_Persicaria_Surprised_01.webp"
    }
  },
  "springfield": {
    "id": "springfield",
    "name": "Springfield",
    "short": "Springfield",
    "faction": "Zucchero Café",
    "faction_tag": "ZUCCHERO CAFÉ",
    "color": "#eab308",
    "scale": 0.99,
    "offsetY": 2,
    "origin": "bottom center",
    "voice_daily": "assets/voices/vn/springfield_daily01.mp3",
    "sprites": {
      "idle": "assets/vn_sprites/springfield/EMO_Springfield_Idle_01.webp",
      "neutral": "assets/vn_sprites/springfield/EMO_Springfield_Idle_01.webp",
      "wink": "assets/vn_sprites/springfield/EMO_Springfield_Wink_01.webp",
      "smug": "assets/vn_sprites/springfield/EMO_Springfield_Wink_01.webp",
      "happy": "assets/vn_sprites/springfield/EMO_Springfield_happy_01.webp",
      "smirk": "assets/vn_sprites/springfield/EMO_Springfield_Smirk_01.webp",
      "solemn": "assets/vn_sprites/springfield/EMO_Springfield_Solemn_01.webp",
      "serious": "assets/vn_sprites/springfield/EMO_Springfield_Solemn_01.webp",
      "helpless": "assets/vn_sprites/springfield/EMO_Springfield_Helpless_01.webp",
      "thinking": "assets/vn_sprites/springfield/EMO_Springfield_Thinking_01.webp",
      "surprised": "assets/vn_sprites/springfield/EMO_Springfield_Surprised_01.webp",
      "shock": "assets/vn_sprites/springfield/EMO_Springfield_Surprised_01.webp"
    }
  },
  "centaureissi": {
    "id": "centaureissi",
    "name": "Centaureissi (G36)",
    "short": "Centaureissi",
    "faction": "Zucchero Café",
    "faction_tag": "ZUCCHERO CAFÉ",
    "color": "#eab308",
    "scale": 1.23,
    "offsetY": 6,
    "origin": "bottom center",
    "voice_daily": "assets/voices/vn/centaureissi_daily01.mp3",
    "sprites": {
      "idle": "assets/vn_sprites/centaureissi/EMO_Centaureissi_Idle_01.webp",
      "neutral": "assets/vn_sprites/centaureissi/EMO_Centaureissi_Idle_01.webp",
      "happy": "assets/vn_sprites/centaureissi/EMO_Centaureissi_Happy_01.webp",
      "solemn": "assets/vn_sprites/centaureissi/EMO_Centaureissi_Solemn_01.webp",
      "serious": "assets/vn_sprites/centaureissi/EMO_Centaureissi_Solemn_01.webp",
      "worried": "assets/vn_sprites/centaureissi/EMO_Centaureissi_Worried_01.webp",
      "confused": "assets/vn_sprites/centaureissi/EMO_Centaureissi_Confused_01.webp",
      "surprised": "assets/vn_sprites/centaureissi/EMO_Centaureissi_Surprised_01.webp",
      "shock": "assets/vn_sprites/centaureissi/EMO_Centaureissi_Surprised_01.webp",
      "embarrassed": "assets/vn_sprites/centaureissi/EMO_Centaureissi_Embarrassed_01.webp",
      "shy": "assets/vn_sprites/centaureissi/EMO_Centaureissi_Embarrassed_01.webp",
      "sad": "assets/vn_sprites/centaureissi/EMO_Centaureissi_Worried_01.webp"
    }
  },
  "klukai": {
    "id": "klukai",
    "name": "Klukai (HK416)",
    "short": "Klukai",
    "faction": "H.I.D.E. 404",
    "faction_tag": "H.I.D.E. 404",
    "color": "#4ea8de",
    "scale": 0.99,
    "offsetY": 2,
    "origin": "bottom center",
    "voice_daily": "assets/voices/vn/klukai_daily01.mp3",
    "sprites": {
      "idle": "assets/vn_sprites/klukai/EMO_Clukay_Idle_01.webp",
      "neutral": "assets/vn_sprites/klukai/EMO_Clukay_Idle_01.webp",
      "cry": "assets/vn_sprites/klukai/EMO_Clukay_Cry_01.webp",
      "sad": "assets/vn_sprites/klukai/EMO_Clukay_Cry_01.webp",
      "shy": "assets/vn_sprites/klukai/EMO_Clukay_shy_01.webp",
      "pain": "assets/vn_sprites/klukai/EMO_Clukay_Pain_01.webp",
      "angry": "assets/vn_sprites/klukai/EMO_Clukay_Angry_01.webp",
      "happy": "assets/vn_sprites/klukai/EMO_Clukay_Happy_01.webp",
      "proud": "assets/vn_sprites/klukai/EMO_Clukay_Proud_01.webp",
      "smug": "assets/vn_sprites/klukai/EMO_Clukay_Proud_01.webp",
      "shock": "assets/vn_sprites/klukai/EMO_Clukay_Shock_01.webp",
      "smile": "assets/vn_sprites/klukai/EMO_Clukay_Smile_01.webp",
      "think": "assets/vn_sprites/klukai/EMO_Clukay_Think_01.webp",
      "serious": "assets/vn_sprites/klukai/EMO_Clukay_Think_01.webp",
      "sorrow": "assets/vn_sprites/klukai/EMO_Clukay_Sorrow_01.webp",
      "bashful": "assets/vn_sprites/klukai/EMO_Clukay_Bashful_01.webp",
      "worried": "assets/vn_sprites/klukai/EMO_Clukay_Worried_01.webp",
      "helpless": "assets/vn_sprites/klukai/EMO_Clukay_Helpless_01.webp",
      "vigilant": "assets/vn_sprites/klukai/EMO_Clukay_Vigilant_01.webp",
      "surprised": "assets/vn_sprites/klukai/EMO_Clukay_Surprised_01.webp"
    }
  },
  "asteria": {
    "id": "asteria",
    "name": "Asteria (ST AR-15)",
    "short": "Asteria",
    "faction": "AR Team",
    "faction_tag": "AR TEAM",
    "color": "#4ea8de",
    "scale": 1.19,
    "offsetY": 10,
    "origin": "bottom center",
    "voice_daily": "assets/voices/vn/asteria_daily01.mp3",
    "sprites": {
      "idle": "assets/vn_sprites/asteria/EMO_Asteria_Idle_01.webp",
      "neutral": "assets/vn_sprites/asteria/EMO_Asteria_Idle_01.webp",
      "sad": "assets/vn_sprites/asteria/EMO_Asteria_Sad_01.webp",
      "pain": "assets/vn_sprites/asteria/EMO_Asteria_Pain_01.webp",
      "angry": "assets/vn_sprites/asteria/EMO_Asteria_Angry_01.webp",
      "happy": "assets/vn_sprites/asteria/EMO_Asteria_Happy_01.webp",
      "smile": "assets/vn_sprites/asteria/EMO_Asteria_Smile_01.webp",
      "think": "assets/vn_sprites/asteria/EMO_Asteria_Think_01.webp",
      "serious": "assets/vn_sprites/asteria/EMO_Asteria_Think_01.webp",
      "worry": "assets/vn_sprites/asteria/EMO_Asteria_Worry_01.webp",
      "vigilan": "assets/vn_sprites/asteria/EMO_Asteria_Vigilan_01.webp",
      "surprised": "assets/vn_sprites/asteria/EMO_Asteria_Surprised_01.webp",
      "shock": "assets/vn_sprites/asteria/EMO_Asteria_Surprised_01.webp",
      "embarrassed": "assets/vn_sprites/asteria/EMO_Asteria_Embarrassed_01.webp",
      "shy": "assets/vn_sprites/asteria/EMO_Asteria_Embarrassed_01.webp"
    }
  },
  "cheeta": {
    "id": "cheeta",
    "name": "Cheeta (MP7)",
    "short": "Cheeta",
    "faction": "Frostfall Squad",
    "faction_tag": "FROSTFALL SQUAD",
    "color": "#2fa87c",
    "scale": 0.92,
    "offsetY": 18,
    "origin": "bottom center",
    "voice_daily": "assets/voices/vn/cheeta_daily01.mp3",
    "sprites": {
      "idle": "assets/vn_sprites/cheeta/EMO_Cheeta_Idle_01.webp",
      "neutral": "assets/vn_sprites/cheeta/EMO_Cheeta_Idle_01.webp",
      "sad": "assets/vn_sprites/cheeta/EMO_Cheeta_Sad_01.webp",
      "shy": "assets/vn_sprites/cheeta/EMO_Cheeta_Shy_01.webp",
      "angry": "assets/vn_sprites/cheeta/EMO_Cheeta_Angry_01.webp",
      "bored": "assets/vn_sprites/cheeta/EMO_Cheeta_Bored_01.webp",
      "happy": "assets/vn_sprites/cheeta/EMO_Cheeta_Happy_01.webp",
      "proud": "assets/vn_sprites/cheeta/EMO_Cheeta_Proud_01.webp",
      "smug": "assets/vn_sprites/cheeta/EMO_Cheeta_Proud_01.webp",
      "think": "assets/vn_sprites/cheeta/EMO_Cheeta_Think_01.webp",
      "serious": "assets/vn_sprites/cheeta/EMO_Cheeta_Think_01.webp",
      "surprised": "assets/vn_sprites/cheeta/EMO_Cheeta_Surprised_01.webp",
      "shock": "assets/vn_sprites/cheeta/EMO_Cheeta_Surprised_01.webp"
    }
  },
  "papasha": {
    "id": "papasha",
    "name": "Papasha (PPSh-41)",
    "short": "Papasha",
    "faction": "Doll Community",
    "faction_tag": "DOLL COMMUNITY",
    "color": "#38bdf8",
    "scale": 1.1,
    "offsetY": 22,
    "origin": "bottom center",
    "voice_daily": "assets/voices/vn/papasha_daily01.mp3",
    "sprites": {
      "idle": "assets/vn_sprites/papasha/EMO_Papasha_Idle_01.webp",
      "neutral": "assets/vn_sprites/papasha/EMO_Papasha_Idle_01.webp",
      "sad": "assets/vn_sprites/papasha/EMO_Papasha_Sad_01.webp",
      "happy": "assets/vn_sprites/papasha/EMO_Papasha_Happy_01.webp",
      "think": "assets/vn_sprites/papasha/EMO_Papasha_Think_01.webp",
      "serious": "assets/vn_sprites/papasha/EMO_Papasha_Think_01.webp",
      "nervous": "assets/vn_sprites/papasha/EMO_Papasha_Nervous_01.webp",
      "surprised": "assets/vn_sprites/papasha/EMO_Papasha_Surprised_01.webp",
      "shock": "assets/vn_sprites/papasha/EMO_Papasha_Surprised_01.webp",
      "embarrassed": "assets/vn_sprites/papasha/EMO_Papasha_Embarrassed_01.webp",
      "shy": "assets/vn_sprites/papasha/EMO_Papasha_Embarrassed_01.webp"
    }
  },
  "nagant": {
    "id": "nagant",
    "name": "Nagant (M1895)",
    "short": "Nagant",
    "faction": "Satellite City Police",
    "faction_tag": "SATELLITE POLICE",
    "color": "#f59e0b",
    "scale": 0.97,
    "offsetY": 20,
    "origin": "bottom center",
    "voice_daily": "assets/voices/vn/nagant_daily01.mp3",
    "sprites": {
      "idle": "assets/vn_sprites/nagant/EMO_Nagant_Idle_01.webp",
      "neutral": "assets/vn_sprites/nagant/EMO_Nagant_Idle_01.webp",
      "shy": "assets/vn_sprites/nagant/EMO_Nagant_Shy_01.webp",
      "angry": "assets/vn_sprites/nagant/EMO_Nagant_Angry_01.webp",
      "smile": "assets/vn_sprites/nagant/EMO_Nagant_Smile_01.webp",
      "happy": "assets/vn_sprites/nagant/EMO_Nagant_Smile_01.webp",
      "excited": "assets/vn_sprites/nagant/EMO_Nagant_Excited_01.webp",
      "nervous": "assets/vn_sprites/nagant/EMO_Nagant_Nervous_01.webp",
      "serious": "assets/vn_sprites/nagant/EMO_Nagant_Serious_01.webp",
      "helpless": "assets/vn_sprites/nagant/EMO_Nagant_Helpless_01.webp",
      "surprised": "assets/vn_sprites/nagant/EMO_Nagant_Surprised_01.webp",
      "shock": "assets/vn_sprites/nagant/EMO_Nagant_Surprised_01.webp"
    }
  },
  "peritya": {
    "id": "peritya",
    "name": "Peritya",
    "short": "Peritya",
    "faction": "Elmo Squad",
    "faction_tag": "ELMO SQUAD",
    "color": "#f07c24",
    "scale": 1.19,
    "offsetY": 6,
    "origin": "bottom center",
    "voice_daily": "assets/voices/vn/peritya_daily01.mp3",
    "sprites": {
      "idle": "assets/vn_sprites/peritya/EMO_Peritya_Idle_01.webp",
      "neutral": "assets/vn_sprites/peritya/EMO_Peritya_Idle_01.webp",
      "shy": "assets/vn_sprites/peritya/EMO_Peritya_Shy_01.webp",
      "smile": "assets/vn_sprites/peritya/EMO_Peritya_Smile_01.webp",
      "happy": "assets/vn_sprites/peritya/EMO_Peritya_Smile_01.webp",
      "think": "assets/vn_sprites/peritya/EMO_Peritya_Think_01.webp",
      "serious": "assets/vn_sprites/peritya/EMO_Peritya_Think_01.webp",
      "tender": "assets/vn_sprites/peritya/EMO_Peritya_Tender_01.webp",
      "confused": "assets/vn_sprites/peritya/EMO_Peritya_Confused_01.webp",
      "surprised": "assets/vn_sprites/peritya/EMO_Peritya_Surprised_01.webp",
      "shock": "assets/vn_sprites/peritya/EMO_Peritya_Surprised_01.webp"
    }
  },
  "vepley": {
    "id": "vepley",
    "name": "Vepley",
    "short": "Vepley",
    "faction": "Elmo Core",
    "faction_tag": "ELMO CORE",
    "color": "#f07c24",
    "scale": 1.08,
    "offsetY": 18,
    "origin": "bottom center",
    "voice_daily": "assets/voices/vn/vepley_daily01.mp3",
    "sprites": {
      "idle": "assets/vn_sprites/vepley/EMO_Vepley_Idle_01.webp",
      "neutral": "assets/vn_sprites/vepley/EMO_Vepley_Idle_01.webp",
      "proud": "assets/vn_sprites/vepley/EMO_Vepley_Proud_01.webp",
      "smug": "assets/vn_sprites/vepley/EMO_Vepley_Proud_01.webp",
      "smile": "assets/vn_sprites/vepley/EMO_Vepley_Smile_01.webp",
      "happy": "assets/vn_sprites/vepley/EMO_Vepley_Smile_01.webp",
      "think": "assets/vn_sprites/vepley/EMO_Vepley_Think_01.webp",
      "serious": "assets/vn_sprites/vepley/EMO_Vepley_Think_01.webp",
      "excited": "assets/vn_sprites/vepley/EMO_Vepley_Excited_01.webp",
      "confused": "assets/vn_sprites/vepley/EMO_Vepley_Confused_01.webp",
      "diffident": "assets/vn_sprites/vepley/EMO_Vepley_Diffident_01.webp",
      "starryeye": "assets/vn_sprites/vepley/EMO_Vepley_Starryeye_01.webp",
      "surprised": "assets/vn_sprites/vepley/EMO_Vepley_Surprised_01.webp",
      "shock": "assets/vn_sprites/vepley/EMO_Vepley_Surprised_01.webp",
      "depression": "assets/vn_sprites/vepley/EMO_Vepley_Depression_01.webp",
      "sad": "assets/vn_sprites/vepley/EMO_Vepley_Depression_01.webp",
      "dissatisfied": "assets/vn_sprites/vepley/EMO_Vepley_Dissatisfied_01.webp"
    }
  },
  "mayling": {
    "id": "mayling",
    "name": "Mayling Shen",
    "short": "Mayling",
    "faction": "Elmo Core",
    "faction_tag": "ELMO ENGINEERING",
    "color": "#f07c24",
    "scale": 0.91,
    "offsetY": 26,
    "origin": "bottom center",
    "voice_daily": "assets/voices/vn/mayling_daily01.mp3",
    "sprites": {
      "idle": "assets/vn_sprites/mayling/EMO_Mayling_NPC_Idle_01.webp",
      "neutral": "assets/vn_sprites/mayling/EMO_Mayling_NPC_Idle_01.webp",
      "cry": "assets/vn_sprites/mayling/EMO_Mayling_NPC_Cry_01.webp",
      "sad": "assets/vn_sprites/mayling/EMO_Mayling_NPC_Cry_01.webp",
      "shy": "assets/vn_sprites/mayling/EMO_Mayling_NPC_Shy_01.webp",
      "angry": "assets/vn_sprites/mayling/EMO_Mayling_NPC_Angry_01.webp",
      "drunk": "assets/vn_sprites/mayling/EMO_Mayling_NPC_Drunk_01.webp",
      "smile": "assets/vn_sprites/mayling/EMO_Mayling_NPC_Smile_01.webp",
      "happy": "assets/vn_sprites/mayling/EMO_Mayling_NPC_Smile_01.webp",
      "scared": "assets/vn_sprites/mayling/EMO_Mayling_NPC_Scared_01.webp",
      "shock": "assets/vn_sprites/mayling/EMO_Mayling_NPC_Scared_01.webp",
      "serious": "assets/vn_sprites/mayling/EMO_Mayling_NPC_Serious_01.webp",
      "vigilant": "assets/vn_sprites/mayling/EMO_Mayling_NPC_Vigilant_01.webp",
      "exhausted": "assets/vn_sprites/mayling/EMO_Mayling_NPC_Exhausted_01.webp",
      "surprised": "assets/vn_sprites/mayling/EMO_Mayling_NPC_Surprised_01.webp",
      "tentative": "assets/vn_sprites/mayling/EMO_Mayling_NPC_Tentative_01.webp"
    }
  },
  "voymastina": {
    "id": "voymastina",
    "name": "Voymastina (AK-15)",
    "short": "Voymastina",
    "faction": "DEFY",
    "faction_tag": "TASK FORCE DEFY",
    "color": "#d9534f",
    "scale": 1.03,
    "offsetY": 0,
    "origin": "bottom center",
    "voice_daily": "assets/voices/vn/voymastina_daily01.mp3",
    "sprites": {
      "idle": "assets/vn_sprites/voymastina/EMO_Voymastina_Idle_01.webp",
      "neutral": "assets/vn_sprites/voymastina/EMO_Voymastina_Idle_01.webp",
      "eager": "assets/vn_sprites/voymastina/EMO_Voymastina_Eager_01.webp",
      "think": "assets/vn_sprites/voymastina/EMO_Voymastina_Think_01.webp",
      "serious": "assets/vn_sprites/voymastina/EMO_Voymastina_Think_01.webp",
      "astonish": "assets/vn_sprites/voymastina/EMO_Voymastina_Astonish_01.webp",
      "shock": "assets/vn_sprites/voymastina/EMO_Voymastina_Astonish_01.webp",
      "disagree": "assets/vn_sprites/voymastina/EMO_Voymastina_Disagree_01.webp",
      "supperss": "assets/vn_sprites/voymastina/EMO_Voymastina_Supperss_01.webp",
      "satisfied": "assets/vn_sprites/voymastina/EMO_Voymastina_Satisfied_01.webp",
      "surprised": "assets/vn_sprites/voymastina/EMO_Voymastina_Surprised_01.webp",
      "happy": "assets/vn_sprites/voymastina/EMO_Voymastina_Satisfied_01.webp"
    }
  },
  "balthilde": {
    "id": "balthilde",
    "name": "Balthilde (LS/26)",
    "short": "Balthilde",
    "faction": "Frostfall / Monsoon",
    "faction_tag": "FROSTFALL SQUAD",
    "color": "#2fa87c",
    "scale": 0.94,
    "offsetY": 6,
    "origin": "bottom center",
    "voice_daily": "assets/voices/vn/balthilde_daily01.mp3",
    "sprites": {
      "idle": "assets/vn_sprites/balthilde/CHA_Bathilda_Idle_01.webp",
      "neutral": "assets/vn_sprites/balthilde/CHA_Bathilda_Idle_01.webp",
      "sad": "assets/vn_sprites/balthilde/CHA_Bathilda_Sad_01.webp",
      "angry": "assets/vn_sprites/balthilde/CHA_Bathilda_Angry_01.webp",
      "smile": "assets/vn_sprites/balthilde/CHA_Bathilda_Smile_01.webp",
      "happy": "assets/vn_sprites/balthilde/CHA_Bathilda_Smile_01.webp",
      "annoyed": "assets/vn_sprites/balthilde/CHA_Bathilda_Annoyed_01.webp",
      "worried": "assets/vn_sprites/balthilde/CHA_Bathilda_Worried_01.webp",
      "smug": "assets/vn_sprites/balthilde/CHA_Bathilda_Annoyed_01.webp"
    }
  },
  "jiangyu": {
    "id": "jiangyu",
    "name": "Jiangyu (Type 97)",
    "short": "Jiangyu",
    "faction": "Frostfall / Monsoon",
    "faction_tag": "MONSOON SQUAD",
    "color": "#2fa87c",
    "scale": 0.97,
    "offsetY": 10,
    "origin": "bottom center",
    "voice_daily": "assets/voices/vn/jiangyu_daily01.mp3",
    "sprites": {
      "idle": "assets/vn_sprites/jiangyu/EMO_Jiangyu_Idle_01.webp",
      "neutral": "assets/vn_sprites/jiangyu/EMO_Jiangyu_Idle_01.webp",
      "cry": "assets/vn_sprites/jiangyu/EMO_Jiangyu_Cry_01.webp",
      "sad": "assets/vn_sprites/jiangyu/EMO_Jiangyu_Cry_01.webp",
      "mad": "assets/vn_sprites/jiangyu/EMO_Jiangyu_Mad_01.webp",
      "angry": "assets/vn_sprites/jiangyu/EMO_Jiangyu_Mad_01.webp",
      "eager": "assets/vn_sprites/jiangyu/EMO_Jiangyu_Eager_01.webp",
      "smile": "assets/vn_sprites/jiangyu/EMO_Jiangyu_Smile_01.webp",
      "happy": "assets/vn_sprites/jiangyu/EMO_Jiangyu_Smile_01.webp",
      "awkward": "assets/vn_sprites/jiangyu/EMO_Jiangyu_Awkward_01.webp",
      "shy": "assets/vn_sprites/jiangyu/EMO_Jiangyu_Awkward_01.webp",
      "serious": "assets/vn_sprites/jiangyu/EMO_Jiangyu_Serious_01.webp",
      "surprised": "assets/vn_sprites/jiangyu/EMO_Jiangyu_Surprised_01.webp",
      "shock": "assets/vn_sprites/jiangyu/EMO_Jiangyu_Surprised_01.webp"
    }
  },
  "krolik": {
    "id": "krolik",
    "name": "Krolik (Charolic)",
    "short": "Krolik",
    "faction": "Elmo Core",
    "faction_tag": "ELMO VANGUARD",
    "color": "#f07c24",
    "scale": 1.12,
    "offsetY": -4,
    "origin": "bottom center",
    "voice_daily": "assets/voices/vn/krolik_daily01.mp3",
    "sprites": {
      "idle": "assets/vn_sprites/krolik/EMO_Charolic_Rest_Idle_01.webp",
      "neutral": "assets/vn_sprites/krolik/EMO_Charolic_Rest_Idle_01.webp",
      "shy": "assets/vn_sprites/krolik/EMO_Charolic_Rest_Shy_01.webp",
      "fury": "assets/vn_sprites/krolik/EMO_Charolic_Rest_Fury_01.webp",
      "rage": "assets/vn_sprites/krolik/EMO_Charolic_Rest_Rage_01.webp",
      "angry": "assets/vn_sprites/krolik/EMO_Charolic_Rest_Rage_01.webp",
      "tear": "assets/vn_sprites/krolik/EMO_Charolic_Rest_Tear_01.webp",
      "sad": "assets/vn_sprites/krolik/EMO_Charolic_Rest_Tear_01.webp",
      "proud": "assets/vn_sprites/krolik/EMO_Charolic_Rest_Proud_01.webp",
      "smug": "assets/vn_sprites/krolik/EMO_Charolic_Rest_Proud_01.webp",
      "smile": "assets/vn_sprites/krolik/EMO_Charolic_Rest_Smile_01.webp",
      "happy": "assets/vn_sprites/krolik/EMO_Charolic_Rest_Smile_01.webp",
      "awkward": "assets/vn_sprites/krolik/EMO_Charolic_Rest_Awkward_01.webp",
      "disdain": "assets/vn_sprites/krolik/EMO_Charolic_Rest_Disdain_01.webp",
      "serious": "assets/vn_sprites/krolik/EMO_Charolic_Rest_Serious_01.webp",
      "ridicule": "assets/vn_sprites/krolik/EMO_Charolic_Rest_Ridicule_01.webp",
      "surprised": "assets/vn_sprites/krolik/EMO_Charolic_Rest_Surprised_01.webp",
      "shock": "assets/vn_sprites/krolik/EMO_Charolic_Rest_Surprised_01.webp",
      "forbearance": "assets/vn_sprites/krolik/EMO_Charolic_Rest_Forbearance_01.webp",
      "indifferent": "assets/vn_sprites/krolik/EMO_Charolic_Rest_Indifferent_01.webp"
    }
  },
  "colphne": {
    "id": "colphne",
    "name": "Colphne",
    "short": "Colphne",
    "faction": "Elmo Core",
    "faction_tag": "ELMO MEDICAL",
    "color": "#f07c24",
    "scale": 0.9,
    "offsetY": 36,
    "origin": "bottom center",
    "voice_daily": "assets/voices/vn/colphne_daily01.mp3",
    "sprites": {
      "idle": "assets/vn_sprites/colphne/EMO_Colphne_N_Idle_01.webp",
      "neutral": "assets/vn_sprites/colphne/EMO_Colphne_N_Idle_01.webp",
      "cry": "assets/vn_sprites/colphne/EMO_Colphne_N_Cry_01.webp",
      "sad": "assets/vn_sprites/colphne/EMO_Colphne_N_Cry_01.webp",
      "pain": "assets/vn_sprites/colphne/EMO_Colphne_N_Pain_01.webp",
      "rage": "assets/vn_sprites/colphne/EMO_Colphne_N_Rage_01.webp",
      "angry": "assets/vn_sprites/colphne/EMO_Colphne_N_Rage_01.webp",
      "tear": "assets/vn_sprites/colphne/EMO_Colphne_N_Tear_01.webp",
      "smile": "assets/vn_sprites/colphne/EMO_Colphne_N_Smile_01.webp",
      "happy": "assets/vn_sprites/colphne/EMO_Colphne_N_Smile_01.webp",
      "think": "assets/vn_sprites/colphne/EMO_Colphne_N_Think_01.webp",
      "serious": "assets/vn_sprites/colphne/EMO_Colphne_N_Think_01.webp",
      "upset": "assets/vn_sprites/colphne/EMO_Colphne_N_Upset_01.webp",
      "pain02": "assets/vn_sprites/colphne/EMO_Colphne_N_Pain02_01.webp",
      "silent": "assets/vn_sprites/colphne/EMO_Colphne_N_Silent_01.webp",
      "tender": "assets/vn_sprites/colphne/EMO_Colphne_N_Tender_01.webp",
      "uneasy": "assets/vn_sprites/colphne/EMO_Colphne_N_Uneasy_01.webp",
      "dislike": "assets/vn_sprites/colphne/EMO_Colphne_N_Dislike_01.webp",
      "excited": "assets/vn_sprites/colphne/EMO_Colphne_N_Excited_01.webp",
      "complain": "assets/vn_sprites/colphne/EMO_Colphne_N_Complain_01.webp",
      "pleasant": "assets/vn_sprites/colphne/EMO_Colphne_N_Pleasant_01.webp",
      "ridicule": "assets/vn_sprites/colphne/EMO_Colphne_N_Ridicule_01.webp",
      "smug": "assets/vn_sprites/colphne/EMO_Colphne_N_Ridicule_01.webp",
      "surprised": "assets/vn_sprites/colphne/EMO_Colphne_N_Surprised_01.webp",
      "shock": "assets/vn_sprites/colphne/EMO_Colphne_N_Surprised_01.webp",
      "tentative": "assets/vn_sprites/colphne/EMO_Colphne_N_Tentative_01.webp"
    }
  },
  "leva": {
    "id": "leva",
    "name": "Leva (UMP45)",
    "short": "Leva",
    "faction": "H.I.D.E. 404",
    "faction_tag": "H.I.D.E. 404",
    "color": "#4ea8de",
    "scale": 0.95,
    "offsetY": 10,
    "origin": "bottom center",
    "voice_daily": "assets/voices/vn/leva_daily01.mp3",
    "sprites": {
      "idle": "assets/vn_sprites/leva/EMO_Levva_Idle_01.webp",
      "neutral": "assets/vn_sprites/leva/EMO_Levva_Idle_01.webp",
      "cry": "assets/vn_sprites/leva/EMO_Levva_Cry_01.webp",
      "sad": "assets/vn_sprites/leva/EMO_Levva_Cry_01.webp",
      "angry": "assets/vn_sprites/leva/EMO_Levva_Angry_01.webp",
      "happy": "assets/vn_sprites/leva/EMO_Levva_Happy_01.webp",
      "smirk": "assets/vn_sprites/leva/EMO_Levva_Smirk_01.webp",
      "smug": "assets/vn_sprites/leva/EMO_Levva_Smirk_01.webp",
      "solemn": "assets/vn_sprites/leva/EMO_Levva_Solemn_01.webp",
      "serious": "assets/vn_sprites/leva/EMO_Levva_Solemn_01.webp",
      "tender": "assets/vn_sprites/leva/EMO_Levva_Tender_01.webp",
      "suspect": "assets/vn_sprites/leva/EMO_Levva_Suspect_01.webp",
      "helpless": "assets/vn_sprites/leva/EMO_Levva_Helpless_01.webp",
      "ridicule": "assets/vn_sprites/leva/EMO_Levva_Ridicule_01.webp",
      "surprised": "assets/vn_sprites/leva/EMO_Levva_Surprised_01.webp",
      "shock": "assets/vn_sprites/leva/EMO_Levva_Surprised_01.webp",
      "determined": "assets/vn_sprites/leva/EMO_Levva_Determined_01.webp"
    }
  },
  "soppo": {
    "id": "soppo",
    "name": "Soppo (M4 SOPMOD II)",
    "short": "Soppo",
    "faction": "AR Team",
    "faction_tag": "AR TEAM",
    "color": "#4ea8de",
    "scale": 0.97,
    "offsetY": 8,
    "origin": "bottom center",
    "voice_daily": "assets/voices/vn/soppo_daily01.mp3",
    "sprites": {
      "idle": "assets/vn_sprites/soppo/EMO_Soppo_02_Idle_01.webp",
      "neutral": "assets/vn_sprites/soppo/EMO_Soppo_02_Idle_01.webp",
      "cry": "assets/vn_sprites/soppo/EMO_Soppo_02_Cry_01.webp",
      "sad": "assets/vn_sprites/soppo/EMO_Soppo_02_Cry_01.webp",
      "angry": "assets/vn_sprites/soppo/EMO_Soppo_02_Angry_01.webp",
      "crazy": "assets/vn_sprites/soppo/EMO_Soppo_02_Crazy_01.webp",
      "happy": "assets/vn_sprites/soppo/EMO_Soppo_02_Happy_01.webp",
      "panic": "assets/vn_sprites/soppo/EMO_Soppo_02_Panic_01.webp",
      "shock": "assets/vn_sprites/soppo/EMO_Soppo_02_Panic_01.webp",
      "excited": "assets/vn_sprites/soppo/EMO_Soppo_02_Excited_01.webp",
      "furious": "assets/vn_sprites/soppo/EMO_Soppo_02_Furious_01.webp",
      "serious": "assets/vn_sprites/soppo/EMO_Soppo_02_Serious_01.webp",
      "confused": "assets/vn_sprites/soppo/EMO_Soppo_02_Confused_01.webp",
      "dissatisfied": "assets/vn_sprites/soppo/EMO_Soppo_02_Dissatisfied_01.webp"
    }
  },
  "koleda": {
    "id": "koleda",
    "name": "Koleda (AK-12)",
    "short": "Koleda",
    "faction": "DEFY",
    "faction_tag": "TASK FORCE DEFY",
    "color": "#d9534f",
    "scale": 0.99,
    "offsetY": 4,
    "origin": "bottom center",
    "voice_daily": "assets/voices/vn/koleda_daily01.mp3",
    "sprites": {
      "idle": "assets/vn_sprites/koleda/EMO_Koleda_Idle_01.webp",
      "neutral": "assets/vn_sprites/koleda/EMO_Koleda_Idle_01.webp",
      "cry": "assets/vn_sprites/koleda/EMO_Koleda_Cry_01.webp",
      "sad": "assets/vn_sprites/koleda/EMO_Koleda_Cry_01.webp",
      "shy": "assets/vn_sprites/koleda/EMO_Koleda_Shy_01.webp",
      "angry": "assets/vn_sprites/koleda/EMO_Koleda_Angry_01.webp",
      "happy": "assets/vn_sprites/koleda/EMO_Koleda_Happy_01.webp",
      "panic": "assets/vn_sprites/koleda/EMO_Koleda_Panic_01.webp",
      "shock": "assets/vn_sprites/koleda/EMO_Koleda_Panic_01.webp",
      "proud": "assets/vn_sprites/koleda/EMO_Koleda_Proud_01.webp",
      "smug": "assets/vn_sprites/koleda/EMO_Koleda_Proud_01.webp",
      "smile": "assets/vn_sprites/koleda/EMO_Koleda_Smile_01.webp",
      "think": "assets/vn_sprites/koleda/EMO_Koleda_Think_01.webp",
      "serious": "assets/vn_sprites/koleda/EMO_Koleda_Think_01.webp",
      "worry": "assets/vn_sprites/koleda/EMO_Koleda_Worry_01.webp",
      "injury": "assets/vn_sprites/koleda/EMO_Koleda_Injury_01.webp",
      "laughing": "assets/vn_sprites/koleda/EMO_Koleda_laughing_01.webp",
      "surprised": "assets/vn_sprites/koleda/EMO_Koleda_Surprised_01.webp",
      "embarrassed": "assets/vn_sprites/koleda/EMO_Koleda_Embarrassed_01.webp"
    }
  },
  "vector": {
    "id": "vector",
    "name": "Vector",
    "short": "Vector",
    "faction": "H.I.D.E. 404",
    "faction_tag": "H.I.D.E. 404 · INCENDIARY",
    "color": "#4ea8de",
    "scale": 0.99,
    "offsetY": 10,
    "origin": "bottom center",
    "voice_daily": "assets/voices/vn/vector_daily01.mp3",
    "sprites": {
      "idle": "assets/vn_sprites/vector/EMO_Vector_Idle_01.webp",
      "neutral": "assets/vn_sprites/vector/EMO_Vector_Idle_01.webp",
      "sad": "assets/vn_sprites/vector/EMO_Vector_Sad_01.webp",
      "shy": "assets/vn_sprites/vector/EMO_Vector_Shy_01.webp",
      "angry": "assets/vn_sprites/vector/EMO_Vector_Angry_01.webp",
      "eager": "assets/vn_sprites/vector/EMO_Vector_Eager_01.webp",
      "happy": "assets/vn_sprites/vector/EMO_Vector_Happy_01.webp",
      "upset": "assets/vn_sprites/vector/EMO_Vector_Upset_01.webp",
      "serious": "assets/vn_sprites/vector/EMO_Vector_Serious_01.webp",
      "helpless": "assets/vn_sprites/vector/EMO_Vector_Helpless_01.webp",
      "surprised": "assets/vn_sprites/vector/EMO_Vector_Surprised_01.webp",
      "shock": "assets/vn_sprites/vector/EMO_Vector_Surprised_01.webp"
    },
    "color_secondary": "#e07a32"
  },
  "lee_enfield": {
    "id": "lee_enfield",
    "name": "Lee-Enfield",
    "short": "Lee-Enfield",
    "faction": "Griffin Legacy",
    "faction_tag": "GRIFFIN LEGACY",
    "color": "#d97706",
    "scale": 0.98,
    "offsetY": 6,
    "origin": "bottom center",
    "voice_daily": "assets/voices/vn/lee_enfield_daily01.mp3",
    "sprites": {
      "neutral": "assets/vn_sprites/lee_enfield/Whole.webp",
      "damaged": "assets/vn_sprites/lee_enfield/D.webp",
      "serious": "assets/vn_sprites/lee_enfield/D.webp"
    }
  },
  "m1_garand": {
    "id": "m1_garand",
    "name": "M1 Garand",
    "short": "M1 Garand",
    "faction": "Griffin Legacy",
    "faction_tag": "GRIFFIN LEGACY",
    "color": "#d97706",
    "scale": 0.97,
    "offsetY": 8,
    "origin": "bottom center",
    "voice_daily": "assets/voices/vn/m1_garand_daily01.mp3",
    "sprites": {
      "neutral": "assets/vn_sprites/m1_garand/Whole.webp",
      "damaged": "assets/vn_sprites/m1_garand/D.webp",
      "serious": "assets/vn_sprites/m1_garand/D.webp"
    }
  }
}

# Chiều cao mục tiêu canon cho dàn nhân vật mới Đợt 2 (tự bù paste_y không bị teo nhỏ!)
CANON_HEIGHT_TARGETS = {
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

# Tách bạch 100% Balthilde (LS/26) và Basti (Mk23), Groza và OTs-14s!
SPEAKER_ALIASES = [
    ("phaetusa",     ["phaetusa"]),
    ("sweeper",      ["sweeper", "nyxie", "tiểu hắc", "tieu hac"]),
    ("mayling",      ["mayling"]),
    ("voymastina",   ["voymastina", "ak-15", "ak15"]),
    ("balthilde",    ["balthilde", "bathilde", "bathilda", "ls/26"]),
    ("basti",        ["basti", "mk23", "mk 23"]),
    ("jiangyu",      ["jiangyu", "type 97"]),
    ("krolik",       ["krolik", "charolic"]),
    ("colphne",      ["colphne"]),
    ("leva",         ["leva", "levva", "ump45"]),
    ("lenna",        ["lenna", "ump9"]),
    ("lainie",       ["lainie", "ump40"]),
    ("soppo",        ["soppo", "sopmod"]),
    ("koleda",       ["koleda", "ak-12", "ak12"]),
    ("alva",         ["alva", "an-94", "an94"]),
    ("vector",       ["vector"]),
    ("welrod",       ["welrod"]),
    ("qiongjiu",     ["qiongjiu", "qbz-191", "qbz191"]),
    ("suomi",        ["suomi"]),
    ("persica",      ["persica", "persicaria", "tiến sĩ persica"]),
    ("springfield",  ["springfield"]),
    ("centaureissi", ["centaureissi", "g36"]),
    ("klukai",       ["klukai", "clukay", "clukai", "hk416", "416"]),
    ("mechty",       ["mechty", "g11"]),
    ("asteria",      ["asteria", "ar-15", "ar15"]),
    ("m4a1",         ["m4a1"]),
    ("cheeta",       ["cheeta", "mp7"]),
    ("papasha",      ["papasha", "ppsh"]),
    ("nagant",       ["nagant", "m1895"]),
    ("mosin_nagant", ["mosin-nagant", "mosin nagant", "mosin"]),
    ("peritya",      ["peritya"]),
    ("vepley",       ["vepley"]),
    ("ots14s",       ["ots-14s", "groza alter", "mất quyền công dân"]),
    ("groza",        ["groza", "ots-14"]),
    ("makiatto",     ["makiatto", "wa2000"]),
    ("faelynn",      ["faelynn", "g41"]),
    ("tololo",       ["tololo", "ak-alfa"]),
    ("lind",         ["lind", "aa-12", "aa12"]),
    ("sabrina",      ["sabrina", "spas-12", "spas12"]),
    ("helen",        ["helen", "dp-12", "dp12"]),
    ("florence",     ["florence", "pa-15", "pa15"]),
    ("sharkry",      ["sharkry"]),
    ("faye",         ["faye", "cz75"]),
    ("andoris",      ["andoris", "g36k"]),
    ("cheyanne",     ["cheyanne", "m200"]),
    ("daiyan",       ["daiyan", "type 95"]),
    ("yoohee",       ["yoohee", "k2"]),
    ("cecilia",      ["cecilia", "g36c"]),
    ("lee_enfield",  ["lee-enfield", "lee enfield"]),
    ("m1_garand",    ["m1 garand", "garand"]),
    ("m590",         ["m590"]),
    ("negev",        ["negev"]),
    ("ntw_20",       ["ntw-20", "ntw20"]),
    ("doro",         ["doro"]),
]

# =====================================================================
# 3. ÁNH XẠ ẢNH VŨ KHÍ MELEE (FALLBACK) + TRA TỰ ĐỘNG ELMO_PAYLOAD.JS
# =====================================================================
WEAPON_MAP = {
    "m1": [
        ("cyberout_77_thermal", ["cyberout", "cyberpunk", "katana", "77"], "Cyberpunk 2077", "CyberOut 77",
         ("cyberout_77_corrosion", "Lõi Nhiệt (Đỏ — Krolik)", "Lõi Ăn Mòn (Xanh — Phaetusa/Sweeper)")),
        ("paladin_sword",       ["paladin", "thánh hiệp sĩ", "knight"], "Medieval / Fantasy", "Paladin Sword", None),
        ("claymore_sword",      ["claymore", "đại kiếm scotland", "trọng kiếm"], "Historical", "Claymore Sword", None),
        ("militia_sabre",       ["sabre", "saber", "militia", "kỵ binh", "dân quân"], "Historical", "Militia Sabre", None),
        ("select_balisong",     ["balisong", "dao bướm", "butterfly"], "Modern", "Select Balisong", None),
        ("cw_auto_axe",         ["auto-axe", "auto axe", "rìu cưa", "the pitt"], "FO3 · The Pitt", "Capital Wasteland Auto-Axe", None),
    ],
    "m2": [
        ("bowie_knife",         ["bowie", "blood-nap"], "FNV · Lonesome Road", "Bowie Knife", None),
        ("fire_axe",            ["fire axe", "rìu cứu hỏa", "knock-knock"], "FNV", "Fire Axe", None),
        ("hatchet_redux",       ["hatchet", "rìu tay", "rìu ngắn"], "Wasteland", "Hatchet Redux", None),
        ("the_chopper",         ["chopper", "dao phay", "cleaver"], "FNV", "The Chopper", None),
        ("makeshift_baton",     ["baton", "dùi cui", "cảnh sát"], "Wasteland", "Makeshift Baton", None),
        ("the_pickaxe",         ["pickaxe", "cuốc chim", "prospect"], "Wasteland", "The Pickaxe", None),
        ("rebar_axe",           ["rebar", "cốt thép", "bê-tông", "bê tông"], "FNV", "Rebar Axe", None),
    ],
    "m3": [
        ("vertiblade",          ["vertiblade", "vertibird", "cánh quạt", "trực thăng"], "FO4 / Wasteland", "Vertiblade", None),
        ("ripper_classic",      ["ripper", "dao cưa"], "FO3 / FNV", "Classic Ripper", None),
        ("chainsaw",            ["chainsaw", "cưa máy", "cưa xích"], "FNV", "Chainsaw", None),
        ("baseball_bat_fo3",    ["baseball", "chày bóng chày", "bóng chày"], "FO3 / FNV", "Classic Baseball Bat", None),
        ("nine_iron",           ["nine iron", "9 iron", "9-iron", "gậy golf", "nephi"], "FNV", "9 Iron", None),
        ("kitchen_knife",       ["kitchen knife", "dao bếp", "dao làm bếp"], "Classic / Modern", "Kitchen Knife", None),
        ("cattleprod",          ["cattleprod", "cattle prod", "gậy chích điện", "chích điện"], "FO3 / FNV", "Cattle Prod", None),
        ("nuka_breaker",        ["nuka-breaker", "nuka breaker", "biển hiệu nuka"], "FNV · GRA", "Nuka-Breaker", None),
    ],
    "m4": [
        ("chinese_officer_sword", ["chinese officer", "sĩ quan", "kiếm sĩ quan"], "FO3 / FNV", "Chinese Officer Sword", None),
        ("katana_gra",            ["katana (gra)", "katana gra", "katana cổ điển", "gun runners"], "FNV · GRA", "Katana (GRA)", None),
        ("shishkebab_classic",    ["shishkebab"], "FO3 / FNV", "Classic Shishkebab",
         ("shishkebab_fo4", "Classic (FO3/FNV)", "FO4 Vanilla")),
        ("gehenna",               ["gehenna", "lửa xanh"], "FNV · GRA", "Gehenna", None),
        ("ber2_laser_sword",      ["ber-2", "ber2", "laser sword", "kiếm laser"], "Sci-Fi", "BER-2 Laser Sword", None),
        ("plasma_katana",         ["plasma katana", "repconn"], "Sci-Fi / FNV", "REPCONN Plasma Katana", None),
        ("crucible_blade",        ["crucible", "doom", "quỷ vương", "slayer"], "DOOM Eternal", "Crucible Blade", None),
        ("plasma_throwing_knives",["throwing", "phi đao", "dao phóng"], "Sci-Fi", "Plasma Throwing Knives", None),
    ],
    "m5": [
        ("power_fist_classic", ["power fist", "quyền giáp khí nén"], "FO3 / FNV", "Classic Unarmed Pack",
         ("power_fist_fo4", "Classic (FO3/FNV)", "FO4 Vanilla")),
        ("greased_lightning",  ["greased lightning", "tia chớp"], "FNV · GRA", "Classic Unarmed Pack", None),
        ("fisto",              ["fisto", "mdpl-13"], "FO3", "Classic Unarmed Pack", None),
        ("ballistic_fist",     ["ballistic fist", "nòng shotgun"], "FNV", "Classic Unarmed Pack", None),
        ("two_step_goodbye",   ["two-step", "two step", "hai bước"], "FNV · GRA", "Classic Unarmed Pack", None),
    ],
    "m6": [
        ("industrial_hand",      ["industrial hand", "bàn tay cưa", "lonesome road"], "FNV · Lonesome Road", "Classic Unarmed Pack", None),
        ("super_heated_saturnite",["super-heated", "super heated", "nung đỏ", "siêu nhiệt", "lò nướng"], "FNV · Old World Blues", "Classic Unarmed Pack", None),
        ("saturnite_fist",       ["saturnite", "gốm vũ trụ", "big mt"], "FNV · Old World Blues", "Classic Unarmed Pack", None),
        ("embrace_mantis_king",  ["embrace", "vua bọ ngựa", "mantis king"], "FNV · GRA", "Classic Unarmed Pack", None),
        ("mantis_gauntlet",      ["mantis", "bọ ngựa"], "FNV", "Classic Unarmed Pack", None),
    ],
    "m7": [
        ("cw_super_sledge",       ["super sledge", "búa tạ", "động năng"], "FO3 / FNV", "Capital Wasteland Melee",
         ("fo4_super_sledge", "Classic (FO3/FNV)", "FO4 Vanilla")),
        ("mojave_bumper_sword",   ["bumper", "cản xe"], "FNV", "Mojave Melee", None),
        ("tactical_crossbow",     ["crossbow", "nỏ chiến thuật"], "Modern", "Tactical Crossbow", None),
        ("select_power_bow",      ["power bow", "đại cung"], "Wasteland", "Select Power Bow", None),
        ("select_throwing_knives",["throwing", "phi đao"], "Modern", "Select Throwing Knives", None),
        ("blades_of_the_wastes",  ["blades of the wastes", "dao tự chế", "đồng nát"], "Wasteland", "Blades Of The Wastes", None),
        ("seiryuu_beam_katana",   ["seiryuu", "thanh long", "beam katana", "ae-86"], "Sci-Fi", "AE-86 Seiryuu", None),
    ],
}

EP_SHORT_TAGS = {
    "m1": "M1 // KIẾM CYBER & BÁCH BINH CỔ ĐIỂN",
    "m2": "M2 // RÌU, DAO & ĐỒ NGHỀ SINH TỒN",
    "m3": "M3 // CƯA MÁY, GẬY & NUKA-BREAKER",
    "m4": "M4 // HUYẾT KIẾM, PLASMA & CRUCIBLE",
    "m5": "M5 // QUYỀN GIÁP KHÍ NÉN & SHOTGUN",
    "m6": "M6 // GĂNG SATURNITE & MÓNG BỌ NGỰA",
    "m7": "M7 // TAM ĐẠI KATANA & CUNG KHỔNG LỒ",
}

MELEE_CHAIN = ["m1", "m2", "m3", "m4", "m5", "m6", "m7"]
GUNFACT_CHAIN = [f"ep{n}" for n in range(37, 45)]

# =====================================================================
# 4. TẢI KHO VŨ KHÍ TỪ assets/data/elmo_payload.js (TỰ ĐỘNG CHO GUN FACT!)
# =====================================================================
LOCAL_WEAPON_IMAGE_OVERRIDES = {
    283: "assets/weapons/t37_cz75b.webp",
    284: "assets/weapons/t37_tt33_tokarev.webp",
    285: "assets/weapons/t37_pl15_lebedev.webp",
    286: "assets/weapons/t37_hk_g36k.webp",
    287: "assets/weapons/t37_fn_m249_saw.webp",
}

UNIVERSE_DISPLAY = {
    "gfl2": "GFL2",
    "gfl1": "GFL1",
    "fo1": "Fallout 1",
    "fo2": "Fallout 2",
    "fo3": "Fallout 3",
    "fnv": "Fallout: New Vegas",
    "fo4": "Fallout 4",
    "mgsv": "MGSV",
    "metro": "Metro",
    "tlou": "The Last of Us",
    "rust": "Rust",
}

EPISODE_FALLBACK_TITLES = {}

def normalize_token_str(s):
    s = re.sub(r'\([^)]*\)', ' ', s.lower())
    s = re.sub(r'[^a-z0-9à-ỹ]+', ' ', s)
    return re.sub(r'\s+', ' ', s).strip()

def load_payload_weapons(repo_root):
    """Đọc danh sách vũ khí (387 mục) & tiêu đề tập từ assets/data/elmo_payload.js."""
    candidates = [
        repo_root / "assets" / "data" / "elmo_payload.js",
        Path(r"E:\Wabbajack Modlist\Elmo Gun Fact\assets\data\elmo_payload.js"),
    ]
    weapons = []
    for p in candidates:
        if not p.exists():
            continue
        txt = p.read_text(encoding="utf-8", errors="ignore")
        payload_obj = None
        m_full = re.search(r"__ELMO_PAYLOAD_*\s*=\s*(\{.*\})\s*;?\s*$", txt, re.S)
        if m_full:
            try:
                payload_obj = json.loads(m_full.group(1))
            except Exception:
                payload_obj = None
        if payload_obj is None:
            decoder = json.JSONDecoder()
            for pat in [r'__ELMO_PAYLOAD_*\s*=\s*\{', r'"weapons"\s*:\s*\[', r'weaponsData\s*=\s*\[', r'__ELMO_WEAPONS__\s*=\s*\[']:
                m = re.search(pat, txt)
                if not m:
                    continue
                brace = "{" if pat.endswith(r'\{') else "["
                start_pos = txt.find(brace, m.start())
                if start_pos == -1:
                    continue
                try:
                    obj, _ = decoder.raw_decode(txt, start_pos)
                    if isinstance(obj, dict) and isinstance(obj.get("weapons"), list):
                        payload_obj = obj
                        break
                    if isinstance(obj, list) and obj and isinstance(obj[0], dict):
                        weapons = obj
                        break
                except Exception:
                    continue
        if isinstance(payload_obj, dict):
            weapons = payload_obj.get("weapons") or []
            for rot in (payload_obj.get("gacha", {}).get("episodeRotations") or []):
                ep_id = str(rot.get("epId") or "").lower().replace("_", "")
                rot_title = str(rot.get("title") or "").strip()
                rot_tag = str(rot.get("tag") or "").strip()
                if ep_id and rot_title:
                    EPISODE_FALLBACK_TITLES[ep_id] = f"{rot_tag}: {rot_title}" if rot_tag else rot_title
        if weapons:
            print(f"[PAYLOAD] Nạp tự động {len(weapons)} vũ khí từ {p}")
            break
    return weapons

def resolve_local_weapon_image(w_obj, repo_root):
    """Ưu tiên tuyệt đối ảnh tồn tại thật trên đĩa (assets/weapons/ hoặc custom_images/)."""
    wid = w_obj.get("id")
    if wid in LOCAL_WEAPON_IMAGE_OVERRIDES:
        ov = LOCAL_WEAPON_IMAGE_OVERRIDES[wid]
        if (repo_root / ov).exists():
            return ov

    raw_candidates = [
        w_obj.get("weapon_image_url"),
        w_obj.get("fallout_image_url"),
        w_obj.get("img"),
        w_obj.get("image"),
        w_obj.get("image_url"),
        w_obj.get("w_img"),
        w_obj.get("mod_cover_image_url"),
        w_obj.get("icon"),
    ]
    http_fallback = ""
    for cand in raw_candidates:
        c = str(cand or "").strip()
        if not c:
            continue
        if c.startswith(("http://", "https://")):
            if not http_fallback:
                http_fallback = c
            continue
        clean_rel = c.lstrip("./").replace("\\", "/")
        if (repo_root / clean_rel).exists():
            return clean_rel
        # Also probe assets/weapons/ and custom_images/ by basename
        bname = Path(clean_rel).name
        for folder in ("assets/weapons", "custom_images", "assets/vn_weapons"):
            alt = f"{folder}/{bname}"
            if (repo_root / alt).exists():
                return alt
    return http_fallback

def lookup_payload_weapon(heading_text, payload_weapons, repo_root):
    if not payload_weapons:
        return None

    # 1. Exact #ID match first (exclude Nexus mod IDs like "Nexus #60638")
    m_id = re.search(r'(?<!nexus\s)(?<!#)#(\d{1,3})\b', heading_text, re.IGNORECASE)
    if m_id:
        target_id = int(m_id.group(1))
        for w in payload_weapons:
            if w.get("id") == target_id:
                img = resolve_local_weapon_image(w, repo_root)
                uni_raw = str(w.get("universe") or "").lower()
                return {
                    "id": w.get("id"),
                    "name": w.get("display_title") or w.get("raw_heading") or heading_text,
                    "image": img,
                    "mod": w.get("mod_tag") or w.get("nexus_mod_name") or w.get("source_label") or "Elmo Armory",
                    "universe": UNIVERSE_DISPLAY.get(uni_raw, w.get("category_label") or "Elmo Armory"),
                }

    # 2. Normalized multi-field name matching (display_title, raw_heading, weapon_search_name)
    h_full = normalize_token_str(re.sub(r'#\d+\b', ' ', heading_text))
    h_left = normalize_token_str(re.sub(r'#\d+\b', ' ', heading_text.split("—")[0]))
    h_tokens_full = {t for t in h_full.split() if len(t) >= 2}
    h_tokens_left = {t for t in h_left.split() if len(t) >= 2}

    best = None
    best_score = 0.0
    for w in payload_weapons:
        w_title = str(w.get("display_title") or w.get("name") or w.get("title") or "")
        w_raw = re.sub(r'^\d+\.\s*', '', str(w.get("raw_heading") or ""))
        w_search = str(w.get("weapon_search_name") or "")
        wnorm = normalize_token_str(w_title)
        wnorm_left = normalize_token_str(w_title.split("—")[0])
        if not wnorm:
            continue

        score = 0.0
        if wnorm == h_full or (wnorm_left and wnorm_left == h_left):
            score = 25.0 + len(wnorm) / 10.0
        elif wnorm in h_full or h_full in wnorm:
            score = 16.0 + min(len(wnorm), len(h_full)) / 8.0
        elif wnorm_left and h_left and (wnorm_left in h_left or h_left in wnorm_left):
            score = 13.0 + min(len(wnorm_left), len(h_left)) / 8.0
        else:
            wtoks = {t for t in normalize_token_str(f"{w_title} {w_raw} {w_search}").split() if len(t) >= 2}
            inter_full = h_tokens_full & wtoks
            inter_left = h_tokens_left & wtoks
            if inter_full:
                # Favor exact model codes (tokens containing digits like m1a, xm8, g36c, dp28, m26, rm277)
                code_hits = sum(1 for t in inter_full if any(ch.isdigit() for ch in t))
                score = (
                    len(inter_left) * 2.4
                    + len(inter_full) * 1.4 / max(1, len(wtoks))
                    + len(inter_full) * 0.7
                    + code_hits * 2.2
                )
        # Small tie-breaker preferring weapons with verified local images on disk
        if score > 0 and resolve_local_weapon_image(w, repo_root) and not resolve_local_weapon_image(w, repo_root).startswith("http"):
            score += 0.35

        if score > best_score:
            best_score = score
            best = w

    if best and best_score >= 3.2:
        img = resolve_local_weapon_image(best, repo_root)
        uni_raw = str(best.get("universe") or "").lower()
        return {
            "id": best.get("id"),
            "name": best.get("display_title") or best.get("name") or best.get("title") or heading_text,
            "image": img,
            "mod": best.get("mod_tag") or best.get("nexus_mod_name") or best.get("source_label") or "Elmo Armory",
            "universe": UNIVERSE_DISPLAY.get(uni_raw, best.get("category_label") or "Elmo Armory"),
        }
    return None

# =====================================================================
# 5. ĐỌC FILE .DOCX THUẦN PYTHON (KHÔNG CẦN PYTHON-DOCX)
# =====================================================================
W_NS = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"

def read_docx_content(docx_path):
    paragraphs = []
    tables = []
    with zipfile.ZipFile(docx_path, "r") as zf:
        xml_bytes = zf.read("word/document.xml")
    root = ET.fromstring(xml_bytes)
    body = root.find(f"{W_NS}body")
    if body is None:
        return paragraphs, tables

    for child in body:
        if child.tag == f"{W_NS}p":
            texts = [t.text for t in child.iter(f"{W_NS}t") if t.text]
            txt = "".join(texts).strip()
            pstyle = ""
            ppr = child.find(f"{W_NS}pPr")
            if ppr is not None:
                ps = ppr.find(f"{W_NS}pStyle")
                if ps is not None:
                    pstyle = ps.attrib.get(f"{W_NS}val", "")
            if txt:
                paragraphs.append({"text": txt, "style": pstyle})
        elif child.tag == f"{W_NS}tbl":
            rows = []
            for tr in child.findall(f"{W_NS}tr"):
                row_cells = []
                for tc in tr.findall(f"{W_NS}tc"):
                    cell_parts = []
                    for p in tc.findall(f"{W_NS}p"):
                        pt = "".join(t.text for t in p.iter(f"{W_NS}t") if t.text).strip()
                        if pt:
                            cell_parts.append(pt)
                    row_cells.append(" ".join(cell_parts).strip())
                if any(row_cells):
                    rows.append(row_cells)
            if rows:
                tables.append(rows)
    return paragraphs, tables

# =====================================================================
# 6. NHẬN DIỆN NHÂN VẬT, BIỂU CẢM, SFX (MELEE + SÚNG + DEADPAN)
# =====================================================================
def resolve_speaker(raw_name):
    low = raw_name.lower()
    for cid, keys in SPEAKER_ALIASES:
        for k in keys:
            if k in low:
                return cid
    return None

def pick_expression(char_obj, action, text):
    sp = char_obj.get("sprites", {})
    act_low = (action or "").lower()
    txt_low = (text or "").lower()
    hay = f"{act_low} {txt_low}"

    def choose(*cands):
        for c in cands:
            if c in sp:
                return c
        return "neutral"

    cid = char_obj["id"]
    if cid == "vepley" and any(w in hay for w in ["sáng rực", "lấp lánh", "ngôi sao", "thần tượng", "tỏa sáng", "nuka", "đẹp quá"]):
        return choose("starryeye", "excited", "happy")
    if cid == "soppo" and any(w in hay for w in ["điên", "xé xác", "cưa", "nổ", "á á", "phát cuồng", "đồ nổ", "pháo hoa", "đã quá"]):
        return choose("crazy", "excited", "happy")
    if cid == "springfield" and any(w in hay for w in ["nháy mắt", "ara", "mỉm cười tinh nghịch", "trêu"]):
        return choose("wink", "smug", "happy")

    # Mayling: giữ thần thái tươi tỉnh, tự nhiên khi chào mở kho / báo cáo hào hứng;
    # tuyệt đối không ép serious/exhausted do mùi dầu súng lạnh buốt hay từ "trung liên" chứa chữ "run"!
    if cid == "mayling":
        is_panic = any(w in hay for w in [
            "mặt tái mét", "mặt xanh như tàu lá", "mặt cắt không còn",
            "không được!!", "á á", "giật bắn mình", "toát mồ hôi hột",
            "trợn mắt kêu", "đứng chết trân"
        ])
        if is_panic:
            return choose("scared", "shock", "surprised")
        if any(w in hay for w in ["ôm đầu", "rên rỉ", "ôm trán", "ngao ngán", "thở dài", "kiệt sức", "thảm thiết", "nước mắt chảy", "hu hu"]):
            return choose("exhausted", "cry", "sad", "shy")
        if any(w in hay for w in ["đỏ mặt", "ngại", "ngượng", "dạ dạ", "đầu hàng", "xin lỗi"]):
            return choose("shy", "tentative", "neutral")
        if any(w in hay for w in ["chống nạnh", "ánh mắt sắc như dao", "ai cho phép"]):
            return choose("angry", "serious", "neutral")
        is_upbeat = any(w in hay for w in [
            "hàng mới", "mọi người ơi", "khui hàng", "mở rồi", "mở màn", "báo cáo chỉ huy",
            "hớn hở", "cười rạng rỡ", "thở phào sung sướng", "mắt sáng", "đúng lúc quá",
            "quay lại với súng ống", "cảm ơn", "cười tự tin", "nháy mắt", "hào hứng"
        ]) or ("!" in txt_low and not any(w in hay for w in ["đừng có đùa", "tuyệt đối không", "chi phí"]))
        if is_upbeat:
            return choose("happy", "smile", "surprised", "neutral")
        return choose("neutral", "smile", "happy")

    if any(w in hay for w in ["đỏ mặt", "ửng đỏ", "đỏ lựng", "đỏ bừng", "mang tai", "ngại", "ngượng", "rụt phắt", "lắp bắp", "d-dạ", "chột dạ"]):
        return choose("shy", "uneasy", "awkward", "neutral")
    if any(w in hay for w in ["bốc hỏa", "gầm", "gào", "quát", "đập bàn", "nổi điên", "tức giận", "liếc ngang", "ánh mắt sắc như dao", "cảnh cáo sắc lẹm"]):
        return choose("rage", "angry", "disdain", "serious")
    if any(w in hay for w in ["mặt cắt không còn", "mặt tái mét", "hoảng hốt", "kinh hãi", "hét toáng", "giật mình", "giật bắn mình", "trố mắt", "sốc", "há hốc", "cấm ngay"]):
        return choose("scared", "shock", "surprised", "panic", "angry")
    if any(w in hay for w in ["cười khẩy", "nhếch môi", "cà khịa", "ranh mãnh", "fufu", "zako", "khúc khích", "cười tủm", "tự mãn", "tự tin", "kiêu hãnh", "nyaa"]):
        return choose("smug", "ridicule", "proud", "happy")
    if any(w in hay for w in ["hừ mũi", "hừ khẽ", "khinh", "chán", "nực cười", "nhàm", "ngáp"]):
        return choose("disdain", "bored", "smug", "serious")
    if any(w in hay for w in ["mắt sáng", "lấp lánh", "hào hứng", "phấn khích", "hí hửng", "nhảy cẫng", "vỗ tay", "vồ lấy", "quá đã", "homete"]):
        return choose("eager", "excited", "happy")
    if any(w in hay for w in ["cười", "mỉm cười", "tươi", "vui", "thở phào", "hài lòng", "ha hả", "khà khà", "toe toét"]):
        return choose("happy", "satisfied", "smile", "neutral")
    if any(w in hay for w in ["buồn bã", "nỗi buồn", "khóc", "nước mắt", "đáng thương", "tội nghiệp", "hoài niệm", "tiếc nuối", "lo lắng"]):
        return choose("sad", "think", "worried", "neutral")
    # Chỉ gắn serious khi thật sự là thần thái/giọng nói nghiêm túc (không lấy "lạnh buốt" của dầu súng hay "nheo mắt" đọc chữ!)
    if any(w in hay for w in ["nghiêm túc", "giọng lạnh băng", "ánh mắt lạnh băng", "ánh mắt lạnh lùng", "lạnh lùng", "gật đầu dứt khoát", "soi kỹ", "đóng sổ", "gập sổ", "trầm giọng", "nhíu mày"]):
        return choose("serious", "solemn", "think", "neutral")
    return "neutral"

def detect_motion(action, text, expr):
    hay = f"{action} {text}".lower()
    if any(w in hay for w in ["rụt", "lùi", "giật lùi", "mặt cắt không còn", "chột dạ", "im re", "nuốt khan"]) or re.search(r'\b(run rẩy|run bần bật|run lập cập|tay run|giọng run)\b', hay):
        return "recoil"
    if any(w in hay for w in ["gõ bàn", "đập bàn", "bốc hỏa", "gầm", "hét", "lắc đầu", "ôm trán", "ôm đầu", "lắp bắp"]):
        return "shake"
    if any(w in hay for w in ["nhảy", "vỗ tay", "hí hửng", "vồ lấy", "bật cười", "ha hả", "khà khà", "vỗ vai", "chạy vọt", "cười khanh khách"]):
        return "bounce"
    if expr in ("happy", "eager", "excited", "smug") and "!" in text:
        return "bounce"
    return "nod"

def detect_sfx_and_fx(action, text, speaker, prev_was_deadpan, repo_root):
    hay = f"{action} {text}".lower()
    sfx = None
    shake = False
    flash = False
    fx = None
    bgm_cmd = None

    def pick_sfx(primary, fallback=None):
        rel = ALL_SFX.get(primary)
        if rel and (repo_root / rel).exists():
            return primary
        return fallback

    # 1. Gun mechanical foley + Melee physical foley
    if any(w in hay for w in ["đạp tung cửa", "đạp cửa", "rầm cửa", "đạp tung nắp"]):
        sfx, shake = "door_kick", True
    elif any(w in hay for w in ["lên đạn", "kéo khóa nòng", "kéo thoi nạp", "kéo chốt nạp", "rắc khóa nòng", "kéo quy-lát"]):
        sfx = pick_sfx("gun_rack", "shotgun_rack")
    elif any(w in hay for w in ["cắm băng đạn", "lắp băng", "đóng băng đạn", "tháo băng", "nạp băng đĩa", "băng trống"]):
        sfx = pick_sfx("mag_insert", "crate_latch_open")
    elif any(w in hay for w in ["xoay ổ đạn", "ổ xoay", "lục bạc", "revolver", "búng ổ đạn"]):
        sfx = pick_sfx("revolver_spin", "shotgun_rack")
    elif any(w in hay for w in ["gạt chốt an toàn", "bóp cò rỗng", "chế độ bắn", "gạt lẫy"]):
        sfx = pick_sfx("safety_click", "ui_click_soft")
    elif any(w in hay for w in ["sạc năng lượng", "holorifle", "laser", "plasma", "hyperbreeder", "recharger", "quỹ đạo", "archimedes", "tụ điện"]):
        if any(w in hay for w in ["kích hoạt", "bật nguồn", "sạc", "bùng sáng", "phát sáng", "vù"]):
            sfx, flash = pick_sfx("laser_charge", "beam_ignite"), True
    elif any(w in hay for w in ["vỏ đạn rơi", "leng keng", "mắt xích", "rơi xuống sàn"]):
        sfx = pick_sfx("shell_drop", "metal_clang_heavy")
    elif any(w in hay for w in ["chùm tia", "beam", "crucible", "lưỡi kiếm năng lượng", "lưỡi lửa bùng"]):
        sfx, flash = "beam_ignite", True
    elif any(w in hay for w in ["cưa máy", "cưa xích", "ripper", "auto-axe", "đề máy", "rồ ga", "gầm rú"]):
        sfx, shake = "chainsaw_rev", True
    elif any(w in hay for w in ["chích điện", "tia điện", "giật điện", "xẹt điện", "nuka-breaker"]):
        sfx, flash = "electric_zap", True
    elif any(w in hay for w in ["rút kiếm", "tuốt kiếm", "vung kiếm", "chém gió", "múa kiếm"]):
        sfx = "sword_slash" if any(w in hay for w in ["chém", "vung mạnh", "xoẹt"]) else "sword_draw"
    elif any(w in hay for w in ["kéo căng dây cung", "kéo cung", "dây cung", "lên dây nỏ"]):
        sfx = "bow_draw"
    elif any(w in hay for w in ["nạp thử", "shotgun", "bẻ khóa nạp"]):
        sfx = "shotgun_rack"
    elif any(w in hay for w in ["pít-tông", "khí nén", "xì—tách", "xả hơi", "khui nắp chai"]):
        sfx = "pneumatic_hiss"
    elif any(w in hay for w in ["đóng cuốn sổ", "gập cuốn sổ", "đóng sổ", "gập sổ", "chốt sổ", "đánh bộp"]):
        sfx, shake = "book_slam", True
    elif any(w in hay for w in ["gõ bàn", "đập bàn", "đặt đánh cốp", "vỗ bàn"]):
        sfx, shake = "table_slap", True
    elif any(w in hay for w in ["gõ hai nắm đấm", "boong", "nện", "búa", "kim loại ngân", "khóa két"]):
        sfx, shake = "metal_clang_heavy", True
    elif any(w in hay for w in ["mở nắp", "hé mở", "đẩy xe thùng", "kéo thùng", "bật chốt", "khui thùng", "bật va-li", "cạy hòm", "cạy bật nắp", "gạt chốt khóa"]):
        sfx = "crate_latch_open"

    # 2. Deadpan & Comedy rhythm detector (chặt chẽ: không cắt nhạc oan vì mô tả vật thể "dầu súng lạnh buốt"!)
    clean_txt = text.strip()
    is_deadpan_glare = (
        clean_txt in ("…", "...", "Được.", "Ghi sau.", "Hợp.", "Đủ.", "Im đi.", "…Giỏi.", "Chưa tới!")
        or any(w in hay for w in [
            "không nói nửa lời", "ánh mắt sắc như dao", "cảnh cáo sắc lẹm",
            "luồng khí lạnh buốt", "sát khí lạnh buốt", "lạnh sống lưng",
            "mặt cắt không còn", "câm lặng", "chết lặng", "toát mồ hôi lạnh"
        ])
    )
    if is_deadpan_glare:
        bgm_cmd = "cut"
        fx = "deadpan"
        if not sfx:
            sfx = "shock_boom" if any(w in hay for w in ["mặt cắt không còn", "cấm ngay", "nổ banh", "quỹ đạo"]) else "glare_chill"
    elif any(w in hay for w in ["tư thế chuẩn bị", "gối đầu lên đùi", "bóc phốt", "khoan đã…", "cơ ạ?"]):
        if not sfx:
            sfx = "awkward_cricket" if any(w in hay for w in ["khoan đã…", "cơ ạ?", "cứng đơ"]) else "record_cut"
    elif prev_was_deadpan:
        bgm_cmd = "resume"
        if not sfx and any(w in hay for w in ["d-dạ", "rụt", "đùa thôi", "lắp bắp", "xin lỗi", "im re", "thở phào", "nuốt khan"]):
            sfx = "sweat_drop"

    return sfx, shake, flash, fx, bgm_cmd

# =====================================================================
# 7. NẠP KHO NHÂN VẬT RUNTIME (TỰ CÂN SCALE THEO paste_y CHO ĐỢT 2!)
# =====================================================================
def load_runtime_char_registry(repo_root):
    reg = json.loads(json.dumps(CALIBRATED_CHARACTERS))
    for mf_name in ("manifest_melee.json", "manifest_vn_all.json", "manifest_gunfact.json"):
        manifest_p = repo_root / "assets" / "vn_sprites" / mf_name
        if not manifest_p.exists():
            continue
        try:
            mf = json.loads(manifest_p.read_text(encoding="utf-8"))
            chars_src = mf.get("characters", mf) if isinstance(mf, dict) else {}
            if not isinstance(chars_src, dict):
                continue
            for cid, cdata in chars_src.items():
                if not isinstance(cdata, dict) or not cdata.get("sprites"):
                    continue
                if cid in reg:
                    for k, v in (cdata.get("sprites") or {}).items():
                        reg[cid]["sprites"].setdefault(k, v)
                else:
                    # Auto-calibrate new Batch 2 character using paste_y so nobody looks shrunk!
                    entry = json.loads(json.dumps(cdata))
                    paste_y = entry.get("paste_y")
                    if paste_y is None and isinstance(entry.get("crop_lock"), dict):
                        paste_y = entry["crop_lock"].get("paste_y")
                    tgt_h, off_y = CANON_HEIGHT_TARGETS.get(cid, (740, 10))
                    if isinstance(paste_y, (int, float)):
                        vis_h = max(480, 820 - paste_y)
                        entry["scale"] = round(max(0.88, min(1.25, tgt_h / vis_h)), 2)
                        entry["offsetY"] = off_y
                    elif "scale" not in entry:
                        entry["scale"] = 0.98
                        entry["offsetY"] = off_y
                    entry.setdefault("origin", "bottom center")
                    reg[cid] = entry
        except Exception as exc:
            print(f"[warn] Không đọc được {mf_name}: {exc}")
    return reg

# =====================================================================
# 8. PARSER CHÍNH (.DOCX -> VN JSON + JS CHO CẢ MELEE LẪN GUN FACT)
# =====================================================================
def clean_leading_emoji(s):
    return re.sub(r"^[^\wÀ-ỹ\u201c\u201d\"'(]+", "", s).strip()

def split_bullets_from_lore(lore_text, tdoll_note, extra_specs=None):
    sents = [x.strip() for x in re.split(r'(?<=[.!?])\s+', lore_text.strip()) if x.strip()]
    bullets = []
    if len(sents) <= 2:
        bullets.extend(sents)
    else:
        bullets.append(sents[0])
        bullets.append(sents[1])
        if len(sents) > 2:
            bullets.append(" ".join(sents[2:4]))
    for sp in (extra_specs or []):
        if sp and len(bullets) < 4:
            bullets.append(sp)
    if tdoll_note:
        bullets.append("Nhân sự gắn liền: " + re.sub(r'^[^\wÀ-ỹ]+', '', tdoll_note).strip())
    return bullets[:4]

def match_weapon_asset(ep_key, heading_text, weapon_idx, repo_root, payload_weapons):
    # 1. Melee map first if it's a melee episode
    if ep_key in WEAPON_MAP:
        entries = WEAPON_MAP[ep_key]
        low = heading_text.lower()
        chosen = None
        for item in entries:
            wkey, kws, uni, mod_name, cmp_spec = item
            if any(kw in low for kw in kws):
                chosen = item
                break
        if chosen is None and entries:
            chosen = entries[min(weapon_idx - 1, len(entries) - 1)]
        if chosen is not None:
            wkey, _, uni, mod_name, cmp_spec = chosen
            img_path = f"assets/vn_weapons/{ep_key}/{wkey}.webp"
            compare_obj = None
            if cmp_spec:
                cmp_key, lbl_a, lbl_b = cmp_spec
                cmp_rel = f"assets/vn_weapons/{ep_key}/{cmp_key}.webp"
                if (repo_root / cmp_rel).exists():
                    compare_obj = {
                        "a": {"label": lbl_a, "image": img_path, "caption": f"Phiên bản chính: {lbl_a}."},
                        "b": {"label": lbl_b, "image": cmp_rel,  "caption": f"Đối chiếu: {lbl_b}."},
                    }
            return wkey, img_path, uni, mod_name, compare_obj

    # 2. Gun Fact: automatic lookup from assets/data/elmo_payload.js!
    hit = lookup_payload_weapon(heading_text, payload_weapons, repo_root)
    if hit and hit.get("image"):
        slug = re.sub(r'[^a-z0-9]+', '_', normalize_token_str(hit["name"])).strip('_')[:32]
        return f"{ep_key}_{slug}", hit["image"], hit["universe"], hit["mod"], None

    # 3. Safe fallback
    wkey = f"{ep_key}_weapon_{weapon_idx:02d}"
    return wkey, f"assets/vn_weapons/{ep_key}/{wkey}.webp", "Fallout / Elmo", "Elmo Armory", None

def detect_loc_bg(text, repo_root):
    low = text.lower()
    checks = [
        ("loc_mdpl13.webp",        "Thủ Đô Hoang Tàn · Capital Wasteland", ["thủ đô hoang tàn", "mdpl-13", "capital wasteland", "fallout 3", "fo3"]),
        ("loc_hidden_valley.webp", "Boong-ke Hidden Valley · BoS",         ["hidden valley", "brotherhood of steel"]),
        ("loc_freeside.webp",      "Sa Mạc Mojave · Fallout: New Vegas",   ["mojave", "freeside", "new vegas", "gun runners", "fnv", "caesar"]),
        ("loc_the_pitt.webp",      "The Pitt · Xưởng Luyện Thép",          ["the pitt", "pitt"]),
        ("loc_the_divide.webp",    "The Divide · Lonesome Road",           ["the divide", "lonesome road"]),
        ("loc_big_mt.webp",        "Big MT · Old World Blues",             ["big mt", "old world blues", "saturnite"]),
    ]
    for fn, lbl, kws in checks:
        rel = f"assets/bg/vn/{fn}"
        if (repo_root / rel).exists() and any(k in low for k in kws):
            return rel, lbl
    return None, None

def parse_episode_code(filename, first_para=""):
    hay = f"{filename} {first_para}"
    m_melee = re.search(r'(?:tap_?|tập\s*|ep_?)(m\d+)(?=\D|$)', hay, re.IGNORECASE)
    if m_melee:
        return m_melee.group(1).lower()
    m_gun = re.search(r'(?:tap_?|tập\s*|ep_?)(\d{1,2})(?=\D|$)', hay, re.IGNORECASE)
    if m_gun:
        return f"ep{int(m_gun.group(1)):02d}"
    return Path(filename).stem.lower()

def make_short_tag(ep_key, title):
    if ep_key in EP_SHORT_TAGS:
        return EP_SHORT_TAGS[ep_key]
    ep_disp = ep_key.upper().replace("EP", "TẬP ")
    tail = title.split(":")[-1].split("—")[-1].strip()
    if len(tail) > 34:
        tail = tail[:34].rsplit(" ", 1)[0]
    return f"{ep_disp} // {tail.upper()}"

def detect_scene_bg(text, current_bg, locked_opening_bg=None):
    """Tự động đổi phông nền chuẩn bối cảnh theo nội dung phân cảnh / hành động."""
    low = (text or "").lower()
    if not low:
        return current_bg

    # Nếu tập đã khóa cứng bối cảnh ngoài trời (Tập 44 bãi bắn) hoặc quán trà (Tập 43 Zucchero),
    # bỏ qua các câu nhắc thoáng quá khứ / tương lai / đùa cợt gây nhảy nền sai!
    if locked_opening_bg == "firing_range":
        return "firing_range"
    if locked_opening_bg == "zucchero_cafe":
        return "zucchero_cafe"

    # 1. Quán trà / Café Zucchero (bỏ qua câu nhắc "đêm qua" ở bãi bắn)
    if any(k in low for k in ["zucchero", "quán trà", "tách trà bá tước", "tấm biển 'đóng cửa'", 'tấm biển "đóng cửa"', "quầy bar", "quán café", "café zucchero", "buổi tiệc trà", "tiệc trà"]):
        if not any(neg in low for neg in ["đêm qua", "hôm qua", "mở cửa"]):
            return "zucchero_cafe"

    # 2. Sanctuary Hills (Fallout 4)
    if any(k in low for k in ["sanctuary", "nhà xanh", "preston"]):
        return "sanctuary_hills"

    # 3. Ngoại cảnh Vault 111
    if any(k in low for k in ["vault 111", "đồi 111", "bệ thang máy"]):
        return "vault111_outside"

    # 4. Bãi bắn / sân tập ngoài trời / boong sau
    if any(k in low for k in ["bãi bắn", "bia tập", "ngoài trời", "ngoài mạn chiến xa"]):
        if not any(fut in low for fut in ["mang ra bãi bắn", "ra bãi bắn thử", "đem ra bãi bắn"]):
            return "firing_range"
    if "boong sau" in low:
        return "elmo_deck_outside"

    # 5. Khoang lab / phòng thí nghiệm / máy chủ kỹ thuật trên tàu Elmo
    if any(k in low for k in ["khoang lab", "phòng thí nghiệm", "máy chủ", "bàn đo quang phổ"]):
        if "bay màu" not in low:
            return "elmo_lab"

    return current_bg

def is_meta_subtitle_line(s):
    low = (s or "").lower().strip()
    return (
        low.startswith("nói chuyện lãn lơ")
        or "director's cut" in low
        or "chờ cấp mã #id" in low
        or ("bách khoa khí tài" in low and len(low) < 150)
    )

def is_episode_title_line(s):
    low = (s or "").lower().strip()
    return bool(re.match(r'^(?:mùa\s*\d+|tập\s*(?:m?\d+)|elmo\s+(?:melee|gun)\s+fact)', low))

def convert_docx_to_story(docx_path, repo_root, char_registry, payload_weapons):
    paragraphs, tables = read_docx_content(docx_path)
    if not paragraphs:
        raise ValueError(f"File rỗng: {docx_path}")

    ep_key = parse_episode_code(Path(docx_path).name, paragraphs[0]["text"])
    is_melee = ep_key.startswith("m")
    series_name = "Elmo Melee Fact" if is_melee else "Elmo Gun Fact"
    ep_label = ep_key.upper() if is_melee else ep_key.replace("ep", "")
    ep_title_code = f"TẬP {ep_label}"

    palette = EPISODE_BGM_PALETTES.get(
        ep_key,
        {"main": "gfl1_base", "tech": "refitting", "tension": "vn_tension", "outro": "vn_calm"}
    )

    chain = MELEE_CHAIN if is_melee else GUNFACT_CHAIN
    prev_ep = None
    next_ep = None
    if ep_key in chain:
        idx_c = chain.index(ep_key)
        if idx_c > 0:
            pk = chain[idx_c - 1]
            pl = pk.upper() if pk.startswith("m") else pk.replace("ep", "")
            prev_ep = {"key": pk, "label": f"Tập {pl}"}
        if idx_c < len(chain) - 1:
            nk = chain[idx_c + 1]
            nl = nk.upper() if nk.startswith("m") else nk.replace("ep", "")
            next_ep = {"key": nk, "label": f"Tập {nl}"}

    p0_clean = clean_leading_emoji(paragraphs[0]["text"])
    raw_meta_subtitle = ""
    if is_episode_title_line(p0_clean):
        title = p0_clean
        start_idx = 1
        if len(paragraphs) > 1:
            p1_clean = clean_leading_emoji(paragraphs[1]["text"])
            if is_meta_subtitle_line(p1_clean):
                raw_meta_subtitle = p1_clean
                start_idx = 2
    else:
        # Tập mở thẳng vào đoạn dẫn cảnh (vd: Tập 37, Tập 44) -> lấy tiêu đề chuẩn từ payload!
        title = EPISODE_FALLBACK_TITLES.get(ep_key, f"{series_name} — {ep_title_code}")
        start_idx = 0

    re_sfx_only = re.compile(r'^(?:[A-Za-zÀ-ỹ]{2,12}(?:[—\-–\s…\.!]+[A-Za-zÀ-ỹ]{2,12}){0,3}[!…\.—]*|\*[^*]+\*)$')
    re_dialogue = re.compile(r'^([^:]{2,56}?)\s*:\s*(.+)$')
    re_section = re.compile(r'^(?:CỤM|PHẦN|CHƯƠNG|HIỆP|ĐỢT)\s+\d+|^(?:I{1,3}|IV|V)\.\s+|^KẾT\s*(?:MÀN|THÚC|SỔ)|^OUTRO', re.IGNORECASE)
    re_weapon = re.compile(r'^(?:VŨ\s*KHÍ\s*#?|MỤC\s*)?(\d{1,2})\.\s+(.+)$', re.IGNORECASE)
    re_lore_start = re.compile(r'^(?:Lịch\s*sử|Quân\s*giới|Thông\s*số|Mô\s*tả|Chi\s*tiết)', re.IGNORECASE)

    # Phát hiện bối cảnh mở màn từ tiêu đề + dòng meta + 3 đoạn mở đầu
    probe_head = " ".join(
        [title, raw_meta_subtitle] + [paragraphs[i]["text"] for i in range(start_idx, min(len(paragraphs), start_idx + 4))]
    )
    opening_bg = "armory_main"
    locked_opening_bg = None
    probe_low = probe_head.lower()
    if any(k in probe_low for k in ["bãi bắn", "6 giờ sáng", "ngoài mạn chiến xa", "tấm bia thép", "ngoài trời", "dã ngoại"]):
        opening_bg = "firing_range"
        locked_opening_bg = "firing_range"
    elif any(k in probe_low for k in ["café zucchero", "quán café", "tách trà bá tước", "sau giờ đóng cửa", "lau dọn quầy bar"]):
        opening_bg = "zucchero_cafe"
        locked_opening_bg = "zucchero_cafe"
    elif any(k in probe_low for k in ["sanctuary", "nhà xanh"]):
        opening_bg = "sanctuary_hills"
    elif any(k in probe_low for k in ["vault 111", "đồi 111"]):
        opening_bg = "vault111_outside"
    elif any(k in probe_low for k in ["khoang lab", "phòng thí nghiệm"]):
        opening_bg = "elmo_lab"

    # Kéo đoạn dẫn cảnh mở đầu THẬT (nếu có ngay sau tiêu đề) vào Step 0, TUYỆT ĐỐI không in dòng thừa "Nói chuyện lãn lơ..."!
    opening_text = ""
    while start_idx < len(paragraphs):
        cand = clean_leading_emoji(paragraphs[start_idx]["text"])
        if not cand or (re_sfx_only.match(cand) and len(cand) < 28):
            start_idx += 1
            continue
        is_spk = bool(re_dialogue.match(cand) and resolve_speaker(re_dialogue.match(cand).group(1)))
        is_action_lead = cand.endswith(":") and bool(resolve_speaker(cand[:36]))
        if not is_spk and not is_action_lead and not re_section.match(cand) and not re_weapon.match(cand):
            opening_text = cand
            start_idx += 1
        break

    steps = [
        {
            "type": "narration",
            "chapter": "intro",
            "bg": opening_bg,
            "bg_zoom": 1.0,
            "bgm_cmd": f"switch:{palette['main']}",
            "tag": f"{series_name.upper()} · {ep_title_code}",
            "title": title,
            "text": opening_text,
            "clear_stage": True,
        }
    ]

    chapters = [{"id": "intro", "label": f"Mở màn — Tập {ep_label}", "step_index": 0}]
    used_chars = set()
    missing_speakers = set()
    weapon_count = 0
    section_count = 0
    current_chapter = "intro"
    current_bg = opening_bg
    last_emitted_bg = opening_bg
    current_bgm_track = palette["main"]
    last_slot = "right"
    last_speaker = None
    prev_was_deadpan = False
    weapon_steps_meta = {}
    in_outro = False
    pending_weapon = None

    def flush_pending_weapon():
        nonlocal pending_weapon, current_bg, last_emitted_bg
        if not pending_weapon:
            return
        w = pending_weapon
        pending_weapon = None
        w_idx = w["index"]
        wkey, img_path, uni, default_mod, cmp_obj = match_weapon_asset(ep_key, w["name"], w_idx, repo_root, payload_weapons)
        lore = w["lore"].strip() or w["extra_desc"].strip()
        tdoll = w["tdoll"].strip()
        src_mod = w["source_mod"].strip() or default_mod
        bullets = split_bullets_from_lore(lore, tdoll, w["extra_specs"])
        loc_bg, loc_lbl = detect_loc_bg(f"{w['name']} {lore}", repo_root)

        step_obj = {
            "type": "weapon_card",
            "chapter": w["chapter"],
            "bg": current_bg,
            "bg_zoom": round(1.02 + (w_idx % 3) * 0.02, 2),
            "weapon_key": wkey,
            "index": w_idx,
            "name": w["name"],
            "subtitle": src_mod,
            "source_mod": src_mod,
            "universe": uni,
            "image": img_path,
            "bullets": bullets,
            "full_lore": lore,
            "tdoll_note": tdoll,
            "clear_stage": True,
        }
        last_emitted_bg = current_bg
        if cmp_obj:
            step_obj["compare"] = cmp_obj
        if loc_bg:
            step_obj["loc_bg"] = loc_bg
            step_obj["loc_label"] = loc_lbl
        if prev_was_deadpan:
            step_obj["bgm_cmd"] = "resume"

        w_step_pos = len(steps)
        steps.append(step_obj)
        short_w = w["name"].split("—")[0].split("-")[0].strip()
        chapters.append({"id": w["chapter"], "label": f"{w_idx:02d} · {short_w}", "step_index": w_step_pos})
        weapon_steps_meta[w_idx] = {
            "stt": str(w_idx),
            "weapon": short_w,
            "full_name": w["name"],
            "image": img_path,
            "mod": src_mod,
            "feature": bullets[0][:110] if bullets else w["name"],
            "personnel": tdoll[:90] if tdoll else "Đội Elmo",
            "on_elmo": "Có",
            "jump_step": w_step_pos,
        }

    idx_p = start_idx
    total_p = len(paragraphs)
    while idx_p < total_p:
        raw = paragraphs[idx_p]["text"].strip()
        cleaned = clean_leading_emoji(raw)
        next_cleaned = clean_leading_emoji(paragraphs[idx_p + 1]["text"].strip()) if (idx_p + 1) < total_p else ""
        idx_p += 1
        if not cleaned:
            continue

        if re.match(r'^BẢNG\s+TỔNG\s+HỢP', cleaned, re.IGNORECASE):
            flush_pending_weapon()
            if not in_outro:
                in_outro = True
                current_chapter = "outro"
                if locked_opening_bg:
                    current_bg = locked_opening_bg
                chapters.append({"id": "outro", "label": f"Kết màn & Bảng Tổng Hợp {ep_label}", "step_index": len(steps)})
            continue

        if raw.startswith("*Ghi chú") or cleaned.lower().startswith("ghi chú:"):
            continue

        if re_sfx_only.match(cleaned) and len(cleaned) < 28:
            continue

        # Metadata lines inside a weapon entry (including Gun Fact Tap 37-44 relic/prototype/lore labels!)
        if pending_weapon is not None:
            if re.match(r'^(?:Nguồn|Mod|Xuất\s*xứ|Bản\s*mod)\s*[:：]', cleaned, re.IGNORECASE):
                pending_weapon["source_mod"] = re.sub(r'^(?:Nguồn|Mod|Xuất\s*xứ|Bản\s*mod)\s*[:：]\s*', '', cleaned, flags=re.IGNORECASE).strip()
                continue
            if re_lore_start.match(cleaned) or re.match(r'^Nghịch\s*lý\s+chí\s+mạng', cleaned, re.IGNORECASE):
                val = re.sub(r'^(?:Lịch\s*sử|Quân\s*giới|Thông\s*số|Mô\s*tả|Chi\s*tiết)[^:：]{0,36}[:：]\s*', '', cleaned, flags=re.IGNORECASE).strip()
                pending_weapon["lore"] = (pending_weapon["lore"] + " " + val).strip()
                continue
            if re.match(r'^(?:Kỷ\s*vật\s*kẹt|Món\s*đính\s*kèm|Mẫu\s*thử\s*đính\s*kèm|Biến\s*thể\s*đính\s*kèm|Phụ\s*kiện\s*đính\s*kèm)', cleaned, re.IGNORECASE):
                pending_weapon["extra_specs"].append(cleaned)
                continue
            if re.match(r'^(?:T-?Doll|Nhân\s*sự|Gắn\s*liền|Chính\s*chủ)', cleaned, re.IGNORECASE):
                val = re.sub(r'^[^:：]+[:：]\s*', '', cleaned).strip()
                pending_weapon["tdoll"] = val
                continue

        # Weapon entry heading (ưu tiên nhận diện TRƯỚC section/speaker để không bị G36/K2/Mk2/Springfield đánh nhầm thành nhân vật!)
        m_w = re_weapon.match(cleaned)
        is_numbered_weapon = bool(m_w and 1 <= int(m_w.group(1)) <= 25 and len(m_w.group(2).strip()) >= 3)
        is_unnumbered_weapon = bool(
            not is_numbered_weapon
            and len(cleaned) < 130
            and not re_section.match(cleaned)
            and not (re_dialogue.match(cleaned) and resolve_speaker(re_dialogue.match(cleaned).group(1)))
            and re_lore_start.match(next_cleaned)
        )
        if is_numbered_weapon or is_unnumbered_weapon:
            w_title = m_w.group(2).strip() if is_numbered_weapon else cleaned
            flush_pending_weapon()
            weapon_count += 1
            current_chapter = f"w{weapon_count}"
            if locked_opening_bg:
                current_bg = locked_opening_bg
            elif current_bg == "armory_main":
                current_bg = "armory_workbench"
            pending_weapon = {
                "index": weapon_count,
                "chapter": current_chapter,
                "name": w_title,
                "source_mod": "",
                "lore": "",
                "extra_desc": "",
                "extra_specs": [],
                "tdoll": "",
            }
            prev_was_deadpan = False
            continue

        # Section / Outro headers (hỗ trợ cả dòng tiêu đề CỤM/PHẦN lẫn dòng IN HOA ngắn)
        is_allcaps_section = (
            len(cleaned) >= 16
            and len(cleaned) < 120
            and cleaned == cleaned.upper()
            and not cleaned.endswith("!")
            and ":" not in cleaned[:24]
            and any(ch.isalpha() for ch in cleaned)
        )
        if (re_section.match(cleaned) or is_allcaps_section) and len(cleaned) < 160:
            flush_pending_weapon()
            if re.match(r'^(?:KẾT\s*(?:MÀN|THÚC|SỔ)|OUTRO)', cleaned, re.IGNORECASE):
                in_outro = True
                current_chapter = "outro"
                if locked_opening_bg:
                    current_bg = locked_opening_bg
                else:
                    current_bg = "elmo_deck_outside" if (repo_root / "assets/bg/vn/elmo_deck_outside.webp").exists() else "armory_main"
                chapters.append({"id": "outro", "label": f"Kết màn & Bảng Tổng Hợp {ep_label}", "step_index": len(steps)})
                continue

            section_count += 1
            if locked_opening_bg:
                current_bg = locked_opening_bg
            else:
                base_sec_bg = "armory_workbench" if section_count == 1 else "armory_ordnance"
                current_bg = detect_scene_bg(cleaned, base_sec_bg, locked_opening_bg=locked_opening_bg)
            short_tag = f"CỤM {section_count} // {cleaned.split('—')[0].split(':')[-1].strip()[:34].upper()}"
            sec_low = cleaned.lower()
            sec_step = {
                "type": "narration",
                "chapter": current_chapter,
                "bg": current_bg,
                "bg_zoom": 1.0,
                "tag": short_tag,
                "title": cleaned,
                "text": "",
                "clear_stage": True,
            }
            last_emitted_bg = current_bg
            # Luật V4: Giữ 1 bài CHÍNH của tập; chỉ đổi ở Cụm Công Nghệ hoặc Cụm Cao Trào lớn, rồi quay lại bài CHÍNH!
            if section_count >= 2 and any(k in sec_low for k in ["hỏa lực", "nổ", "cưa", "quỷ vương", "crucible", "tam đại katana", "đại chiến", "shotgun", "quỹ đạo", "hạng nặng", "đại pháo"]):
                desired_bgm = palette["tension"]
            elif section_count >= 2 and any(k in sec_low for k in ["plasma", "laser", "năng lượng", "saturnite", "big mt", "công nghệ", "chùm tia", "viễn tưởng", "holorifle", "tương lai"]):
                desired_bgm = palette["tech"]
            else:
                desired_bgm = palette["main"]
            if desired_bgm != current_bgm_track:
                sec_step["bgm_cmd"] = f"switch:{desired_bgm}"
                current_bgm_track = desired_bgm
            elif prev_was_deadpan:
                sec_step["bgm_cmd"] = "resume"
            steps.append(sec_step)
            prev_was_deadpan = False
            continue

        # Handle two-paragraph dialogue lead like Ep37 P02 ("Mayling đẩy gọng kính...:") + P03 ('"Báo cáo Chỉ huy..."')
        merged_action = None
        merged_body = None
        if cleaned.endswith(":") and next_cleaned and next_cleaned[0] in ('"', '“', '„'):
            lead_spk = resolve_speaker(cleaned[:36])
            if lead_spk:
                merged_action = cleaned[:-1].strip()
                merged_body = next_cleaned
                idx_p += 1

        # Speaker dialogue line
        m_d = re_dialogue.match(cleaned) if merged_body is None else None
        spk_id = resolve_speaker(cleaned[:36]) if merged_body is not None else (resolve_speaker(m_d.group(1)) if m_d else None)
        if spk_id and (merged_body is not None or m_d is not None):
            flush_pending_weapon()
            raw_speaker_label = cleaned[:36] if merged_body is not None else m_d.group(1)
            body = merged_body.strip() if merged_body is not None else m_d.group(2).strip()

            # Tự động đổi bối cảnh theo nội dung câu thoại / hành động
            current_bg = detect_scene_bg(f"{merged_action or ''} {body}", current_bg, locked_opening_bg=locked_opening_bg)

            if spk_id not in char_registry:
                missing_speakers.add(spk_id)
                steps.append({
                    "type": "narration",
                    "chapter": current_chapter,
                    "bg": current_bg,
                    "tag": clean_leading_emoji(raw_speaker_label),
                    "text": body,
                })
                last_emitted_bg = current_bg
                continue

            used_chars.add(spk_id)
            ch_obj = char_registry[spk_id]

            if merged_action is not None:
                action = merged_action
                dialogue = body
            else:
                action = ""
                dialogue = body
                m_act = re.match(r'^\(([^)]{2,240})\)\s*(.*)$', body)
                if m_act:
                    action = m_act.group(1).strip()
                    dialogue = m_act.group(2).strip()
            dialogue = re.sub(r"^[\u201c\u201d\u201e\"'\s]+|[\u201c\u201d\"'\s]+$", "", dialogue).strip()
            if not dialogue and action:
                dialogue = action
                action = ""

            glitch = False
            if {last_speaker, spk_id} == {"phaetusa", "sweeper"}:
                slot = last_slot
                glitch = True
            elif last_speaker == spk_id:
                slot = last_slot
            else:
                slot = "left" if last_slot == "right" else "right"

            expr = pick_expression(ch_obj, action, dialogue)
            motion = detect_motion(action, dialogue, expr)
            sfx, shake, flash, fx, bgm_cmd = detect_sfx_and_fx(action, dialogue, spk_id, prev_was_deadpan, repo_root)

            step_obj = {
                "type": "dialogue",
                "chapter": current_chapter,
                "speaker": spk_id,
                "expr": expr,
                "slot": slot,
                "motion": motion,
                "action": action,
                "text": dialogue,
            }
            if current_bg != last_emitted_bg:
                step_obj["bg"] = current_bg
                last_emitted_bg = current_bg
            if glitch:
                step_obj["glitch"] = True
            if sfx:
                step_obj["sfx"] = sfx
            if shake:
                step_obj["screen_shake"] = True
            if flash:
                step_obj["flash"] = "subtle"
            if fx:
                step_obj["fx"] = fx
            if bgm_cmd:
                step_obj["bgm_cmd"] = bgm_cmd
            if in_outro and len(steps) > 0 and steps[-1].get("chapter") != "outro":
                step_obj["bg"] = current_bg
                last_emitted_bg = current_bg
                step_obj["bg_zoom"] = 1.0
                step_obj["bgm_cmd"] = f"switch:{palette['outro']}"
                step_obj["clear_stage"] = True

            steps.append(step_obj)
            last_slot = slot
            last_speaker = spk_id
            prev_was_deadpan = (bgm_cmd == "cut" or fx == "deadpan")
            continue

        # Safety net: tuyệt đối không cho dòng Lịch sử & Thông số / Quân giới & Lore lọt ra Textbox narration!
        if re_lore_start.match(cleaned) and pending_weapon is None:
            for prev_s in reversed(steps):
                if prev_s.get("type") == "weapon_card":
                    val = re.sub(r'^[^:：]{0,40}[:：]\s*', '', cleaned).strip()
                    prev_s["full_lore"] = (prev_s.get("full_lore", "") + " " + val).strip()
                    prev_s["bullets"] = split_bullets_from_lore(prev_s["full_lore"], prev_s.get("tdoll_note", ""))
                    break
            continue

        # Narration or extra description
        if pending_weapon is not None:
            pending_weapon["extra_desc"] = (pending_weapon["extra_desc"] + " " + cleaned).strip()
        else:
            current_bg = detect_scene_bg(cleaned, current_bg, locked_opening_bg=locked_opening_bg)
            sfx, shake, flash, _, _ = detect_sfx_and_fx(cleaned, cleaned, "", False, repo_root)
            narr = {
                "type": "narration",
                "chapter": current_chapter,
                "bg": current_bg,
                "text": cleaned,
            }
            last_emitted_bg = current_bg
            if in_outro and len(steps) > 0 and steps[-1].get("chapter") != "outro":
                narr["bg_zoom"] = 1.0
                narr["bgm_cmd"] = f"switch:{palette['outro']}"
                narr["clear_stage"] = True
            if sfx:
                narr["sfx"] = sfx
            if shake:
                narr["screen_shake"] = True
            if flash:
                narr["flash"] = "subtle"
            steps.append(narr)
            prev_was_deadpan = False

    flush_pending_weapon()

    # Summary table
    summary_rows = []
    if tables:
        tbl = tables[-1]
        for r_idx, row in enumerate(tbl[1:], start=1):
            if len(row) < 3:
                continue
            w_meta = weapon_steps_meta.get(r_idx)
            w_name = row[1] if len(row) > 1 else (w_meta["weapon"] if w_meta else f"Vũ khí #{r_idx}")
            img = w_meta["image"] if w_meta else f"assets/vn_weapons/{ep_key}/{ep_key}_{r_idx}.webp"
            jump = w_meta["jump_step"] if w_meta else 0
            summary_rows.append({
                "stt": re.sub(r'\D', '', row[0]) or str(r_idx),
                "weapon": w_name,
                "image": img,
                "mod": row[2] if len(row) > 2 else (w_meta["mod"] if w_meta else "Elmo Armory"),
                "feature": row[3] if len(row) > 3 else (w_meta["feature"] if w_meta else ""),
                "personnel": row[4] if len(row) > 4 else (w_meta["personnel"] if w_meta else ""),
                "on_elmo": row[5] if len(row) > 5 else "Có",
                "jump_step": jump,
            })
    if not summary_rows:
        for k in sorted(weapon_steps_meta.keys()):
            summary_rows.append(weapon_steps_meta[k])

    ep_bgm = {}
    for role in ("main", "tech", "tension", "outro"):
        bid = palette.get(role)
        if bid and bid in BGM_CATALOG and bid not in VOCAL_EXCLUDED_IDS:
            ep_bgm[bid] = BGM_CATALOG[bid]

    story = {
        "id": f"vn_{ep_key}",
        "episode": ep_label,
        "series": series_name,
        "short_tag": make_short_tag(ep_key, title),
        "title": title,
        "subtitle": "",
        "prev_ep": prev_ep,
        "next_ep": next_ep,
        "backgrounds": DEFAULT_BACKGROUNDS,
        "sfx": ALL_SFX,
        "bgm": ep_bgm,
        "characters": {cid: char_registry[cid] for cid in sorted(used_chars)},
        "chapters": chapters,
        "steps": steps,
        "summary_table": {
            "title": f"BẢNG TỔNG HỢP KIỂM KÊ KHÍ TÀI ({series_name.upper()} — {ep_title_code})",
            "columns": ["STT", "Khí tài", "Nguồn / Mod", "Chủng loại / Tính năng", "Nhân sự liên quan", "Trên Elmo?"],
            "rows": summary_rows,
        },
    }
    return ep_key, story, sorted(missing_speakers)

def clean_vn_bgm_pool_js(repo_root):
    pool_path = repo_root / "assets" / "story" / "vn_bgm_pool.js"
    clean_pool = {k: v for k, v in BGM_CATALOG.items() if k not in VOCAL_EXCLUDED_IDS}
    aliases = {"calm": "vn_calm", "banter": "vn_banter", "tension": "vn_tension"}
    lines = [
        "// Elmo Visual Novel — 18 Pure-Instrumental OST Pool (5 Mood Categories · v4)",
        "// 5 vocal tracks remain untouched in assets/bgm/ for Elmo Pip-Radio.",
        "window.__VN_BGM_POOL__ = " + json.dumps(clean_pool, ensure_ascii=False, indent=2) + ";",
        "window.__VN_BGM_ALIASES__ = " + json.dumps(aliases, ensure_ascii=False, indent=2) + ";",
        "",
    ]
    pool_path.parent.mkdir(parents=True, exist_ok=True)
    pool_path.write_text("\n".join(lines), encoding="utf-8")

def discover_docx_files(series_mode, docx_dir_arg, repo_root):
    search_dirs = []
    if docx_dir_arg:
        search_dirs.append(Path(docx_dir_arg))
    else:
        if series_mode in ("gunfact", "all"):
            search_dirs.extend([
                Path(r"E:\Wabbajack Modlist\Elmo Gun Fact\gunfact_expansions"),
                repo_root / "gunfact_expansions",
            ])
        if series_mode in ("melee", "all"):
            search_dirs.extend([
                Path(r"E:\Wabbajack Modlist\Elmo Gun Fact"),
                repo_root,
            ])

    found = {}
    for sdir in search_dirs:
        if not sdir.exists():
            continue
        for p in sorted(sdir.rglob("*.docx")):
            if p.name.startswith("~$") or "Master_Patch" in p.name or "Nói chuyện lãn lơ" in p.name:
                continue
            low = p.name.lower()
            is_melee_f = "melee" in low
            is_gun_f = any(k in low for k in ["mua5", "mua_5", "mua6", "mua_6", "tap37", "tap_37", "tap38", "tap39", "tap40", "tap41", "tap42", "tap43", "tap44", "tap_4"])
            if series_mode == "melee" and not is_melee_f:
                continue
            if series_mode == "gunfact" and (is_melee_f or not is_gun_f):
                continue
            if series_mode == "all" and not (is_melee_f or is_gun_f):
                continue
            ep_k = parse_episode_code(p.name)
            # Prefer Director's Cut / Final / V2 versions when multiple drafts exist!
            prev_p = found.get(ep_k)
            if prev_p is None:
                found[ep_k] = p
            else:
                def rank(path_obj):
                    n = path_obj.name.lower()
                    return (
                        ("director" in n) * 4
                        + ("final" in n) * 3
                        + ("v2" in n or "v3" in n) * 2
                        + len(n) * 0.001
                    )
                if rank(p) > rank(prev_p):
                    found[ep_k] = p
    return found

def main():
    ap = argparse.ArgumentParser(description="Chuyển đổi kịch bản Elmo Melee Fact & Gun Fact (.docx) sang Visual Novel (.json + .js)")
    ap.add_argument("--series", choices=["melee", "gunfact", "all"], default="gunfact", help="Chọn dòng truyện cần đúc (mặc định: gunfact Tập 37-44)")
    ap.add_argument("--docx-dir", default="", help="Thư mục chứa file .docx (mặc định tự tìm trong E:\\Wabbajack Modlist\\Elmo Gun Fact\\gunfact_expansions)")
    ap.add_argument("--out-dir", default="assets/story", help="Thư mục xuất vn_<ep>.json và vn_<ep>.js")
    ap.add_argument("--only", default="", help="Chỉ chuyển các tập liệt kê (vd: ep37,ep40 hoặc m1,m2)")
    ap.add_argument("--skip", default="", help="Bỏ qua các tập đã tinh chỉnh tay (vd: m5,m7)")
    args = ap.parse_args()

    repo_root = Path.cwd()
    out_dir = repo_root / args.out_dir
    out_dir.mkdir(parents=True, exist_ok=True)
    char_registry = load_runtime_char_registry(repo_root)
    payload_weapons = load_payload_weapons(repo_root)
    clean_vn_bgm_pool_js(repo_root)

    only_set = {x.strip().lower() for x in args.only.split(",") if x.strip()}
    skip_set = {x.strip().lower() for x in args.skip.split(",") if x.strip()}

    found_files = discover_docx_files(args.series, args.docx_dir, repo_root)
    if not found_files:
        print(f"[ERROR] Không tìm thấy file .docx nào cho --series {args.series}! Hãy truyền --docx-dir \"<đường dẫn>\"")
        sys.exit(1)

    print(f"[SCAN] Tìm thấy {len(found_files)} tập ({args.series}): {', '.join(sorted(found_files.keys()))}")
    all_missing = set()
    for ep_k in sorted(found_files.keys()):
        if only_set and ep_k not in only_set:
            continue
        if ep_k in skip_set:
            print(f"  [SKIP] {ep_k.upper()} (giữ nguyên bản tinh chỉnh tay)")
            continue
        docx_p = found_files[ep_k]
        ep_key, story, missing_sp = convert_docx_to_story(docx_p, repo_root, char_registry, payload_weapons)
        all_missing.update(missing_sp)
        jp = out_dir / f"vn_{ep_key}.json"
        jsp = out_dir / f"vn_{ep_key}.js"
        jp.write_text(json.dumps(story, ensure_ascii=False, indent=2), encoding="utf-8")
        jsp.write_text(
            "window.__VN_EPISODES__ = window.__VN_EPISODES__ || {};\n"
            f'window.__VN_EPISODES__["{ep_key}"] = {json.dumps(story, ensure_ascii=False)};\n',
            encoding="utf-8",
        )
        w_cnt = sum(1 for s in story["steps"] if s["type"] == "weapon_card")
        d_cnt = sum(1 for s in story["steps"] if s["type"] == "dialogue")
        miss_note = f" | [THIẾU SPRITE: {', '.join(missing_sp)}]" if missing_sp else ""
        print(f"  [OK] {ep_key.upper():4s} <- {docx_p.name} | {len(story['steps'])} bước ({w_cnt} vũ khí, {d_cnt} thoại, {len(story['characters'])} nhân vật){miss_note}")

    if all_missing:
        print("\n[CHÚ Ý] Các nhân vật chưa có sprite trong manifest_vn_all.json (đã tạm chuyển về dòng dẫn cảnh):")
        print("  -> " + ", ".join(sorted(all_missing)))
        print("  Hãy chạy script cào Đợt 2 (tools/crawl_gunfact_batch2.py) rồi chạy lại lệnh này!")

if __name__ == "__main__":
    main()
