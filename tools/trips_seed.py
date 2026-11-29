"""Curated trips ("gite"): fixed stops in visiting order, grouped by content batch.
days: 1 = day trip, 2 = weekend with one night.
"""

TRIPS = [
    # batch 1 — Castelli, Tivoli/Prenestini, Simbruini
    ("castelli-laghi", 1, ["castel-gandolfo", "ariccia", "nemi"], 1),
    ("castelli-tuscolo", 1, ["frascati", "grottaferrata", "rocca-di-papa"], 1),
    ("tivoli-ville", 1, ["tivoli"], 1),
    ("prenestini", 1, ["palestrina", "genazzano", "olevano"], 1),
    ("mentorella", 1, ["palestrina", "guadagnolo"], 1),
    ("subiaco-benedetto", 1, ["anticoli-corrado", "subiaco"], 1),
    ("simbruini-neve", 1, ["subiaco", "monte-livata"], 1),
    # batch 2 — Bracciano/Treja, Litorale, Sabina
    ("bracciano-monterano", 2, ["monterano", "bracciano", "trevignano"], 1),
    ("treja", 2, ["calcata", "mazzano", "nepi"], 1),
    ("tuscia-farnese", 2, ["sutri", "caprarola", "ronciglione"], 1),
    ("ostia-antica", 2, ["ostia-antica"], 1),
    ("etruschi-mare", 2, ["cerveteri", "santa-severa"], 1),
    ("tarquinia-tuscania", 2, ["tarquinia", "tuscania"], 1),
    ("sabina-farfa", 2, ["farfa", "torri-in-sabina", "casperia"], 1),
    ("soratte", 2, ["sant-oreste", "civita-castellana"], 1),
    # batch 3 — Tuscia, Lepini
    ("tuscia-mostri", 3, ["bomarzo", "vitorchiano", "viterbo"], 1),
    ("orvieto-civita", 3, ["orvieto", "civita"], 1),
    ("lepini-castelli", 3, ["cori", "norma", "ninfa", "sermoneta"], 1),
    ("lepini-abbazie", 3, ["bassiano", "sermoneta", "fossanova"], 1),
    ("nettuno-anzio", 3, ["nettuno"], 1),
    # batch 4 — Ciociaria, Riviera di Ulisse, Rieti
    ("ciociaria-papi", 4, ["anagni", "fumone", "alatri"], 1),
    ("ciociaria-certose", 4, ["collepardo", "veroli"], 1),
    ("liri-arpino", 4, ["isola-del-liri", "arpino"], 1),
    ("montecassino-pastena", 4, ["montecassino", "pastena"], 1),
    ("circeo", 4, ["sabaudia", "san-felice-circeo", "terracina"], 1),
    ("sperlonga-gaeta", 4, ["sperlonga", "gaeta"], 1),
    ("valle-santa", 4, ["greccio", "rieti", "poggio-bustone"], 1),
    ("terminillo-neve", 4, ["terminillo"], 1),
    # batch 5 — Umbria, Marche
    ("narni-amelia", 5, ["narni", "amelia"], 1),
    ("marmore-labro", 5, ["marmore", "labro"], 1),
    ("todi-deruta", 5, ["todi", "deruta"], 1),
    ("cascia-norcia", 5, ["cascia", "norcia"], 2),
    ("assisi-spello", 5, ["assisi", "spello"], 1),
    ("spoleto-montefalco", 5, ["spoleto", "montefalco", "bevagna"], 1),
    ("perugia-trasimeno", 5, ["perugia", "trasimeno"], 1),
    ("gubbio-frasassi", 5, ["gubbio", "frasassi"], 2),
    # batch 6 — Abruzzo, Toscana, Campania
    ("marsica", 6, ["tagliacozzo", "alba-fucens", "celano"], 1),
    ("gran-sasso", 6, ["campo-imperatore", "sessanio"], 1),
    ("laquila-stiffe", 6, ["laquila", "stiffe"], 1),
    ("scanno-sulmona", 6, ["sulmona", "scanno"], 2),
    ("parco-abruzzo", 6, ["pescasseroli"], 2),
    ("maremma-tufo", 6, ["pitigliano", "saturnia"], 2),
    ("tarocchi-vulci", 6, ["vulci", "capalbio"], 1),
    ("val-d-orcia", 6, ["montepulciano", "pienza", "bagno-vignoni"], 1),
    ("siena-montalcino", 6, ["siena", "montalcino"], 2),
    ("caserta", 6, ["caserta", "caserta-vecchia"], 1),
    ("pompei-vesuvio", 6, ["pompei", "ercolano"], 2),
]

BATCH_ZONES = {
    1: ["castelli", "tivoli", "simbruini"],
    2: ["bracciano", "litorale", "sabina"],
    3: ["tuscia", "lepini"],
    4: ["ciociaria", "ulisse", "rieti"],
    5: ["umbriasud", "umbria", "marche"],
    6: ["abruzzo", "toscana", "campania"],
}
