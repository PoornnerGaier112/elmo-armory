#!/usr/bin/env python3
# -*- coding: utf-8 -*-
r"""
Elmo Armory — DOCX to Visual Novel JSON/JS Converter (Zero external dependencies)
Chuyển đổi tự động kịch bản Elmo Melee Fact (M1-M7) & Gun Fact từ file .docx
sang assets/story/vn_<ep>.json + assets/story/vn_<ep>.js cho vn_player.html.

Cách dùng trên Terminal (tại E:\elmo-armory):
  python tools/docx_to_vn.py --docx-dir "E:\Wabbajack Modlist\Elmo Gun Fact" --skip m5,m7
"""

import argparse
import glob
import json
import os
import re
import sys
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

# =====================================================================
# 1. KHO 18 OST KHÔNG LỜI CHIA 5 NHÓM TÂM TRẠNG (ĐÃ LOẠI 5 BÀI CÓ LỜI)
#    (5 bài có lời vẫn giữ nguyên file .mp3 trên ổ đĩa cho Elmo Pip-Radio!)
# =====================================================================
VOCAL_EXCLUDED_IDS = {"moon_bright", "frontline", "prometheus", "clandestine", "sparking_dream"}
VOCAL_EXCLUDED_FILES = {
    "armory_moon_bright.mp3",
    "armory_frontline_without_girls.mp3",
    "armory_prometheus.mp3",
    "armory_clandestine_memory.mp3",
    "armory_sparking_dream.mp3",
}

BGM_CATALOG = {
    "gfl1_base": {
        "id": "gfl1_base",
        "mood": "main_daily",
        "title": "[Chính] GFL1 — Base / Logistics Ambient",
        "src": "assets/bgm/story/story_gfl1_base.mp3"
    },
    "oasis": {
        "id": "oasis",
        "mood": "main_daily",
        "title": "[Chính] Oasis — Neural Cloud OST",
        "src": "assets/bgm/arcade/bgm_puzzle.mp3"
    },
    "cafe_springfield": {
        "id": "cafe_springfield",
        "mood": "main_daily",
        "title": "[Chính] Café De Springfield — GFL1 OST",
        "src": "assets/bgm/arcade/bgm_zucchero.mp3"
    },
    "zucchero": {
        "id": "zucchero",
        "mood": "main_daily",
        "title": "[Chính] Zucchero Café — Amidst Wings of Gray",
        "src": "assets/bgm/calm/zucchero_cafe.mp3"
    },
    "vn_banter": {
        "id": "vn_banter",
        "mood": "banter_comedy",
        "title": "[Vui/Hài] Lightleap Pickup — Elmo Lounge",
        "src": "assets/bgm/vn/elmo_banter_light.mp3"
    },
    "miss_courier": {
        "id": "miss_courier",
        "mood": "banter_comedy",
        "title": "[Vui/Hài] Advance! Miss Courier!",
        "src": "assets/bgm/calm/advance_miss_courier.mp3"
    },
    "kalina_shop": {
        "id": "kalina_shop",
        "mood": "banter_comedy",
        "title": "[Vui/Hài] Kalina's Shop — GFL1 OST",
        "src": "assets/bgm/arcade/bgm_quiz.mp3"
    },
    "vn_calm": {
        "id": "vn_calm",
        "mood": "calm_emotional",
        "title": "[Êm/Kết] Rest Time — Elmo Crew Deck",
        "src": "assets/bgm/vn/elmo_daily_calm.mp3"
    },
    "reboot_complete": {
        "id": "reboot_complete",
        "mood": "calm_emotional",
        "title": "[Êm/Kết] Reboot Complete — Neural Cloud OST",
        "src": "assets/bgm/arcade/bgm_2048.mp3"
    },
    "your_story": {
        "id": "your_story",
        "mood": "calm_emotional",
        "title": "[Êm/Kết] Your Story — Rest Room",
        "src": "assets/bgm/calm/your_story.mp3"
    },
    "lunar_phase": {
        "id": "lunar_phase",
        "mood": "calm_emotional",
        "title": "[Êm/Kết] Shifting Lunar Phase — Rest Room",
        "src": "assets/bgm/calm/shifting_lunar_phase.mp3"
    },
    "whisper": {
        "id": "whisper",
        "mood": "calm_emotional",
        "title": "[Êm/Kết] Whisper — Rest Room",
        "src": "assets/bgm/calm/whisper.mp3"
    },
    "gfl1_dorm": {
        "id": "gfl1_dorm",
        "mood": "calm_emotional",
        "title": "[Êm/Kết] GFL1 — Dormitory / Café Calm",
        "src": "assets/bgm/story/story_gfl1_dorm.mp3"
    },
    "refitting": {
        "id": "refitting",
        "mood": "tech_mystery",
        "title": "[Công Nghệ] Refitting Room — Elmo Armory",
        "src": "assets/bgm/refitting_room.mp3"
    },
    "science_secrecy": {
        "id": "science_secrecy",
        "mood": "tech_mystery",
        "title": "[Công Nghệ] Science & Secrecy — Fallout 4 OST",
        "src": "assets/bgm/arcade/bgm_robco.mp3"
    },
    "synthesis_catalyst": {
        "id": "synthesis_catalyst",
        "mood": "tech_mystery",
        "title": "[Công Nghệ] Synthesis Catalyst — Neural Cloud",
        "src": "assets/bgm/arcade/bgm_weapon_quiz.mp3"
    },
    "vn_tension": {
        "id": "vn_tension",
        "mood": "tension_climax",
        "title": "[Cao Trào] Enemies at Hand — Tactical Tension",
        "src": "assets/bgm/vn/elmo_tension_beat.mp3"
    },
    "gfl2_lounge": {
        "id": "gfl2_lounge",
        "mood": "tension_climax",
        "title": "[Cao Trào] GFL2 — Elmo Lounge / Tactical",
        "src": "assets/bgm/story/story_gfl2_lounge.mp3"
    }
}

