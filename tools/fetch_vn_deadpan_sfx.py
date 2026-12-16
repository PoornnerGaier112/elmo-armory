#!/usr/bin/env python3
"""
Download 6 real-world deadpan / dramatic acting SFX into `assets/sfx/vn/`
(100% real recorded audio from Mixkit / Freesound / Wikimedia Commons — NEVER synthesized):
- glare_chill.mp3
- record_cut.mp3
- shock_boom.mp3
- awkward_cricket.mp3
- table_slap.mp3
- sweat_drop.mp3

Each file is trimmed cleanly to 0.4s - 2.2s, encoded to compact 96 kbps 44.1 kHz MP3
via `imageio_ffmpeg`, and verified > 3 KB with audible signal.

Usage:
  python tools/fetch_vn_deadpan_sfx.py
  python tools/fetch_vn_deadpan_sfx.py --skip-existing
  python tools/fetch_vn_deadpan_sfx.py --only record_cut,table_slap
"""

import argparse
import re
import shutil
import subprocess
import sys
import tempfile
import urllib.parse
from pathlib import Path
from typing import Any, Dict, List, Optional, Set, Tuple

import requests

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", line_buffering=True)

ROOT = Path(__file__).resolve().parent.parent
SFX_OUT_DIR = ROOT / "assets" / "sfx" / "vn"
MIN_FILE_BYTES = 3072

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 ElmoDeadpanSfx/1.0"
    ),
    "Accept-Language": "en-US,en;q=0.9",
}

COMMONS_API = "https://commons.wikimedia.org/w/api.php"
SESSION = requests.Session()
SESSION.headers.update(HEADERS)

DEADPAN_SFX_SPECS: List[Dict[str, Any]] = [
    {
        "key": "glare_chill",
        "filename": "glare_chill.mp3",
        "label": "Gió lạnh / áp suất thấp trầm gọn (lườm / sát khí)",
        "min_duration": 0.6,
        "max_duration": 2.0,
        "mixkit_pages": [
            "https://mixkit.co/free-sound-effects/wind/",
            "https://mixkit.co/free-sound-effects/horror/",
            "https://mixkit.co/free-sound-effects/cinematic/",
        ],
        "keywords": ["wind", "cold", "chill", "eerie", "dark", "ominous", "drone", "horror", "whoosh", "gust", "low"],
        "avoid": ["scream", "laugh", "music", "voice", "monster", "zombie", "chime", "bell", "rain"],
        "freesound_queries": [
            "cold wind chill short",
            "eerie dark wind whoosh",
            "ominous low pressure wind",
        ],
        "commons_queries": ["cold wind howl", "wind gust"],
    },
    {
        "key": "record_cut",
        "filename": "record_cut.mp3",
        "label": "Đĩa nhạc dừng rụp / cắt nhịp đột ngột (deadpan twist)",
        "min_duration": 0.4,
        "max_duration": 1.4,
        "mixkit_pages": [
            "https://mixkit.co/free-sound-effects/scratch/",
            "https://mixkit.co/free-sound-effects/dj/",
            "https://mixkit.co/free-sound-effects/vinyl/",
            "https://mixkit.co/free-sound-effects/comedy/",
        ],
        "keywords": ["record", "scratch", "vinyl", "turntable", "stop", "dj", "needle", "tape", "rewind"],
        "avoid": ["beat", "loop", "music", "song", "rap", "voice", "crowd", "laugh"],
        "freesound_queries": [
            "record scratch stop",
            "vinyl record stop",
            "turntable scratch short",
        ],
        "commons_queries": ["record scratch", "vinyl scratch"],
    },
    {
        "key": "shock_boom",
        "filename": "shock_boom.mp3",
        "label": "Tiếng trầm 'đùng' gọn điện ảnh (sốc / tiết lộ)",
        "min_duration": 0.6,
        "max_duration": 2.0,
        "mixkit_pages": [
            "https://mixkit.co/free-sound-effects/cinematic/",
            "https://mixkit.co/free-sound-effects/impact/",
            "https://mixkit.co/free-sound-effects/trailer/",
            "https://mixkit.co/free-sound-effects/hit/",
        ],
        "keywords": ["boom", "cinematic", "impact", "dramatic", "sub", "bass", "hit", "trailer", "deep", "thud"],
        "avoid": ["gun", "glass", "metal", "voice", "music", "laser", "explosion debris"],
        "freesound_queries": [
            "cinematic boom impact",
            "dramatic bass boom hit",
            "sub bass boom short",
        ],
        "commons_queries": ["bass drum boom", "timpani hit"],
    },
    {
        "key": "awkward_cricket",
        "filename": "awkward_cricket.mp3",
        "label": "Tiếng dế kêu ngắn 1.5–2s (im lặng ngượng ngùng)",
        "min_duration": 1.3,
        "max_duration": 2.1,
        "mixkit_pages": [
            "https://mixkit.co/free-sound-effects/crickets/",
            "https://mixkit.co/free-sound-effects/insect/",
            "https://mixkit.co/free-sound-effects/night/",
        ],
        "keywords": ["cricket", "crickets", "chirp", "chirping", "night", "insect"],
        "avoid": ["owl", "frog", "dog", "car", "music", "voice", "rain", "thunder", "bird"],
        "freesound_queries": [
            "awkward crickets chirp",
            "cricket chirping night",
            "single cricket chirp",
        ],
        "commons_queries": ["cricket chirp", "Gryllus campestris"],
    },
    {
        "key": "table_slap",
        "filename": "table_slap.mp3",
        "label": "Đập tay xuống bàn gỗ gọn chắc (phản đối / cãi nhau)",
        "min_duration": 0.4,
        "max_duration": 1.2,
        "mixkit_pages": [
            "https://mixkit.co/free-sound-effects/slap/",
            "https://mixkit.co/free-sound-effects/wood/",
            "https://mixkit.co/free-sound-effects/hit/",
            "https://mixkit.co/free-sound-effects/impact/",
        ],
        "keywords": ["table", "desk", "slap", "slam", "wood", "bang", "hand", "smack", "knock", "thump"],
        "avoid": ["door", "face", "punch", "scream", "voice", "music", "glass", "metal"],
        "freesound_queries": [
            "hand slap table wood",
            "slam hand on desk",
            "wooden table slam",
        ],
        "commons_queries": ["wood slap", "table knock bang"],
    },
    {
        "key": "sweat_drop",
        "filename": "sweat_drop.mp3",
        "label": "Tiếng tuột hơi / trượt nhẹ ngắn (chột dạ rụt người)",
        "min_duration": 0.4,
        "max_duration": 1.3,
        "mixkit_pages": [
            "https://mixkit.co/free-sound-effects/cartoon/",
            "https://mixkit.co/free-sound-effects/comedy/",
            "https://mixkit.co/free-sound-effects/whoosh/",
            "https://mixkit.co/free-sound-effects/air/",
        ],
        "keywords": ["slide", "slip", "deflate", "whistle", "down", "fall", "drop", "sigh", "air", "puff", "swoosh", "cartoon"],
        "avoid": ["laugh", "crowd", "applause", "music", "voice", "horn", "boing", "scream"],
        "freesound_queries": [
            "cartoon slip slide down",
            "slide whistle down short",
            "deflate air puff short",
        ],
        "commons_queries": ["slide whistle", "air hiss puff"],
    },
]


