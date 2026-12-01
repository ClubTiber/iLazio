"""Merge the factual skeleton (data/build/base.json), the written content
(data/content/places-*.json, trips-*.json, events.json) and the photo credits
(tools/cache/images.json) into the files the website loads:

  data/site.json    places + trips + zones
  data/events.json  yearly events calendar

Usage: python3 tools/build.py
"""
import datetime, glob, json, os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)


def load(path, default=None):
    if not os.path.exists(path):
        return default
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def main():
    base = load(os.path.join(ROOT, "data", "build", "base.json"))
    images = load(os.path.join(HERE, "cache", "images.json"), {}) or {}
    pc, tc = {}, {}
    for f in sorted(glob.glob(os.path.join(ROOT, "data", "content", "places-*.json"))):
        pc.update(load(f))
    for f in sorted(glob.glob(os.path.join(ROOT, "data", "content", "trips-*.json"))):
        tc.update(load(f))

    places = []
    missing_p = []
    for p in base["places"]:
        c = pc.get(p["id"])
        o = p.get("orig") or {}
        if not c:
            missing_p.append(p["id"])
            c = {"priority": o.get("pri", "C"), "visit_h": o.get("visit_h", 2), "themes": [], "kids": 2, "effort": 2,
                 "cost": None, "free_u18": False, "train": False, "rain": False, "months": [], "booking": False,
                 "web": [], "text": {}, "verify": [], "sources": []}
        img = images.get(p["id"])
        if img:
            img = dict(img)
            big = os.path.join(ROOT, "assets", "img", p["id"] + ".jpg")
            small = os.path.join(ROOT, "assets", "img", p["id"] + "-s.jpg")
            if os.path.exists(big):
                img["src"] = f"assets/img/{p['id']}.jpg"
            if os.path.exists(small):
                img["small"] = f"assets/img/{p['id']}-s.jpg"
        places.append({
            "id": p["id"], "name": p["name"], "zone": p["zone"], "region": p["region"], "prov": p["prov"],
            "new": p["new"], "lat": p["lat"], "lon": p["lon"], "min": p["min"], "km": p["km"], "extras": p["extras"],
            "priority": c.get("priority"), "visit_h": c.get("visit_h"), "themes": c.get("themes", []),
            "kids": c.get("kids"), "effort": c.get("effort"), "cost": c.get("cost"), "free_u18": c.get("free_u18", False),
            "train": c.get("train", False), "rain": c.get("rain", False), "months": c.get("months", []),
            "booking": c.get("booking", False), "web": c.get("web", []), "text": c.get("text", {}),
            "verify": c.get("verify", []), "sources": c.get("sources", []),
            "img": None if not img else {k: img.get(k) for k in ("thumb", "src", "small", "page", "artist", "license", "license_url") if img.get(k)},
        })

    trips = []
    missing_t = []
    for t in base["trips"]:
        c = tc.get(t["id"])
        if not c:
            missing_t.append(t["id"])
            continue
        trips.append({
            "id": t["id"], "stops": t["stops"], "days": t["days"], "legs": t["legs"],
            "drive_min": t["drive_min"], "drive_km": t["drive_km"],
            "themes": c.get("themes", []), "kids": c.get("kids"), "effort": c.get("effort"), "cost": c.get("cost"),
            "months": c.get("months", []), "text": c.get("text", {}),
        })

    site = {
        "generated": datetime.date.today().isoformat(),
        "origin": base["origin"],
        "zones": base["zones"],
        "places": places,
        "trips": trips,
    }
    with open(os.path.join(ROOT, "data", "site.json"), "w", encoding="utf-8") as f:
        json.dump(site, f, ensure_ascii=False, separators=(",", ":"))
    ev = load(os.path.join(ROOT, "data", "content", "events.json"))
    if ev:
        with open(os.path.join(ROOT, "data", "events.json"), "w", encoding="utf-8") as f:
            json.dump(ev, f, ensure_ascii=False, separators=(",", ":"))
    print(f"site.json: {len(places)} places ({len(places) - len(missing_p)} with content), {len(trips)} trips; "
          f"photos: {sum(1 for p in places if p['img'])}")
    if missing_p:
        print("places without content:", len(missing_p))
    if missing_t:
        print("trips without content:", ", ".join(missing_t))


if __name__ == "__main__":
    main()