# Luật nhạc nền chuẩn:
# - Mỗi tập khóa cứng 1 bài CHÍNH (main) chạy xuyên suốt và luôn giữ khi chuyển cảnh thường (không đổi sang bài chính khác!).
# - KHÔNG đổi nhạc riêng cho từng món vũ khí.
# - Chỉ đổi sang [Công Nghệ] hoặc [Cao Trào] ở đúng cụm lớn mang không khí đó (rồi nếu qua cụm thường lại quay về bài CHÍNH của tập).
# - Mỗi tập chỉ chọn đúng 1 bài [Êm/Kết] (outro) cho kết màn.
EPISODE_BGM_PALETTES = {
    "m1": {
        "main": "zucchero",
        "tech": "refitting",
        "tension": "vn_tension",
        "outro": "your_story"
    },
    "m2": {
        "main": "gfl1_base",
        "tech": "science_secrecy",
        "tension": "gfl2_lounge",
        "outro": "gfl1_dorm"
    },
    "m3": {
        "main": "cafe_springfield",
        "tech": "synthesis_catalyst",
        "tension": "vn_tension",
        "outro": "vn_calm"
    },
    "m4": {
        "main": "oasis",
        "tech": "synthesis_catalyst",
        "tension": "gfl2_lounge",
        "outro": "lunar_phase"
    },
    "m5": {
        "main": "gfl1_base",
        "tech": "refitting",
        "tension": "vn_tension",
        "outro": "reboot_complete"
    },
    "m6": {
        "main": "cafe_springfield",
        "tech": "science_secrecy",
        "tension": "gfl2_lounge",
        "outro": "whisper"
    },
    "m7": {
        "main": "oasis",
        "tech": "refitting",
        "tension": "gfl2_lounge",
        "outro": "vn_calm"
    }
}

DEFAULT_BACKGROUNDS = {
    "armory_main":       {"label": "Khoang Khí Tài Tàu Elmo",      "path": "assets/bg/vn/armory_main.webp",       "position": "50% 48%"},
    "armory_workbench":  {"label": "Bàn Cơ Khí — Xưởng Kiểm Kê",  "path": "assets/bg/vn/armory_workbench.webp",  "position": "50% 52%"},
    "armory_ordnance":   {"label": "Khu Khí Tài Đặc Chủng",        "path": "assets/bg/vn/armory_ordnance.webp",   "position": "50% 50%"},
    "elmo_deck_outside": {"label": "Boong Sau Tàu Elmo",           "path": "assets/bg/vn/elmo_deck_outside.webp", "position": "50% 45%"},
}

ALL_SFX = {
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
    "glare_chill":       "assets/sfx/vn/glare_chill.mp3",
    "record_cut":        "assets/sfx/vn/record_cut.mp3",
    "shock_boom":        "assets/sfx/vn/shock_boom.mp3",
    "awkward_cricket":   "assets/sfx/vn/awkward_cricket.mp3",
    "table_slap":        "assets/sfx/vn/table_slap.mp3",
    "sweat_drop":        "assets/sfx/vn/sweat_drop.mp3",
}

# =====================================================================
# 2. BẢNG 27 NHÂN VẬT ĐÃ CHUẨN HÓA TỶ LỆ ĐẦU-VAI & 277 SPRITE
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

# =====================================================================
# 3. ÁNH XẠ ẢNH VŨ KHÍ THEO TẬP (KHỚP 100% assets/vn_weapons/<ep>/)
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

# =====================================================================
# 4. ĐỌC FILE .DOCX THUẦN PYTHON (KHÔNG CẦN PIP INSTALL PYTHON-DOCX)
# =====================================================================
W_NS = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"

def read_docx_content(docx_path):
    """Đọc toàn bộ đoạn văn & bảng từ .docx bằng zipfile + xml.etree (luôn chạy được)."""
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
# 5. NHẬN DIỆN NHÂN VẬT, BIỂU CẢM, SFX & NHỊP HÀI DEADPAN
# =====================================================================
SPEAKER_ALIASES = [
    ("phaetusa",     ["phaetusa"]),
    ("sweeper",      ["sweeper", "nyxie", "tiểu hắc", "tieu hac"]),
    ("mayling",      ["mayling"]),
    ("voymastina",   ["voymastina", "ak-15", "ak15"]),
    ("balthilde",    ["balthilde", "bathilde", "bathilda", "basti", "ls/26"]),
    ("jiangyu",      ["jiangyu", "type 97"]),
    ("krolik",       ["krolik", "charolic"]),
    ("colphne",      ["colphne"]),
    ("leva",         ["leva", "levva", "ump45"]),
    ("soppo",        ["soppo", "sopmod"]),
    ("koleda",       ["koleda", "ak-12", "ak12"]),
    ("vector",       ["vector"]),
    ("welrod",       ["welrod"]),
    ("qiongjiu",     ["qiongjiu", "qbz-191", "qbz191"]),
    ("suomi",        ["suomi"]),
    ("persica",      ["persica", "persicaria", "tiến sĩ persica"]),
    ("springfield",  ["springfield"]),
    ("centaureissi", ["centaureissi", "g36"]),
    ("klukai",       ["klukai", "clukay", "clukai", "hk416", "416"]),
    ("asteria",      ["asteria", "ar-15", "ar15"]),
    ("cheeta",       ["cheeta", "mp7"]),
    ("papasha",      ["papasha", "ppsh"]),
    ("nagant",       ["nagant", "m1895"]),
    ("peritya",      ["peritya"]),
    ("vepley",       ["vepley"]),
    ("lee_enfield",  ["lee-enfield", "lee enfield"]),
    ("m1_garand",    ["m1 garand", "garand"]),
]

