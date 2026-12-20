"""
Bohlam Studio - asset pipeline.

Reads the original material from the parent folder (../images, ../videos)
and produces web-optimised, slug-named assets inside ./assets:

  assets/photos/sm/NN.webp   480w  (grid, 1x)
  assets/photos/md/NN.webp   960w  (grid 2x / reel)
  assets/photos/lg/NN.webp  2000w  (lightbox)
  assets/posters/<slug>.webp
  assets/videos/<slug>.mp4          (remuxed with +faststart, no re-encode)
  assets/previews/<slug>.mp4        (4s silent 480p loop for hover previews)
  assets/profile.webp
  js/photos.generated.js            (dimensions + tiny blur placeholders)

Run from the bohlam-studio folder:  python tools/build_assets.py
Re-running is safe; existing outputs are skipped unless --force is given.
"""
import base64
import io
import json
import shutil
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT.parent
FORCE = "--force" in sys.argv

PHOTO_COUNT = 59
SIZES = {"sm": (480, 70), "md": (960, 74), "lg": (2000, 80)}

VIDEOS = {
    "ppg-after-movie": "AFTER MOVIE Pembukaan Pembelajaran Pendidikan Profesi Guru (PPG)",
    "wisuda-137": "AFTER MOVIE WISUDA KE-137 DAY 1 SESI 1  UIN SYARIF HIDAYATULLAH JAKARTA",
    "ararinda": "Ararinda.",
    "heaven-sent": "Areeai - Heaven Sent (Official Lyric Video)",
    "chocodrink-2": "Chocodrink 2",
    "chocodrink-1": "chocodrink 1",
    "comprro": "Comprro",
    "film-pendek": "FILM PENDEKMOHAMAD SYAFIQ SATRIOMUHAMMAD ILHAM F.FSMAN 78 JAKARTAJAKARTA BARATDKI JAKARTA",
    "numb": "Numb",
    "podcast-ceritamahasiswa": "Podcast CeritaMahasiswa _ Dakwah Ala Gen Z di Media Sosial",
    "ramadhan-after-movie": "RAMADHAN SERIES 2025 AFTER MOVIE",
    "fun-run-2025": "Semarak Dies Natalis ke-68, UIN Jakarta Gelar Fun Run 2025",
    "ramadhan-teaser": "TEASER RAMADHAN SERIES 2025 ",
    "wisuda-138-teaser": "Teaser grad si 138",
    "wisuda-139-teaser": "teaser grad 139 6",
}


def out(*parts):
    p = ROOT.joinpath(*parts)
    p.parent.mkdir(parents=True, exist_ok=True)
    return p


def process_photo(i):
    src = SRC / "images" / "portfolio" / f"photo ({i}).webp"
    nn = f"{i:02d}"
    with Image.open(src) as im:
        im = im.convert("RGB")
        w, h = im.size
        for key, (target_w, q) in SIZES.items():
            dst = out("assets", "photos", key, f"{nn}.webp")
            if dst.exists() and not FORCE:
                continue
            tw = min(target_w, w)
            th = round(h * tw / w)
            im.resize((tw, th), Image.LANCZOS).save(dst, "WEBP", quality=q, method=6)
        tiny = im.resize((16, max(1, round(16 * h / w))), Image.BILINEAR)
        buf = io.BytesIO()
        tiny.save(buf, "WEBP", quality=40)
        blur = "data:image/webp;base64," + base64.b64encode(buf.getvalue()).decode()
    return {"id": i, "w": w, "h": h, "blur": blur}


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def duration(path):
    r = run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
             "-of", "default=nw=1:nk=1", str(path)])
    try:
        return float(r.stdout.strip())
    except ValueError:
        return 20.0


def process_video(slug, name):
    src = SRC / "videos" / f"{name}.mp4"
    poster_dst = out("assets", "posters", f"{slug}.webp")
    if FORCE or not poster_dst.exists() or poster_dst.stat().st_size < 20_000:
        # Pull a sharp, representative frame instead of the old low-bitrate poster.
        frame = poster_dst.with_suffix(".png")
        start = max(0.0, duration(src) * 0.22)
        run(["ffmpeg", "-y", "-v", "error", "-ss", f"{start:.2f}", "-i", str(src),
             "-vf", "thumbnail=48,scale=1280:-2", "-frames:v", "1", str(frame)])
        if frame.exists():
            with Image.open(frame) as im:
                im.convert("RGB").save(poster_dst, "WEBP", quality=78, method=6)
            frame.unlink()
        else:
            fallback = SRC / "videos" / "posters" / f"{name}.webp"
            if fallback.exists():
                shutil.copyfile(fallback, poster_dst)

    full = out("assets", "videos", f"{slug}.mp4")
    if FORCE or not full.exists():
        r = run(["ffmpeg", "-y", "-v", "error", "-i", str(src), "-c", "copy",
                 "-movflags", "+faststart", str(full)])
        if r.returncode != 0:
            shutil.copyfile(src, full)

    prev = out("assets", "previews", f"{slug}.mp4")
    if FORCE or not prev.exists():
        start = max(0.0, duration(src) * 0.3)
        run(["ffmpeg", "-y", "-v", "error", "-ss", f"{start:.2f}", "-i", str(src),
             "-t", "4", "-an", "-vf", "scale=480:-2,fps=24",
             "-c:v", "libx264", "-preset", "slow", "-crf", "31",
             "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(prev)])
    return slug


def main():
    with ThreadPoolExecutor(max_workers=6) as pool:
        photos = list(pool.map(process_photo, range(1, PHOTO_COUNT + 1)))
    js = "/* Generated by tools/build_assets.py - do not edit by hand. */\n"
    js += "window.PHOTO_META = " + json.dumps(photos, separators=(",", ":")) + ";\n"
    out("js", "photos.generated.js").write_text(js, encoding="utf-8")
    print(f"photos: {len(photos)} processed")

    shutil.copyfile(SRC / "images" / "optimized" / "profile.webp", out("assets", "profile.webp"))

    with ThreadPoolExecutor(max_workers=3) as pool:
        done = list(pool.map(lambda kv: process_video(*kv), VIDEOS.items()))
    print(f"videos: {len(done)} processed")


if __name__ == "__main__":
    main()
