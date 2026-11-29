/* "Per i tutor" page — static trilingual content. Checkboxes are remembered on this device. */
window.TUTOR = {
it: `
<p style="font-size:1.12rem">Questa guida serve a scegliere e preparare le gite del club: dove andare, cosa piacerà ai ragazzi, quanto si guida, cosa prenotare. Parti dalla pagina <a href="#/gite">Gite</a> (programmi già pronti) oppure <a href="#/componi">componi</a> la tua con i luoghi che preferisci.</p>

<h2>Come leggere le schede</h2>
<ul>
<li><b>Il cartello marrone</b> è il tempo di guida da Roma (Piazza Venezia), calcolato su OpenStreetMap e arrotondato a 5 minuti. Nel weekend e al rientro della domenica aggiungi 20–40 minuti.</li>
<li><b>Priorità A/B/C</b>: A vale il viaggio da sola; B è molto bella ma conviene abbinarla; C solo se passi di lì.</li>
<li><b>Per i ragazzi</b> (tre pallini): quanto un gruppo di 10–17 anni si divertirà. Un pallino non vuol dire “non andare”: vuol dire che serve una buona preparazione.</li>
<li><b>Da ricontrollare</b>: orari, giorni di chiusura e prezzi cambiano. Quello che non abbiamo potuto confermare è segnalato; verificalo qualche giorno prima.</li>
</ul>

<h2>Prima della gita</h2>
<ul class="checklist">
<li><input type="checkbox" aria-label="fatto"><span>Scegli meta e data. Guarda il <a href="#/calendario">calendario</a> (eventi, ma anche folla) e i giorni di chiusura: molti musei chiudono il lunedì.</span></li>
<li><input type="checkbox" aria-label="fatto"><span>Prenota visite guidate e ingressi per gruppi: molti siti lo chiedono sopra le 10–15 persone, e d'estate o nei ponti i posti finiscono.</span></li>
<li><input type="checkbox" aria-label="fatto"><span>Raccogli l'autorizzazione scritta dei genitori per ogni ragazzo, con un recapito di emergenza.</span></li>
<li><input type="checkbox" aria-label="fatto"><span>Chiedi allergie, intolleranze e farmaci da portare; tienili scritti e a portata di mano.</span></li>
<li><input type="checkbox" aria-label="fatto"><span>Verifica che l'attività sia coperta dall'assicurazione del club.</span></li>
<li><input type="checkbox" aria-label="fatto"><span>Organizza gli adulti: almeno due sempre presenti, e gruppetti fissi con un responsabile ciascuno.</span></li>
<li><input type="checkbox" aria-label="fatto"><span>Trasporto: patenti adatte al mezzo, cinture per tutti e dispositivi di ritenuta per chi è sotto 1,50 m. In treno, chiedi le tariffe per gruppi.</span></li>
<li><input type="checkbox" aria-label="fatto"><span>Fai il conto: ingressi, pranzo, carburante e pedaggi (A1, A12 e A24 sono a pagamento).</span></li>
<li><input type="checkbox" aria-label="fatto"><span>Controlla il meteo il giorno prima e tieni pronto il piano B indicato in ogni gita.</span></li>
<li><input type="checkbox" aria-label="fatto"><span>Comunica alle famiglie orario di partenza e di rientro, con un margine.</span></li>
</ul>

<h2>Il giorno della gita</h2>
<ul class="checklist">
<li><input type="checkbox" aria-label="fatto"><span>Cassetta di primo soccorso, elenco dei telefoni dei genitori, copia dei documenti.</span></li>
<li><input type="checkbox" aria-label="fatto"><span>Acqua, cappello o k-way, scarpe comode: nei borghi ci sono salite e sampietrini.</span></li>
<li><input type="checkbox" aria-label="fatto"><span>Conta i ragazzi a ogni partenza e fissa un punto di ritrovo se qualcuno si perde.</span></li>
<li><input type="checkbox" aria-label="fatto"><span>Numero unico di emergenza: <b>112</b>.</span></li>
<li><input type="checkbox" aria-label="fatto"><span>Nei luoghi sacri spalle e ginocchia coperte, voce bassa e silenzio nei monasteri.</span></li>
<li><input type="checkbox" aria-label="fatto"><span>Foto: per pubblicarle serve il consenso dei genitori.</span></li>
<li><input type="checkbox" aria-label="fatto"><span>Si riporta indietro tutto, rifiuti compresi.</span></li>
</ul>

<h2>Regole utili in Italia</h2>
<ul>
<li>Nei <b>musei e parchi archeologici statali</b> i minori di 18 anni entrano gratis (portare un documento). La prima domenica del mese l'ingresso è gratuito per tutti, ma c'è molta gente.</li>
<li>Quasi tutti i centri storici hanno la <b>ZTL</b> con telecamere: si parcheggia fuori e si sale a piedi. Non fidarti del navigatore.</li>
<li>Nei paesi si pranza tra le 12:30 e le 14:30: dopo può essere difficile trovare da mangiare. Per un gruppo, telefona prima o porta il pranzo al sacco.</li>
<li>Da novembre a gennaio fa buio verso le 17:00: la visita principale va fatta entro le 16:00.</li>
<li>Traffico: il sabato parti prima delle 8:30; la domenica rientra prima delle 16:30 o dopo le 20:00.</li>
</ul>

<h2>Idee per coinvolgere i ragazzi</h2>
<ul>
<li><b>Caccia al tesoro fotografica</b> nel borgo: una lista di dettagli da trovare (uno stemma, una data incisa, una fontana).</li>
<li><b>Guide per due minuti</b>: prima di partire ognuno prepara una curiosità su una tappa e la racconta sul posto.</li>
<li><b>Diario di bordo</b> a turno, con una foto e tre righe per tappa, da rileggere al club.</li>
<li><b>Orientamento</b>: una mappa di carta e un percorso da trovare da soli, a gruppetti, nel centro storico.</li>
<li>Nei luoghi di fede, un momento breve di silenzio o di preghiera preparato insieme.</li>
</ul>

<h2>Da dove vengono i dati</h2>
<p>Il punto di partenza è lo studio di un tutor del club (novembre 2026): 90 destinazioni e un'agenda annuale degli eventi. Lo abbiamo ricontrollato e ampliato:</p>
<ul>
<li><b>Coordinate</b> verificate su OpenStreetMap: diversi punti dello studio originale erano spostati di 2–7 km (per esempio Fumone, Fossanova, Santo Stefano di Sessanio, Vallepietra).</li>
<li><b>Tempi di guida</b> ricalcolati per tutti i luoghi con OSRM, da Piazza Venezia, e tra ogni coppia di luoghi (per le tappe delle gite e per “Componi”).</li>
<li><b>Nuove mete</b> fino a circa 3 ore: Assisi, Cascata delle Marmore, Montecassino, Grotte di Frasassi e di Stiffe, Parco Nazionale d'Abruzzo, Reggia di Caserta, Pompei, Val d'Orcia e altre.</li>
<li><b>Testi</b> riscritti per gruppi di ragazzi, in italiano, inglese e spagnolo, con i fatti principali ricontrollati sui siti ufficiali quando possibile. Le fonti sono in fondo a ogni scheda.</li>
<li><b>Foto</b> da Wikimedia Commons, con autore e licenza.</li>
</ul>
<div class="callout">Hai trovato un errore o un posto che manca? I dati sono file JSON nella cartella <code>data/content</code> del repository: si correggono lì e si rigenera il sito con <code>python3 tools/build.py</code>.</div>
`,
en: `
<p style="font-size:1.12rem">This guide helps you choose and prepare the club's outings: where to go, what the kids will enjoy, how long the drive is, what to book. Start from <a href="#/gite">Trips</a> (ready-made plans) or <a href="#/componi">plan</a> your own with the places you like.</p>

<h2>How to read the pages</h2>
<ul>
<li><b>The brown sign</b> is the driving time from Rome (Piazza Venezia), computed on OpenStreetMap and rounded to 5 minutes. At weekends and on Sunday evenings add 20–40 minutes.</li>
<li><b>Priority A/B/C</b>: A is worth the trip on its own; B is very good but best combined; C only if you're passing by.</li>
<li><b>For the kids</b> (three dots): how much a group of 10–17 year-olds will enjoy it. One dot doesn't mean “don't go”: it means it needs good preparation.</li>
<li><b>Check before you go</b>: opening hours, closing days and prices change. Whatever we couldn't confirm is flagged; check it a few days before.</li>
</ul>

<h2>Before the trip</h2>
<ul class="checklist">
<li><input type="checkbox" aria-label="done"><span>Pick the place and date. Look at the <a href="#/calendario">calendar</a> (events, but also crowds) and closing days: many museums close on Mondays.</span></li>
<li><input type="checkbox" aria-label="done"><span>Book guided tours and group tickets: many sites require it above 10–15 people, and in summer or on long weekends places run out.</span></li>
<li><input type="checkbox" aria-label="done"><span>Collect written parental permission for every child, with an emergency contact.</span></li>
<li><input type="checkbox" aria-label="done"><span>Ask about allergies, intolerances and medicines to bring; keep them written down and at hand.</span></li>
<li><input type="checkbox" aria-label="done"><span>Check that the activity is covered by the club's insurance.</span></li>
<li><input type="checkbox" aria-label="done"><span>Organise the adults: at least two always present, and fixed small groups each with a leader.</span></li>
<li><input type="checkbox" aria-label="done"><span>Transport: driving licences suited to the vehicle, seat belts for everyone and child restraints for anyone under 1.50 m. By train, ask for group fares.</span></li>
<li><input type="checkbox" aria-label="done"><span>Do the maths: tickets, lunch, fuel and tolls (the A1, A12 and A24 motorways are tolled).</span></li>
<li><input type="checkbox" aria-label="done"><span>Check the weather the day before and keep the plan B given for each trip ready.</span></li>
<li><input type="checkbox" aria-label="done"><span>Tell families the departure and return times, with a margin.</span></li>
</ul>

<h2>On the day</h2>
<ul class="checklist">
<li><input type="checkbox" aria-label="done"><span>First-aid kit, list of parents' phone numbers, copies of documents.</span></li>
<li><input type="checkbox" aria-label="done"><span>Water, hat or rain jacket, comfortable shoes: villages mean climbs and cobbles.</span></li>
<li><input type="checkbox" aria-label="done"><span>Count the kids at every departure and set a meeting point in case someone gets lost.</span></li>
<li><input type="checkbox" aria-label="done"><span>Emergency number: <b>112</b>.</span></li>
<li><input type="checkbox" aria-label="done"><span>In churches and sanctuaries cover shoulders and knees; keep voices low and silence in monasteries.</span></li>
<li><input type="checkbox" aria-label="done"><span>Photos: publishing them needs parental consent.</span></li>
<li><input type="checkbox" aria-label="done"><span>Take everything back with you, rubbish included.</span></li>
</ul>

<h2>Useful rules in Italy</h2>
<ul>
<li>At <b>state museums and archaeological parks</b> under-18s get in free (bring ID). On the first Sunday of the month entry is free for everyone, but it's crowded.</li>
<li>Almost every old town has a <b>ZTL</b> (camera-enforced restricted traffic zone): park outside and walk up. Don't trust the satnav.</li>
<li>In villages lunch is served between 12:30 and 14:30; later it can be hard to find food. For a group, call ahead or bring packed lunches.</li>
<li>From November to January it gets dark around 17:00: do the main visit by 16:00.</li>
<li>Traffic: on Saturdays leave before 8:30; on Sundays be back before 16:30 or after 20:00.</li>
</ul>

<h2>Ideas to get the kids involved</h2>
<ul>
<li><b>Photo treasure hunt</b> in the village: a list of details to find (a coat of arms, a carved date, a fountain).</li>
<li><b>Two-minute guides</b>: before leaving, each kid prepares a fact about one stop and tells it on the spot.</li>
<li><b>Logbook</b> kept in turns, with a photo and three lines per stop, to read back at the club.</li>
<li><b>Orienteering</b>: a paper map and a route to find on their own, in small groups, in the old town.</li>
<li>At places of faith, a short moment of silence or prayer prepared together.</li>
</ul>

<h2>Where the data comes from</h2>
<p>The starting point is a club tutor's study (November 2026): 90 destinations and a yearly events agenda. We re-checked and expanded it:</p>
<ul>
<li><b>Coordinates</b> checked on OpenStreetMap: several points in the original study were 2–7 km off (for example Fumone, Fossanova, Santo Stefano di Sessanio, Vallepietra).</li>
<li><b>Driving times</b> recomputed for every place with OSRM, from Piazza Venezia, and between every pair of places (for trip stops and for “Plan”).</li>
<li><b>New destinations</b> up to about 3 hours: Assisi, Marmore Falls, Montecassino, the Frasassi and Stiffe caves, Abruzzo National Park, the Royal Palace of Caserta, Pompeii, Val d'Orcia and more.</li>
<li><b>Texts</b> rewritten for youth groups, in Italian, English and Spanish, with key facts re-checked against official sites where possible. Sources are listed at the bottom of each page.</li>
<li><b>Photos</b> from Wikimedia Commons, with author and licence.</li>
</ul>
<div class="callout">Found a mistake or a missing place? The data are JSON files in the repository's <code>data/content</code> folder: fix them there and rebuild the site with <code>python3 tools/build.py</code>.</div>
`,
es: `
<p style="font-size:1.12rem">Esta guía sirve para elegir y preparar las excursiones del club: adónde ir, qué les gustará a los chicos, cuánto coche hay, qué reservar. Empieza por <a href="#/gite">Excursiones</a> (programas ya listos) o <a href="#/componi">planea</a> la tuya con los lugares que prefieras.</p>

<h2>Cómo leer las fichas</h2>
<ul>
<li><b>El cartel marrón</b> es el tiempo en coche desde Roma (Piazza Venezia), calculado sobre OpenStreetMap y redondeado a 5 minutos. En fin de semana y a la vuelta del domingo suma 20–40 minutos.</li>
<li><b>Prioridad A/B/C</b>: A merece el viaje por sí sola; B es muy buena pero conviene combinarla; C solo si pasas por allí.</li>
<li><b>Para los chicos</b> (tres puntos): cuánto disfrutará un grupo de 10–17 años. Un punto no significa “no vayas”: significa que hace falta prepararlo bien.</li>
<li><b>A comprobar</b>: horarios, días de cierre y precios cambian. Lo que no hemos podido confirmar está señalado; compruébalo unos días antes.</li>
</ul>

<h2>Antes de la excursión</h2>
<ul class="checklist">
<li><input type="checkbox" aria-label="hecho"><span>Elige destino y fecha. Mira el <a href="#/calendario">calendario</a> (eventos, pero también aglomeraciones) y los días de cierre: muchos museos cierran los lunes.</span></li>
<li><input type="checkbox" aria-label="hecho"><span>Reserva visitas guiadas y entradas de grupo: muchos sitios lo exigen a partir de 10–15 personas, y en verano o en los puentes se agotan.</span></li>
<li><input type="checkbox" aria-label="hecho"><span>Recoge la autorización escrita de los padres de cada chico, con un contacto de emergencia.</span></li>
<li><input type="checkbox" aria-label="hecho"><span>Pregunta por alergias, intolerancias y medicinas que haya que llevar; tenlo por escrito y a mano.</span></li>
<li><input type="checkbox" aria-label="hecho"><span>Comprueba que la actividad está cubierta por el seguro del club.</span></li>
<li><input type="checkbox" aria-label="hecho"><span>Organiza a los adultos: al menos dos siempre presentes, y grupitos fijos con un responsable cada uno.</span></li>
<li><input type="checkbox" aria-label="hecho"><span>Transporte: carnés adecuados al vehículo, cinturón para todos y sistemas de retención para quien mida menos de 1,50 m. En tren, pide las tarifas de grupo.</span></li>
<li><input type="checkbox" aria-label="hecho"><span>Haz cuentas: entradas, comida, gasolina y peajes (la A1, la A12 y la A24 son de pago).</span></li>
<li><input type="checkbox" aria-label="hecho"><span>Mira el tiempo el día antes y ten listo el plan B indicado en cada excursión.</span></li>
<li><input type="checkbox" aria-label="hecho"><span>Comunica a las familias la hora de salida y de vuelta, con margen.</span></li>
</ul>

<h2>El día de la excursión</h2>
<ul class="checklist">
<li><input type="checkbox" aria-label="hecho"><span>Botiquín, lista de teléfonos de los padres, copia de los documentos.</span></li>
<li><input type="checkbox" aria-label="hecho"><span>Agua, gorra o chubasquero, calzado cómodo: en los pueblos hay cuestas y adoquines.</span></li>
<li><input type="checkbox" aria-label="hecho"><span>Cuenta a los chicos en cada salida y fija un punto de encuentro por si alguien se pierde.</span></li>
<li><input type="checkbox" aria-label="hecho"><span>Número de emergencias: <b>112</b>.</span></li>
<li><input type="checkbox" aria-label="hecho"><span>En iglesias y santuarios, hombros y rodillas cubiertos; voz baja y silencio en los monasterios.</span></li>
<li><input type="checkbox" aria-label="hecho"><span>Fotos: para publicarlas hace falta el consentimiento de los padres.</span></li>
<li><input type="checkbox" aria-label="hecho"><span>Todo vuelve con nosotros, basura incluida.</span></li>
</ul>

<h2>Reglas útiles en Italia</h2>
<ul>
<li>En los <b>museos y parques arqueológicos estatales</b> los menores de 18 entran gratis (lleva documento). El primer domingo de cada mes la entrada es gratuita para todos, pero hay mucha gente.</li>
<li>Casi todos los cascos históricos tienen <b>ZTL</b> (zona de tráfico limitado con cámaras): aparca fuera y sube a pie. No te fíes del navegador.</li>
<li>En los pueblos se come entre las 12:30 y las 14:30; después puede ser difícil encontrar comida. Para un grupo, llama antes o lleva bocadillos.</li>
<li>De noviembre a enero anochece hacia las 17:00: la visita principal, antes de las 16:00.</li>
<li>Tráfico: el sábado sal antes de las 8:30; el domingo vuelve antes de las 16:30 o después de las 20:00.</li>
</ul>

<h2>Ideas para implicar a los chicos</h2>
<ul>
<li><b>Gymkana fotográfica</b> en el pueblo: una lista de detalles que encontrar (un escudo, una fecha grabada, una fuente).</li>
<li><b>Guías de dos minutos</b>: antes de salir, cada uno prepara una curiosidad sobre una parada y la cuenta allí.</li>
<li><b>Cuaderno de bitácora</b> por turnos, con una foto y tres líneas por parada, para releer en el club.</li>
<li><b>Orientación</b>: un mapa de papel y un recorrido que encontrar solos, en grupitos, por el casco antiguo.</li>
<li>En los lugares de fe, un momento breve de silencio o de oración preparado juntos.</li>
</ul>

<h2>De dónde salen los datos</h2>
<p>El punto de partida es el estudio de un tutor del club (noviembre de 2026): 90 destinos y una agenda anual de eventos. Lo hemos revisado y ampliado:</p>
<ul>
<li><b>Coordenadas</b> comprobadas en OpenStreetMap: varios puntos del estudio original estaban desplazados 2–7 km (por ejemplo Fumone, Fossanova, Santo Stefano di Sessanio, Vallepietra).</li>
<li><b>Tiempos en coche</b> recalculados para todos los lugares con OSRM, desde Piazza Venezia, y entre cada par de lugares (para las paradas de las excursiones y para “Planear”).</li>
<li><b>Nuevos destinos</b> hasta unas 3 horas: Asís, la Cascata delle Marmore, Montecassino, las grutas de Frasassi y de Stiffe, el Parque Nacional de los Abruzos, el Palacio Real de Caserta, Pompeya, el Val d'Orcia y otros.</li>
<li><b>Textos</b> reescritos para grupos de chicos, en italiano, inglés y español, con los datos principales comprobados en webs oficiales cuando ha sido posible. Las fuentes están al final de cada ficha.</li>
<li><b>Fotos</b> de Wikimedia Commons, con autor y licencia.</li>
</ul>
<div class="callout">¿Has encontrado un error o falta un lugar? Los datos son archivos JSON en la carpeta <code>data/content</code> del repositorio: se corrigen allí y se regenera el sitio con <code>python3 tools/build.py</code>.</div>
`,
};