def resolve_speaker(raw_name):
    low = raw_name.lower()
    for cid, keys in SPEAKER_ALIASES:
        for k in keys:
            if k in low:
                return cid
    return None

def pick_expression(char_obj, action, text):
    sp = char_obj.get("sprites", {})
    hay = f"{action} {text}".lower()

    def choose(*cands):
        for c in cands:
            if c in sp:
                return c
        return "neutral"

    # Character-signature special expressions first!
    if char_obj["id"] == "vepley" and any(w in hay for w in ["sáng rực", "lấp lánh", "ngôi sao", "thần tượng", "tỏa sáng", "nuka", "đẹp quá"]):
        return choose("starryeye", "excited", "happy")
    if char_obj["id"] == "soppo" and any(w in hay for w in ["điên", "xé xác", "cưa", "nổ", "á á", "phát cuồng", "đồ nổ", "pháo hoa", "đã quá"]):
        return choose("crazy", "excited", "happy")
    if char_obj["id"] == "springfield" and any(w in hay for w in ["nháy mắt", "ara", "mỉm cười tinh nghịch", "trêu"]):
        return choose("wink", "smug", "happy")
    if char_obj["id"] == "mayling" and any(w in hay for w in ["thở dài", "ngao ngán", "lau mồ hôi", "ôm đầu", "ôm trán", "mệt", "kiệt sức", "run"]):
        return choose("exhausted", "sad", "shy", "neutral")

    # General emotion rules
    if any(w in hay for w in ["đỏ mặt", "ửng đỏ", "đỏ lựng", "đỏ bừng", "mang tai", "ngại", "ngượng", "rụt phắt", "lắp bắp", "d-dạ", "chột dạ"]):
        return choose("shy", "uneasy", "awkward", "neutral")
    if any(w in hay for w in ["bốc hỏa", "gầm", "gào", "quát", "đập bàn", "nổi điên", "nộ", "tức giận", "liếc ngang", "sắc như dao", "lạnh như lưỡi thép"]):
        return choose("rage", "angry", "disdain", "serious")
    if any(w in hay for w in ["mặt cắt không còn giọt máu", "hoảng hốt", "kinh hãi", "hét toáng", "giật mình", "trố mắt", "sốc", "há hốc", "cấm ngay"]):
        return choose("scared", "shock", "panic", "angry")
    if any(w in hay for w in ["cười khẩy", "nhếch môi", "cà khịa", "ranh mãnh", "fufu", "zako", "khúc khích", "cười tủm", "tự mãn", "tự tin", "kiêu hãnh"]):
        return choose("smug", "ridicule", "proud", "happy")
    if any(w in hay for w in ["hừ mũi", "hừ khẽ", "khinh", "chán", "nực cười", "nhàm"]):
        return choose("disdain", "bored", "smug", "serious")
    if any(w in hay for w in ["mắt sáng", "lấp lánh", "hào hứng", "phấn khích", "hí hửng", "nhảy cẫng", "vỗ tay", "vồ lấy", "quá đã"]):
        return choose("eager", "excited", "happy")
    if any(w in hay for w in ["cười", "mỉm cười", "tươi", "vui", "thở phào", "hài lòng", "ha hả", "khà khà", "toe toét"]):
        return choose("happy", "satisfied", "smile", "neutral")
    if any(w in hay for w in ["buồn", "khóc", "thương", "hoài niệm", "tiếc", "lo lắng"]):
        return choose("sad", "think", "worried", "neutral")
    if any(w in hay for w in ["nghiêm túc", "lạnh băng", "lạnh buốt", "lạnh lùng", "gật đầu dứt khoát", "soi kỹ", "đóng sổ", "gập sổ", "kiểm tra", "trầm giọng", "nhíu mày"]):
        return choose("serious", "solemn", "think", "neutral")
    return "neutral"

def detect_motion(action, text, expr):
    hay = f"{action} {text}".lower()
    if any(w in hay for w in ["rụt", "lùi", "giật lùi", "mặt cắt không còn giọt máu", "chột dạ", "im re", "run"]):
        return "recoil"
    if any(w in hay for w in ["gõ bàn", "đập bàn", "bốc hỏa", "gầm", "hét", "lắc đầu", "ôm trán", "ôm đầu", "lắp bắp"]):
        return "shake"
    if any(w in hay for w in ["nhảy", "vỗ tay", "hí hửng", "vồ lấy", "bật cười", "ha hả", "khà khà", "vỗ vai", "chạy vọt", "cười khanh khách"]):
        return "bounce"
    if expr in ("happy", "eager", "excited", "smug") and "!" in text:
        return "bounce"
    return "nod"

