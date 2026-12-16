#!/usr/bin/env python3
"""
Download official GFL2 Daily 01 (calm daily/lobby) voice lines from IOP Wiki
for all 10 characters of Episode M5 into assets/voices/vn/<id>_daily01.(ogg|mp3).
Never uses combat/skill shouting lines.
"""

import json
import shutil
import sys
import urllib.parse
import urllib.request
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "assets" / "voices" / "vn"
HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"}

# Priority query prefixes on IOP Wiki (GFL2 Daily01 first, GFL1 Dialogue1/Hello fallback)
CHARACTERS = {
    "mayling": {
        "iop_prefixes": ["Mayling_Daily01", "Mayling_Daily", "Mayling_Lobby"],
        "local_daily": ROOT / "assets" / "sfx" / "mayling_bonus.mp3",
    },
    "voymastina": {"iop_prefixes": ["Voymastina_Daily01_JP", "Voymastina_Daily01"]},
    "balthilde": {"iop_prefixes": ["Balthilde_Daily01_JP", "Bathilde_Daily01_JP"]},
    "jiangyu": {"iop_prefixes": ["Jiangyu_Daily01_JP", "Jiangyu_Daily01"]},
    "krolik": {"iop_prefixes": ["Krolik_Daily01_JP", "Charolic_Daily01_JP"]},
    "colphne": {"iop_prefixes": ["Colphne_Daily01_JP", "Colphne_Daily01"]},
    "leva": {"iop_prefixes": ["Leva_Daily01_JP", "UMP45_DIALOGUE1_JP", "UMP45_HELLO_JP"]},
    "soppo": {"iop_prefixes": ["Soppo_Daily01_JP", "M4_SOPMOD_II_DIALOGUE1_JP"]},
    "koleda": {"iop_prefixes": ["Koleda_Daily01_JP", "AK12_DIALOGUE1_JP"]},
    "vector": {"iop_prefixes": ["Vector_Daily01_JP", "Vector_DIALOGUE1_JP"]},
}


def find_iop_audio(prefixes):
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
            print(f"  [warn] IOP query failed for {pref}: {exc}")
    return None, None


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    results = {}

    for cid, cfg in CHARACTERS.items():
        fname, audio_url = find_iop_audio(cfg["iop_prefixes"])
        if audio_url:
            ext = Path(fname).suffix.lower() or ".ogg"
            dest = OUT_DIR / f"{cid}_daily01{ext}"
            req = urllib.request.Request(audio_url, headers=HEADERS)
            raw = urllib.request.urlopen(req, timeout=25).read()
            dest.write_bytes(raw)
            rel = dest.relative_to(ROOT).as_posix()
            results[cid] = {"file": rel, "source": fname, "size_kb": round(len(raw) / 1024, 1)}
            print(f"[OK] {cid:11s} -> {rel} ({results[cid]['size_kb']} KB, {fname})")
        elif cfg.get("local_daily") and Path(cfg["local_daily"]).exists():
            src = Path(cfg["local_daily"])
            dest = OUT_DIR / f"{cid}_daily01{src.suffix.lower()}"
            shutil.copy2(src, dest)
            rel = dest.relative_to(ROOT).as_posix()
            results[cid] = {
                "file": rel,
                "source": src.name,
                "size_kb": round(dest.stat().st_size / 1024, 1),
            }
            print(f"[OK] {cid:11s} -> {rel} ({results[cid]['size_kb']} KB, local {src.name})")
        else:
            print(f"[MISS] {cid}")

    manifest_path = OUT_DIR / "voices_m5.json"
    manifest_path.write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\nSaved {len(results)}/10 Daily 01 voices -> {manifest_path}")


if __name__ == "__main__":
    main()
