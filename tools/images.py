"""Pick one representative photo per place from Wikipedia/Wikimedia Commons,
with author and licence for attribution. Only Commons-hosted, freely licensed files.

Usage: python3 tools/images.py   -> tools/cache/images.json
"""
import json, os, re, sys, time, urllib.parse, urllib.request, urllib.error, html

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from seed import P  # noqa: E402

UA = "iLazioTripPlanner/1.0 (static site data build; contact via repository)"
OUT = os.path.join(HERE, "cache", "images.json")

TITLE = {
    "grottaferrata": "Abbazia territoriale di Santa Maria di Grottaferrata",
    "subiaco": "Monastero di San Benedetto (Subiaco)",
    "tivoli": "Villa d'Este",
    "caprarola": "Palazzo Farnese (Caprarola)",
    "bracciano": "Castello Orsini-Odescalchi",
    "ostia-antica": "Scavi archeologici di Ostia antica",
    "cerveteri": "Necropoli della Banditaccia",
    "santa-severa": "Castello di Santa Severa",
    "sant-oreste": "Monte Soratte",
    "nazzano": "Riserva naturale Nazzano, Tevere-Farfa",
    "farfa": "Abbazia di Farfa",
    "bomarzo": "Parco dei Mostri",
    "bagnaia": "Villa Lante",
    "ninfa": "Giardino di Ninfa",
    "fossanova": "Abbazia di Fossanova",
    "nettuno": "Nettuno (Italia)",
    "marino": "Marino (Italia)",
    "collepardo": "Certosa di Trisulti",
    "montecassino": "Abbazia di Montecassino",
    "pastena": "Grotte di Pastena",
    "greccio": "Santuario di Greccio",
    "terminillo": "Monte Terminillo",
    "marmore": "Cascata delle Marmore",
    "trasimeno": "Lago Trasimeno",
    "laquila": "Basilica di Santa Maria di Collemaggio",
    "stiffe": "Grotte di Stiffe",
    "campo-imperatore": "Campo Imperatore",
    "sessanio": "Rocca Calascio",
    "capalbio": "Giardino dei Tarocchi",
    "montalcino": "Abbazia di Sant'Antimo",
    "siena": "Piazza del Campo",
    "caserta": "Reggia di Caserta",
    "caserta-vecchia": "Casertavecchia",
    "pompei": "Scavi archeologici di Pompei",
    "ercolano": "Scavi archeologici di Ercolano",
    "frasassi": "Grotte di Frasassi",
    "civita": "Civita di Bagnoregio",
    "viterbo": "Palazzo dei Papi (Viterbo)",
    "leonessa": "Leonessa (Italia)",
    "palestrina": "Santuario della Fortuna Primigenia",
    "cori": "Tempio di Ercole (Cori)",
    "norma": "Norba",
    "fumone": "Castello di Fumone",
    "amelia": "Amelia (Italia)",
    "mazzano": "Mazzano Romano",
    "nazzano": "Nazzano",
    "guadagnolo": "Santuario della Mentorella",
    "monterano": "Monterano",
    "monte-livata": "Monte Livata",
    "vulci": "Vulci",
    "castel-di-tora": "Castel di Tora",
    "pescasseroli": "Pescasseroli",
    "saturnia": "Saturnia",
    "norcia": "Castelluccio (Norcia)",
    "cascia": "Cascia",
    "celano": "Celano",
    "alba-fucens": "Alba Fucens",
    "sabaudia": "Sabaudia",
    "veroli": "Veroli",
    "tolfa": "Tolfa",
    "pitigliano": "Pitigliano",
    "bagno-vignoni": "Bagno Vignoni",
}
BAD = re.compile(r"(stemma|coat[_ ]of[_ ]arms|locator|mappa|map[_ .]|\.svg$|flag|bandiera|logo|blason|lion_king|Mezzanotte)", re.I)


def get(url, tries=6):
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=40) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code == 429:
                time.sleep(10 * (i + 1))
                continue
            raise
    raise RuntimeError("rate limited")


def pageimages(lang, titles):
    """Batch: title -> lead image file name (free images only)."""
    out = {}
    for i in range(0, len(titles), 40):
        chunk = titles[i:i + 40]
        url = (f"https://{lang}.wikipedia.org/w/api.php?action=query&format=json&redirects=1"
               "&prop=pageimages&piprop=name&titles=" + urllib.parse.quote("|".join(chunk)))
        d = get(url)
        norm = {}
        for n in d["query"].get("normalized", []) + d["query"].get("redirects", []):
            norm[n["to"]] = n["from"]
        for page in d["query"]["pages"].values():
            t = page.get("title")
            orig = t
            while orig in norm:
                orig = norm[orig]
            if page.get("pageimage"):
                out[orig] = page["pageimage"]
        time.sleep(2)
    return out


def commons_batch(files):
    out = {}
    for i in range(0, len(files), 25):
        chunk = files[i:i + 25]
        url = ("https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo"
               "&iiprop=url|extmetadata&iiurlwidth=960&titles=" + urllib.parse.quote("|".join("File:" + f for f in chunk)))
        d = get(url)
        norm = {n["to"]: n["from"] for n in d["query"].get("normalized", [])}
        for page in d["query"]["pages"].values():
            if "imageinfo" not in page:
                continue
            ii = page["imageinfo"][0]
            md = ii.get("extmetadata", {})

            def clean(k):
                v = md.get(k, {}).get("value", "")
                return html.unescape(re.sub(r"<[^>]+>", "", v)).strip()
            lic = clean("LicenseShortName")
            if not lic or "fair" in lic.lower() or "non-free" in lic.lower():
                continue
            title = norm.get(page["title"], page["title"])
            fname = title.split(":", 1)[1].replace(" ", "_")
            out[fname] = {"file": fname, "thumb": ii.get("thumburl"), "page": ii.get("descriptionurl"),
                          "artist": clean("Artist")[:120] or "Wikimedia Commons", "license": lic,
                          "license_url": md.get("LicenseUrl", {}).get("value", "")}
        time.sleep(2)
    return out


def main():
    out = json.load(open(OUT)) if os.path.exists(OUT) else {}
    for bad in ():
        out.pop(bad, None)
    todo = [(pid, name) for (pid, name, *_r) in P if not out.get(pid)]
    rounds = [("it", lambda pid, name: TITLE.get(pid, name.split(" (")[0].split(" e ")[0])),
              ("it", lambda pid, name: name),
              ("en", lambda pid, name: TITLE.get(pid, name.split(" (")[0].split(" e ")[0]))]
    for lang, fn in rounds:
        todo = [(pid, name) for (pid, name) in todo if not out.get(pid)]
        if not todo:
            break
        titles = {pid: fn(pid, name) for pid, name in todo}
        imgs = pageimages(lang, sorted(set(titles.values())))
        files = {pid: imgs.get(t) for pid, t in titles.items()}
        files = {pid: f for pid, f in files.items() if f and not BAD.search(f)}
        info = commons_batch(sorted(set(files.values())))
        for pid, f in files.items():
            if f in info:
                out[pid] = dict(info[f], wiki=f"https://{lang}.wikipedia.org/wiki/" + urllib.parse.quote(titles[pid].replace(" ", "_")))
                print("ok ", pid, f)
        with open(OUT, "w", encoding="utf-8") as fh:
            json.dump(out, fh, ensure_ascii=False, indent=1)
    print("missing:", [pid for (pid, *_r) in P if not out.get(pid)])


if __name__ == "__main__":
    main()