def detect_sfx_and_fx(action, text, speaker, prev_was_deadpan):
    hay = f"{action} {text}".lower()
    sfx = None
    shake = False
    flash = False
    fx = None
    bgm_cmd = None

    # Physical foley SFX (strictly real MP3s)
    if any(w in hay for w in ["đạp tung cửa", "đạp cửa", "rầm cửa"]):
        sfx, shake = "door_kick", True
    elif any(w in hay for w in ["chùm tia", "beam", "plasma", "crucible", "lưỡi kiếm năng lượng", "kích hoạt thanh", "bùng sáng", "lưỡi lửa bùng"]):
        sfx, flash = "beam_ignite", True
    elif any(w in hay for w in ["cưa máy", "cưa xích", "ripper", "auto-axe", "đề máy", "rồ ga", "rè rè", "gầm rú"]):
        sfx, shake = "chainsaw_rev", True
    elif any(w in hay for w in ["chích điện", "tia điện", "giật điện", "tách tách", "xẹt điện", "nuka-breaker"]):
        sfx, flash = "electric_zap", True
    elif any(w in hay for w in ["rút kiếm", "tuốt kiếm", "đặt cả ba thanh", "vung kiếm", "chém gió", "múa kiếm", "katana", "lưỡi thép"]):
        if any(w in hay for w in ["chém", "vung mạnh", "xoẹt", "vút"]):
            sfx = "sword_slash"
        elif any(w in hay for w in ["rút", "tuốt", "keng", "đặt"]):
            sfx = "sword_draw"
    elif any(w in hay for w in ["kéo căng dây cung", "kéo cung", "dây cung", "lên dây nỏ"]):
        sfx = "bow_draw"
    elif any(w in hay for w in ["nạp thử", "vỏ đạn", "shotgun", "bẻ khóa nạp"]):
        sfx = "shotgun_rack"
    elif any(w in hay for w in ["pít-tông", "khí nén", "xì—tách", "xả hơi"]):
        sfx = "pneumatic_hiss"
    elif any(w in hay for w in ["đóng cuốn sổ", "gập cuốn sổ", "đóng sổ", "gập sổ", "chốt sổ", "đánh bộp"]):
        sfx, shake = "book_slam", True
    elif any(w in hay for w in ["gõ bàn", "đập bàn", "đặt đánh cốp", "vỗ bàn"]):
        sfx, shake = "table_slap", True
    elif any(w in hay for w in ["gõ hai nắm đấm", "boong", "nện", "búa", "đập xuống sàn", "kim loại ngân"]):
        sfx, shake = "metal_clang_heavy", True
    elif any(w in hay for w in ["mở nắp", "hé mở", "đẩy xe thùng", "kéo thùng", "bật chốt", "khui thùng"]):
        sfx = "crate_latch_open"

    # Deadpan & comedy rhythm detector
    clean_txt = text.strip()
    is_deadpan_glare = (
        clean_txt in ("…", "...", "Được.", "Ghi sau.", "Hợp.", "Đủ.", "Im đi.")
        or any(w in hay for w in ["không nói nửa lời", "ánh mắt sắc như dao", "lạnh buốt", "mặt cắt không còn giọt máu", "câm lặng", "chết lặng"])
    )
    if is_deadpan_glare:
        bgm_cmd = "cut"
        fx = "deadpan"
        if not sfx:
            if any(w in hay for w in ["mặt cắt không còn giọt máu", "cấm ngay", "nổ banh"]):
                sfx = "shock_boom"
            else:
                sfx = "glare_chill"
    elif any(w in hay for w in ["tư thế chuẩn bị", "gối đầu lên đùi", "bóc phốt", "nhưng mà…", "khoan đã…"]):
        if any(w in hay for w in ["khoan đã…", "cơ ạ?", "cứng đơ"]):
            if not sfx:
                sfx = "awkward_cricket"
        else:
            if not sfx:
                sfx = "record_cut"
    elif prev_was_deadpan:
        bgm_cmd = "resume"
        if not sfx and any(w in hay for w in ["d-dạ", "rụt", "đùa thôi", "lắp bắp", "xin lỗi", "im re", "thở phào"]):
            sfx = "sweat_drop"

    return sfx, shake, flash, fx, bgm_cmd

# =====================================================================
# 6. PARSER CHÍNH: .DOCX -> VN JSON + JS
# =====================================================================
def clean_leading_emoji(s):
    # Remove leading symbols/emoji while keeping Vietnamese letters & numbers
    return re.sub(r"^[^\wÀ-ỹ\u201c\u201d\"'(]+", "", s).strip()

def split_bullets_from_lore(lore_text, tdoll_note):
    # Split long lore into 3 concise, readable bullets + 1 personnel bullet
    sents = [x.strip() for x in re.split(r'(?<=[.!?])\s+', lore_text.strip()) if x.strip()]
    bullets = []
    if len(sents) <= 3:
        bullets.extend(sents)
    else:
        bullets.append(sents[0])
        bullets.append(sents[1])
        bullets.append(" ".join(sents[2:4]) if len(sents) > 3 else sents[2])
    if tdoll_note:
        bullets.append("Nhân sự gắn liền: " + re.sub(r'^[^\wÀ-ỹ]+', '', tdoll_note).strip())
    return bullets[:4]

