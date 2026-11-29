# iLazio — gite fuori porta con i ragazzi

Sito statico (GitHub Pages) per scegliere e preparare le gite del club entro **3 ore d'auto da Roma**:
borghi, abbazie, parchi, castelli, grotte e cascate, con programmi già pronti che uniscono più paesi
in una giornata o in un weekend. In **italiano, inglese e spagnolo**.

Nato dallo studio di un tutor del club (novembre 2026: 90 destinazioni + agenda annuale degli eventi),
ricontrollato e ampliato.

## Cosa c'è

- **Gite** — 47 itinerari (40 di un giorno, 7 weekend) con orario della giornata, tappe, tempi di guida tra una tappa e l'altra,
  costi indicativi degli ingressi, idee per i ragazzi, pranzo, piano B se piove, link al percorso su Google Maps e versione da stampare.
- **Mappa del tempo** — in home, ogni luogo è nella sua direzione reale da Roma ma alla distanza in *minuti di guida*.
- **Luoghi** — 135 schede (42 nuove rispetto allo studio originale) con filtri: zona, tempo massimo, temi, "ai ragazzi piace",
  gratis under 18, raggiungibile in treno, adatto con la pioggia. Ogni scheda indica cosa ricontrollare prima di partire e le fonti.
- **Calendario** — 251 eventi ricorrenti (feste, sagre, palii, presepi) con affidabilità della data e prossimi 60 giorni.
- **Componi** — scegli fino a 5 luoghi: calcola l'ordine con meno guida, un orario indicativo e avvisa se si fa buio o si rientra tardi.
- **Per i tutor** — checklist prima e durante la gita, regole utili, idee per coinvolgere i ragazzi.

## Struttura

```
index.html, assets/        il sito (JavaScript senza build, Leaflet per le mappe)
data/site.json             luoghi + gite (generato)
data/events.json           calendario (generato)
data/matrix.json           tempi di guida tra tutti i luoghi (generato)
data/content/              TESTI da modificare: places-*.json, trips-*.json, events.json
data/src/                  studio originale del tutor (md + json)
tools/                     script per rigenerare i dati
```

## Aggiornare i dati

1. Correggi i testi in `data/content/*.json` (schema in `tools/CONTENT_SCHEMA.md`).
2. Controlla e rigenera:

```bash
python3 tools/validate.py
```

```bash
python3 tools/build.py
```

Per aggiungere un luogo: aggiungilo in `tools/seed.py`, poi esegui `tools/geocode.py` (coordinate da OpenStreetMap),
`tools/matrix.py` (tempi di guida OSRM), `tools/base.py`, `tools/images.py` (foto da Wikimedia Commons),
scrivi il testo in `data/content/` e infine `tools/build.py`.

Per vedere il sito in locale:

```bash
python3 -m http.server 8000
```

## Fonti e licenze dei dati

- Coordinate: © OpenStreetMap contributors (Nominatim). Tempi di guida: OSRM su dati OpenStreetMap, da Piazza Venezia, arrotondati a 5 minuti.
- Mappe: tile © OpenStreetMap.
- Foto: Wikimedia Commons, con autore e licenza indicati in ogni scheda.
- Orari, prezzi e date cambiano: ogni scheda segnala cosa ricontrollare.
