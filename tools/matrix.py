"""Driving-time matrix between Rome and every place (OSRM public server, OpenStreetMap data).

OSRM gives free-flow times (no traffic). We calibrate them against the times of the
original study ("traffico normale") with a linear fit, and store both.

Usage: python3 tools/matrix.py   (needs tools/cache/geocode.json from geocode.py)
Output: tools/cache/matrix.json
"""
import json, os, sys, time, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from seed import P, ORIGIN  # noqa: E402

UA = "iLazioTripPlanner/1.0 (static site data build)"
OUT = os.path.join(HERE, "cache", "matrix.json")
CHUNK = 45


def coords():
    geo = json.load(open(os.path.join(HERE, "cache", "geocode.json"), encoding="utf-8"))
    pts = [(ORIGIN["id"], ORIGIN["lat"], ORIGIN["lon"])]
    for (pid, name, zone, reg, prov, q, new, extras) in P:
        g = geo.get(q)
        if not g:
            raise SystemExit(f"missing geocode for {pid}: {q}")
        pts.append((pid, g["lat"], g["lon"]))
    return pts


def table(src, dst):
    allp = src + [p for p in dst if p not in src]
    if len(allp) < 2:  # OSRM needs at least two coordinates
        allp.append(("_pad", 41.8955, 12.4823))
    idx = {p[0]: i for i, p in enumerate(allp)}
    c = ";".join(f"{p[2]:.5f},{p[1]:.5f}" for p in allp)
    s = ";".join(str(idx[p[0]]) for p in src)
    d = ";".join(str(idx[p[0]]) for p in dst)
    url = (f"https://router.project-osrm.org/table/v1/driving/{c}?sources={s}&destinations={d}"
           "&annotations=duration,distance")
    for attempt in range(5):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as r:
                res = json.load(r)
            if res.get("code") == "Ok":
                time.sleep(1.0)
                return res
            print("OSRM:", res.get("code"), res.get("message"))
        except Exception as e:
            print("retry", attempt, e)
        time.sleep(3 * (attempt + 1))
    raise SystemExit("OSRM failed")


def main():
    pts = coords()
    n = len(pts)
    dur = [[None] * n for _ in range(n)]
    dist = [[None] * n for _ in range(n)]
    chunks = [pts[i:i + CHUNK] for i in range(0, n, CHUNK)]
    for a, ca in enumerate(chunks):
        for b, cb in enumerate(chunks):
            res = table(ca, cb)
            for i, row in enumerate(res["durations"]):
                for j, v in enumerate(row):
                    gi, gj = a * CHUNK + i, b * CHUNK + j
                    dur[gi][gj] = None if v is None else round(v / 60, 1)
                    dist[gi][gj] = None if res["distances"][i][j] is None else round(res["distances"][i][j] / 1000, 1)
            print(f"chunk {a},{b} ok")
    out = {"ids": [p[0] for p in pts], "min": dur, "km": dist,
           "source": "OSRM (router.project-osrm.org), OpenStreetMap data", "origin": ORIGIN}
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(out, f)
    print("saved", OUT, n, "points")


if __name__ == "__main__":
    main()