def match_weapon_asset(ep_key, heading_text, weapon_idx, repo_root):
    entries = WEAPON_MAP.get(ep_key, [])
    low = heading_text.lower()
    chosen = None
    for item in entries:
        wkey, kws, uni, mod_name, cmp_spec = item
        if any(kw in low for kw in kws):
            chosen = item
            break
    if chosen is None and entries:
        chosen = entries[min(weapon_idx - 1, len(entries) - 1)]

    if chosen is None:
        wkey = f"{ep_key}_weapon_{weapon_idx:02d}"
        return wkey, f"assets/vn_weapons/{ep_key}/{wkey}.webp", "Fallout / Elmo", "Elmo Melee Pack", None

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

def detect_loc_bg(text, repo_root):
    low = text.lower()
    checks = [
        ("loc_mdpl13.webp",       "Thủ Đô Hoang Tàn · Capital Wasteland", ["thủ đô hoang tàn", "mdpl-13", "capital wasteland", "fallout 3", "fo3"]),
        ("loc_hidden_valley.webp","Boong-ke Hidden Valley · BoS",         ["hidden valley", "brotherhood of steel"]),
        ("loc_freeside.webp",     "Sa Mạc Mojave · Fallout: New Vegas",   ["mojave", "freeside", "new vegas", "gun runners", "fnv", "caesar"]),
        ("loc_the_pitt.webp",     "The Pitt · Xưởng Luyện Thép",          ["the pitt", "pitt"]),
        ("loc_the_divide.webp",   "The Divide · Lonesome Road",           ["the divide", "lonesome road"]),
        ("loc_big_mt.webp",       "Big MT · Old World Blues",             ["big mt", "old world blues", "saturnite"]),
    ]
    for fn, lbl, kws in checks:
        rel = f"assets/bg/vn/{fn}"
        if (repo_root / rel).exists() and any(k in low for k in kws):
            return rel, lbl
    return None, None

def load_runtime_char_registry(repo_root):
    """Dùng bảng chuẩn hóa đã hiệu chỉnh, đồng thời tự gộp thêm nhân vật mới nếu có trong manifest_melee.json."""
    reg = json.loads(json.dumps(CALIBRATED_CHARACTERS))
    manifest_p = repo_root / "assets" / "vn_sprites" / "manifest_melee.json"
    if manifest_p.exists():
        try:
            mf = json.loads(manifest_p.read_text(encoding="utf-8"))
            chars_src = mf.get("characters", mf) if isinstance(mf, dict) else {}
            if isinstance(chars_src, dict):
                for cid, cdata in chars_src.items():
                    if cid not in reg and isinstance(cdata, dict) and cdata.get("sprites"):
                        reg[cid] = cdata
                    elif cid in reg and isinstance(cdata, dict):
                        # Merge any extra sprite tags while preserving our calibrated scale/offsetY!
                        for k, v in (cdata.get("sprites") or {}).items():
                            reg[cid]["sprites"].setdefault(k, v)
        except Exception as exc:
            print(f"[warn] Không đọc được manifest_melee.json: {exc}")
    return reg

def parse_episode_code(filename, first_para):
    m = re.search(r'(?:tap_|tập\s*|ep_?)(m\d+)', f"{filename} {first_para}", re.IGNORECASE)
    if m:
        return m.group(1).lower()
    m2 = re.search(r'(m\d+)', filename, re.IGNORECASE)
    if m2:
        return m2.group(1).lower()
    return Path(filename).stem.lower()

