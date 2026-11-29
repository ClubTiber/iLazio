"""Validate content files against data/build/base.json and the schema in CONTENT_SCHEMA.md.

Usage:
  python3 tools/validate.py                 # all files in data/content
  python3 tools/validate.py 3               # only places-3.json / trips-3.json
"""
import glob, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
THEMES = {"history", "medieval", "roman", "etruscan", "faith", "castle", "art", "garden", "nature", "hike",
          "lake", "sea", "waterfall", "underground", "panorama", "food", "snow", "village"}
LANGS = ("it", "en", "es")
P_TXT = {"tagline": str, "summary": str, "see": list, "kids": str, "tips": list, "food": str, "verdict": str}
T_TXT = {"title": str, "pitch": str, "plan": list, "kids": str, "lunch": str, "rain": str, "notes": list}


def err(errs, where, msg):
    errs.append(f"{where}: {msg}")


def check_text(errs, where, text, spec):
    if not isinstance(text, dict):
        return err(errs, where, "text missing")
    for lang in LANGS:
        t = text.get(lang)
        if not isinstance(t, dict):
            err(errs, where, f"text.{lang} missing")
            continue
        for k, typ in spec.items():
            v = t.get(k)
            if not isinstance(v, typ):
                err(errs, where, f"text.{lang}.{k} missing or not {typ.__name__}")
            elif typ is str and not v.strip():
                err(errs, where, f"text.{lang}.{k} empty")
            elif typ is list and k in ("see", "plan") and len(v) < 2:
                err(errs, where, f"text.{lang}.{k} too short")
        if isinstance(t.get("tagline"), str) and len(t["tagline"]) > 110:
            err(errs, where, f"text.{lang}.tagline too long ({len(t['tagline'])})")
        if isinstance(t.get("title"), str) and len(t["title"]) > 90:
            err(errs, where, f"text.{lang}.title too long ({len(t['title'])})")
        if k == "plan":
            pass
    # same number of list items across languages
    for k, typ in spec.items():
        if typ is list:
            lens = {lang: len(text.get(lang, {}).get(k, []) or []) for lang in LANGS}
            if len(set(lens.values())) > 1:
                err(errs, where, f"{k} has different lengths across languages {lens}")


def main():
    base = json.load(open(os.path.join(ROOT, "data", "build", "base.json"), encoding="utf-8"))
    pids = {p["id"]: p for p in base["places"]}
    tids = {t["id"]: t for t in base["trips"]}
    only = sys.argv[1] if len(sys.argv) > 1 else "*"
    errs = []
    seen_p, seen_t = set(), set()
    for f in sorted(glob.glob(os.path.join(ROOT, "data", "content", f"places-{only}.json"))):
        data = json.load(open(f, encoding="utf-8"))
        for pid, p in data.items():
            w = f"{os.path.basename(f)}:{pid}"
            if pid not in pids:
                err(errs, w, "unknown place id")
                continue
            seen_p.add(pid)
            if p.get("priority") not in ("A", "B", "C"):
                err(errs, w, "priority must be A/B/C")
            if not isinstance(p.get("visit_h"), (int, float)):
                err(errs, w, "visit_h must be a number")
            th = p.get("themes") or []
            bad = [t for t in th if t not in THEMES]
            if bad or not (1 <= len(th) <= 6):
                err(errs, w, f"themes invalid {bad or th}")
            for k in ("kids", "effort"):
                if p.get(k) not in (1, 2, 3):
                    err(errs, w, f"{k} must be 1/2/3")
            if p.get("cost") is not None and not isinstance(p.get("cost"), (int, float)):
                err(errs, w, "cost must be number or null")
            for k in ("free_u18", "train", "rain", "booking"):
                if not isinstance(p.get(k), bool):
                    err(errs, w, f"{k} must be boolean")
            m = p.get("months")
            if not isinstance(m, list) or not m or any(x not in range(1, 13) for x in m):
                err(errs, w, "months must be list of 1..12")
            if not isinstance(p.get("web"), list) or any(not str(u).startswith("http") for u in p.get("web", [])):
                err(errs, w, "web must be list of urls")
            check_text(errs, w, p.get("text"), P_TXT)
            for v in p.get("verify", []):
                if not all(isinstance(v.get(l), str) and v.get(l) for l in LANGS):
                    err(errs, w, "verify item needs it/en/es")
    for f in sorted(glob.glob(os.path.join(ROOT, "data", "content", f"trips-{only}.json"))):
        data = json.load(open(f, encoding="utf-8"))
        for tid, t in data.items():
            w = f"{os.path.basename(f)}:{tid}"
            if tid not in tids:
                err(errs, w, "unknown trip id")
                continue
            seen_t.add(tid)
            if t.get("stops") != tids[tid]["stops"]:
                err(errs, w, f"stops must be exactly {tids[tid]['stops']}")
            if t.get("days") != tids[tid]["days"]:
                err(errs, w, f"days must be {tids[tid]['days']}")
            th = t.get("themes") or []
            if any(x not in THEMES for x in th) or not th:
                err(errs, w, f"themes invalid {th}")
            for k in ("kids", "effort"):
                if t.get(k) not in (1, 2, 3):
                    err(errs, w, f"{k} must be 1/2/3")
            m = t.get("months")
            if not isinstance(m, list) or not m or any(x not in range(1, 13) for x in m):
                err(errs, w, "months must be list of 1..12")
            check_text(errs, w, t.get("text"), T_TXT)
            for lang in LANGS:
                for step in (t.get("text", {}).get(lang, {}).get("plan") or []):
                    if not (isinstance(step, dict) and step.get("t") and step.get("d")):
                        err(errs, w, f"plan step in {lang} needs t and d")
                        break
    if only == "*":
        miss_p = sorted(set(pids) - seen_p)
        miss_t = sorted(set(tids) - seen_t)
        if miss_p:
            errs.append(f"places without content ({len(miss_p)}): {', '.join(miss_p)}")
        if miss_t:
            errs.append(f"trips without content ({len(miss_t)}): {', '.join(miss_t)}")
    else:
        b = int(only)
        zones = base["batches"][str(b)] if str(b) in base["batches"] else base["batches"][b]
        want_p = {p["id"] for p in base["places"] if p["zone"] in zones}
        want_t = {t["id"] for t in base["trips"] if t["batch"] == b}
        if want_p - seen_p:
            errs.append(f"missing places: {sorted(want_p - seen_p)}")
        if want_t - seen_t:
            errs.append(f"missing trips: {sorted(want_t - seen_t)}")
    print("\n".join(errs) if errs else f"OK: {len(seen_p)} places, {len(seen_t)} trips")
    sys.exit(1 if errs else 0)


if __name__ == "__main__":
    main()
