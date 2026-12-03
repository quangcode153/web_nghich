import json
import urllib.parse
import urllib.request
from pathlib import Path

OUT_DIR = Path(r"d:\web_ạm\13-tech-phone-laptop-store\images")
OUT_DIR.mkdir(parents=True, exist_ok=True)

QUERIES = [
    ("hero-phone.jpg", ["iphone 15", "modern smartphone", "smartphone"]),
    ("hero-laptop.jpg", ["macbook pro", "laptop desk", "laptop computer"]),
    ("phone-1.jpg", ["iphone pro", "apple iphone", "iphone"]),
    ("phone-2.jpg", ["samsung galaxy ultra", "samsung galaxy"]),
    ("phone-3.jpg", ["google pixel", "android smartphone"]),
    ("phone-4.jpg", ["galaxy z fold", "foldable phone", "smartphone camera"]),
    ("laptop-1.jpg", ["macbook air", "macbook", "silver laptop"]),
    ("laptop-2.jpg", ["thinkpad laptop", "dell xps", "ultrabook"]),
    ("laptop-3.jpg", ["gaming laptop", "asus laptop", "laptop keyboard"]),
    ("acc-1.jpg", ["airpods", "wireless earbuds"]),
    ("acc-2.jpg", ["usb charger cable", "usb-c cable", "usb charger"]),
    ("acc-3.jpg", ["power bank", "portable charger"]),
    ("acc-4.jpg", ["phone case", "smartphone case", "mobile accessories"]),
]

HEADERS = {
    "User-Agent": "TechGalleryFetcher/1.1 (https://example.local; contact@example.local)"
}

seen_urls = set()

def search_wikimedia(query: str):
    q = urllib.parse.quote(query)
    url = (
        "https://commons.wikimedia.org/w/api.php"
        f"?action=query&generator=search&gsrnamespace=6&gsrsearch={q}"
        "&gsrlimit=20&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=1200&format=json"
    )
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    pages = list(data.get("query", {}).get("pages", {}).values())
    for p in pages:
        info = (p.get("imageinfo") or [{}])[0]
        mime = info.get("mime", "")
        thumb = info.get("thumburl") or info.get("url")
        width = info.get("width", 0)
        height = info.get("height", 0)
        if (
            mime in ("image/jpeg", "image/png", "image/webp")
            and thumb
            and thumb not in seen_urls
            and width >= 500
            and height >= 350
        ):
            seen_urls.add(thumb)
            return thumb
    return None

def main():
    saved = []
    missed = []
    for fname, candidates in QUERIES:
        out_path = OUT_DIR / fname
        if out_path.exists() and out_path.stat().st_size > 5000:
            saved.append(fname)
            print(f"[CACHED] {fname}")
            continue
        found_url = None
        for q in candidates:
            try:
                found_url = search_wikimedia(q)
                if found_url:
                    break
            except Exception:
                continue
        if not found_url:
            missed.append((fname, candidates))
            print(f"[MISS] {fname}")
            continue
        try:
            req = urllib.request.Request(found_url, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=25) as r:
                out_path.write_bytes(r.read())
            saved.append(fname)
            print(f"[OK] {fname} <- {found_url[:75]}...")
        except Exception as e:
            missed.append((fname, str(e)))
            print(f"[ERR] {fname}: {e}")
    print(f"Summary: saved={len(saved)}/{len(QUERIES)}, missed={missed}")

if __name__ == "__main__":
    main()