def convert_docx_to_story(docx_path, repo_root, char_registry):
    paragraphs, tables = read_docx_content(docx_path)
    if not paragraphs:
        raise ValueError(f"File rỗng: {docx_path}")

    ep_key = parse_episode_code(Path(docx_path).name, paragraphs[0]["text"])
    ep_upper = ep_key.upper()
    palette = EPISODE_BGM_PALETTES.get(ep_key, {"main": "gfl1_base", "tech": "refitting", "tension": "vn_tension", "outro": "vn_calm"})

    # Chain prev_ep / next_ep
    prev_ep = None
    next_ep = None
    if ep_key in MELEE_CHAIN:
        idx_c = MELEE_CHAIN.index(ep_key)
        if idx_c > 0:
            pk = MELEE_CHAIN[idx_c - 1]
            prev_ep = {"key": pk, "label": f"Tập {pk.upper()}"}
        if idx_c < len(MELEE_CHAIN) - 1:
            nk = MELEE_CHAIN[idx_c + 1]
            next_ep = {"key": nk, "label": f"Tập {nk.upper()}"}

    title = clean_leading_emoji(paragraphs[0]["text"])
    subtitle = ""
    start_idx = 1
    if len(paragraphs) > 1 and not resolve_speaker(paragraphs[1]["text"].split(":")[0]) and len(paragraphs[1]["text"]) < 240:
        if not re.match(r'^(?:CỤM|PHẦN|MỞ MÀN|I+\.|1\.)', clean_leading_emoji(paragraphs[1]["text"]), re.IGNORECASE):
            subtitle = clean_leading_emoji(paragraphs[1]["text"])
            start_idx = 2

    steps = [
        {
            "type": "narration",
            "chapter": "intro",
            "bg": "armory_main",
            "bg_zoom": 1.0,
            "bgm_cmd": f"switch:{palette['main']}",
            "tag": f"ELMO MELEE FACT · TẬP {ep_upper}",
            "title": title,
            "text": subtitle or f"Nói chuyện lãn lơ · Khoang Khí Tài Tàu Elmo · Tập {ep_upper}",
            "clear_stage": True,
        }
    ]

    chapters = [{"id": "intro", "label": f"Mở màn — Tập {ep_upper}", "step_index": 0}]
    used_chars = set()
    weapon_count = 0
    section_count = 0
    current_chapter = "intro"
    current_bg = "armory_main"
    current_bgm_track = palette["main"]
    last_slot = "right"
    last_speaker = None
    prev_was_deadpan = False
    weapon_steps_meta = {}
    in_outro = False

    # Pending weapon card collector
    pending_weapon = None

    def flush_pending_weapon():
        nonlocal pending_weapon, current_bg
        if not pending_weapon:
            return
        w = pending_weapon
        pending_weapon = None
        w_idx = w["index"]
        wkey, img_path, uni, default_mod, cmp_obj = match_weapon_asset(ep_key, w["name"], w_idx, repo_root)
        lore = w["lore"].strip() or w["extra_desc"].strip()
        tdoll = w["tdoll"].strip()
        src_mod = w["source_mod"].strip() or default_mod
        bullets = split_bullets_from_lore(lore, tdoll)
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
        if cmp_obj:
            step_obj["compare"] = cmp_obj
        if loc_bg:
            step_obj["loc_bg"] = loc_bg
            step_obj["loc_label"] = loc_lbl
        # KHÔNG đổi nhạc riêng cho từng món vũ khí!
        # Nếu trước đó vừa có cú deadpan cut, chỉ resume lại đúng bản nhạc đang chạy của cảnh hiện tại.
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

    # Regex patterns
    re_section = re.compile(r'^(?:CỤM|PHẦN|CHƯƠNG)\s+\d+|^(?:I{1,3}|IV|V)\.\s+|^KẾT\s*(?:MÀN|THÚC|SỔ)|^OUTRO', re.IGNORECASE)
    re_weapon = re.compile(r'^(?:VŨ\s*KHÍ\s*#?)?(\d+)\.\s+(.+)$', re.IGNORECASE)
    re_dialogue = re.compile(r'^([^:]{2,52}?)\s*:\s*(.+)$')
    re_sfx_only = re.compile(r'^(?:[A-ZÀ-Ỹ]{2,}(?:[—\-–\s]+[A-ZÀ-Ỹ]{2,})*!+|\*[^*]+\*)$')

    for p in paragraphs[start_idx:]:
        raw = p["text"].strip()
        cleaned = clean_leading_emoji(raw)
        if not cleaned:
            continue

        # Skip redundant summary table header paragraph (we build modalSummary from tables!)
        if re.match(r'^BẢNG\s+TỔNG\s+HỢP', cleaned, re.IGNORECASE):
            flush_pending_weapon()
            break

        # Skip pure onomatopoeia banner lines (Show, Don't Tell!)
        if re_sfx_only.match(cleaned) and len(cleaned) < 28:
            continue

        # Metadata lines inside a weapon entry
        if pending_weapon is not None:
            if re.match(r'^(?:Nguồn|Mod|Xuất\s*xứ)\s*[:：]', cleaned, re.IGNORECASE):
                pending_weapon["source_mod"] = re.sub(r'^(?:Nguồn|Mod|Xuất\s*xứ)\s*[:：]\s*', '', cleaned, flags=re.IGNORECASE).strip()
                continue
            if re.match(r'^(?:Lịch\s*sử|Thông\s*số|Mô\s*tả|Chi\s*tiết)', cleaned, re.IGNORECASE):
                val = re.sub(r'^[^:：]+[:：]\s*', '', cleaned).strip()
                pending_weapon["lore"] = (pending_weapon["lore"] + " " + val).strip()
                continue
            if re.match(r'^(?:T-?Doll|Nhân\s*sự|Gắn\s*liền|Chính\s*chủ)', cleaned, re.IGNORECASE):
                val = re.sub(r'^[^:：]+[:：]\s*', '', cleaned).strip()
                pending_weapon["tdoll"] = val
                continue

        # Section / Outro headers
        if re_section.match(cleaned) and len(cleaned) < 160 and not re_weapon.match(cleaned):
            flush_pending_weapon()
            if re.match(r'^(?:KẾT\s*(?:MÀN|THÚC|SỔ)|OUTRO)', cleaned, re.IGNORECASE):
                in_outro = True
                current_chapter = "outro"
                current_bg = "elmo_deck_outside" if (repo_root / "assets/bg/vn/elmo_deck_outside.webp").exists() else "armory_main"
                chapters.append({"id": "outro", "label": f"Kết màn & Bảng Tổng Hợp {ep_upper}", "step_index": len(steps)})
                continue

            section_count += 1
            current_bg = "armory_workbench" if section_count == 1 else "armory_ordnance"
            short_tag = f"CỤM {section_count} // {cleaned.split('—')[0].split(':')[-1].strip()[:34].upper()}"
            sec_low = cleaned.lower()
            sec_step = {
                "type": "narration",
                "chapter": current_chapter,
                "bg": current_bg,
                "bg_zoom": 1.0,
                "tag": short_tag,
                "title": cleaned,
                "text": "Kiểm kê khí tài cận chiến tại Khoang Xưởng Tàu Elmo.",
                "clear_stage": True,
            }
            # Chuyển cảnh theo Cụm lớn: giữ nguyên 1 bài CHÍNH của tập, chỉ đổi ở Cụm Công Nghệ hoặc Cụm Cao Trào lớn
            if section_count >= 2 and any(k in sec_low for k in ["hỏa lực", "nổ", "cưa", "quỷ vương", "crucible", "tam đại katana", "đại chiến", "shotgun"]):
                desired_bgm = palette["tension"]
            elif section_count >= 2 and any(k in sec_low for k in ["plasma", "laser", "năng lượng", "saturnite", "big mt", "công nghệ", "chùm tia"]):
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

        # Weapon entry heading (1. Name, 2. Name, ...)
        m_w = re_weapon.match(cleaned)
        if m_w and (":" not in cleaned[:36] or "—" in cleaned or "-" in cleaned) and not resolve_speaker(cleaned.split(":")[0]):
            w_num = int(m_w.group(1))
            w_title = m_w.group(2).strip()
            if 1 <= w_num <= 12 and len(w_title) >= 3:
                flush_pending_weapon()
                weapon_count += 1
                current_chapter = f"w{weapon_count}"
                if current_bg == "armory_main":
                    current_bg = "armory_workbench"
                pending_weapon = {
                    "index": weapon_count,
                    "chapter": current_chapter,
                    "name": w_title,
                    "source_mod": "",
                    "lore": "",
                    "extra_desc": "",
                    "tdoll": "",
                }
                prev_was_deadpan = False
                continue

        # Speaker dialogue line
        m_d = re_dialogue.match(cleaned)
        spk_id = resolve_speaker(m_d.group(1)) if m_d else None
        if m_d and spk_id and spk_id in char_registry:
            flush_pending_weapon()
            used_chars.add(spk_id)
            ch_obj = char_registry[spk_id]
            body = m_d.group(2).strip()

            # Split optional parenthetical (action) from dialogue
            action = ""
            dialogue = body
            m_act = re.match(r'^\(([^)]{2,240})\)\s*(.*)$', body)
            if m_act:
                action = m_act.group(1).strip()
                dialogue = m_act.group(2).strip()
            # Strip surrounding quotes
            dialogue = re.sub(r"^[\u201c\u201d\u201e\"'\s]+|[\u201c\u201d\"'\s]+$", "", dialogue).strip()
            if not dialogue and action:
                dialogue = action
                action = ""

            # Determine slot & Phaetusa <-> Sweeper glitch takeover!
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
            sfx, shake, flash, fx, bgm_cmd = detect_sfx_and_fx(action, dialogue, spk_id, prev_was_deadpan)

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
                step_obj["bg_zoom"] = 1.0
                step_obj["bgm_cmd"] = f"switch:{palette['outro']}"
                step_obj["clear_stage"] = True

            steps.append(step_obj)
            last_slot = slot
            last_speaker = spk_id
            prev_was_deadpan = (bgm_cmd == "cut" or fx == "deadpan")
            continue

        # Otherwise: narration or extra description for pending weapon
        if pending_weapon is not None:
            pending_weapon["extra_desc"] = (pending_weapon["extra_desc"] + " " + cleaned).strip()
        else:
            sfx, shake, flash, _, _ = detect_sfx_and_fx(cleaned, cleaned, "", False)
            narr = {
                "type": "narration",
                "chapter": current_chapter,
                "bg": current_bg,
                "text": cleaned,
            }
            if sfx:
                narr["sfx"] = sfx
            if shake:
                narr["screen_shake"] = True
            if flash:
                narr["flash"] = "subtle"
            steps.append(narr)
            prev_was_deadpan = False

    flush_pending_weapon()

    # Build summary table (prefer .docx table rows, mapped to weapon images & jump_step!)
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

    # Assemble unique pure-instrumental BGM entries for this episode
    ep_bgm = {}
    for role in ("main", "tech", "tension", "outro"):
        bid = palette.get(role)
        if bid and bid in BGM_CATALOG and bid not in VOCAL_EXCLUDED_IDS:
            ep_bgm[bid] = BGM_CATALOG[bid]

    story = {
        "id": f"vn_{ep_key}",
        "episode": ep_upper,
        "series": "Elmo Melee Fact",
        "short_tag": EP_SHORT_TAGS.get(ep_key, f"{ep_upper} // ELMO MELEE FACT"),
        "title": title,
        "subtitle": subtitle,
        "prev_ep": prev_ep,
        "next_ep": next_ep,
        "backgrounds": DEFAULT_BACKGROUNDS,
        "sfx": ALL_SFX,
        "bgm": ep_bgm,
        "characters": {cid: char_registry[cid] for cid in sorted(used_chars)},
        "chapters": chapters,
        "steps": steps,
        "summary_table": {
            "title": f"BẢNG TỔNG HỢP KIỂM KÊ CẬN CHIẾN (ELMO MELEE FACT — TẬP {ep_upper})",
            "columns": ["STT", "Binh khí", "Nguồn / Mod", "Chủng loại / Tính năng", "Nhân sự liên quan", "Có mặt trên Elmo?"],
            "rows": summary_rows,
        },
    }
    return ep_key, story