def get_ffmpeg_bin() -> str:
    found = shutil.which("ffmpeg")
    if found:
        return found
    import imageio_ffmpeg  # type: ignore

    exe = imageio_ffmpeg.get_ffmpeg_exe()
    if not exe or not Path(exe).exists():
        raise RuntimeError("ffmpeg binary not found")
    return exe


def http_get_text(url: str, timeout: int = 18) -> Optional[str]:
    try:
        r = SESSION.get(url, timeout=timeout, allow_redirects=True)
        if r.status_code == 200:
            return r.text
    except Exception:
        pass
    return None


def http_get_json(url: str, params: Dict[str, Any], timeout: int = 18) -> Optional[Dict[str, Any]]:
    try:
        r = SESSION.get(url, params=params, timeout=timeout)
        if r.status_code == 200:
            return r.json()
    except Exception:
        pass
    return None


def http_get_bytes(url: str, timeout: int = 25) -> Optional[bytes]:
    try:
        r = SESSION.get(url, timeout=timeout, allow_redirects=True)
        if r.status_code == 200 and r.content:
            return r.content
    except Exception:
        pass
    return None


def probe_audio_stats(ffmpeg_bin: str, audio_path: Path) -> Tuple[float, float]:
    """Return `(duration_sec, mean_volume_db)` via ffmpeg volumedetect."""
    cmd = [
        ffmpeg_bin,
        "-hide_banner",
        "-i",
        str(audio_path),
        "-af",
        "volumedetect",
        "-f",
        "null",
        "-",
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, timeout=25)
    stderr = proc.stderr or ""
    dur = 0.0
    m_dur = re.search(r"Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)", stderr)
    if m_dur:
        dur = int(m_dur.group(1)) * 3600 + int(m_dur.group(2)) * 60 + float(m_dur.group(3))
    mean_db = -91.0
    m_vol = re.search(r"mean_volume:\s*(-?\d+(?:\.\d+)?)\s*dB", stderr)
    if m_vol:
        mean_db = float(m_vol.group(1))
    return dur, mean_db


