# Content schema (iLazio)

Audience: **tutors/educators of a youth club in Rome** planning outings ("gite") with
groups of **ragazzi aged ~10–17**, usually by minibus/cars or train, sometimes with families.
Everything should help them decide *where to go, what the kids will enjoy, what it costs,
what needs booking, and how to fill a day*.

Languages: `it` (primary), `en`, `es`. All three must say the same thing (natural
translations, not word-for-word). Proper names stay in Italian (e.g. "Sacro Speco",
"Villa d'Este", "porchetta"); add a short gloss in en/es when useful.

Tone: practical, concrete, honest (say when something is overrated, crowded, or
seasonal). No marketing fluff. Short sentences.

---

## Places — `data/content/places-<batch>.json`

An object keyed by place id (ids are fixed, see `data/build/base.json`).

```jsonc
{
  "subiaco": {
    "priority": "A",            // A = worth the trip on its own · B = very good, better combined · C = only if passing by
    "visit_h": 4,               // hours on site (excluding long lunch)
    "themes": ["faith","medieval","nature","village"],   // from THEMES list below (2–5)
    "kids": 3,                  // appeal for 10–17 y.o.: 3 = they'll love it, 2 = ok with a good guide, 1 = mostly adults
    "effort": 2,                // walking: 1 = easy/flat, 2 = slopes, steps, cobbles, 3 = real hike / steep trail
    "cost": 0,                  // approx € per teen (14–17) for the MAIN paid visit; 0 = free; null = unknown
    "free_u18": false,          // main site is free for under-18 (Italian state museums/parks: free under 18)
    "train": false,             // reasonably doable from Rome by train/regional bus (≤ ~2h, station near the sight)
    "rain": true,               // meaningful indoor visits for a rainy day
    "months": [3,4,5,6,9,10,11],// best months (1–12)
    "booking": false,           // group booking recommended/required for the main sight
    "web": ["https://www.benedettini-subiaco.org"],   // official sites only, verified to exist; [] if unsure
    "text": {
      "it": {
        "tagline": "Dove San Benedetto iniziò: monasteri appesi alla roccia",   // ≤ 90 chars
        "summary": "2–3 sentences: what it is and why go.",
        "see": ["Sacro Speco: …", "Santa Scolastica: …", "…"],              // 3–6 short items, most important first
        "kids": "1–3 sentences: what the ragazzi will enjoy + concrete activity ideas (treasure hunt in the cloisters, short hike to …, game in the park …).",
        "tips": ["Parking …", "Closed on …", "Dress code …"],                // 2–5 practical items; mark uncertain ones with “(da verificare)” / “(to be checked)” / “(a verificar)”
        "food": "1 sentence: typical food / where to eat or picnic.",
        "verdict": "1 sentence, honest."
      },
      "en": { …same keys… },
      "es": { …same keys… }
    },
    "verify": [                 // facts a tutor should re-check before going (opening days, seasonal closures, prices)
      {"it": "Orari del Sacro Speco", "en": "Sacro Speco opening hours", "es": "Horario del Sacro Speco"}
    ],
    "sources": ["https://…"]    // pages you actually used to check facts
  }
}
```

THEMES (use only these ids):
`history` `medieval` `roman` `etruscan` `faith` `castle` `art` `garden` `nature` `hike`
`lake` `sea` `waterfall` `underground` `panorama` `food` `snow` `village`

Rules:
- Do **not** invent prices, opening days, or websites. If you could not verify, leave the
  number as `null` / the list empty and add a `verify` item, or write the tip with
  “(da verificare)”.
- Italian state museums and archaeological parks are free for under-18s (and €2 for
  EU citizens 18–25 at many sites); first Sunday of the month is free at state sites
  (“Domenica al museo”). Use this only for sites that are actually state-run.
- Drive times/distances are computed separately — **don't** put them in the text.

## Trips — `data/content/trips-<batch>.json`

```jsonc
{
  "lepini-castelli": {
    "stops": ["cori","norma","ninfa","sermoneta"],   // fixed, in visiting order
    "days": 1,                       // 1 = day trip, 2 = weekend (one night)
    "themes": ["medieval","garden","panorama"],
    "kids": 3, "effort": 2,
    "cost": 25,                      // approx € per teen for all paid entries in the plan (null if unknown)
    "months": [4,5,6,9,10],
    "text": {
      "it": {
        "title": "Monti Lepini: borghi di pietra e il giardino di Ninfa",   // ≤ 70 chars
        "pitch": "1–2 sentences.",
        "plan": [ {"t": "08:30", "d": "Partenza da Roma"}, {"t": "09:45", "d": "Cori: …"}, … ],  // 5–8 steps, realistic times using the drive legs given
        "kids": "1–2 sentences: highlights for the ragazzi / game ideas.",
        "lunch": "1 sentence: picnic spot or kind of place to eat.",
        "rain": "1 sentence: plan B if it rains.",
        "notes": ["booking …", "seasonal …"]    // 0–3 items
      },
      "en": { … }, "es": { … }
    }
  }
}
```

For weekends (`days: 2`), `plan` items use `"t": "G1 09:00"` / `"D1 09:00"` / `"D1 09:00"`
style prefixes: it → `G1`/`G2`, en → `D1`/`D2`, es → `D1`/`D2`.