def recalibrate_existing_story(json_path, char_registry):
    data = json.loads(json_path.read_text(encoding="utf-8"))
    ep_key = data.get("episode", "").lower()
    changed = 0
    for cid, ch in (data.get("characters") or {}).items():
        if cid in char_registry:
            ch["scale"] = char_registry[cid]["scale"]
            ch["offsetY"] = char_registry[cid]["offsetY"]
            ch["voice_daily"] = char_registry[cid]["voice_daily"]
            changed += 1
    data["sfx"] = ALL_SFX
    json_path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    js_path = json_path.with_suffix(".js")
    js_path.write_text(
        "window.__VN_EPISODES__ = window.__VN_EPISODES__ || {};\n"
        f'window.__VN_EPISODES__["{ep_key}"] = {json.dumps(data, ensure_ascii=False)};\n',
        encoding="utf-8",
    )
    return ep_key, changed


def clean_vn_bgm_pool_js(repo_root):
    """Loại bỏ 5 bài hát có lời khỏi assets/story/vn_bgm_pool.js (giữ nguyên file .mp3 cho Pip-Radio) và sắp xếp 18 OST theo 5 nhóm tâm trạng."""
    pool_path = repo_root / "assets" / "story" / "vn_bgm_pool.js"
    clean_pool = {}
    for k, v in BGM_CATALOG.items():
        if k in VOCAL_EXCLUDED_IDS:
            continue
        clean_pool[k] = {
            "id": v["id"],
            "mood": v["mood"],
            "title": v["title"],
            "src": v["src"],
        }
    aliases = {
        "calm": "vn_calm",
        "banter": "vn_banter",
        "tension": "vn_tension",
    }
    if pool_path.exists():
        bak_path = repo_root / "assets" / "story" / "vn_bgm_pool.js.bak"
        if not bak_path.exists():
            bak_path.write_text(pool_path.read_text(encoding="utf-8"), encoding="utf-8")
    lines = [
        "// Elmo Visual Novel — 18 Pure-Instrumental OST Pool (5 Mood Categories)",
        "// 5 vocal tracks remain untouched in assets/bgm/ for Elmo Pip-Radio.",
        "window.__VN_BGM_POOL__ = " + json.dumps(clean_pool, ensure_ascii=False, indent=2) + ";",
        "window.__VN_BGM_ALIASES__ = " + json.dumps(aliases, ensure_ascii=False, indent=2) + ";",
        "",
    ]
    pool_path.parent.mkdir(parents=True, exist_ok=True)
    pool_path.write_text("\n".join(lines), encoding="utf-8")
    print(f"[BGM POOL] Đã làm sạch {pool_path.relative_to(repo_root)} -> 18 OST không lời chia 5 nhóm (loại 5 bài có lời khỏi VN; giữ nguyên cho Radio).")

