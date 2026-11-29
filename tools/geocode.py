"""Geocode every place in seed.py with Nominatim (OpenStreetMap) and compare
with the coordinates of the original study. Results cached in tools/cache/geocode.json.

Usage: python3 tools/geocode.py
"""
import json, math, os, sys, time, urllib.parse, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from seed import P  # noqa: E402

CACHE = os.path.join(HERE, "cache", "geocode.json")
UA = "iLazioTripPlanner/1.0 (static site data build)"


def load_cache():
    if os.path.exists(CACHE):
        with open(CACHE, encoding="utf-8") as f:
            return json.load(f)
    return {}


def save_cache(c):
    os.makedirs(os.path.dirname(CACHE), exist_ok=True)
    with open(CACHE, "w", encoding="utf-8") as f:
        json.dump(c, f, ensure_ascii=False, indent=1)


def nominatim(q):
    url = "https://nominatim.openstreetmap.org/search?" + urllib.parse.urlencode(
        {"q": q, "format": "jsonv2", "limit": 1, "countrycodes": "it", "accept-language": "it"})
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as r:
        res = json.load(r)
    time.sleep(1.1)
    if not res:
        return None
    x = res[0]
    return {"lat": round(float(x["lat"]), 5), "lon": round(float(x["lon"]), 5),
            "display": x.get("display_name"), "type": x.get("type"), "cat": x.get("category")}


def haversine(a, b):
    R = 6371.0
    la1, lo1, la2, lo2 = map(math.radians, (a[0], a[1], b[0], b[1]))
    d = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 2 * R * math.asin(math.sqrt(d))


def main():
    cache = load_cache()
    queries = []
    for (pid, name, zone, reg, prov, q, new, extras) in P:
        queries.append(q)
        for (_, eq) in extras:
            queries.append(eq)
    for q in queries:
        if q in cache:
            continue
        try:
            cache[q] = nominatim(q)
        except Exception as e:  # keep going, report later
            print("ERR", q, e)
            cache[q] = None
        save_cache(cache)
        print("ok" if cache[q] else "--", q)
    save_cache(cache)
    missing = [q for q in queries if not cache.get(q)]
    print("missing:", missing)

    orig = {p["id"]: p for p in json.load(open(os.path.join(HERE, "..", "data", "src", "pueblos.json")))["pueblos"]}
    alias = {"mazzano": "mazzano-nepi"}
    print("\nDistance original vs OSM (km) > 1.5:")
    for (pid, name, *_rest) in P:
        o = orig.get(alias.get(pid, pid))
        g = cache.get(_rest[3])
        if o and g:
            d = haversine((o["lat"], o["lon"]), (g["lat"], g["lon"]))
            if d > 1.5:
                print(f"  {pid:18s} {d:6.1f} km  orig=({o['lat']},{o['lon']}) osm=({g['lat']},{g['lon']}) {g['display'][:70]}")


if __name__ == "__main__":
    main()
