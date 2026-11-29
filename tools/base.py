"""Write data/build/base.json: verified coordinates + drive times for every place and
the drive legs of every curated trip. This is the factual skeleton the content
(texts, tags) is attached to.

Usage: python3 tools/base.py
"""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from seed import P, ZONES, ORIGIN  # noqa: E402
from trips_seed import TRIPS, BATCH_ZONES  # noqa: E402


def r5(x):
    return int(5 * round(x / 5.0))


def main():
    geo = json.load(open(os.path.join(HERE, "cache", "geocode.json"), encoding="utf-8"))
    mx = json.load(open(os.path.join(HERE, "cache", "matrix.json"), encoding="utf-8"))
    idx = {pid: i for i, pid in enumerate(mx["ids"])}
    orig = {p["id"]: p for p in json.load(open(os.path.join(ROOT, "data", "src", "pueblos.json"), encoding="utf-8"))["pueblos"]}
    alias = {"mazzano": "mazzano-nepi", "marino": "genzano", "velletri": "genzano", "nepi": "mazzano-nepi"}

    places = []
    for (pid, name, zone, region, prov, q, new, extras) in P:
        g = geo[q]
        i = idx[pid]
        o = orig.get(alias.get(pid, pid))
        places.append({
            "id": pid, "name": name, "zone": zone, "region": region, "prov": prov, "new": new,
            "lat": g["lat"], "lon": g["lon"],
            "min": r5(mx["min"][0][i]), "km": round(mx["km"][0][i]),
            "extras": [{"name": en, "lat": geo[eq]["lat"], "lon": geo[eq]["lon"]} for (en, eq) in extras if geo.get(eq)],
            "orig": None if not o else {"n": o["n"], "pri": o["pri"], "visit_h": o["visH"], "min": o["min"], "km": o["kmN"]},
        })

    def leg(a, b):
        return {"min": r5(mx["min"][idx[a]][idx[b]]), "km": round(mx["km"][idx[a]][idx[b]])}

    trips = []
    for (tid, batch, stops, days) in TRIPS:
        seq = ["roma"] + stops + ["roma"]
        legs = [dict(leg(a, b), **{"from": a, "to": b}) for a, b in zip(seq, seq[1:])]
        trips.append({"id": tid, "batch": batch, "stops": stops, "days": days, "legs": legs,
                      "drive_min": sum(l["min"] for l in legs), "drive_km": sum(l["km"] for l in legs)})

    out = {
        "origin": ORIGIN,
        "zones": [{"id": z, "name": {"it": it, "en": en, "es": es}} for (z, it, en, es) in ZONES],
        "batches": BATCH_ZONES,
        "places": places,
        "trips": trips,
        "method": "Coordinates: OpenStreetMap/Nominatim. Drive times: OSRM (OpenStreetMap), rounded to 5 min.",
    }
    os.makedirs(os.path.join(ROOT, "data", "build"), exist_ok=True)
    with open(os.path.join(ROOT, "data", "build", "base.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)

    # compact matrix for the in-browser trip composer (minutes, km as ints)
    ids = mx["ids"]
    with open(os.path.join(ROOT, "data", "matrix.json"), "w", encoding="utf-8") as f:
        json.dump({"ids": ids,
                   "min": [[None if v is None else round(v) for v in row] for row in mx["min"]],
                   "km": [[None if v is None else round(v) for v in row] for row in mx["km"]]},
                  f, separators=(",", ":"))
    print(len(places), "places,", len(trips), "trips")
    for t in trips:
        print(f"  {t['id']:22s} {t['days']}d drive {t['drive_min']//60}h{t['drive_min']%60:02d}  " +
              " | ".join(f"{l['from']}→{l['to']} {l['min']}′" for l in t["legs"]))


if __name__ == "__main__":
    main()