def find_mixkit_candidates(
    pages: List[str],
    keywords: List[str],
    avoid: List[str],
    used_urls: Set[str],
) -> List[Tuple[int, str, str]]:
    found: List[Tuple[int, str, str]] = []
    seen_local: Set[str] = set()
    kws = [k.lower() for k in keywords]
    avoids = [a.lower() for a in avoid]

    for page_url in pages:
        body = http_get_text(page_url)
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
    return found[:10]


def find_freesound_candidates(
    queries: List[str],
    keywords: List[str],
    avoid: List[str],
    used_urls: Set[str],
) -> List[Tuple[int, str, str]]:
    found: List[Tuple[int, str, str]] = []
    seen_local: Set[str] = set()
    kws = [k.lower() for k in keywords]
    avoids = [a.lower() for a in avoid]

    for q in queries:
        qs = urllib.parse.urlencode({"q": q, "f": "duration:[0.3 TO 8.0]"})
        body = http_get_text(f"https://freesound.org/search/?{qs}")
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
            ctx = body[max(0, m.start() - 450) : min(len(body), m.end() + 450)].lower()
            ctx_clean = re.sub(r"<[^>]+>", " ", ctx)
            score = 12 + (8 if "-hq.mp3" in mp3_url.lower() else 0)
            for kw in kws:
                if kw in ctx_clean:
                    score += 16
            for bad in avoids:
                if bad in ctx_clean:
                    score -= 20
            if score > 0:
                found.append((score, f"freesound:{m.group(1)}", mp3_url))

    found.sort(key=lambda x: -x[0])
    return found[:10]


def find_commons_candidates(queries: List[str], used_urls: Set[str]) -> List[Tuple[int, str, str]]:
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
            found.append((12, f"commons:{title}", u))
    return found[:6]


def process_and_save_mp3(
    raw_bytes: bytes,
    src_ext: str,
    dst_path: Path,
    min_dur: float,
    max_dur: float,
    ffmpeg_bin: str,
) -> Tuple[int, float, float]:
    """Trim leading silence, cap duration to max_dur with smooth tail fade, encode 96 kbps MP3."""
    dst_path.parent.mkdir(parents=True, exist_ok=True)
    tmp_out = dst_path.with_name(f"{dst_path.stem}.tmp.mp3")

    with tempfile.TemporaryDirectory() as td:
        in_file = Path(td) / f"in{src_ext or '.mp3'}"
        in_file.write_bytes(raw_bytes)

        # Strip leading silence cleanly first into intermediate wav so duration is accurate
        trimmed_wav = Path(td) / "trimmed.wav"
        p1 = subprocess.run(
            [
                ffmpeg_bin,
                "-y",
                "-hide_banner",
                "-loglevel",
                "error",
                "-i",
                str(in_file),
                "-vn",
                "-af",
                "silenceremove=start_periods=1:start_duration=0:start_threshold=-42dB",
                "-t",
                f"{max_dur:.2f}",
                str(trimmed_wav),
            ],
            capture_output=True,
            text=True,
            timeout=25,
        )
        src_for_encode = trimmed_wav if (p1.returncode == 0 and trimmed_wav.exists() and trimmed_wav.stat().st_size > 4000) else in_file
        dur, mean_db = probe_audio_stats(ffmpeg_bin, src_for_encode)
        if dur < min_dur:
            # Retry without leading silence removal if clip was already short
            src_for_encode = in_file
            dur, mean_db = probe_audio_stats(ffmpeg_bin, src_for_encode)
        if dur < min_dur or mean_db < -48.0:
            raise ValueError(f"Audio too short or silent (dur={dur:.2f}s, mean={mean_db:.1f} dB)")

        final_dur = min(dur, max_dur)
        fade_len = min(0.14, max(0.05, final_dur * 0.12))
        fade_start = max(0.0, final_dur - fade_len)
        af = f"afade=t=out:st={fade_start:.3f}:d={fade_len:.3f}"

        p2 = subprocess.run(
            [
                ffmpeg_bin,
                "-y",
                "-hide_banner",
                "-loglevel",
                "error",
                "-i",
                str(src_for_encode),
                "-t",
                f"{final_dur:.3f}",
                "-vn",
                "-ar",
                "44100",
                "-ac",
                "2",
                "-b:a",
                "96k",
                "-af",
                af,
                "-f",
                "mp3",
                str(tmp_out),
            ],
            capture_output=True,
            text=True,
            timeout=25,
        )
        if p2.returncode != 0 or not tmp_out.exists():
            tmp_out.unlink(missing_ok=True)
            raise RuntimeError(f"ffmpeg encode failed: {p2.stderr.strip()}")

    size = tmp_out.stat().st_size
    if size <= MIN_FILE_BYTES:
        tmp_out.unlink(missing_ok=True)
        raise ValueError(f"Output MP3 too small ({size} bytes <= {MIN_FILE_BYTES})")

    out_dur, out_db = probe_audio_stats(ffmpeg_bin, tmp_out)
    if out_dur < 0.35 or out_dur > 2.35 or out_db < -48.0:
        tmp_out.unlink(missing_ok=True)
        raise ValueError(f"Encoded MP3 failed QA (dur={out_dur:.2f}s, mean={out_db:.1f} dB)")

    tmp_out.replace(dst_path)
    return size, out_dur, out_db