def main():
    ap = argparse.ArgumentParser(description="Chuyển đổi kịch bản Elmo Melee Fact (.docx) sang Visual Novel (.json + .js)")
    ap.add_argument("--docx-dir", default="", help="Thư mục chứa các file Elmo_Melee_Fact_Tap_M*.docx")
    ap.add_argument("--out-dir", default="assets/story", help="Thư mục xuất vn_<ep>.json và vn_<ep>.js")
    ap.add_argument("--only", default="", help="Chỉ chuyển các tập liệt kê (vd: m1,m2,m3)")
    ap.add_argument("--skip", default="", help="Bỏ qua các tập đã tinh chỉnh tay (vd: m5,m7)")
    ap.add_argument("--recalibrate-only", action="store_true", help="Chỉ cập nhật lại scale/offsetY chuẩn cho các file vn_m*.json đã có")
    args = ap.parse_args()

    repo_root = Path.cwd()
    out_dir = repo_root / args.out_dir
    out_dir.mkdir(parents=True, exist_ok=True)
    char_registry = load_runtime_char_registry(repo_root)
    clean_vn_bgm_pool_js(repo_root)

    if args.recalibrate_only:
        for jp in sorted(out_dir.glob("vn_m*.json")):
            ep, cnt = recalibrate_existing_story(jp, char_registry)
            print(f"[RECAL] {jp.name} ({ep.upper()}) -> cập nhật tỷ lệ cho {cnt} nhân vật + 19 SFX")
        return

    only_set = {x.strip().lower() for x in args.only.split(",") if x.strip()}
    skip_set = {x.strip().lower() for x in args.skip.split(",") if x.strip()}

    # Auto-search common directories if --docx-dir not provided
    search_dirs = []
    if args.docx_dir:
        search_dirs.append(Path(args.docx_dir))
    search_dirs.extend([
        repo_root,
        repo_root / "melee_sources",
        repo_root / "docs",
        Path(r"E:\Wabbajack Modlist\Elmo Gun Fact"),
        Path(r"E:\Wabbajack Modlist\Elmo Gun Fact\gunfact_expansions"),
    ])

    found_files = {}
    for sdir in search_dirs:
        if not sdir.exists():
            continue
        for p in sorted(sdir.rglob("*Melee*Fact*.docx")):
            if p.name.startswith("~$"):
                continue
            ep_k = parse_episode_code(p.name, "")
            found_files.setdefault(ep_k, p)

    if not found_files:
        print("[ERROR] Không tìm thấy file *Melee*Fact*.docx nào! Hãy truyền --docx-dir \"<đường dẫn thư mục chứa file .docx>\"")
        sys.exit(1)

    print(f"Tìm thấy {len(found_files)} file kịch bản .docx: {', '.join(sorted(found_files.keys()))}")
    for ep_k in sorted(found_files.keys()):
        if only_set and ep_k not in only_set:
            continue
        if ep_k in skip_set:
            print(f"  [SKIP] {ep_k.upper()} (giữ nguyên bản tinh chỉnh tay)")
            continue
        docx_p = found_files[ep_k]
        ep_key, story = convert_docx_to_story(docx_p, repo_root, char_registry)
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
        bgms = ", ".join(story["bgm"].keys())
        print(f"  [OK] {ep_key.upper()} <- {docx_p.name} | {len(story['steps'])} bước ({w_cnt} vũ khí, {d_cnt} thoại, {len(story['characters'])} nhân vật) | BGM: [{bgms}]")

if __name__ == "__main__":
    main()
