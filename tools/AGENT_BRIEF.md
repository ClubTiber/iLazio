# Brief for content writers (one batch each)

You are writing the content for a static website (repo `/home/user/iLazio`) that helps
**tutors of a youth club in Rome** plan outings ("gite") with **groups of ragazzi aged ~10–17**
to towns, abbeys, parks and sights within 3 hours' drive of Rome. Site languages: Italian
(primary), English, Spanish. Today is 2026-11-27.

## Read first
- `tools/CONTENT_SCHEMA.md` — exact JSON schema and rules. Follow it strictly.
- `data/build/base.json` — the fixed skeleton: place ids, names, zones, verified coordinates
  and drive times from Rome (`min`, `km`), `orig` = data from the tutor's original study
  (priority, visit hours) when the place existed there (`new: true` means we added it), and
  `trips` with their stops and **drive legs** (`legs[].min` between consecutive stops, first
  leg from Rome, last leg back to Rome). Use these legs to build realistic trip timetables
  (leave Rome ~08:00–08:30; add ~15 min margin per leg for parking/walking up to the old
  town; lunch ~13:00; back in Rome ~18:30–19:30; in Nov–Feb it's dark by ~17:00).
- `data/src/pueblos-cerca-de-roma.md` — the tutor's original study (Spanish), section 3
  has a card for each existing place; section 4 has original routes. Reuse its knowledge,
  but **check it**: it contains mistakes.
- `data/src/agenda-anual-pueblos-roma.md` — yearly events (only for context, e.g. "best
  months"; another writer handles the events file).

## Known problems in the original to fix (if in your batch)
- Bassiano is NOT the highest town of the province of Latina (Rocca Massima is higher).
- Orvieto, Pozzo di San Patrizio: say "about 54 m deep / 248 steps" only if you verify; otherwise "over 50 m".
- Castel Gandolfo: since 2025 Pope Leo XIV uses the papal residence again — museum/garden access may have changed; flag in `verify`.
- Vitorchiano "Parco Cinque Sensi": unverified — drop unless you confirm it.
- Many opening days/prices are marked "(verificar)": keep them flagged unless you confirm.
- Original drive times are replaced by our computed ones — never write drive times in the texts (except trip `plan` clock times).

## What makes this content useful (please focus here)
- `kids` fields: concrete, group-oriented ideas (a short hike, a castle with dungeons, an
  underground tour, a treasure hunt in the borgo, a meadow to play football, caves, the
  Monster Park…). Be honest when a place is boring for teenagers.
- Costs: approximate entry for a 14–17 y.o. Italian state sites are free under 18. Say if
  group reservation is needed. Mention free parking/bus parking when known.
- Practical: closing day, dress code for churches/monasteries, ZTL/parking, steep climbs,
  where to picnic, rain plan, season limits (snow on mountain roads, gardens closed in winter).
- Faith-related places are relevant for this club (sanctuaries, abbeys, saints' places:
  San Benedetto, San Francesco, Santa Rita, San Tommaso d'Aquino, Celestino V…): describe
  them respectfully and practically (Mass times vary, silence, dress code).

## Fact-checking
- You have WebSearch/WebFetch. Use them **sparingly and where it matters**: for every place
  marked `new: true` check the main facts (what to see, official site, opening pattern,
  ticket price order of magnitude); for existing places check only claims that look doubtful
  or that tutors will rely on (closing day, booking, price). Prefer official sites
  (comune, museum, park, abbey) and put the URLs you used in `sources`.
- Never invent prices, hours, phone numbers or URLs. Unknown → `null` / `[]` + `verify` item.

## Output
- Write exactly two files: `data/content/places-<BATCH>.json` and `data/content/trips-<BATCH>.json`
  (do not touch anything else in the repo). Valid UTF-8 JSON.
- Run `python3 tools/validate.py <BATCH>` and fix everything until it prints `OK`.
- Reply with a short report (≤ 12 lines): counts, places where you changed priority vs the
  original and why, facts from the original you corrected, and anything you could not verify.
