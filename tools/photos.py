"""Download the chosen Wikimedia Commons photos once and self-host them
(assets/img/<id>.jpg, 1000 px wide + assets/img/<id>-s.jpg, 520 px wide).
Avoids hotlinking limits (HTTP 429) and makes pages faster. Author and licence
stay in tools/cache/images.json and are shown on every place page.

Usage: python3 tools/photos.py
"""
import io, json, os, re, sys, time, urllib.error, urllib.request

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, "assets", "img")
UA = "iLazioTripPlanner/1.0 (static site data build)"
SIZES = (("", 1000, 74), ("-s", 520, 72))


def fetch(url, tries=7):
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as r:
                if not r.headers.get("Content-Type", "").startswith("image/"):
                    raise RuntimeError("not an image")
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code in (429, 503):
                time.sleep(8 * (i + 1))
                continue
            raise
    raise RuntimeError("rate limited")


def main():
    os.makedirs(OUT, exist_ok=True)
    imgs = json.load(open(os.path.join(HERE, "cache", "images.json"), encoding="utf-8"))
    failed = []
    for pid, img in imgs.items():
        if not img:
            continue
        if all(os.path.exists(os.path.join(OUT, f"{pid}{suf}.jpg")) for suf, _, _ in SIZES):
            continue
        url = img["thumb"].split("?")[0].replace("//upload.wikimedia.org/", "//thumb.wikimedia.org/")
        candidates = [url]
        if "/thumb/" not in url:   # original file (smaller than 960 px): ask the thumbnail service instead
            m = re.match(r"https://thumb\.wikimedia\.org/wikipedia/commons/(\w/\w\w)/(.+)$", url)
            if m:
                candidates = [f"https://thumb.wikimedia.org/wikipedia/commons/thumb/{m.group(1)}/{m.group(2)}/{w}px-{m.group(2)}" for w in (500, 330)]
        raw = None
        for c in candidates:
            try:
                raw = fetch(c, tries=3)
                break
            except Exception as e:
                print("..", pid, c[-60:], e)
        if raw is None:
            failed.append(pid)
            print("--", pid)
            continue
        im = Image.open(io.BytesIO(raw))
        im = im.convert("RGB")
        for suf, w, q in SIZES:
            x = im.copy()
            if x.width > w:
                x = x.resize((w, round(x.height * w / x.width)), Image.LANCZOS)
            x.save(os.path.join(OUT, f"{pid}{suf}.jpg"), "JPEG", quality=q, optimize=True, progressive=True)
        print("ok", pid, im.size)
        time.sleep(2.5)
    print("failed:", failed)


if __name__ == "__main__":
    main()
