/* iLazio — static single-page app. No build step: data in /data, strings in i18n.js. */
(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const view = $("#view");
  const LANGS = ["it", "en", "es"];
  const ORIGIN = { lat: 41.8955, lon: 12.4823 };
  const SUNSET = ["17:05", "17:40", "18:45", "19:50", "20:20", "20:45", "20:40", "20:05", "19:15", "18:20", "16:55", "16:40"];

  const S = {
    lang: "it", data: null, events: null, matrix: null,
    byId: {}, zones: {}, maps: [],
    tf: { dur: "any", max: 180, month: 0, theme: "" },                       // trips filters
    pf: { q: "", zone: "", max: 999, sort: "time", kids: false, free: false, train: false, rain: false, themes: [] }, // places filters
    mf: { max: 180, theme: "", kids: false },                                 // map filters
    cf: { mode: "next", month: new Date().getMonth() + 1, kids: false },      // calendar filters
    compose: { start: "08:30", month: new Date().getMonth() + 1 },
  };

  /* ---------- helpers ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem("ilazio." + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("ilazio." + k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
  };
  function t(key, vars) {
    let s = (I18N[S.lang] && I18N[S.lang][key]) ?? I18N.it[key] ?? key;
    if (vars && typeof s === "string") for (const k in vars) s = s.split("{" + k + "}").join(vars[k]);
    return s;
  }
  const L = (o) => (o == null ? "" : typeof o === "string" ? o : (o[S.lang] || o.it || o.en || ""));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const md = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  function fmtMin(m) {
    m = Math.round(m);
    if (m < 60) return `${m} min`;
    const h = Math.floor(m / 60), r = m % 60;
    return r ? `${h} h ${String(r).padStart(2, "0")}` : `${h} h`;
  }
  const band = (m) => (m <= 60 ? 1 : m <= 120 ? 2 : 3);
  const bandColor = (m) => getComputedStyle(document.documentElement).getPropertyValue("--t" + band(m)).trim();
  const toMin = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
  const clock = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(Math.round(m % 60)).padStart(2, "0")}`;
  const plural = (n, k) => (n === 1 ? t(k + "_1") : t(k, { n }));
  function toast(msg) {
    const d = document.createElement("div"); d.className = "toast"; d.textContent = msg; d.setAttribute("role", "status");
    document.body.appendChild(d); setTimeout(() => d.remove(), 1800);
  }
  function thumb(img, w) {
    if (!img) return "";
    if (img.src) return w && w <= 520 && img.small ? img.small : img.src;   // self-hosted copies
    return img.thumb || "";
  }

  const ICON = {
    car: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M5 11l1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11h.5A1.5 1.5 0 0 1 21 12.5V17h-2v1.5a1 1 0 0 1-2 0V17H7v1.5a1 1 0 0 1-2 0V17H3v-4.5A1.5 1.5 0 0 1 4.5 11H5zm2.1 0h9.8l-1.1-3.4a.8.8 0 0 0-.8-.6H9a.8.8 0 0 0-.8.6L7.1 11zM6.5 15a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4zm11 0a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4z"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    print: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 3h10v4H7zM5 8h14a2 2 0 0 1 2 2v6h-4v4H7v-4H3v-6a2 2 0 0 1 2-2zm4 8v2h6v-2zm9-5.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2z"/></svg>',
    map: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M9 4l6 2 5-2v16l-5 2-6-2-5 2V6zm1 2.3v11.4l4 1.3V7.6z"/></svg>',
    link: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" d="M12 5v14M5 12h14"/></svg>',
  };
  const sign = (min, km, cls = "", label = t("from_rome")) =>
    `<span class="sign ${cls}" title="${esc(label)}" aria-label="${esc(fmtMin(min) + " " + label)}">${ICON.car}<b>${fmtMin(min)}</b>${km != null ? `<small>${km} km</small>` : ""}</span>`;
  const pips = (n, max = 3) => `<span class="pips" aria-hidden="true">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? "on" : ""}"></i>`).join("")}</span>`;
  const kidsBadge = (n) => n ? `<span class="flag" title="${esc(t("kids"))}">${pips(n)} ${esc(t("kids_lvl")[n])}</span>` : "";
  const priBadge = (p) => p ? `<span class="pri pri-${p}" title="${esc(t("pri")[p])}">${p}</span>` : "";
  const themeChips = (arr, n = 9) => (arr || []).slice(0, n).map((x) => `<span class="chip">${esc(L(THEMES[x]))}</span>`).join("");
  const flag = (label) => `<span class="flag">${ICON.check}${esc(label)}</span>`;
  function costLabel(c) {
    if (c === 0) return t("cost_free");
    if (c == null) return t("cost_unknown");
    return t("cost_approx", { c: Math.round(c) });
  }
  function monthsBar(ms) {
    const now = new Date().getMonth() + 1;
    return `<div class="months" aria-label="${esc(t("best_months"))}">${t("months_short").map((m, i) =>
      `<span class="${(ms || []).includes(i + 1) ? "on" : ""} ${i + 1 === now ? "now" : ""}" title="${esc(t("months_long")[i])}">${m}</span>`).join("")}</div>`;
  }
  function imgBlock(p, w, cls = "card-img") {
    const src = thumb(p.img, w);
    return `<div class="${cls}">${src
      ? `<img src="${esc(src)}" alt="${esc(p.name)}" loading="lazy" decoding="async" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'noimg',innerHTML:'<span>${esc(p.name).replace(/'/g, "")}</span>'}))">`
      : `<div class="noimg"><span>${esc(p.name)}</span></div>`}`;
  }
  function credit(img) {
    if (!img) return "";
    return `<p class="credit">${esc(t("photo"))}: <a href="${esc(img.page)}" target="_blank" rel="noopener">${esc(img.artist)}</a>, ${img.license_url ? `<a href="${esc(img.license_url)}" target="_blank" rel="noopener">${esc(img.license)}</a>` : esc(img.license)}, Wikimedia Commons</p>`;
  }
  function killMaps() { S.maps.forEach((m) => { try { m.remove(); } catch (e) { /* noop */ } }); S.maps = []; }
  function tiles(map) {
    // OpenStreetMap standard tiles (free with attribution; low-traffic site). Dark theme: CSS filter on the tile pane.
    L_.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);
  }
  const L_ = window.L;
  function isDark() {
    const th = document.documentElement.dataset.theme;
    return th ? th === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  function dotIcon(min, size = 14) {
    return L_.divIcon({ className: "", html: `<div class="mk" style="width:${size}px;height:${size}px;background:${bandColor(min)}"></div>`, iconSize: [size, size], iconAnchor: [size / 2, size / 2] });
  }
  const romeIcon = () => L_.divIcon({ className: "", html: '<div class="mk-rome"></div>', iconSize: [18, 18], iconAnchor: [9, 9] });
  const stopIcon = (n) => L_.divIcon({ className: "", html: `<div class="mk-stop">${n}</div>`, iconSize: [26, 26], iconAnchor: [13, 13] });
  function gmapsUrl(ids) {
    const pts = ids.map((id) => S.byId[id]).filter(Boolean).map((p) => `${p.lat},${p.lon}`);
    const o = `${ORIGIN.lat},${ORIGIN.lon}`;
    return `https://www.google.com/maps/dir/?api=1&origin=${o}&destination=${o}&waypoints=${encodeURIComponent(pts.join("|"))}&travelmode=driving`;
  }
  function mIdx(id) { return S.matrix ? S.matrix.ids.indexOf(id) : -1; }
  function drive(a, b) {
    const i = mIdx(a), j = mIdx(b);
    if (i < 0 || j < 0) return null;
    return { min: S.matrix.min[i][j], km: S.matrix.km[i][j] };
  }

  /* ---------- language, theme, nav ---------- */
  function detectLang() {
    const q = new URLSearchParams(location.search).get("lang");
    if (LANGS.includes(q)) return q;
    const st = store.get("lang", null);
    if (LANGS.includes(st)) return st;
    for (const l of navigator.languages || [navigator.language || "it"]) {
      const c = String(l).slice(0, 2).toLowerCase();
      if (LANGS.includes(c)) return c;
    }
    return "it";
  }
  function applyStatic() {
    document.documentElement.lang = S.lang;
    $$("[data-i18n]").forEach((n) => { n.textContent = t(n.dataset.i18n); });
    $$("[data-i18n-title]").forEach((n) => { n.title = t(n.dataset.i18nTitle); });
    $$("[data-i18n-aria]").forEach((n) => { n.setAttribute("aria-label", t(n.dataset.i18nAria)); });
    $$(".langs button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === S.lang)));
    if (S.data) $("#updated").textContent = t("updated", { d: S.data.generated });
    updateTrayCount();
  }
  function setLang(l) { S.lang = l; store.set("lang", l); applyStatic(); route(true); }
  function updateTrayCount() {
    const n = store.get("tray", []).length;
    const el = $("#trayCount"); el.hidden = !n; el.textContent = n;
  }

  /* ---------- router ---------- */
  function route(keepScroll) {
    const h = decodeURIComponent(location.hash.replace(/^#\/?/, "")) || "gite";
    const [page, id] = h.split("/");
    $$("[data-nav]").forEach((a) => {
      const on = a.dataset.nav === page || (page === "gita" && a.dataset.nav === "gite") || (page === "luogo" && a.dataset.nav === "luoghi");
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    const nav = $(".nav"), cur = $(".nav [aria-current]");
    if (nav && cur && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = cur.offsetLeft - nav.clientWidth / 2 + cur.clientWidth / 2;
    killMaps();
    document.body.classList.toggle("is-map", page === "mappa");
    const pages = { gite: renderTrips, gita: renderTrip, mappa: renderMap, luoghi: renderPlaces, luogo: renderPlace, calendario: renderCalendar, componi: renderCompose, tutor: renderTutor };
    (pages[page] || renderTrips)(id);
    if (!keepScroll) window.scrollTo(0, 0);
    const title = { gite: t("nav_trips"), gita: (S.trips[id] && L(S.trips[id].text).title), mappa: t("nav_map"), luoghi: t("nav_places"), luogo: S.byId[id] && S.byId[id].name, calendario: t("nav_calendar"), componi: t("nav_compose"), tutor: t("nav_tutor") }[page];
    document.title = (title ? title + " · " : "") + "iLazio";
  }

  /* ---------- driving-time radar (the signature view) ---------- */
  const R = 170, RMAX = 180;
  function radarXY(p) {
    const cos = Math.cos(ORIGIN.lat * Math.PI / 180);
    const dx = (p.lon - ORIGIN.lon) * cos, dy = p.lat - ORIGIN.lat;
    const a = Math.atan2(dx, dy);
    const r = Math.min(p.min, 198) / RMAX * R;
    return [r * Math.sin(a), -r * Math.cos(a)];
  }
  function radarSVG() {
    const rings = [60, 120, 180].map((m) => {
      const r = m / RMAX * R;
      return `<circle class="ring" r="${r}"/><text class="ring-lab" x="4" y="${-r - 4}">${m / 60} h</text>`;
    }).join("");
    const pts = S.data.places.slice().sort((a, b) => b.min - a.min).map((p) => {
      const [x, y] = radarXY(p);
      const rr = p.priority === "A" ? 5 : p.priority === "B" ? 4.1 : 3.3;
      return `<circle class="pt" data-id="${p.id}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rr}" fill="var(--t${band(p.min)})" tabindex="-1"><title>${esc(p.name)} · ${fmtMin(p.min)}</title></circle>`;
    }).join("");
    const sea = 250 * Math.PI / 180;
    return `<svg class="radar" viewBox="-205 -205 410 410" role="img" aria-label="${esc(t("radar_label"))}">
      <circle class="reach" r="${S.tf.max / RMAX * R}" id="reach"/>
      ${rings}
      <text class="compass" x="0" y="-196" text-anchor="middle">N</text>
      <text class="sea-lab" x="${(135 * Math.sin(sea)).toFixed(0)}" y="${(-135 * Math.cos(sea)).toFixed(0)}" text-anchor="middle">Tirreno</text>
      ${pts}
      <rect class="rome" x="-5" y="-5" width="10" height="10" rx="2"/>
      <text class="rome-lab" x="9" y="4">Roma</text>
    </svg>`;
  }
  function bindRadar(box, filterFn) {
    const tip = $(".radar-tip", box);
    const svg = $("svg", box);
    $$(".pt", svg).forEach((c) => {
      c.addEventListener("mouseenter", () => {
        const p = S.byId[c.dataset.id];
        const bb = svg.getBoundingClientRect(), cb = c.getBoundingClientRect(), ob = box.getBoundingClientRect();
        tip.textContent = `${p.name} · ${fmtMin(p.min)}`;
        tip.style.left = (cb.left + cb.width / 2 - ob.left) + "px";
        tip.style.top = (cb.top - ob.top) + "px";
        tip.hidden = false;
        void bb;
      });
      c.addEventListener("mouseleave", () => { tip.hidden = true; });
      c.addEventListener("click", () => { location.hash = "#/luogo/" + c.dataset.id; });
    });
    return () => {
      $("#reach", svg).setAttribute("r", S.tf.max / RMAX * R);
      $$(".pt", svg).forEach((c) => c.classList.toggle("off", !filterFn(S.byId[c.dataset.id])));
    };
  }

  /* ---------- trips list (home) ---------- */
  function tripReach(tr) { return tr.legs[0].min; }
  function tripMatches(tr) {
    const f = S.tf;
    if (f.dur !== "any" && String(tr.days) !== f.dur) return false;
    if (tripReach(tr) > f.max) return false;
    if (f.month && !(tr.months || []).includes(+f.month)) return false;
    if (f.theme && !(tr.themes || []).includes(f.theme)) return false;
    return true;
  }
  function placeMatchesTF(p) {
    const f = S.tf;
    if (p.min > f.max) return false;
    if (f.month && !(p.months || []).includes(+f.month)) return false;
    if (f.theme && !(p.themes || []).includes(f.theme)) return false;
    return true;
  }
  function routeLine(stops) {
    const st = (name, cls = "") => `<span class="st ${cls}">${esc(name)}</span>`;
    return `<div class="route">${st("Roma", "rome")}${stops.map((id) => `<span class="ln"></span>${st(shortName(S.byId[id]))}`).join("")}<span class="ln"></span>${st("Roma", "rome")}</div>`;
  }
  function shortName(p) { return p ? p.name.split(" (")[0].replace(/ e .*$/, "").replace(/^Abbazia di /, "") : "?"; }
  function ticket(tr) {
    const tx = L(tr.text) || {};
    const long = tr.days === 1 && tr.drive_min > 270;
    return `<a class="ticket" href="#/gita/${tr.id}">
      <div class="ticket-main">
        <h3>${esc(tx.title || tr.id)}</h3>
        ${routeLine(tr.stops)}
        <p>${esc(tx.pitch || "")}</p>
        <div class="ticket-meta">${kidsBadge(tr.kids)}<span class="chips">${themeChips(tr.themes, 3)}</span></div>
        ${long ? `<span class="warn">${esc(t("long_day"))}</span>` : ""}
      </div>
      <div class="ticket-stub">
        ${sign(tripReach(tr), null, "", t("one_way"))}
        <div class="stub-row">${esc(t("drive_total"))}<b>${fmtMin(tr.drive_min)}</b></div>
        <div class="stub-row">${esc(tr.days === 2 ? t("weekend") : t("day_trip"))}<b>${plural(tr.stops.length, "stops")}</b></div>
        <div class="stub-row">${esc(t("cost"))}<b>${esc(costLabel(tr.cost))}</b></div>
      </div>
    </a>`;
  }
  function renderTrips() {
    const f = S.tf;
    const themeOpts = Object.keys(THEMES).sort((a, b) => L(THEMES[a]).localeCompare(L(THEMES[b]))).map((k) => `<option value="${k}" ${f.theme === k ? "selected" : ""}>${esc(L(THEMES[k]).toLowerCase())}</option>`).join("");
    const monthOpts = `<option value="0">${esc(t("month_any"))}</option>` + t("months_long").map((m, i) => `<option value="${i + 1}" ${+f.month === i + 1 ? "selected" : ""}>${esc(t("month_in", { m }))}</option>`).join("");
    view.innerHTML = `
    <section class="hero"><div class="wrap hero-grid">
      <div>
        <h1>${esc(t("hero_title"))}</h1>
        <p class="sentence">${esc(t("s_a"))}
          <span class="ctl"><select id="fDur" aria-label="${esc(t("day_trip"))}">
            <option value="any">${esc(t("dur_any"))}</option><option value="1" ${f.dur === "1" ? "selected" : ""}>${esc(t("dur_1"))}</option><option value="2" ${f.dur === "2" ? "selected" : ""}>${esc(t("dur_2"))}</option>
          </select></span>
          ${esc(t("s_b"))}
          <span class="ctl time"><span class="time-ctl"><input type="range" id="fMax" min="30" max="180" step="15" value="${f.max}" aria-label="${esc(t("max_time"))}"><output id="fMaxOut" for="fMax">${fmtMin(f.max)}</output></span></span>
          ${esc(t("s_c"))}
          <span class="ctl"><select id="fMonth" aria-label="${esc(t("best_months"))}">${monthOpts}</select></span>,
          ${esc(t("s_d"))}
          <span class="ctl"><select id="fTheme" aria-label="${esc(t("theme_label"))}"><option value="">${esc(t("theme_any"))}</option>${themeOpts}</select></span>${esc(t("s_e"))}
        </p>
        <div class="hero-stats"><span id="statTrips"></span><span id="statPlaces"></span><button type="button" class="linkish" id="fReset">${esc(t("reset"))}</button></div>
      </div>
      <div class="radar-box" id="radarBox">${radarSVG()}<div class="radar-tip" hidden></div><p class="radar-cap">${esc(t("radar_caption"))}</p></div>
    </div></section>
    <section class="section"><div class="wrap">
      <div class="tickets" id="tickets"></div>
      <div class="panel" style="margin-top:28px;display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:space-between">
        <div><h3>${esc(t("compose_cta_t"))}</h3><p class="muted" style="margin:0">${esc(t("compose_cta_d"))}</p></div>
        <a class="btn primary" href="#/componi">${ICON.plus}${esc(t("compose_cta_b"))}</a>
      </div>
    </div></section>`;
    const upd = bindRadar($("#radarBox"), placeMatchesTF);
    const update = () => {
      const list = S.data.trips.filter(tripMatches).sort((a, b) => tripReach(a) - tripReach(b) || a.drive_min - b.drive_min);
      $("#tickets").innerHTML = list.length ? list.map(ticket).join("") : `<div class="panel"><p style="margin:0">${esc(t("no_trips"))}</p></div>`;
      const np = S.data.places.filter(placeMatchesTF).length;
      $("#statTrips").innerHTML = `<b>${list.length}</b> ${esc(list.length === 1 ? t("results_trips_1").replace(/^1 /, "") : t("results_trips", { n: "" }).trim())}`;
      $("#statPlaces").innerHTML = `<b>${np}</b> ${esc(np === 1 ? t("results_places_1").replace(/^1 /, "") : t("results_places", { n: "" }).trim())}`;
      $("#fMaxOut").textContent = fmtMin(S.tf.max);
      upd();
    };
    $("#fDur").onchange = (e) => { f.dur = e.target.value; update(); };
    $("#fMax").oninput = (e) => { f.max = +e.target.value; update(); };
    $("#fMonth").onchange = (e) => { f.month = +e.target.value; update(); };
    $("#fTheme").onchange = (e) => { f.theme = e.target.value; update(); };
    $("#fReset").onclick = () => { Object.assign(f, { dur: "any", max: 180, month: 0, theme: "" }); renderTrips(); };
    update();
  }

  /* ---------- trip page ---------- */
  function placeName(id) { return id === "roma" ? "Roma" : (S.byId[id] ? S.byId[id].name : id); }
  function upcomingEvents(placeIds, limit = 8) {
    if (!S.events) return [];
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const horizon = new Date(today); horizon.setMonth(horizon.getMonth() + 12);
    return S.events.events.filter((e) => placeIds.includes(e.place) && e.end && new Date(e.end) >= today && new Date(e.start || e.end) <= horizon)
      .sort((a, b) => (a.start || "").localeCompare(b.start || "")).slice(0, limit);
  }
  function eventItem(e) {
    const p = e.place && S.byId[e.place];
    return `<li class="ev">
      <div class="ev-date">${esc(L(e.when))}<small>${esc(t("ev_type")[e.type] || "")}</small></div>
      <div>
        <h3>${esc(e.title)}</h3>
        <p>${esc(L(e.desc))}</p>
        <div class="ev-meta">
          ${p ? `<a href="#/luogo/${p.id}">${esc(p.name)}</a>` : `<span>${esc(e.where)}</span>`}
          ${p ? sign(p.min, null, "sm") : ""}
          <span class="rel rel-${e.rel}" title="${esc(t("rel_d")[e.rel])}">${esc(t("rel")[e.rel])}</span>
          ${L(e.note) ? `<span>${esc(L(e.note))}</span>` : ""}
        </div>
      </div>
    </li>`;
  }
  function routeMap(elId, stops) {
    const el = document.getElementById(elId);
    if (!el || !L_) return;
    const map = L_.map(el, { scrollWheelZoom: false, attributionControl: true });
    S.maps.push(map);
    tiles(map);
    const pts = [[ORIGIN.lat, ORIGIN.lon]];
    L_.marker([ORIGIN.lat, ORIGIN.lon], { icon: romeIcon(), title: "Roma" }).addTo(map);
    stops.forEach((id, i) => {
      const p = S.byId[id]; if (!p) return;
      pts.push([p.lat, p.lon]);
      L_.marker([p.lat, p.lon], { icon: stopIcon(i + 1), title: p.name }).addTo(map).bindPopup(`<div class="pop"><h4>${esc(p.name)}</h4><a href="#/luogo/${p.id}">${esc(t("map_open"))}</a></div>`);
    });
    pts.push([ORIGIN.lat, ORIGIN.lon]);
    L_.polyline(pts, { color: getComputedStyle(document.documentElement).getPropertyValue("--sign").trim() || "#6E4320", weight: 3, dashArray: "6 6", opacity: .9 }).addTo(map);
    map.fitBounds(L_.latLngBounds(pts), { padding: [24, 24] });
  }
  function renderTrip(id) {
    const tr = S.trips[id];
    if (!tr) { location.hash = "#/gite"; return; }
    const tx = L(tr.text) || {};
    const legs = tr.legs.map((l, i) => {
      const lab = i === 0 ? `${t("leg_from_rome")} → ${placeName(l.to)}` : l.to === "roma" ? `${placeName(l.from)} → ${t("leg_to_rome")}` : `${placeName(l.from)} → ${placeName(l.to)}`;
      return `<li><span>${esc(lab)}</span>${sign(l.min, l.km, "sm", "")}</li>`;
    }).join("");
    const evs = upcomingEvents(tr.stops);
    view.innerHTML = `
    <div class="wrap">
      <nav class="crumbs"><a href="#/gite">← ${esc(t("back_trips"))}</a></nav>
      <header class="detail-head">
        <h1>${esc(tx.title)}</h1>
        <p class="tagline">${esc(tx.pitch)}</p>
        ${routeLine(tr.stops)}
        <div class="chips" style="align-items:center;gap:10px 16px">
          ${sign(tripReach(tr), null, "lg", t("one_way"))}
          <span class="chip">${esc(tr.days === 2 ? t("weekend") : t("day_trip"))}</span>
          <span class="flag"><b>${fmtMin(tr.drive_min)}</b>&nbsp;${esc(t("drive_total"))} · ${tr.drive_km} km</span>
          <span class="flag">${esc(t("cost"))}: <b>&nbsp;${esc(costLabel(tr.cost))}</b></span>
          ${kidsBadge(tr.kids)}
          <span class="flag">${esc(t("effort"))}: <b>&nbsp;${esc(t("effort_lvl")[tr.effort] || "")}</b></span>
        </div>
        ${tr.days === 1 && tr.drive_min > 270 ? `<p class="warn" style="color:var(--t3);font-weight:600;margin:0">${esc(t("long_day"))}</p>` : ""}
      </header>
      <div class="detail-grid">
        <div class="prose">
          <h2>${esc(t("programme"))}</h2>
          <ol class="timeline">${(tx.plan || []).map((s) => `<li><span class="tm">${esc(s.t)}</span><div class="tx">${md(s.d)}</div></li>`).join("")}</ol>
          <div class="kv">
            ${tx.kids ? `<div><h3>${esc(t("for_kids"))}</h3><p>${md(tx.kids)}</p></div>` : ""}
            ${tx.lunch ? `<div><h3>${esc(t("lunch"))}</h3><p>${md(tx.lunch)}</p></div>` : ""}
            ${tx.rain ? `<div><h3>${esc(t("rain_plan"))}</h3><p>${md(tx.rain)}</p></div>` : ""}
            ${(tx.notes || []).length ? `<div><h3>${esc(t("notes"))}</h3><ul>${tx.notes.map((n) => `<li>${md(n)}</li>`).join("")}</ul></div>` : ""}
          </div>
          <h2>${esc(t("stops_title"))}</h2>
          <div class="stop-cards">${tr.stops.map((sid) => placeCard(S.byId[sid])).join("")}</div>
        </div>
        <aside>
          <div class="mini-map" id="tripMap"></div>
          <div class="panel" style="margin-top:16px">
            <h3>${esc(t("route"))}</h3>
            <ul class="legs">${legs}<li class="total"><span>${esc(t("drive_total"))}</span><span>${fmtMin(tr.drive_min)} · ${tr.drive_km} km</span></li></ul>
            <p class="small muted" style="margin:10px 0 0">${esc(t("drive_note"))}</p>
          </div>
          <div class="panel">
            <h3>${esc(t("best_months"))}</h3>${monthsBar(tr.months)}
          </div>
          <div class="btn-row no-print" style="margin-top:16px">
            <a class="btn primary" href="${gmapsUrl(tr.stops)}" target="_blank" rel="noopener">${ICON.map}${esc(t("open_gmaps"))}</a>
            <button type="button" class="btn" id="printBtn">${ICON.print}${esc(t("print"))}</button>
            <button type="button" class="btn" id="copyBtn">${ICON.link}${esc(t("copy_link"))}</button>
          </div>
        </aside>
      </div>
      <section class="section no-print" style="padding-top:0">
        <h2 style="margin-bottom:14px">${esc(t("events_here"))}</h2>
        ${evs.length ? `<ul class="events">${evs.map(eventItem).join("")}</ul>` : `<p class="muted">${esc(t("no_events_here"))}</p>`}
      </section>
    </div>`;
    routeMap("tripMap", tr.stops);
    $("#printBtn").onclick = () => window.print();
    $("#copyBtn").onclick = () => copyLink();
  }
  function copyLink() {
    const url = location.href.split("?")[0] + (location.href.includes("?") ? "" : "") ;
    const u = new URL(url); u.searchParams.set("lang", S.lang);
    const s = u.toString().replace(/\?lang=(\w+)(#.*)?$/, (m, l, h) => `?lang=${l}${h || ""}`);
    (navigator.clipboard ? navigator.clipboard.writeText(s) : Promise.reject()).then(() => toast(t("copied")), () => prompt("URL", s));
  }

  /* ---------- places ---------- */
  function placeCard(p) {
    if (!p) return "";
    const tx = L(p.text) || {};
    return `<a class="card" href="#/luogo/${p.id}">
      ${imgBlock(p, 500)}${sign(p.min, p.km, "sm")}</div>
      <div class="card-body">
        <h3>${priBadge(p.priority)}<span>${esc(p.name)}</span>${p.new ? `<span class="new">${esc(t("new_badge"))}</span>` : ""}</h3>
        <p>${esc(tx.tagline || "")}</p>
        <div class="card-foot"><span>${esc(L(S.zones[p.zone]))}</span>${p.kids ? pips(p.kids) : ""}</div>
      </div>
    </a>`;
  }
  function placeMatchesPF(p) {
    const f = S.pf;
    if (f.q) {
      const q = norm(f.q);
      const hay = norm(p.name + " " + (p.extras || []).map((e) => e.name).join(" ") + " " + L(S.zones[p.zone]) + " " + (L(p.text).tagline || ""));
      if (!hay.includes(q)) return false;
    }
    if (f.zone && p.zone !== f.zone) return false;
    if (p.min > f.max) return false;
    if (f.kids && p.kids < 3) return false;
    if (f.free && !(p.free_u18 || p.cost === 0)) return false;
    if (f.train && !p.train) return false;
    if (f.rain && !p.rain) return false;
    if (f.themes.length && !f.themes.every((x) => (p.themes || []).includes(x))) return false;
    return true;
  }
  function renderPlaces() {
    const f = S.pf;
    const zoneOpts = S.data.zones.map((z) => `<option value="${z.id}" ${f.zone === z.id ? "selected" : ""}>${esc(L(z.name))}</option>`).join("");
    const maxOpts = [60, 90, 120, 150, 180, 999].map((m) => `<option value="${m}" ${f.max === m ? "selected" : ""}>${m === 999 ? "—" : fmtMin(m)}</option>`).join("");
    const sortOpts = ["time", "pri", "kids", "name"].map((k) => `<option value="${k}" ${f.sort === k ? "selected" : ""}>${esc(t("sort_" + k))}</option>`).join("");
    const tog = (k, lab) => `<label class="toggle"><input type="checkbox" data-k="${k}" ${f[k] ? "checked" : ""}>${esc(lab)}</label>`;
    view.innerHTML = `
    <div class="wrap">
      <div class="section-head" style="padding-top:28px"><div><h1>${esc(t("places_title"))}</h1></div></div>
      <div class="fbar">
        <label class="field"><input type="search" id="pq" placeholder="${esc(t("search"))}" value="${esc(f.q)}" aria-label="${esc(t("search"))}"></label>
        <label class="field">${esc(t("zone"))}<select id="pz"><option value="">${esc(t("zone_any"))}</option>${zoneOpts}</select></label>
        <label class="field">${esc(t("max_time"))}<select id="pm">${maxOpts}</select></label>
        <label class="field">${esc(t("sort"))}<select id="ps">${sortOpts}</select></label>
        ${tog("kids", t("only_kids"))}${tog("free", t("free_u18"))}${tog("train", t("train"))}${tog("rain", t("rain"))}
        <div class="chips theme-chips" id="pth">${Object.keys(THEMES).map((k) => `<button type="button" class="chip" data-th="${k}" aria-pressed="${f.themes.includes(k)}">${esc(L(THEMES[k]))}</button>`).join("")}</div>
        <span class="count" id="pcount"></span>
      </div>
      <div class="cards" id="pcards"></div>
      <div style="height:40px"></div>
    </div>`;
    const priN = { A: 0, B: 1, C: 2 };
    const update = () => {
      let list = S.data.places.filter(placeMatchesPF);
      const s = f.sort;
      list.sort((a, b) => s === "name" ? a.name.localeCompare(b.name) : s === "pri" ? (priN[a.priority] - priN[b.priority]) || a.min - b.min : s === "kids" ? (b.kids - a.kids) || a.min - b.min : a.min - b.min);
      $("#pcards").innerHTML = list.map(placeCard).join("") || `<div class="panel">${esc(t("no_trips"))}</div>`;
      $("#pcount").textContent = plural(list.length, "results_places");
    };
    $("#pq").oninput = (e) => { f.q = e.target.value; update(); };
    $("#pz").onchange = (e) => { f.zone = e.target.value; update(); };
    $("#pm").onchange = (e) => { f.max = +e.target.value; update(); };
    $("#ps").onchange = (e) => { f.sort = e.target.value; update(); };
    $$(".toggle input", view).forEach((c) => { c.onchange = () => { f[c.dataset.k] = c.checked; update(); }; });
    $$("#pth .chip").forEach((b) => {
      b.onclick = () => {
        const k = b.dataset.th; const i = f.themes.indexOf(k);
        if (i >= 0) f.themes.splice(i, 1); else f.themes.push(k);
        b.setAttribute("aria-pressed", String(i < 0)); update();
      };
    });
    update();
  }
  function nearby(id, n = 6) {
    const i = mIdx(id); if (i < 0) return [];
    return S.matrix.ids.map((pid, j) => ({ pid, m: (S.matrix.min[i][j] + S.matrix.min[j][i]) / 2 }))
      .filter((x) => x.pid !== id && x.pid !== "roma" && S.byId[x.pid])
      .sort((a, b) => a.m - b.m).slice(0, n);
  }
  function renderPlace(id) {
    const p = S.byId[id];
    if (!p) { location.hash = "#/luoghi"; return; }
    const tx = L(p.text) || {};
    const inTrips = S.data.trips.filter((tr) => tr.stops.includes(id));
    const evs = upcomingEvents([id], 6);
    const tray = store.get("tray", []);
    const inTray = tray.includes(id);
    const list = (arr) => (arr || []).length ? `<ul>${arr.map((x) => `<li>${md(x)}</li>`).join("")}</ul>` : "";
    view.innerHTML = `
    <div class="wrap">
      <nav class="crumbs"><a href="#/luoghi">← ${esc(t("back_places"))}</a></nav>
      <header class="detail-head">
        <div class="muted small">${esc(L(S.zones[p.zone]))} · ${esc(p.region)} (${esc(p.prov)})</div>
        <h1>${esc(p.name)} ${p.new ? `<span class="new" style="vertical-align:middle;font-size:.9rem">${esc(t("new_badge"))}</span>` : ""}</h1>
        <p class="tagline">${esc(tx.tagline || "")}</p>
        <div class="chips" style="align-items:center;gap:10px 16px">
          ${sign(p.min, p.km, "lg")}
          ${p.priority ? `<span class="flag">${priBadge(p.priority)} ${esc(t("pri")[p.priority])}</span>` : ""}
          ${kidsBadge(p.kids)}
          <span class="chips">${themeChips(p.themes)}</span>
        </div>
      </header>
      ${p.img ? `<figure style="margin:0 0 28px">${imgBlock(p, 1280, "hero-img")}</div>${credit(p.img)}</figure>` : ""}
      <div class="detail-grid">
        <div class="prose">
          ${tx.summary ? `<p style="font-size:1.12rem">${md(tx.summary)}</p>` : ""}
          ${(tx.see || []).length ? `<h2>${esc(t("what_to_see"))}</h2>${list(tx.see)}` : ""}
          ${tx.kids ? `<h2>${esc(t("for_kids"))}</h2><p>${md(tx.kids)}</p>` : ""}
          ${(tx.tips || []).length ? `<h2>${esc(t("tips"))}</h2>${list(tx.tips)}` : ""}
          ${tx.food ? `<h2>${esc(t("food"))}</h2><p>${md(tx.food)}</p>` : ""}
          ${tx.verdict ? `<h2>${esc(t("verdict"))}</h2><p>${md(tx.verdict)}</p>` : ""}
          ${(p.verify || []).length ? `<div class="verify"><h3>${esc(t("verify_title"))}</h3><ul>${p.verify.map((v) => `<li>${esc(L(v))}</li>`).join("")}</ul></div>` : ""}
          ${inTrips.length ? `<h2>${esc(t("in_trips"))}</h2><div class="tickets">${inTrips.map(ticket).join("")}</div>` : ""}
          ${evs.length ? `<h2>${esc(t("events_here"))}</h2><ul class="events">${evs.map(eventItem).join("")}</ul>` : ""}
        </div>
        <aside>
          <div class="panel">
            <dl class="facts">
              <dt>${esc(t("visit"))}</dt><dd>${p.visit_h ? esc(t("visit_h", { h: String(p.visit_h).replace(".", S.lang === "en" ? "." : ",") })) : "—"}</dd>
              <dt>${esc(t("cost"))}</dt><dd>${esc(costLabel(p.cost))}</dd>
              <dt>${esc(t("effort"))}</dt><dd>${esc(t("effort_lvl")[p.effort] || "—")}</dd>
            </dl>
            <div class="chips" style="flex-direction:column;gap:6px;margin-top:12px">
              ${p.free_u18 ? flag(t("free_u18")) : ""}${p.train ? flag(t("train")) : ""}${p.rain ? flag(t("rain")) : ""}${p.booking ? flag(t("booking")) : ""}
            </div>
            <h3 style="margin-top:14px">${esc(t("best_months"))}</h3>${monthsBar(p.months)}
            <div class="btn-row no-print" style="margin-top:16px">
              <button type="button" class="btn ${inTray ? "" : "sun"}" id="addTray" ${inTray ? "disabled" : ""}>${inTray ? ICON.check : ICON.plus}${esc(inTray ? t("added_compose") : t("add_compose"))}</button>
            </div>
          </div>
          <div class="mini-map" id="placeMap" style="margin-top:16px"></div>
          <div class="panel" style="margin-top:16px">
            <h3>${esc(t("nearby"))}</h3>
            <ul class="near">${nearby(id).map((x) => { const q = S.byId[x.pid]; return `<li><a href="#/luogo/${q.id}"><span>${esc(q.name)}</span><small>${esc(t("min_drive", { t: fmtMin(x.m) }))}</small></a></li>`; }).join("")}</ul>
          </div>
          ${(p.web || []).length ? `<div class="panel"><h3>${esc(t("web"))}</h3><ul class="links">${p.web.map((u) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""))}</a></li>`).join("")}</ul></div>` : ""}
          ${(p.sources || []).length ? `<div class="panel"><h3>${esc(t("sources"))}</h3><ul class="links small">${p.sources.map((u) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(u.replace(/^https?:\/\/(www\.)?/, "").slice(0, 70))}</a></li>`).join("")}</ul></div>` : ""}
        </aside>
      </div>
    </div>`;
    // map
    const el = $("#placeMap");
    if (el && L_) {
      const map = L_.map(el, { scrollWheelZoom: false }); S.maps.push(map); tiles(map);
      L_.marker([p.lat, p.lon], { icon: stopIcon("★"), title: p.name }).addTo(map);
      const b = [[p.lat, p.lon]];
      (p.extras || []).forEach((e) => { L_.marker([e.lat, e.lon], { icon: dotIcon(p.min, 12), title: e.name }).addTo(map).bindTooltip(e.name); b.push([e.lat, e.lon]); });
      if (b.length > 1) map.fitBounds(b, { padding: [30, 30], maxZoom: 13 }); else map.setView([p.lat, p.lon], 12);
    }
    const add = $("#addTray");
    if (add) add.onclick = () => {
      const tr = store.get("tray", []);
      if (!tr.includes(id)) { tr.push(id); while (tr.length > 5) tr.shift(); store.set("tray", tr); }
      updateTrayCount(); toast(t("added_compose")); renderPlace(id);
    };
  }

  /* ---------- map ---------- */
  function renderMap() {
    const f = S.mf;
    const themeOpts = Object.keys(THEMES).map((k) => `<option value="${k}" ${f.theme === k ? "selected" : ""}>${esc(L(THEMES[k]))}</option>`).join("");
    view.innerHTML = `
    <div class="map-page">
      <div class="map-side">
        <h1 style="font-size:1.8rem">${esc(t("map_title"))}</h1>
        <label class="field" style="flex-wrap:wrap">${esc(t("max_time"))} <input type="range" id="mMax" min="30" max="180" step="15" value="${f.max}"> <output id="mMaxOut">${fmtMin(f.max)}</output></label>
        <label class="field">${esc(t("theme_label"))}<select id="mTheme"><option value="">${esc(t("theme_any"))}</option>${themeOpts}</select></label>
        <label class="toggle"><input type="checkbox" id="mKids" ${f.kids ? "checked" : ""}>${esc(t("only_kids"))}</label>
        <div class="legend"><b>${esc(t("map_legend"))}</b>
          <span><i class="dot b1"></i> ${esc(t("band1"))}</span><span><i class="dot b2"></i> ${esc(t("band2"))}</span><span><i class="dot b3"></i> ${esc(t("band3"))}</span>
        </div>
        <span class="count" id="mCount" style="margin:0"></span>
        <ul class="map-list" id="mList"></ul>
      </div>
      <div id="bigmap" role="region" aria-label="${esc(t("map_title"))}"></div>
    </div>`;
    const map = L_.map("bigmap", { zoomControl: true }); S.maps.push(map); tiles(map);
    map.setView([42.05, 12.75], 8);
    L_.marker([ORIGIN.lat, ORIGIN.lon], { icon: romeIcon(), title: "Roma", zIndexOffset: 1000 }).addTo(map);
    const markers = {};
    S.data.places.forEach((p) => {
      const tx = L(p.text) || {};
      const m = L_.marker([p.lat, p.lon], { icon: dotIcon(p.min, p.priority === "A" ? 16 : 13), title: p.name, riseOnHover: true })
        .bindPopup(`<div class="pop">${sign(p.min, p.km, "sm")}<h4>${esc(p.name)}</h4><p>${esc(tx.tagline || "")}</p><a href="#/luogo/${p.id}">${esc(t("map_open"))}</a></div>`);
      markers[p.id] = m;
    });
    const layer = L_.layerGroup().addTo(map);
    const ok = (p) => p.min <= f.max && (!f.theme || (p.themes || []).includes(f.theme)) && (!f.kids || p.kids >= 3);
    const update = () => {
      layer.clearLayers();
      const list = S.data.places.filter(ok).sort((a, b) => a.min - b.min);
      list.forEach((p) => layer.addLayer(markers[p.id]));
      $("#mList").innerHTML = list.map((p) => `<li><button type="button" data-id="${p.id}"><span><i class="dot b${band(p.min)}"></i> ${esc(p.name)}</span><small>${fmtMin(p.min)}</small></button></li>`).join("");
      $("#mCount").textContent = plural(list.length, "results_places");
      $("#mMaxOut").textContent = fmtMin(f.max);
      $$("#mList button").forEach((b) => { b.onclick = () => { const p = S.byId[b.dataset.id]; map.setView([p.lat, p.lon], 11); markers[p.id].openPopup(); }; });
    };
    $("#mMax").oninput = (e) => { f.max = +e.target.value; update(); };
    $("#mTheme").onchange = (e) => { f.theme = e.target.value; update(); };
    $("#mKids").onchange = (e) => { f.kids = e.target.checked; update(); };
    update();
    setTimeout(() => map.invalidateSize(), 50);
  }

  /* ---------- calendar ---------- */
  function renderCalendar() {
    const E = S.events;
    if (!E) { view.innerHTML = `<div class="wrap section"><p>${esc(t("error"))}</p></div>`; return; }
    const f = S.cf;
    const now = new Date(); now.setHours(0, 0, 0, 0);
    const curM = now.getMonth() + 1;
    const monthsOrder = Array.from({ length: 12 }, (_, i) => ((curM - 1 + i) % 12) + 1);
    const hl = (E.highlights || []).map((id) => E.events.find((e) => e.id === id)).filter(Boolean);
    view.innerHTML = `
    <div class="wrap" style="padding-bottom:30px">
      <div class="section-head" style="padding-top:28px"><div><h1>${esc(t("cal_title"))}</h1><p style="max-width:70ch">${esc(t("cal_intro"))}</p></div></div>
      <div class="fbar">
        <div class="tabs" role="group">
          <button type="button" data-mode="next" aria-pressed="${f.mode === "next"}">${esc(t("cal_next"))}</button>
          <button type="button" data-mode="month" aria-pressed="${f.mode === "month"}">${esc(t("cal_month"))}</button>
        </div>
        <label class="toggle"><input type="checkbox" id="cKids" ${f.kids ? "checked" : ""}>${esc(t("cal_kids"))}</label>
        <span class="small muted" style="display:flex;gap:12px;flex-wrap:wrap">${["ok", "est", "unk"].map((r) => `<span class="rel rel-${r}" title="${esc(t("rel_d")[r])}">${esc(t("rel")[r])}</span>`).join("")}</span>
        <span class="count" id="cCount"></span>
      </div>
      <div class="months-nav" id="cMonths" ${f.mode === "month" ? "" : "hidden"}>${monthsOrder.map((m) => `<button type="button" data-m="${m}" aria-pressed="${f.month === m}">${esc(t("months_long")[m - 1])}</button>`).join("")}</div>
      <ul class="events" id="cList"></ul>
      ${hl.length ? `<h2 style="margin:40px 0 14px">${esc(t("cal_highlights"))}</h2><ul class="events">${hl.map(eventItem).join("")}</ul>${E.clashes ? `<p class="muted small" style="margin-top:10px">${esc(L(E.clashes))}</p>` : ""}` : ""}
      ${(E.recurring || []).length ? `<div class="panel" style="margin-top:30px">${E.recurring.map((r) => `<p style="margin:0 0 8px"><b>${esc(r.where)}</b> — ${esc(L(r.text))}</p>`).join("")}</div>` : ""}
      ${(E.movable || []).length ? `<h2 style="margin:40px 0 14px">${esc(t("cal_movable"))}</h2><div class="panel" style="overflow-x:auto"><table class="simple"><thead><tr><th></th><th>2026</th><th>2027</th></tr></thead><tbody>${E.movable.map((m) => `<tr><td>${esc(L(m.ref))}</td><td>${esc(fmtDate(m.y2026))}</td><td>${esc(fmtDate(m.y2027))}</td></tr>`).join("")}</tbody></table></div>` : ""}
      ${(E.undated || []).length ? `<h2 style="margin:40px 0 14px">${esc(t("cal_undated"))}</h2><div class="panel"><table class="simple"><tbody>${E.undated.map((u) => `<tr><td>${u.place && S.byId[u.place] ? `<a href="#/luogo/${u.place}">${esc(u.where)}</a>` : esc(u.where)}</td><td><b>${esc(u.title)}</b>${L(u.desc) ? ` — ${esc(L(u.desc))}` : ""}</td></tr>`).join("")}</tbody></table>${E.no_events ? `<p class="small muted" style="margin:12px 0 0">${esc(L(E.no_events))}</p>` : ""}</div>` : ""}
      ${(E.sources || []).length ? `<details style="margin-top:30px"><summary>${esc(t("sources"))}</summary><ul class="links small" style="margin-top:10px">${E.sources.map((s) => `<li><a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.t)}</a></li>`).join("")}</ul></details>` : ""}
    </div>`;
    const update = () => {
      let list;
      if (f.mode === "next") {
        const end = new Date(now); end.setDate(end.getDate() + 60);
        list = E.events.filter((e) => e.start && e.end && new Date(e.end) >= now && new Date(e.start) <= end).sort((a, b) => a.start.localeCompare(b.start));
      } else {
        list = E.events.filter((e) => e.month === f.month).sort((a, b) => (a.start || "9").localeCompare(b.start || "9"));
      }
      if (f.kids) list = list.filter((e) => e.kids);
      $("#cList").innerHTML = list.length ? list.map(eventItem).join("") : `<li class="panel">${esc(t("no_events"))}</li>`;
      $("#cCount").textContent = plural(list.length, "events_n");
    };
    $$(".tabs button", view).forEach((b) => { b.onclick = () => { f.mode = b.dataset.mode; renderCalendar(); }; });
    $$("#cMonths button").forEach((b) => { b.onclick = () => { f.month = +b.dataset.m; $$("#cMonths button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); update(); }; });
    $("#cKids").onchange = (e) => { f.kids = e.target.checked; update(); };
    update();
  }
  function fmtDate(iso) {
    if (!iso) return "—";
    const d = new Date(iso + "T12:00:00");
    return d.toLocaleDateString(S.lang === "en" ? "en-GB" : S.lang, { weekday: "short", day: "numeric", month: "short" });
  }

  /* ---------- compose ---------- */
  function permutations(a) {
    if (a.length <= 1) return [a.slice()];
    const out = [];
    a.forEach((x, i) => permutations(a.slice(0, i).concat(a.slice(i + 1))).forEach((p) => out.push([x].concat(p))));
    return out;
  }
  function bestOrder(ids) {
    let best = null;
    for (const perm of permutations(ids)) {
      const seq = ["roma"].concat(perm, ["roma"]);
      let tot = 0;
      for (let i = 0; i < seq.length - 1; i++) { const d = drive(seq[i], seq[i + 1]); tot += d ? d.min : 999; }
      if (!best || tot < best.tot) best = { perm, tot };
    }
    return best;
  }
  function renderCompose() {
    const tray = store.get("tray", []).filter((id) => S.byId[id]);
    const C = S.compose;
    view.innerHTML = `
    <div class="wrap">
      <div class="section-head" style="padding-top:28px"><div><h1>${esc(t("compose_title"))}</h1><p style="max-width:68ch">${esc(t("compose_intro"))}</p></div></div>
      <div class="compose-grid">
        <div>
          <div class="picker no-print"><input type="search" id="cq" placeholder="${esc(t("compose_add"))}" autocomplete="off" aria-label="${esc(t("compose_add"))}"><ul class="suggest" id="cs" hidden></ul></div>
          ${tray.length ? `<ul class="tray">${tray.map((id) => `<li><span>${esc(S.byId[id].name)}</span><span style="display:flex;gap:10px;align-items:center">${sign(S.byId[id].min, null, "sm")}<button type="button" class="linkish no-print" data-rm="${id}">${esc(t("compose_remove"))}</button></span></li>`).join("")}</ul>
          <div class="inline-fields no-print">
            <label class="field">${esc(t("compose_start"))} <input type="time" id="cStart" value="${C.start}"></label>
            <label class="field">${esc(t("compose_month"))} <select id="cMonth">${t("months_long").map((m, i) => `<option value="${i + 1}" ${C.month === i + 1 ? "selected" : ""}>${esc(m)}</option>`).join("")}</select></label>
            <button type="button" class="linkish" id="cClear">${esc(t("compose_clear"))}</button>
          </div>` : `<p class="panel" style="margin-top:14px">${esc(t("compose_empty"))}</p>`}
          <div class="mini-map" id="cMap" style="margin-top:14px;height:320px" ${tray.length ? "" : "hidden"}></div>
        </div>
        <div id="cOut"></div>
      </div>
    </div>`;
    // picker
    const q = $("#cq"), sug = $("#cs");
    q.oninput = () => {
      const v = norm(q.value.trim());
      if (!v) { sug.hidden = true; return; }
      const hits = S.data.places.filter((p) => norm(p.name + " " + (p.extras || []).map((e) => e.name).join(" ")).includes(v) && !tray.includes(p.id)).slice(0, 8);
      sug.innerHTML = hits.map((p) => `<li><button type="button" data-id="${p.id}"><span>${esc(p.name)}</span><small>${fmtMin(p.min)}</small></button></li>`).join("");
      sug.hidden = !hits.length;
      $$("button", sug).forEach((b) => { b.onclick = () => { const tr = store.get("tray", []); if (!tr.includes(b.dataset.id)) { tr.push(b.dataset.id); while (tr.length > 5) tr.shift(); } store.set("tray", tr); updateTrayCount(); renderCompose(); $("#cq").focus(); }; });
    };
    q.onkeydown = (e) => { if (e.key === "ArrowDown") { const b = $("button", sug); if (b) { e.preventDefault(); b.focus(); } } };
    $$("[data-rm]").forEach((b) => { b.onclick = () => { store.set("tray", store.get("tray", []).filter((x) => x !== b.dataset.rm)); updateTrayCount(); renderCompose(); }; });
    if (!tray.length) return;
    $("#cClear").onclick = () => { store.set("tray", []); updateTrayCount(); renderCompose(); };
    $("#cStart").onchange = (e) => { C.start = e.target.value || "08:30"; drawPlan(); };
    $("#cMonth").onchange = (e) => { C.month = +e.target.value; drawPlan(); };
    const best = bestOrder(tray);
    const order = best.perm;
    function drawPlan() {
      const seq = ["roma"].concat(order, ["roma"]);
      let clockM = toMin(C.start);
      const rows = [{ t: clock(clockM), d: `${t("leg_from_rome")}` }];
      let lunchDone = false, totalDrive = 0, lastVisitEnd = 0;
      const n = order.length;
      for (let i = 1; i < seq.length; i++) {
        const d = drive(seq[i - 1], seq[i]); const dm = d ? d.min : 0; totalDrive += dm;
        clockM += dm + (seq[i] === "roma" ? 0 : 10);
        if (seq[i] === "roma") { rows.push({ t: clock(clockM), d: t("compose_back"), back: true }); break; }
        const p = S.byId[seq[i]];
        let vis = Math.round((p.visit_h || 2) * 60);
        if (n >= 3) vis = Math.min(vis, 120); else if (n === 2) vis = Math.min(vis, 180);
        rows.push({ t: clock(clockM), d: `<b>${esc(p.name)}</b> · ${esc(t("visit_for", { h: fmtMin(vis) }))} <span class="muted">(${fmtMin(dm)} ${esc(t("min_drive", { t: "" }).trim())})</span>` , id: p.id });
        const arrive = clockM;
        if (!lunchDone && arrive >= toMin("12:00")) {          // arrive around lunchtime: eat first, then visit
          const lt = Math.max(arrive, toMin("12:45"));
          rows.push({ t: clock(lt), d: t("lunch_break") });
          clockM = lt + 60 + vis; lunchDone = true;
        } else {
          clockM = arrive + vis;
          if (!lunchDone && clockM >= toMin("12:45")) {        // visit runs into lunchtime: eat at the end
            rows.push({ t: clock(clockM), d: t("lunch_break") });
            clockM += 60; lunchDone = true;
          }
        }
        lastVisitEnd = clockM;
      }
      const warns = [];
      if (totalDrive > 270) warns.push(t("warn_drive"));
      if (lastVisitEnd > toMin(SUNSET[C.month - 1])) warns.push(t("warn_dark", { m: t("months_long")[C.month - 1], t: SUNSET[C.month - 1] }));
      if (clockM > toMin("20:00")) warns.push(t("warn_late"));
      $("#cOut").innerHTML = `
        <div class="panel">
          <h2 style="font-size:1.5rem;margin-bottom:6px">${esc(t("compose_best"))}</h2>
          ${routeLine(order)}
          <p style="margin:10px 0 0"><span class="flag"><b>${fmtMin(totalDrive)}</b>&nbsp;${esc(t("compose_total"))}</span></p>
          ${warns.length ? `<div class="warnings">${warns.map((w) => `<p>${esc(w)}</p>`).join("")}</div>` : ""}
          <ol class="timeline" style="margin-top:16px">${rows.map((r) => `<li><span class="tm">${r.t}</span><div class="tx">${r.id ? r.d : esc(r.d)}</div></li>`).join("")}</ol>
          <p class="small muted">${esc(t("drive_note"))}</p>
          <div class="btn-row no-print">
            <a class="btn primary" href="${gmapsUrl(order)}" target="_blank" rel="noopener">${ICON.map}${esc(t("open_gmaps"))}</a>
            <button type="button" class="btn" onclick="window.print()">${ICON.print}${esc(t("print"))}</button>
          </div>
        </div>
        <h2 style="margin:24px 0 12px;font-size:1.4rem">${esc(t("stops_title"))}</h2>
        <div class="stop-cards">${order.map((id) => placeCard(S.byId[id])).join("")}</div>`;
    }
    drawPlan();
    $("#cMap").hidden = false;
    routeMap("cMap", order);
  }

  /* ---------- tutor ---------- */
  function renderTutor() {
    const html = (window.TUTOR && (TUTOR[S.lang] || TUTOR.it)) || "";
    view.innerHTML = `<div class="wrap"><div class="section-head" style="padding-top:28px"><h1>${esc(t("tutor_title"))}</h1></div><article class="tutor">${html}</article></div>`;
    $$(".checklist input", view).forEach((c, i) => {
      const k = "check." + S.lang + "." + i;
      c.checked = !!store.get(k, false);
      c.onchange = () => store.set(k, c.checked);
    });
  }

  /* ---------- boot ---------- */
  async function boot() {
    S.lang = detectLang();
    applyStatic();
    $$(".langs button").forEach((b) => { b.onclick = () => setLang(b.dataset.lang); });
    $("#themeBtn").onclick = () => {
      const next = isDark() ? "light" : "dark";
      document.documentElement.dataset.theme = next; store.set("theme", next);
      try { localStorage.setItem("ilazio.theme", next); } catch (e) { /* noop */ }
      route(true);
    };
    try {
      const [site, events, matrix] = await Promise.all([
        fetch("data/site.json").then((r) => r.json()),
        fetch("data/events.json").then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch("data/matrix.json").then((r) => r.json()),
      ]);
      S.data = site; S.events = events; S.matrix = matrix;
      site.places.forEach((p) => { S.byId[p.id] = p; });
      S.trips = {}; site.trips.forEach((tr) => { S.trips[tr.id] = tr; });
      site.zones.forEach((z) => { S.zones[z.id] = z.name; });
      applyStatic();
      window.addEventListener("hashchange", () => route());
      route();
    } catch (e) {
      console.error(e);
      view.innerHTML = `<div class="wrap section"><p>${esc(t("error"))}</p></div>`;
    }
  }
  boot();
})();