def main() -> None:
    parser = argparse.ArgumentParser(description="Download 6 real deadpan acting SFX into assets/sfx/vn/.")
    parser.add_argument("--skip-existing", action="store_true", help="Skip existing valid MP3 files (> 3 KB).")
    parser.add_argument("--only", type=str, default="", help="Optional comma-separated keys to fetch.")
    args = parser.parse_args()

    only_set = {k.strip().lower() for k in args.only.split(",") if k.strip()}
    ffmpeg_bin = get_ffmpeg_bin()
    print(f"[info] ffmpeg: {ffmpeg_bin}")

    used_urls: Set[str] = set()
    ok_count = 0
    miss_keys: List[str] = []

    for spec in DEADPAN_SFX_SPECS:
        key = spec["key"]
        if only_set and key not in only_set:
            continue
        dst_path = SFX_OUT_DIR / spec["filename"]
        rel_dst = dst_path.relative_to(ROOT).as_posix()

        if args.skip_existing and dst_path.exists() and dst_path.stat().st_size > MIN_FILE_BYTES:
            dur, mean_db = probe_audio_stats(ffmpeg_bin, dst_path)
            kb = dst_path.stat().st_size / 1024.0
            print(f"[SKIP] {key:18s} -> {rel_dst} ({kb:.1f} KB, {dur:.2f}s, {mean_db:.1f} dB)")
            ok_count += 1
            continue

        candidates: List[Tuple[int, str, str]] = []
        # Freesound first for super specific deadpan Foley (record scratch, table slap, cricket, etc.),
        # paired with Mixkit and Wikimedia Commons
        candidates.extend(
            find_freesound_candidates(spec["freesound_queries"], spec["keywords"], spec["avoid"], used_urls)
        )
        candidates.extend(
            find_mixkit_candidates(spec["mixkit_pages"], spec["keywords"], spec["avoid"], used_urls)
        )
        candidates.extend(find_commons_candidates(spec["commons_queries"], used_urls))

        saved = False
        for _, src_label, url in candidates:
            if url in used_urls:
                continue
            raw = http_get_bytes(url)
            if not raw or len(raw) < 2048:
                continue
            ext = Path(urllib.parse.urlparse(url).path).suffix.lower() or ".mp3"
            try:
                size, dur, mean_db = process_and_save_mp3(
                    raw,
                    ext,
                    dst_path,
                    min_dur=float(spec["min_duration"]),
                    max_dur=float(spec["max_duration"]),
                    ffmpeg_bin=ffmpeg_bin,
                )
                used_urls.add(url)
                kb = size / 1024.0
                print(f"[OK]   {key:18s} -> {rel_dst} ({kb:.1f} KB, {dur:.2f}s, {mean_db:.1f} dB) <= {src_label}")
                ok_count += 1
                saved = True
                break
            except Exception as exc:
                print(f"  [warn] {key} candidate rejected ({src_label}): {exc}")

        if not saved:
            print(f"[MISS] {key:18s} -> {rel_dst}")
            miss_keys.append(key)

    total = len(only_set) if only_set else len(DEADPAN_SFX_SPECS)
    print(f"\n[DONE] Deadpan SFX ready: {ok_count}/{total} (missing={len(miss_keys)})")
    if miss_keys:
        print("Missing:", ", ".join(miss_keys))
        sys.exit(1)


if __name__ == "__main__":
    main()
