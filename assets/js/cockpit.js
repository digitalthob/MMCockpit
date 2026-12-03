/* Makermobil Cockpit – Anwendungslogik
   Liest alle Zahlen aus window.MM_COCKPIT_DATA (data/cockpit-data.js bzw. WordPress-Plugin).
   Abhängigkeiten (lokal in assets/vendor): Chart.js, Leaflet – fehlen sie, erscheinen Hinweise.

   Einbindung: Container mit data-mmc-mount
     <div class="mmc" data-mmc-mount="app" data-mmc-kopf="ja" data-mmc-fuss="ja"></div>   → ganzes Cockpit
     <div class="mmc" data-mmc-mount="block" data-mmc-block="plattform"></div>            → einzelner Bereich
     <div class="mmc" data-mmc-mount="block" data-mmc-block="stationierung" data-mmc-jahr="2026"></div>
   Mehrere Container pro Seite sind möglich. */
(function () {
  "use strict";

  const D = window.MM_COCKPIT_DATA;
  if (!D) return;
  const CFG = window.MM_COCKPIT_CONFIG || {};

  // Basis-Pfad für Bilder: aus Konfiguration (WordPress) oder aus der Skript-Adresse
  const SCRIPT = document.currentScript && document.currentScript.src;
  const BASE = CFG.base || (SCRIPT ? SCRIPT.replace(/assets\/js\/cockpit\.js.*$/, "") : "");
  const IMG = (p) => (/^[\w\/.-]+$/.test(String(p || "")) ? BASE + "assets/img/" + p : "");

  const MONTHS = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
  const MON = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];
  const REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const HAS_CHART = typeof window.Chart !== "undefined";
  const HAS_MAP = typeof window.L !== "undefined";
  const C = { yellow: "#FFE566", yellow2: "#F7DB67", green: "#809F33", blue: "#4BA1D3", pink: "#CB549B", orange: "#EDA554", red: "#B52726", ink: "#161616", grey: "#A8A8A8" };

  // ── Linien-Icons (in Hexagonen, wie auf makermobil.de) ───────────────
  const ICONS = {
    truck: '<rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>',
    building: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    award: '<circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>',
    trend: '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>',
    bars: '<line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/>',
    pin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
    pie: '<path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    mail: '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>',
    tool: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    laptop: '<rect x="3" y="4" width="18" height="12" rx="2"/><line x1="1" y1="20" x2="23" y2="20"/>',
    rocket: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>',
    network: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>',
    cloud: '<path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/>',
    lifebuoy: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><line x1="4.93" y1="4.93" x2="9.17" y2="9.17"/><line x1="14.83" y1="14.83" x2="19.07" y2="19.07"/><line x1="14.83" y1="9.17" x2="19.07" y2="4.93"/><line x1="4.93" y1="19.07" x2="9.17" y2="14.83"/>',
    pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>',
    mic: '<path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/>',
    compass: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
    key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="M11.4 11.6L21 2M16 7l3 3M19 4l2 2"/>',
    list: '<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>',
  };

  // ── Helfer ──────────────────────────────────────────────────────────
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const col = (c, fb) => (/^#[0-9a-f]{3,8}$/i.test(String(c || "")) ? c : (fb || C.grey));
  const isNum = (n) => n !== null && n !== undefined && n !== "" && !isNaN(Number(n));
  const num = (n) => (isNum(n) ? Number(n).toLocaleString("de-DE") : "—");
  const pct = (a, b) => (!isNum(a) || !Number(b) ? null : (Number(a) / Number(b)) * 100);
  const fmtPct = (p) => (p == null ? "—" : p.toLocaleString("de-DE", { maximumFractionDigits: 1 }) + " %");
  const sum = (arr) => arr.reduce((s, x) => s + (isNum(x) ? Number(x) : 0), 0);
  const arr = (a) => (Array.isArray(a) ? a : []);

  const YM = /^\d{4}-\d{2}$/;
  const ymIdx = (ym) => { const [y, m] = String(ym).split("-").map(Number); return y * 12 + (m - 1); };
  const idxYear = (i) => Math.floor(i / 12);
  const idxMonth = (i) => ((i % 12) + 12) % 12;
  const idxLabel = (i) => MON[idxMonth(i)] + " " + idxYear(i);
  function fmtRange(a, z) {
    if (a === z) return idxLabel(a);
    if (idxYear(a) === idxYear(z)) return MON[idxMonth(a)] + "–" + MON[idxMonth(z)] + " " + idxYear(z);
    return idxLabel(a) + " – " + idxLabel(z);
  }
  function fmtDate(iso) {
    const d = new Date(iso + "T00:00:00");
    return isNaN(d) ? esc(iso) : d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" });
  }
  const fmtMsDate = (s) => (YM.test(s) ? MONTHS[Number(s.slice(5)) - 1] + " " + s.slice(0, 4) : s);
  function textOn(hex) {
    let c = String(hex).replace("#", "");
    if (c.length === 3) c = c.split("").map((x) => x + x).join("");
    if (c.length < 6) return "#ffffff";
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(c.substr(i, 2), 16) / 255);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.55 ? "#161616" : "#ffffff";
  }
  const truthy = (v, dflt) => (v === undefined || v === null || v === "" ? dflt : !/^(0|false|nein|no|off)$/i.test(String(v)));

  // ── Daten absichern (Werte können im WordPress-Backend unvollständig sein) ──
  D.meta = D.meta || {};
  D.meta.laufzeit = D.meta.laufzeit || {};
  if (!YM.test(D.meta.laufzeit.von || "")) D.meta.laufzeit.von = "2023-01";
  if (!YM.test(D.meta.laufzeit.bis || "")) D.meta.laufzeit.bis = "2026-12";
  D.makermobile = arr(D.makermobile).map((m) => ({ ...m, id: Number(m.id), color: col(m.color) }));
  D.orte = D.orte && typeof D.orte === "object" ? D.orte : {};
  D.module = arr(D.module);
  D.meilensteine = arr(D.meilensteine);
  D.phasen = arr(D.phasen).map((p) => ({ ...p, color: col(p.color), workshops: p.workshops || {}, personen: p.personen || {} }));

  const mmById = (id) => D.makermobile.find((m) => m.id === Number(id)) || { id, name: "MM " + id, farbe: "", color: C.grey };
  const mmLabel = (m) => m.name + (m.farbe ? " – " + m.farbe : "");
  const ort = (key) => D.orte[key] || { name: key, typ: "mz", coords: null };
  const hasCoords = (o) => Array.isArray(o.coords) && isNum(o.coords[0]) && isNum(o.coords[1]);
  const mmTag = (m) => `<span class="mmc-tag"><span class="mmc-dot" style="background:${col(m.color)}"></span>${esc(m.name)}</span>`;

  const BEL = arr(D.belegungen).filter((b) => YM.test(b.von || "") && YM.test(b.bis || ""))
    .map((b, i) => ({ ...b, mm: Number(b.mm), i, a: ymIdx(b.von), z: Math.max(ymIdx(b.von), ymIdx(b.bis)), typ: ort(b.ort).typ }));
  const months = (b, from, to) => Math.max(0, Math.min(b.z, to) - Math.max(b.a, from) + 1);
  const inRange = (b, from, to) => b.z >= from && b.a <= to;
  const firstStart = (items, key) => Math.min(...items.filter((x) => x.ort === key).map((x) => x.a));

  const PHASES = D.phasen;
  const PAST = PHASES.filter((p) => p.typ !== "ausblick");
  const LAST = PAST[PAST.length - 1] || { makermobile: null };
  const phaseYear = (p) => (p && /^\d{4}$/.test(p.key) ? Number(p.key) : null);
  const LZ_VON = idxYear(ymIdx(D.meta.laufzeit.von)), LZ_BIS = idxYear(ymIdx(D.meta.laufzeit.bis));
  const PROD = YM.test(D.meta.produktivAb || "") ? ymIdx(D.meta.produktivAb) : (LZ_BIS + 1) * 12;
  const PROD_Y = idxYear(PROD);
  const pruef = (b) => (b.pruefen ? `<span class="mmc-flag" title="${esc(b.notiz || "Angabe wird noch geprüft")}">*</span>` : "");
  const flag = (obj, hint) => (obj && obj.pruefen ? `<span class="mmc-flag" title="${esc(hint || "Wert wird noch geprüft")}">*</span>` : "");

  // Phase zu einer Angabe wie "2026", "2023/24", "aufbau", "ausblick" finden
  function findPhase(j) {
    if (j === undefined || j === null || j === "") return null;
    const s = String(j).trim().toLowerCase();
    return PHASES.find((p) => String(p.key).toLowerCase() === s || String(p.tab).toLowerCase() === s ||
      (s === "ausblick" && p.typ === "ausblick")) || null;
  }
  const lastWith = (fn) => [...PAST].reverse().find(fn) || null;
  const qualiPhase = () => lastWith((p) => arr(p.qualifizierung).length);

  // Zeitraum (Monatsindizes) für eine Phase bzw. die Innovationsphase
  function rangeFor(p) {
    const lzFrom = ymIdx(D.meta.laufzeit.von), lzTo = ymIdx(D.meta.laufzeit.bis);
    if (!p) {
      if (!BEL.length) return [lzFrom, lzTo];
      return [Math.max(lzFrom, Math.min(...BEL.map((b) => b.a))), Math.min(Math.max(...BEL.map((b) => b.z)), lzTo)];
    }
    if (p.typ === "ausblick") {
      const tail = BEL.filter((b) => b.z >= PROD);
      const starts = tail.filter((b) => b.typ !== "team").map((b) => b.a);
      return [starts.length ? Math.min(...starts) : PROD - 4, Math.max(PROD + 11, ...tail.map((b) => b.z))];
    }
    const y = phaseYear(p);
    if (y) return [y * 12, y * 12 + 11];
    return [lzFrom, Math.min(lzTo, (LZ_VON + 1) * 12 + 11)];
  }

  if (HAS_CHART) {
    Chart.defaults.font.family = "Sora, system-ui, sans-serif";
    Chart.defaults.font.size = 12;
    Chart.defaults.color = "#262626";
    Chart.defaults.borderColor = "#ececec";
    Object.assign(Chart.defaults.plugins.tooltip, {
      backgroundColor: "#fff", titleColor: "#161616", bodyColor: "#262626",
      borderColor: "#161616", borderWidth: 1.5, padding: 10, cornerRadius: 8,
      titleFont: { family: "'Source Code Pro', monospace", weight: "700" },
    });
    Chart.defaults.plugins.legend.labels.usePointStyle = true;
    if (REDUCED) Chart.defaults.animation = false;
  }

  // ── HTML-Bausteine ──────────────────────────────────────────────────
  const hexIcon = (name, color, iconColor) =>
    `<span class="mmc-hexicon" style="--c:${col(color)};--ic:${iconColor || textOn(col(color))}" aria-hidden="true"><svg viewBox="0 0 24 24">${ICONS[name] || ""}</svg></span>`;
  function kpi({ icon, value, label, sub, accent, flagHtml, raw }) {
    const shown = typeof value === "number" && isFinite(value) ? `<span data-count="${value}">${num(value)}</span>` : esc(value);
    return `<div class="mmc-kpi" style="--accent:${col(accent)}">
      ${hexIcon(icon, accent)}
      <div class="mmc-kpi-value">${raw || shown}${flagHtml || ""}</div>
      <div class="mmc-kpi-label mmc-eyebrow">${esc(label)}</div>
      ${sub ? `<div class="mmc-kpi-sub">${sub}</div>` : ""}
    </div>`;
  }
  function card({ title, eyebrow, icon, color, body, badge }) {
    return `<section class="mmc-card">
      <div class="mmc-card-head">
        ${icon ? hexIcon(icon, color || "#525252") : ""}
        <div class="mmc-card-titles">${eyebrow ? `<div class="mmc-eyebrow">${esc(eyebrow)}</div>` : ""}<h3 class="mmc-h">${title}</h3></div>
        ${badge || ""}
      </div>${body}</section>`;
  }
  const tag = (txt, warn) => `<span class="mmc-tag${warn ? " mmc-tag-warn" : ""}">${txt}</span>`;
  const empty = (txt) => `<div class="mmc-empty">${esc(txt || "Daten folgen")}</div>`;
  const chartBox = (id, tall) => (HAS_CHART ? `<div class="${tall ? "mmc-chart-tall" : "mmc-chart"}"><canvas id="${id}"></canvas></div>`
    : empty("Diagramm nicht verfügbar (Chart.js konnte nicht geladen werden)."));
  function progress(label, ist, plan, color) {
    const p = pct(ist, plan);
    return `<div class="mmc-progress">
      <div class="mmc-progress-row"><span>${esc(label)}</span>
        <span><strong>${num(ist)}</strong> <span class="mmc-muted">von ${num(plan)} geplant · ${fmtPct(p)}</span></span></div>
      <div class="mmc-bar"><div class="mmc-bar-fill" data-w="${Math.min(100, p || 0)}%" style="background:${color || C.green}"></div></div>
    </div>`;
  }
  const milestoneList = (list) => `<ol class="mmc-milestones">${list.map((m, i) => `<li style="--ms-color:${[C.grey, C.red, C.pink, C.blue, C.yellow2, C.green][i % 6]}">
      <div class="mmc-ms-date">${esc(fmtMsDate(m.datum))}</div><div class="mmc-ms-title">${esc(m.titel)}</div><div class="mmc-ms-text">${esc(m.text)}</div></li>`).join("")}</ol>`;

  // Zähler und Balken animieren, sobald sie sichtbar werden.
  // Die Endwerte stehen schon im HTML – ohne Animation (Druck, PDF, Screenshot) bleibt alles korrekt.
  function finish(scope) {
    scope.querySelectorAll(".mmc-bar-fill[data-w]").forEach((el) => { el.style.transition = "none"; el.style.width = el.dataset.w; });
    scope.querySelectorAll("[data-count]").forEach((el) => { el.dataset.done = "1"; el.textContent = Number(el.dataset.count).toLocaleString("de-DE"); });
  }
  window.addEventListener("beforeprint", () => document.querySelectorAll(".mmc").forEach(finish));
  function animate(scope) {
    const run = () => {
      scope.querySelectorAll(".mmc-bar-fill[data-w]").forEach((el) => { el.style.width = el.dataset.w; });
      scope.querySelectorAll("[data-count]").forEach((el) => {
        if (el.dataset.done) return;
        el.dataset.done = "1";
        const target = Number(el.dataset.count);
        if (REDUCED) { el.textContent = target.toLocaleString("de-DE"); return; }
        const from = target > 1000 ? Math.round(target * 0.9) : 0;
        const start = performance.now(), dur = 1200;
        (function tick(now) {
          const t = Math.min((now - start) / dur, 1), e = 1 - Math.pow(1 - t, 3);
          el.textContent = Math.round(from + (target - from) * e).toLocaleString("de-DE");
          if (t < 1) requestAnimationFrame(tick);
        })(start);
      });
    };
    if (!("IntersectionObserver" in window)) { requestAnimationFrame(run); return; }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); requestAnimationFrame(run); } }, { threshold: 0.15 });
    io.observe(scope);
  }

  // ── Zeitstrahl (Gantt) ─────────────────────────────────────────────
  function ganttHtml(u, mode, from, to) {
    const years = [];
    if (from != null) for (let y = idxYear(from); y <= idxYear(to); y++) years.push(y);
    const now = new Date(), nowIdx = now.getFullYear() * 12 + now.getMonth();
    const jump = years.length > 1 ? `<div class="mmc-filter"><span class="mmc-filter-label">Springen zu</span>
          <div class="mmc-seg" role="group" aria-label="Zeitstrahl springen zu">
            ${years.map((y) => `<button type="button" data-jump="${y * 12}">${y}</button>`).join("")}
            ${nowIdx >= from && nowIdx <= to ? `<button type="button" data-jump="today">Heute</button>` : ""}
          </div></div>` : "";
    return `<div class="mmc-filters" id="${u}-gctl">
        <div class="mmc-filter"><span class="mmc-filter-label">Ansicht</span>
          <div class="mmc-seg" role="group" aria-label="Zeitstrahl gruppieren nach">
            <button type="button" data-mode="ort" aria-pressed="${mode === "ort"}">je Medienzentrum</button>
            <button type="button" data-mode="mm" aria-pressed="${mode === "mm"}">je Makermobil</button>
          </div></div>${jump}
      </div>
      <div class="mmc-gantt-wrap" id="${u}-gwrap"><div class="mmc-gantt" id="${u}-gantt"></div></div>
      <div class="mmc-legend">
        <span><i style="background:${C.blue}"></i>Einsatz bei Medienzentrum (Farbe = Makermobil)</span>
        <span><i style="background:#fff;border:2px dashed ${C.blue}"></i>beim Team Makermobil</span>
        <span><i style="background:repeating-linear-gradient(135deg,#e6e6e6,#e6e6e6 3px,#fafafa 3px,#fafafa 6px);border-color:${C.grey}"></i>Inspektion</span>
        <span><i style="background:${C.red};width:2px;border:0"></i>heute</span>
        <span>Balken anklicken für Details</span>
      </div>
      <div class="mmc-detail" id="${u}-gdetail" hidden></div>`;
  }

  function wireGantt(ctx, u, from, to, getFilter, initialMode) {
    let mode = initialMode;
    const ctl = ctx.root.querySelector("#" + u + "-gctl");
    ctl.querySelectorAll("[data-mode]").forEach((b) => b.addEventListener("click", () => {
      mode = b.dataset.mode;
      ctl.querySelectorAll("[data-mode]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      draw();
    }));
    function draw() { drawGantt(ctx, u, from, to, mode, getFilter ? getFilter() : null); }
    const wrap = ctx.root.querySelector("#" + u + "-gwrap");
    const scrollTo = (idx, smooth) => {
      const g = wrap.querySelector(".mmc-gantt");
      const labelW = wrap.querySelector(".mmc-g-label") ? wrap.querySelector(".mmc-g-label").offsetWidth : 0;
      const trackW = g.scrollWidth - labelW;
      const x = ((idx - from) / (to - from + 1)) * trackW;
      wrap.scrollTo({ left: Math.max(0, x), behavior: smooth && !REDUCED ? "smooth" : "auto" });
    };
    ctl.querySelectorAll("[data-jump]").forEach((b) => b.addEventListener("click", () => {
      const n = new Date();
      scrollTo(b.dataset.jump === "today" ? n.getFullYear() * 12 + n.getMonth() - 1 : Number(b.dataset.jump), true);
    }));
    draw();
    // Start: heute im Blick (eine Spalte Vorlauf)
    const n = new Date(), nowIdx = n.getFullYear() * 12 + n.getMonth();
    if (nowIdx > from && nowIdx <= to) requestAnimationFrame(() => scrollTo(nowIdx - 2, false));
    return draw;
  }

  function drawGantt(ctx, u, from, to, mode, mmFilter) {
    const el = ctx.root.querySelector("#" + u + "-gantt");
    const detail = ctx.root.querySelector("#" + u + "-gdetail");
    const total = to - from + 1;
    const L = (i) => ((i - from) / total) * 100;
    el.style.minWidth = total > 14 ? `${200 + total * 64}px` : "";
    const items = BEL.filter((b) => inRange(b, from, to) && (!mmFilter || b.mm === mmFilter));

    let head = "";
    for (let i = from; i <= to; i++) {
      head += `<div class="mmc-g-month" style="left:${L(i)}%;width:${100 / total}%">${MON[idxMonth(i)]}</div>`;
      if (idxMonth(i) === 0 || i === from) head += `<div class="mmc-g-year" style="left:${L(i)}%">${idxYear(i)}</div>`;
    }
    let grid = "";
    for (let i = from; i <= to; i++) grid += `<div class="mmc-g-grid${idxMonth(i) === 0 ? " mmc-g-ystart" : ""}" style="left:${L(i)}%"></div>`;
    const now = new Date();
    const nowIdx = now.getFullYear() * 12 + now.getMonth() + (now.getDate() - 1) / 31;
    const today = nowIdx >= from && nowIdx < to + 1 ? `<div class="mmc-g-today" style="left:${L(nowIdx)}%" title="heute"></div>` : "";
    const fut = PROD <= to ? `<div class="mmc-g-future" style="left:${L(Math.max(PROD, from))}%"></div>` : "";
    if (fut && PROD >= from) head += `<div class="mmc-g-futlabel" style="left:${L(PROD)}%">Produktivphase →</div>`;

    let rows;
    if (mode === "mm") {
      const ids = mmFilter ? [mmFilter] : D.makermobile.map((m) => m.id);
      rows = ids.map((mid) => {
        const m = mmById(mid);
        return { label: `<span class="mmc-dot" style="background:${col(m.color)}"></span>${esc(m.name)} <small>${esc(m.farbe)}</small>`, items: items.filter((b) => b.mm === mid) };
      });
    } else {
      // Inspektionen sind kein Standort – sie erscheinen nur in der Ansicht „je Makermobil“.
      const loc = items.filter((b) => b.typ !== "service");
      const keys = [...new Set(loc.map((b) => b.ort))];
      keys.sort((a, b) => {
        const ta = ort(a).typ === "team", tb = ort(b).typ === "team";
        if (ta !== tb) return ta ? 1 : -1;
        return firstStart(loc, a) - firstStart(loc, b);
      });
      rows = keys.map((k) => ({ label: esc(ort(k).name), items: loc.filter((b) => b.ort === k) }));
    }

    const html = rows.map((r) => {
      const lanes = [];
      const lane = new Map();
      r.items.slice().sort((a, b) => a.a - b.a).forEach((b) => {
        let l = lanes.findIndex((end) => end < b.a);
        if (l < 0) { l = lanes.length; lanes.push(b.z); } else lanes[l] = b.z;
        lane.set(b, l);
      });
      const h = Math.max(1, lanes.length) * 30 + 4;
      const bars = r.items.map((b) => {
        const a = Math.max(b.a, from), z = Math.min(b.z, to);
        const m = mmById(b.mm);
        const n = months(b, from, to);
        const cls = (b.typ === "team" ? " is-team" : b.typ === "service" ? " is-service" : "") +
          (b.z > to ? " cont-r" : "") + (b.a < from ? " cont-l" : "");
        const txt = mode === "mm" ? (b.typ === "team" ? "Team MM" : ort(b.ort).name) : m.name;
        const label = `${b.a < from ? "← " : ""}${txt}${b.pruefen ? " *" : ""}${n > 1 ? " · " + n + " Mon." : ""}${b.z > to ? " →" : ""}`;
        const aria = `${mmLabel(m)} – ${ort(b.ort).name}, ${fmtRange(b.a, b.z)} (${months(b, -Infinity, Infinity)} Monate)`;
        return `<button type="button" class="mmc-g-bar${cls}" data-i="${b.i}" style="left:calc(${L(a)}% + 1px);width:calc(${((z - a + 1) / total) * 100}% - 2px);top:${5 + lane.get(b) * 30}px;--bar:${col(m.color)};--bar-text:${textOn(col(m.color))}" title="${esc(aria)}" aria-label="${esc(aria)}">${esc(label)}</button>`;
      }).join("");
      return `<div class="mmc-g-row"><div class="mmc-g-label">${r.label}</div><div class="mmc-g-track" style="height:${h}px">${fut}${grid}${today}${bars}</div></div>`;
    }).join("");

    el.innerHTML = `<div class="mmc-g-row mmc-g-head"><div class="mmc-g-label"></div><div class="mmc-g-track">${fut}${head}</div></div>` +
      (html || `<div style="padding:16px">${empty("Keine Belegungen im gewählten Zeitraum.")}</div>`);

    detail.hidden = true;
    el.querySelectorAll(".mmc-g-bar").forEach((btn) => btn.addEventListener("click", () => {
      const b = BEL.find((x) => x.i === Number(btn.dataset.i));
      const m = mmById(b.mm);
      detail.style.setProperty("--bar", col(m.color));
      detail.innerHTML = `${mmTag(m)} <strong class="mmc-h" style="margin-left:6px">${esc(ort(b.ort).name)}</strong>
        <div class="mmc-detail-grid">
          <div><span>Zeitraum</span><strong>${fmtRange(b.a, b.z)}</strong></div>
          <div><span>Dauer</span><strong>${months(b, -Infinity, Infinity)} Monat(e)</strong></div>
          <div><span>Veranstaltungen</span><strong>${num(b.workshops)}</strong></div>
          <div><span>Personen erreicht</span><strong>${num(b.personen)}</strong></div>
        </div>${b.notiz ? `<div style="margin-top:10px;color:#5c5c5c">${pruef(b)} ${esc(b.notiz)}</div>` : ""}`;
      detail.hidden = false;
    }));
  }

  // ── Tabelle: Nutzung je Medienzentrum ──────────────────────────────
  function mzTable(from, to) {
    const items = BEL.filter((b) => b.typ === "mz" && inRange(b, from, to));
    const keys = [...new Set(items.map((b) => b.ort))].sort((a, b) => firstStart(items, a) - firstStart(items, b));
    if (!keys.length) return empty("Für diesen Zeitraum sind keine Einsätze bei Medienzentren erfasst.");
    const rows = keys.map((k) => {
      const its = items.filter((b) => b.ort === k).sort((a, b) => a.a - b.a);
      const mms = [...new Set(its.map((b) => b.mm))].map(mmById);
      const mon = sum(its.map((b) => months(b, from, to)));
      const ws = its.some((b) => isNum(b.workshops)) ? sum(its.map((b) => b.workshops)) : null;
      const ps = its.some((b) => isNum(b.personen)) ? sum(its.map((b) => b.personen)) : null;
      return { k, its, mms, mon, ws, ps };
    });
    const tWs = rows.some((r) => r.ws != null) ? sum(rows.map((r) => r.ws)) : null;
    const tPs = rows.some((r) => r.ps != null) ? sum(rows.map((r) => r.ps)) : null;
    return `<div class="mmc-table-wrap"><table class="mmc-table">
      <thead><tr><th>Medienzentrum</th><th>Makermobil</th><th>Zeitraum</th><th class="num">Monate</th><th class="num">Veranstaltungen</th><th class="num">Personen</th></tr></thead>
      <tbody>${rows.map((r) => `<tr>
        <td>${esc(ort(r.k).name)}</td>
        <td>${r.mms.map(mmTag).join(" ")}</td>
        <td>${r.its.map((b) => fmtRange(Math.max(b.a, from), Math.min(b.z, to)) + pruef(b) + (b.z > to ? ` <span class="mmc-muted">(weiter bis ${idxLabel(b.z)})</span>` : "") + (b.notiz ? ` <span class="mmc-muted">(${esc(b.notiz)})</span>` : "")).join("<br>")}</td>
        <td class="num">${r.mon}</td><td class="num">${num(r.ws)}</td><td class="num">${num(r.ps)}</td></tr>`).join("")}
      </tbody>
      <tfoot><tr><td>${rows.length} Standorte</td><td></td><td></td><td class="num">${sum(rows.map((r) => r.mon))}</td><td class="num">${num(tWs)}</td><td class="num">${num(tPs)}</td></tr></tfoot>
    </table></div>`;
  }

  // ── Karte ──────────────────────────────────────────────────────────
  const BW = [[49.79, 8.26], [49.63, 8.19], [49.5, 8.45], [49.48, 8.63], [49.62, 9.25], [49.72, 9.38], [49.79, 9.73], [49.56, 9.82], [49.5, 10.1], [49.25, 10.24],
    [48.93, 10.18], [48.82, 10.07], [48.63, 10.18], [48.27, 10.17], [47.99, 10.2], [47.84, 10.17], [47.58, 9.81], [47.54, 9.52], [47.62, 9.27], [47.67, 9.17],
    [47.53, 8.79], [47.55, 8.57], [47.58, 8.19], [47.55, 8.01], [47.7, 7.54], [47.82, 7.56], [47.98, 7.58], [48.17, 7.62], [48.36, 7.71], [48.58, 7.78],
    [48.98, 8.15], [49.21, 8.11], [49.33, 8.17], [49.55, 8.08], [49.62, 7.98], [49.79, 8.26]];

  const pinIcon = (color, label) => L.divIcon({ className: "", iconSize: [30, 34], iconAnchor: [15, 17], popupAnchor: [0, -16],
    html: `<div class="mmc-pin"><span style="background:${col(color)};color:${textOn(col(color))}">${esc(label)}</span></div>` });

  // Zustimmung zur Karte für die Dauer der Sitzung merken
  function mapConsent(set) {
    try {
      if (set) sessionStorage.setItem("mmcKarte", "1");
      return sessionStorage.getItem("mmcKarte") === "1";
    } catch (e) { return !!set; }
  }

  function createMap(ctx, el) {
    const map = L.map(el, { center: [48.6, 9.0], zoom: 7, scrollWheelZoom: false });
    L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
      attribution: "&copy; OpenStreetMap-Mitwirkende &copy; CARTO", maxZoom: 18 }).addTo(map);
    L.polygon(BW, { color: C.ink, weight: 2, fillColor: C.yellow, fillOpacity: 0.12, dashArray: "6,4", interactive: false }).addTo(map);
    map._mmc = L.layerGroup().addTo(map);
    ctx.maps.push(map);
    return map;
  }

  function drawMap(map, from, to, monthIdx, mmFilter, network) {
    const layer = map._mmc;
    layer.clearLayers();
    if (network) {
      arr(D.ausblick && D.ausblick.netzwerk).filter(hasCoords).forEach((n) => {
        L.circleMarker(n.coords.map(Number), { radius: 5, color: C.ink, weight: 1.5, fillColor: "#fff", fillOpacity: 1 })
          .bindTooltip(`${esc(n.name)} (${esc(n.ort)})`, { direction: "top" }).addTo(layer);
      });
    }
    const a = monthIdx == null ? from : monthIdx, z = monthIdx == null ? to : monthIdx;
    const items = BEL.filter((b) => b.typ !== "service" && inRange(b, a, z) && (!mmFilter || b.mm === mmFilter) && hasCoords(ort(b.ort)));
    const byOrt = {};
    items.forEach((b) => { (byOrt[b.ort] = byOrt[b.ort] || []).push(b); });
    Object.entries(byOrt).forEach(([k, its]) => {
      const o = ort(k);
      const mms = [...new Set(its.map((b) => b.mm))];
      mms.forEach((mid, i) => {
        const m = mmById(mid);
        let [lat, lng] = o.coords.map(Number);
        if (mms.length > 1) {
          const ang = (2 * Math.PI * i) / mms.length - Math.PI / 2;
          lat += 0.07 * Math.cos(ang); lng += 0.1 * Math.sin(ang);
        }
        const mine = its.filter((b) => b.mm === mid);
        const popup = `<div class="mmc-popup-title">${esc(o.name)}</div>` +
          its.map((b) => { const mm = mmById(b.mm); return `<div class="mmc-popup-row"><span class="mmc-dot" style="background:${col(mm.color)}"></span>${esc(mm.name)}: ${fmtRange(b.a, b.z)} (${months(b, -Infinity, Infinity)} Mon.)</div>`; }).join("");
        L.marker([lat, lng], { icon: pinIcon(m.color, String(mid)), title: `${m.name} – ${o.name}` })
          .bindPopup(popup)
          .bindTooltip(`${esc(o.name)} · ${esc(m.name)} (${mine.map((b) => fmtRange(b.a, b.z)).join(", ")})`, { direction: "top", offset: [0, -16] })
          .addTo(layer);
      });
    });
    setTimeout(() => map.invalidateSize(), 50);
  }

  // ── Diagramme ──────────────────────────────────────────────────────
  function barChart(ctx, el, labels, data, colors, opts = {}) {
    if (!HAS_CHART || !el) return;
    ctx.charts.push(new Chart(el, {
      type: "bar",
      data: { labels, datasets: [{ label: opts.label || "", data: data.map((x) => (isNum(x) ? Number(x) : 0)), backgroundColor: colors, borderColor: C.ink, borderWidth: 1.5, borderRadius: 6, borderSkipped: false, maxBarThickness: 54 }] },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${num(c.parsed.y)} ${opts.unit || ""}` } } },
        scales: {
          x: { grid: { display: false }, ticks: { maxRotation: 0, autoSkip: false, font: { size: 11 } } },
          y: { beginAtZero: true, ticks: { precision: 0 } },
        },
      },
    }));
  }

  // ════════════════════════════════════════════════════════════════════
  //  BEREICHE – jeder Bereich liefert { html, init } und ist einzeln einbettbar
  //  ctx: { root, mode: "app"|"block", uid(), charts[], maps[] }, o: { phase, … }
  // ════════════════════════════════════════════════════════════════════
  const split = (w) => (w && (isNum(w.lehrkraefte) || isNum(w.schueler)) ? `${num(w.lehrkraefte)} Lehrkräfte · ${num(w.schueler)} Schüler:innen` : "");
  const sumW = (list, k) => sum(list.map((p) => p.wirkung && p.wirkung[k]));
  const yearPhase = (o) => (o.phase && phaseYear(o.phase) && o.phase.typ !== "ausblick" ? o.phase : lastWith((p) => phaseYear(p)));

  const BLOCKS = {
    // Kopfbereich (gelb, mit Karte)
    titel: () => {
      const deco = [
        { w: 140, top: "8%", right: "4%", c: C.orange },
        { w: 380, top: "-18%", right: "18%", c: "#FFF0A0" },
        { w: 260, bottom: "-10%", left: "-4%", c: "#FFF0A0" },
      ].map((h) => `<span class="mmc-hexdeco" style="width:${h.w}px;height:${Math.round(h.w * 1.15)}px;background:${h.c};${["top", "right", "bottom", "left"].filter((k) => h[k]).map((k) => `${k}:${h[k]}`).join(";")}"></span>`).join("");
      return { html: `<section class="mmc-hero">${deco}
        <div class="mmc-hero-inner">
          <div>
            <div class="mmc-eyebrow">Innovationsphase ${LZ_VON}–${LZ_BIS} · Produktivphase ab ${PROD_Y}</div>
            <h1 class="mmc-h">${esc(D.meta.titel || "Makermobil Cockpit")}</h1>
            <p class="mmc-hero-lead">Bilanz der Entwicklungsphase des Innovationsprojekts Makermobil${D.meta.programm ? ` im Rahmen von ${esc(D.meta.programm)}` : ""}:
              vom <strong>Prototyp mit fünf Modulen und Studio</strong> zur Flotte von
              <strong>${num(LAST.makermobile)} Makermobilen</strong> – ab ${PROD_Y} im Produktivbetrieb.</p>
            ${D.meta.vorlaeufig ? `<div class="mmc-pill"><span class="mmc-tag mmc-tag-warn">Vorläufig</span>
              <span>Finale Projektzahlen folgen. Mit <strong style="color:${C.red}">*</strong> markierte Werte werden noch geprüft.</span></div>` : ""}
          </div>
          <img class="mmc-hero-img" src="${IMG("bw-karte-makermobile.webp")}" alt="Karte Baden-Württemberg mit Makermobilen">
        </div></section>` };
    },

    // Kennzahlen: ohne Jahr = Gesamtbilanz, sonst für die Phase
    kennzahlen: (ctx, o) => {
      const p = o.phase;
      if (p && p.typ === "ausblick") {
        const A = D.ausblick || {};
        const into = BEL.filter((b) => b.z >= PROD && b.typ === "mz");
        const lastMz = into.length ? Math.max(...into.map((b) => b.z)) : null;
        const active = new Set(BEL.filter((b) => b.typ !== "service" && b.z >= PROD).map((b) => b.mm)).size;
        return { html: `<div class="mmc-kpis">
          ${kpi({ icon: "truck", value: isNum(LAST.makermobile) ? Number(LAST.makermobile) : "—", label: "Makermobile", sub: `${active} mit Einsätzen bis ${PROD_Y} geplant`, accent: C.red })}
          ${kpi({ icon: "network", value: arr(A.netzwerk).length || "—", label: "Medienzentren", sub: "im Netzwerk (makermobil.de)", accent: C.pink })}
          ${kpi({ icon: "book", value: arr(A.lernformate).length || "—", label: "Lernformate", sub: arr(A.lernformate).map((l) => esc(l.name)).join(" · "), accent: C.green })}
          ${kpi({ icon: "calendar", value: into.length, label: `Einsätze bis ${PROD_Y}`, sub: lastMz ? `längste Planung bis ${MONTHS[idxMonth(lastMz)]} ${idxYear(lastMz)}` : "", accent: C.blue })}
        </div>` };
      }
      if (p && !phaseYear(p)) {
        return { html: `<div class="mmc-kpis">
          ${kpi({ icon: "truck", value: isNum(p.makermobile) ? Number(p.makermobile) : "—", label: "Prototyp-Fahrzeug", sub: "Ausgangsbasis", accent: C.grey })}
          ${kpi({ icon: "layers", raw: `${num(p.module)}&thinsp;+&thinsp;1`, label: "Module + Studio", sub: D.module.map((m) => esc(m.name)).join(" · "), accent: C.pink })}
          ${kpi({ icon: "tool", value: "09/2024", label: "Start Team", sub: "Übernahme & Weiterentwicklung", accent: C.red })}
          ${kpi({ icon: "target", value: isNum(p.workshops.ist) ? Number(p.workshops.ist) : "—", label: "Veranstaltungen", sub: !isNum(p.workshops.ist) ? "Daten folgen" : `${num(p.personen.ist)} Personen erreicht (ab 09/2024)`, accent: C.green })}
        </div>` };
      }
      if (p) {
        const [from, to] = rangeFor(p);
        const yBel = BEL.filter((b) => inRange(b, from, to));
        const hint = p.pruefHinweis;
        return { html: `<div class="mmc-kpis">
          ${kpi({ icon: "truck", value: isNum(p.makermobile) ? Number(p.makermobile) : "—", label: "Makermobile", sub: "im Einsatz", accent: C.red })}
          ${kpi({ icon: "building", value: isNum(p.medienzentren) ? Number(p.medienzentren) : "—", label: "Medienzentren", sub: `${new Set(yBel.filter((b) => b.typ === "mz").map((b) => b.ort)).size} im Belegungsplan`, accent: C.pink })}
          ${kpi({ icon: "target", value: isNum(p.workshops.ist) ? Number(p.workshops.ist) : "—", label: "Veranstaltungen", sub: isNum(p.workshops.plan) ? `Plan: ${num(p.workshops.plan)} Workshops` : "gemeldet", accent: C.green, flagHtml: flag(p.workshops, hint) })}
          ${kpi({ icon: "users", value: isNum(p.personen.ist) ? Number(p.personen.ist) : "—", label: "Personen erreicht", sub: [split(p.wirkung), isNum(p.personen.plan) ? `Plan: ${num(p.personen.plan)}` : ""].filter(Boolean).join("<br>") || "direkt", accent: C.yellow2, flagHtml: flag(p.personen, hint) })}
        </div>` };
      }
      // Gesamtbilanz der Innovationsphase
      const withNums = PAST.filter((x) => isNum(x.workshops.ist));
      const flagged = PAST.find((x) => x.workshops.pruefen || x.personen.pruefen);
      const flagHtml = flagged ? `<span class="mmc-flag" title="${esc(flagged.pruefHinweis || "Enthält Werte, die noch geprüft werden")}">*</span>` : "";
      const [from, to] = rangeFor(null);
      const mzIn = BEL.filter((b) => b.typ === "mz" && inRange(b, from, to));
      const maxMZ = Math.max(0, ...PAST.map((x) => (isNum(x.medienzentren) ? Number(x.medienzentren) : 0)));
      const qp = qualiPhase();
      const first = PHASES[0] || {};
      return { html: `<div class="mmc-kpis">
        ${kpi({ icon: "truck", raw: `${num(first.makermobile)}&thinsp;→&thinsp;<span data-count="${isNum(LAST.makermobile) ? Number(LAST.makermobile) : 0}">${num(LAST.makermobile)}</span>`, label: "Makermobile", sub: "vom Prototyp zur Flotte", accent: C.red })}
        ${kpi({ icon: "building", value: maxMZ || "—", label: "Medienzentren", sub: `${new Set(mzIn.map((b) => b.ort)).size} Standorte im Belegungsplan`, accent: C.pink })}
        ${kpi({ icon: "target", value: sum(withNums.map((x) => x.workshops.ist)), label: "Veranstaltungen", sub: withNums.map((x) => `${esc(x.tab)}: ${num(x.workshops.ist)}`).join(" · "), accent: C.green, flagHtml: withNums.some((x) => x.workshops.pruefen) ? flagHtml : "" })}
        ${kpi({ icon: "users", value: sum(PAST.map((x) => x.personen.ist)), label: "Personen erreicht", sub: PAST.some((x) => x.wirkung) ? `${num(sumW(PAST, "lehrkraefte"))} Lehrkräfte · ${num(sumW(PAST, "schueler"))} Schüler:innen` : "Lehrkräfte, Schüler:innen, Öffentlichkeit", accent: C.yellow2, flagHtml: PAST.some((x) => x.personen.pruefen) ? flagHtml : "" })}
        ${kpi({ icon: "award", value: qp ? sum(qp.qualifizierung.map((q) => q.wert)) : "—", label: "Qualifiziert", sub: qp ? "Maker Teacher, Assistant u. a." : "Daten folgen", accent: C.blue })}
        ${kpi({ icon: "calendar", value: sum(mzIn.map((b) => months(b, from, to))), label: "Einsatzmonate", sub: "bei Medienzentren (Summe)", accent: C.orange })}
      </div>` };
    },

    // Von 1 Prototyp zu 8 Makermobilen
    entwicklung: () => {
      const journey = `<div class="mmc-journey">${PHASES.map((p) => {
        const vans = p.key === "aufbau"
          ? `<span class="mmc-van mmc-van-proto" title="Prototyp"></span>`
          : D.makermobile.slice(0, Number(p.makermobile) || 0).map((m) => `<span class="mmc-van" style="--van:${col(m.color)}" title="${esc(mmLabel(m))}"></span>`).join("");
        const mods = p.module ? `<div class="mmc-mods">${D.module.map((m) => `<img src="${IMG(m.bild)}" alt="${esc(m.name)}" title="${esc(m.name)}" loading="lazy">`).join("")}</div>` : "";
        const facts = p.key === "aufbau"
          ? `<strong>1 Prototyp</strong> · ${num(p.module)} Module + Studio${isNum(p.workshops.ist) ? `<br><strong>${num(p.workshops.ist)}</strong> Veranstaltungen · <strong>${num(p.personen.ist)}</strong> Personen` : ""}`
          : p.typ === "ausblick"
          ? `<strong>Regelbetrieb</strong> ab ${MONTHS[idxMonth(PROD)]} ${PROD_Y}<br>
             ${D.ausblick ? `${arr(D.ausblick.lernformate).length} Lernformate · ${arr(D.ausblick.netzwerk).length} Medienzentren im Netzwerk` : ""}`
          : `<strong>${num(p.makermobile)} Makermobile</strong> · ${isNum(p.medienzentren) ? `${num(p.medienzentren)} Medienzentren` : "Medienzentren: —"}<br>
             <strong>${num(p.workshops.ist)}</strong> Veranstaltungen${flag(p.workshops, p.pruefHinweis)} · <strong>${num(p.personen.ist)}</strong> Personen${flag(p.personen, p.pruefHinweis)}`;
        return `<div class="mmc-step${p.typ === "ausblick" ? " is-future" : ""}">
          <div class="mmc-eyebrow" style="color:#5c5c5c">${esc(p.tab)}${p.typ === "ausblick" ? " · Ausblick" : ""}</div>
          <div class="mmc-step-title mmc-h">${esc(p.label)}</div>
          <div class="mmc-fleet">${vans}</div>${mods}
          <div class="mmc-step-facts">${facts}</div></div>`;
      }).join("")}</div>`;
      return { html: card({ eyebrow: "Entwicklung", title: `Von 1 Prototyp zu ${num(LAST.makermobile)} Makermobilen`, icon: "truck", color: C.red, body: journey }) };
    },

    // Digitale Plattform (Wabe + Erklärungen + Arbeitsweg)
    plattform: () => {
      const P = D.plattform;
      if (!P) return { html: "" };
      const dienste = arr(P.dienste);
      const svg = (name, color) => `<svg viewBox="0 0 24 24" style="stroke:${color}">${ICONS[name] || ""}</svg>`;
      const qp = qualiPhase();
      const badges = qp ? sum(qp.qualifizierung.filter((q) => arr(P.badgeFuer).includes(q.name)).map((q) => q.wert)) : null;
      const zahl = (d) => (d.zahlAus === "badges" ? badges : isNum(d.zahl) ? Number(d.zahl) : null);
      const pos = [[16.67, 0], [50, 0], [66.67, 30], [50, 60], [16.67, 60], [0, 30]]; // ab oben links im Uhrzeigersinn
      const wabe = `<div class="mmc-comb" role="img" aria-label="Ein Login für ${dienste.length} Dienste: ${dienste.map((d) => esc(d.verb)).join(", ")}">
          <div class="mmc-comb-hex is-center" style="left:33.33%;top:30%"><div>${svg("key", "#fff")}<strong>Ein Login</strong><span>makermobil.de</span></div></div>
          ${dienste.slice(0, 6).map((d, i) => { const z = zahl(d); const bg = col(d.color); const fg = textOn(bg); return `<div class="mmc-comb-hex" style="left:${pos[i][0]}%;top:${pos[i][1]}%;background:${bg};color:${fg}">
            <div>${svg(d.icon, fg)}<strong>${esc(d.verb)}</strong>${z != null ? `<em>${num(z)}</em>` : ""}</div></div>`; }).join("")}
        </div>`;
      const liste = `<div class="mmc-svc">${dienste.map((d) => { const z = zahl(d); return `<div class="mmc-svc-item">
          ${hexIcon(d.icon, d.color)}
          <div class="mmc-svc-body">
            <div class="mmc-svc-head"><strong class="mmc-h">${esc(d.verb)}</strong><span class="mmc-tag">${esc(d.tool)}</span></div>
            <p>${esc(d.text)}</p>
            ${z != null ? `<div class="mmc-svc-num"><b>${num(z)}</b> ${esc(d.einheit || "")}</div>` : d.status ? `<div class="mmc-svc-num"><span class="mmc-tag mmc-tag-warn">✓ ${esc(d.status)}</span></div>` : ""}
            ${d.detail ? `<div class="mmc-svc-detail">${esc(d.detail)}</div>` : ""}
          </div></div>`; }).join("")}</div>`;
      const weg = arr(P.weg).length ? `<h4 class="mmc-h mmc-sub-h">So arbeitet ein Maker Teacher mit der Plattform</h4>
        <ol class="mmc-flow" style="--n:${P.weg.length}">${P.weg.map((w, i) => `<li>
          <span class="mmc-flow-hex">${svg(w.icon, "#161616")}<i>${i + 1}</i></span>
          <strong>${esc(w.schritt)}</strong><span class="mmc-tag">${esc(w.tool)}</span></li>`).join("")}</ol>` : "";
      return { html: card({ eyebrow: `Digitale Infrastruktur${P.seit ? " · seit " + fmtMsDate(P.seit) : ""}`, title: esc(P.titel), icon: "network", color: C.blue,
        badge: tag(`${dienste.length} Dienste · 1 Login`),
        body: `<p class="mmc-svc-lead">${esc(P.text)}</p><div class="mmc-platform">${wabe}${liste}</div>${weg}` }) };
    },

    // Wirkung der Veranstaltungen (aus den Veranstaltungsmeldungen)
    wirkung: (ctx, o) => {
      const list = o.phase ? [o.phase] : PAST;
      const withW = list.filter((p) => p.wirkung);
      const v = (k) => (withW.length ? sumW(withW, k) : null);
      const items = [
        ["users", C.yellow2, v("lehrkraefte"), "Lehrkräfte erreicht"],
        ["users", C.orange, v("schueler"), "Schüler:innen erreicht"],
        ["building", C.blue, v("schulenDirekt"), "Schulen direkt erreicht"],
        ["network", C.pink, v("schulenMultiplikation"), "Schulen durch Multiplikation"],
        ["book", C.green, v("unterrichtsbeispiele"), "Unterrichtsbeispiele entwickelt"],
        ["pin", C.red, v("neueOrte"), "neue Lernorte eingerichtet"],
        ["tool", C.grey, v("aktualisierteOrte"), "Lernorte modernisiert"],
        ["flag", C.blue, v("schultraeger"), "Schulträger beteiligt"],
        ["target", C.green, v("eigenmittel"), "€ Eigenmittel von Schulen & Dritten"],
      ];
      const body = withW.length ? `<div class="mmc-stats">${items.map(([ic, c, val, lab]) => `<div class="mmc-stat">${hexIcon(ic, c)}
          <div><div class="mmc-stat-num">${isNum(val) ? `<span data-count="${val}">${num(val)}</span>` : "—"}</div><div class="mmc-stat-label">${esc(lab)}</div></div></div>`).join("")}</div>
          <div class="mmc-note">Summen wie gemeldet. Quelle: ${D.meta.quelle ? esc(D.meta.quelle) : "Veranstaltungsmeldungen"}, Stand ${fmtDate(D.meta.datenstand)}. Einzelne Großveranstaltungen (Messen, Barcamps) prägen vor allem die Zahl der Schulen durch Multiplikation.</div>` : empty();
      return { html: card({ eyebrow: "Wirkung", title: o.phase ? `Wirkung ${esc(o.phase.tab)}` : "Was die Makermobile bewirkt haben", icon: "trend", color: C.green, body,
        badge: withW.length ? tag(`${num(sum(withW.map((p) => p.workshops.ist)))} Meldungen`) : "" }) };
    },

    meilensteine: (ctx, o) => {
      const aufbau = o.phase && o.phase.key === "aufbau";
      const list = aufbau ? D.meilensteine.filter((m) => /^202[34]/.test(m.datum)) : D.meilensteine;
      return { html: card({ eyebrow: "Projektgeschichte", title: aufbau ? "Meilensteine der Aufbauphase" : "Meilensteine", icon: "flag", color: C.pink, body: milestoneList(list) }) };
    },

    jahresvergleich: (ctx) => {
      const u = ctx.uid();
      const flagged = PAST.find((x) => x.workshops.pruefen || x.personen.pruefen);
      const ph = PAST.filter((p) => isNum(p.workshops.ist) || isNum(p.personen.ist));
      return {
        html: card({ eyebrow: "Wirkung", title: "Entwicklung je Jahr", icon: "trend", color: C.green,
          body: (ph.length ? chartBox(u + "-ch", true) : empty()) + (flagged ? `<div class="mmc-note"><strong style="color:${C.red}">*</strong> ${esc(flagged.pruefHinweis || "")}</div>` : "") }),
        init: () => {
          const el = ctx.root.querySelector("#" + u + "-ch");
          if (!HAS_CHART || !el) return;
          ctx.charts.push(new Chart(el, {
            data: {
              labels: ph.map((p) => p.tab),
              datasets: [
                { type: "bar", label: "Veranstaltungen", data: ph.map((p) => (isNum(p.workshops.ist) ? Number(p.workshops.ist) : null)), backgroundColor: ph.map((p) => col(p.color)), borderColor: C.ink, borderWidth: 1.5, borderRadius: 6, borderSkipped: false, maxBarThickness: 80, yAxisID: "y", order: 2 },
                { type: "line", label: "Personen erreicht", data: ph.map((p) => (isNum(p.personen.ist) ? Number(p.personen.ist) : null)), borderColor: C.ink, backgroundColor: C.ink, borderWidth: 2.5, tension: 0.3, pointRadius: 6, pointStyle: "rectRot", yAxisID: "y1", order: 1 },
              ],
            },
            options: {
              responsive: true, maintainAspectRatio: false,
              plugins: { legend: { position: "bottom" }, tooltip: { callbacks: { label: (c) => ` ${c.dataset.label}: ${num(c.parsed.y)}` } } },
              scales: {
                x: { grid: { display: false } },
                y: { beginAtZero: true, title: { display: true, text: "Veranstaltungen" } },
                y1: { beginAtZero: true, position: "right", grid: { display: false }, title: { display: true, text: "Personen" }, ticks: { callback: (v) => num(v) } },
              },
            },
          }));
        },
      };
    },

    zielerreichung: (ctx, o) => {
      const list = o.phase ? [o.phase] : PAST.filter((p) => isNum(p.workshops.plan));
      const withPlan = list.filter((p) => isNum(p.workshops.plan) || isNum(p.personen.plan));
      if (!withPlan.length) {
        const hint = o.phase && o.phase.pruefHinweis;
        if (ctx.mode === "app") return { html: hint ? `<div class="mmc-note" style="margin:-8px 0 24px"><strong style="color:${C.red}">*</strong> ${esc(hint)}</div>` : "" };
        return { html: card({ eyebrow: "Plan vs. Ist", title: "Zielerreichung", icon: "target", color: C.green, body: empty("Für diesen Zeitraum sind keine Planwerte hinterlegt.") }) };
      }
      const body = withPlan.map((p) => `
        ${o.phase ? "" : `<div class="mmc-eyebrow" style="margin-bottom:14px">${esc(p.titel)}</div>`}
        ${progress("Workshops / Veranstaltungen", p.workshops.ist, p.workshops.plan, C.green)}
        ${progress("Personen erreicht", p.personen.ist, p.personen.plan, C.yellow)}
        ${p.planDetail ? `<div class="mmc-note">Plan: ${esc(p.planDetail)}</div>` : ""}`).join("");
      return { html: card({ eyebrow: "Plan vs. Ist", title: "Zielerreichung", icon: "target", color: o.phase ? C.green : C.yellow2, body, badge: tag(`Stand ${fmtDate(D.meta.datenstand)}`) }) };
    },

    belegungsplan: (ctx, o) => {
      const u = ctx.uid();
      const bp = D.meta.belegungsplan || {};
      const [from, to] = !o.phase && YM.test(bp.von || "") && YM.test(bp.bis || "") ? [ymIdx(bp.von), ymIdx(bp.bis)] : rangeFor(o.phase);
      const n = BEL.filter((b) => b.typ === "mz" && inRange(b, from, to)).length;
      return {
        html: card({ eyebrow: "Standorte", title: `Belegungsplan ${idxYear(from) === idxYear(to) ? idxYear(from) : idxYear(from) + "–" + idxYear(to)}`, icon: "calendar", color: C.blue,
          body: ganttHtml(u, "ort", from, to), badge: tag(`${n} Stationierungen`) }),
        init: () => wireGantt(ctx, u, from, to, null, "ort"),
      };
    },

    medienzentren: (ctx, o) => {
      const [from, to] = rangeFor(o.phase);
      const y = o.phase && phaseYear(o.phase);
      return { html: card({ eyebrow: "Standorte", title: `Nutzung je Medienzentrum${y && o.phase.typ !== "ausblick" ? " " + y : ""}`, icon: "building", color: C.pink, body: mzTable(from, to) }) };
    },

    ausgangslage: (ctx, o) => {
      const p = o.phase && !phaseYear(o.phase) ? o.phase : PHASES.find((x) => x.key === "aufbau");
      if (!p) return { html: "" };
      return { html: card({ eyebrow: "Ausgangslage", title: esc(p.titel), icon: "tool", color: C.grey, body: `<p style="max-width:820px;font-size:1.02rem">${esc(p.text)}</p>` }) };
    },

    module: () => {
      const mods = `<div class="mmc-modules">${D.module.map((m) => `
        <div class="mmc-module"><img src="${IMG(m.bild)}" alt="" loading="lazy">
          <div class="mmc-h">${esc(m.name)}</div><span>${esc(m.info || "Making-Modul")}</span></div>`).join("")}</div>`;
      return { html: card({ eyebrow: "Making-Module", title: "Fünf Module und ein Studio", icon: "layers", color: C.orange, body: mods }) };
    },

    // Karte + Zeitstrahl mit Filtern (Jahr oder Ausblick)
    stationierung: (ctx, o) => {
      const u = ctx.uid();
      const ausblick = o.phase && o.phase.typ === "ausblick";
      const p = ausblick ? o.phase : yearPhase(o);
      const [from, to] = rangeFor(p);
      const y = phaseYear(p);
      const allLabel = ausblick ? `${idxLabel(from)} – ${idxLabel(to)}` : String(y);
      const oneYear = idxYear(from) === idxYear(to);
      let monthOpts = `<option value="">${ausblick ? "Gesamter Zeitraum" : "Ganzes Jahr"}</option>`;
      for (let i = from; i <= to; i++) monthOpts += `<option value="${i}">${MONTHS[idxMonth(i)]}${oneYear ? "" : " " + idxYear(i)}</option>`;
      const mmOpts = `<option value="">Alle Makermobile</option>` + D.makermobile.map((m) => `<option value="${m.id}">${esc(mmLabel(m))}</option>`).join("");
      const A = D.ausblick || {};
      const planung = ausblick && arr(A.planung).length ? `<div class="mmc-note"><strong>In Planung:</strong> ${A.planung.map((x) => `${mmTag(mmById(x.mm))} ${esc(x.text)}${x.zeitraum ? ` (${esc(x.zeitraum)})` : " – Zeitraum noch offen"}`).join("<br>")}</div>` : "";
      const body = `<div class="mmc-filters">
          <div class="mmc-filter"><label for="${u}-month">Zeitraum</label><select id="${u}-month">${monthOpts}</select></div>
          <div class="mmc-filter"><label for="${u}-mm">Makermobil</label><select id="${u}-mm">${mmOpts}</select></div>
          <div id="${u}-sum" class="mmc-filter-sum"></div>
        </div>
        <div id="${u}-map" class="mmc-map"></div>
        <h4 class="mmc-h mmc-sub-h">${ausblick ? "Zeitstrahl" : "Zeitstrahl " + y}</h4>
        ${ganttHtml(u, "mm", from, to)}${planung}`;
      return {
        html: card({ eyebrow: ausblick ? "Übergang in die Produktivphase" : "Wo war das Makermobil im Einsatz?",
          title: ausblick ? `Stationierung ${idxLabel(from)} – ${idxLabel(to)}` : `Stationierung ${y}`, icon: "pin", color: C.blue, body }),
        init: () => {
          const R = ctx.root;
          const fMonth = R.querySelector("#" + u + "-month"), fMM = R.querySelector("#" + u + "-mm"), fSum = R.querySelector("#" + u + "-sum");
          const mapEl = R.querySelector("#" + u + "-map");
          const getMM = () => (fMM.value ? Number(fMM.value) : null);
          const now = new Date(), nowIdx = now.getFullYear() * 12 + now.getMonth();
          if (!ausblick && nowIdx >= from && nowIdx <= to) fMonth.value = String(nowIdx);
          let map = null;
          const redraw = wireGantt(ctx, u, from, to, getMM, "mm");
          const update = () => {
            const mi = fMonth.value ? Number(fMonth.value) : null;
            if (map) drawMap(map, from, to, mi, getMM(), ausblick);
            const a = mi ?? from, z = mi ?? to;
            const act = BEL.filter((b) => inRange(b, a, z) && (!getMM() || b.mm === getMM()));
            const mz = new Set(act.filter((b) => b.typ === "mz").map((b) => b.ort)).size;
            const mmN = new Set(act.filter((b) => b.typ !== "service").map((b) => b.mm)).size;
            const insp = new Set(act.filter((b) => b.typ === "service").map((b) => b.mm)).size;
            fSum.innerHTML = `<strong>${mi != null ? `${MONTHS[idxMonth(mi)]} ${idxYear(mi)}` : esc(allLabel)}:</strong> ${mmN} Makermobil(e) im Einsatz · ${mz} Medienzentren${insp ? ` · ${insp} in Inspektion` : ""}`;
            redraw();
          };
          fMonth.addEventListener("change", update);
          fMM.addEventListener("change", update);
          // Karte: sofort oder – wenn im Backend eingestellt – erst nach Klick (Datenschutz, externer Kartendienst)
          const startMap = () => {
            if (map || !mapEl.isConnected) return;
            mapEl.classList.remove("is-consent"); mapEl.innerHTML = "";
            map = createMap(ctx, mapEl); update();
          };
          if (!HAS_MAP) mapEl.outerHTML = empty("Karte nicht verfügbar (Leaflet konnte nicht geladen werden).");
          else if (D.meta.karteNachKlick && !mapConsent()) {
            mapEl.classList.add("is-consent");
            mapEl.innerHTML = `<div class="mmc-consent"><p><strong>Karte laden?</strong><br>Die Karte wird von CARTO auf Basis von OpenStreetMap bereitgestellt. Beim Laden wird Ihre IP-Adresse an diesen Dienst übertragen.</p>
              <button type="button" class="mmc-consent-btn">Karte laden</button></div>`;
            mapEl.querySelector(".mmc-consent-btn").addEventListener("click", () => { mapConsent(true); window.dispatchEvent(new Event("mmc:karte")); });
            window.addEventListener("mmc:karte", startMap);
          } else map = createMap(ctx, mapEl);
          update();
        },
      };
    },

    veranstaltungen: (ctx, o) => {
      const u = ctx.uid();
      const p = yearPhase(o);
      const v = arr(p && p.veranstaltungenProMM);
      const has = v.some((x) => isNum(x) && Number(x) > 0);
      return {
        html: card({ eyebrow: "Einsätze", title: "Veranstaltungen je Makermobil" + (ctx.mode === "block" && p ? " " + esc(p.tab) : ""), icon: "bars", color: C.red,
          body: has ? chartBox(u + "-ch") : empty(), badge: has ? tag(`${num(sum(v))} gesamt`) : "" }),
        init: () => { if (has) barChart(ctx, ctx.root.querySelector("#" + u + "-ch"), D.makermobile.map((m) => [m.name, m.farbe]), D.makermobile.map((m, i) => v[i]), D.makermobile.map((m) => col(m.color)), { unit: "Veranstaltungen" }); },
      };
    },

    workshoptypen: (ctx, o) => {
      const p = yearPhase(o);
      const t = arr(p && p.workshopTypen).filter((x) => x && x.name);
      let body = empty();
      if (t.length) {
        const max = Math.max(1, ...t.map((x) => Number(x.wert) || 0));
        const cols = [C.blue, C.pink, C.green, C.orange, C.red, C.yellow2];
        body = t.map((x, i) => `<div class="mmc-progress">
          <div class="mmc-progress-row"><span>${esc(x.name)}</span><strong>${num(x.wert)}</strong></div>
          <div class="mmc-bar mmc-bar-sm"><div class="mmc-bar-fill" data-w="${((Number(x.wert) || 0) / max) * 100}%" style="background:${cols[i % cols.length]}"></div></div></div>`).join("") +
          `<div class="mmc-note"><strong>${num(sum(t.map((x) => x.wert)))} gesamt.</strong> ${esc(p.workshopTypenHinweis || "")}</div>`;
      }
      return { html: card({ eyebrow: "Lernformate", title: "Workshops nach Typ" + (ctx.mode === "block" && p ? " " + esc(p.tab) : ""), icon: "list", color: C.blue, body }) };
    },

    anfragen: (ctx, o) => {
      const u = ctx.uid();
      const p = o.phase && phaseYear(o.phase) ? o.phase : lastWith((x) => arr(x.anfragenProMonat).some(isNum));
      const a = arr(p && p.anfragenProMonat);
      const has = a.some((x) => isNum(x) && Number(x) > 0);
      return {
        html: card({ eyebrow: "Nachfrage", title: "Anfragen nach Startmonat", icon: "mail", color: C.orange,
          body: has ? chartBox(u + "-ch") + (p.anfragenHinweis ? `<div class="mmc-note">${esc(p.anfragenHinweis)}</div>` : "") : empty(),
          badge: has ? tag(`${num(sum(a))} gesamt`) : "" }),
        init: () => {
          if (!has) return;
          const vals = MON.map((m, i) => (isNum(a[i]) ? Number(a[i]) : 0));
          const max = Math.max(...vals);
          barChart(ctx, ctx.root.querySelector("#" + u + "-ch"), MON, vals, vals.map((v) => (v === max ? C.blue : v >= max / 3 ? C.yellow2 : "#E6E6E6")), { unit: "Anfragen" });
        },
      };
    },

    formate: (ctx, o) => {
      const u = ctx.uid();
      const p = o.phase && phaseYear(o.phase) ? o.phase : lastWith((x) => arr(x.formate).length);
      const f = arr(p && p.formate).filter((x) => x && x.name);
      return {
        html: card({ eyebrow: "Nachfrage", title: "Angefragte Formate", icon: "pie", color: C.pink, body: f.length ? chartBox(u + "-ch") : empty() }),
        init: () => {
          const el = ctx.root.querySelector("#" + u + "-ch");
          if (!f.length || !HAS_CHART || !el) return;
          ctx.charts.push(new Chart(el, {
            type: "doughnut",
            data: { labels: f.map((x) => x.name), datasets: [{ data: f.map((x) => Number(x.wert) || 0), backgroundColor: [C.blue, C.green, "#E6E6E6", C.orange, C.pink, C.red], borderColor: C.ink, borderWidth: 1.5, hoverOffset: 6 }] },
            options: { responsive: true, maintainAspectRatio: false, cutout: "58%", plugins: { legend: { position: "right" } } },
          }));
        },
      };
    },

    qualifizierung: (ctx, o) => {
      const p = o.phase && arr(o.phase.qualifizierung).length ? o.phase : qualiPhase();
      const q = arr(p && p.qualifizierung).filter((x) => x && x.name);
      const body = q.length ? `<div class="mmc-quali">${q.map((x, i) => `<div class="mmc-quali-item">
          ${x.badge && IMG(x.badge) ? `<img src="${IMG(x.badge)}" alt="Badge ${esc(x.name)}" loading="lazy">` : hexIcon("award", [C.blue, C.green, C.orange, C.pink, C.red][i % 5])}
          <div class="mmc-quali-num">${num(x.wert)}</div><div class="mmc-quali-name">${esc(x.name)}</div></div>`).join("")}</div>` : empty();
      return { html: card({ eyebrow: "Qualifizierung", title: "Qualifiziertes Personal", icon: "award", color: C.green, body,
        badge: q.length ? tag(`${num(sum(q.map((x) => x.wert)))} Personen`) : "" }) };
    },

    ausblick: () => {
      const A = D.ausblick || {};
      const years = [];
      for (let y = LZ_VON; y <= PROD_Y; y++) years.push(y);
      const strip = `<div class="mmc-phases" style="--n:${years.length}">
          ${years.map((y) => `<div class="mmc-phase-year${y >= PROD_Y ? " is-prod" : ""}">${y}</div>`).join("")}
          <div class="mmc-phase-bar is-innov" style="grid-column:1 / span ${Math.max(1, years.length - 1)}">
            <span class="mmc-eyebrow">Innovationsphase ${LZ_VON}–${LZ_BIS}</span><span>Entwicklung · Erprobung · Pilotbetrieb</span></div>
          <div class="mmc-phase-bar is-prod"><span class="mmc-eyebrow">Produktivphase</span><span>Regelbetrieb ab ${PROD_Y}</span></div>
        </div>
        ${A.text ? `<p style="max-width:860px;margin-top:22px;font-size:1.02rem">${esc(A.text)}</p>` : ""}`;
      return { html: card({ eyebrow: "Verstetigung", title: "Von der Innovation in den Regelbetrieb", icon: "rocket", color: C.pink, body: strip }) };
    },

    lernformate: () => {
      const lf = arr(D.ausblick && D.ausblick.lernformate);
      const body = lf.length ? `<div class="mmc-formats">${lf.map((l) => `<div class="mmc-format">
          <div class="mmc-format-head">${hexIcon(l.icon, l.color)}${l.status ? tag(esc(l.status), /neu/i.test(l.status)) : ""}</div>
          <h4 class="mmc-h">${esc(l.name)}</h4>
          <p>${esc(l.text)}</p>
          <div class="mmc-format-num">${isNum(l.anzahl) ? `<strong>${num(l.anzahl)}</strong> ${esc(l.einheit)}` : `<strong>${PROD_Y}</strong>`}</div>
          <div class="mmc-format-detail">${esc(l.detail || "")}</div>
        </div>`).join("")}</div>` : empty();
      return { html: card({ eyebrow: "Angebot", title: lf.length === 3 ? "Drei Lernformate" : "Lernformate", icon: "book", color: C.green, body,
        badge: `<a class="mmc-tag" href="https://makermobil.de" style="text-decoration:none">makermobil.de ↗</a>` }) };
    },

    netzwerk: () => {
      const net = arr(D.ausblick && D.ausblick.netzwerk);
      const active = BEL.filter((b) => b.typ === "mz" && b.z >= PROD);
      const activeOrte = [...new Set(active.map((b) => ort(b.ort).name))];
      const body = net.length ? `<div class="mmc-netz">${net.map((n) => {
          const hit = activeOrte.find((o) => String(n.name).includes(o) || n.ort === o);
          const mmHit = hit ? [...new Set(active.filter((b) => ort(b.ort).name === hit).map((b) => b.mm))].map(mmById) : [];
          return `<div class="mmc-netz-item${mmHit.length ? " is-active" : ""}"><span class="mmc-dot" style="background:${mmHit.length ? col(mmHit[0].color) : "#fff"}"></span>
            <div><strong>${esc(n.name)}</strong><span>${esc(n.ort)}</span></div>${mmHit.map(mmTag).join("")}</div>`;
        }).join("")}</div>` : empty();
      return { html: card({ eyebrow: "Netzwerk", title: "Medienzentren im Netzwerk", icon: "network", color: C.pink, body, badge: tag(`${net.length} Medienzentren`) }) };
    },

    planwerte: () => {
      const Z = (D.ausblick && D.ausblick.ziele) || {};
      const v = (x) => (isNum(x) ? Number(x) : "—");
      const ziele = `<div class="mmc-kpis" style="margin-bottom:0">
        ${kpi({ icon: "target", value: v(Z.workshops), label: "Workshops (Plan)", sub: isNum(Z.workshops) ? "" : "Planwert folgt", accent: C.green })}
        ${kpi({ icon: "users", value: v(Z.personen), label: "Personen (Plan)", sub: isNum(Z.personen) ? "" : "Planwert folgt", accent: C.yellow2 })}
        ${kpi({ icon: "building", value: v(Z.medienzentren), label: "Medienzentren (Plan)", sub: isNum(Z.medienzentren) ? "" : "Planwert folgt", accent: C.pink })}
      </div>`;
      const open = !isNum(Z.workshops) || !isNum(Z.personen) || !isNum(Z.medienzentren);
      return { html: card({ eyebrow: "Ziele", title: `Planwerte ${PROD_Y}`, icon: "target", color: C.green,
        body: ziele + (open ? `<div class="mmc-note">Die Planwerte für die Produktivphase werden ergänzt, sobald sie feststehen.</div>` : "") }) };
    },
  };

  // ── Zusammensetzen ─────────────────────────────────────────────────
  let instance = 0;
  function makeCtx(root, mode) {
    const base = "mmc" + (++instance);
    let n = 0;
    return { root, mode, uid: () => `${base}-${++n}`, charts: [], maps: [] };
  }
  function teardown(ctx) {
    ctx.charts.forEach((c) => c.destroy());
    ctx.maps.forEach((m) => m.remove());
    ctx.charts = []; ctx.maps = [];
  }
  // spec: ["name", {opts}] oder { grid: [spec, spec] }
  function build(ctx, specs) {
    const inits = [];
    const one = (s) => {
      const [name, o] = s;
      const B = BLOCKS[name];
      if (!B) return "";
      const r = B(ctx, o || {});
      if (r.init) inits.push(r.init);
      return r.html || "";
    };
    const html = specs.filter(Boolean).map((s) => {
      if (s.grid) {
        const parts = s.grid.filter(Boolean).map(one).filter(Boolean);
        return parts.length > 1 ? `<div class="mmc-grid-2">${parts.join("")}</div>` : parts.join("");
      }
      return one(s);
    }).join("");
    return { html, inits };
  }
  function renderInto(ctx, el, specs) {
    teardown(ctx);
    const { html, inits } = build(ctx, specs);
    el.innerHTML = html;
    inits.forEach((fn) => { try { fn(); } catch (e) { console.error("Makermobil Cockpit:", e); } });
    animate(el);
  }

  // Zusammenstellung der Tabs aus Bereichen
  function viewSpecs(key) {
    if (key === "bilanz") return [["kennzahlen"], ["wirkung"], ["entwicklung"], ["plattform"], { grid: [["meilensteine"], ["jahresvergleich"]] }, ["zielerreichung"], ["belegungsplan"], ["medienzentren"]];
    const p = PHASES.find((x) => x.key === key);
    if (!p) return viewSpecs("bilanz");
    const o = { phase: p };
    if (p.typ === "ausblick") return [["ausblick"], ["kennzahlen", o], ["lernformate"], ["stationierung", o], ["netzwerk"], ["planwerte"]];
    if (!phaseYear(p)) return [["kennzahlen", o], ["ausgangslage", o], ["module"], ["meilensteine", o]];
    return [["kennzahlen", o], ["zielerreichung", o], p.wirkung ? ["wirkung", o] : null, ["stationierung", o],
      { grid: [["veranstaltungen", o], ["workshoptypen", o]] },
      (arr(p.anfragenProMonat).some(isNum) || arr(p.formate).length) ? { grid: [["anfragen", o], ["formate", o]] } : null,
      arr(p.qualifizierung).length ? ["qualifizierung", o] : null,
      ["medienzentren", o]];
  }

  // ── Ganzes Cockpit (mit Tabs) ──────────────────────────────────────
  let hashOwner = null;
  function mountApp(root, opts) {
    const ctx = makeCtx(root, "app");
    const TABS = [{ key: "bilanz", tab: "Gesamtbilanz", label: `${LZ_VON}–${LZ_BIS}`, color: C.green }]
      .concat(PHASES.map((p) => ({ key: p.key, tab: p.tab, label: p.label, color: p.color })));
    const useHash = opts.hash && !hashOwner;
    if (useHash) hashOwner = root;
    const top = opts.kopf ? `<header class="mmc-top">
        <a href="https://makermobil.de" title="makermobil.de"><img class="mmc-top-logo" src="${IMG("makermobil-logo.png")}" alt="makermobil – Lernen durch Machen"></a>
        <div class="mmc-top-right"><a class="mmc-top-link" href="https://makermobil.de">makermobil.de</a><span class="mmc-tag">Datenstand ${fmtDate(D.meta.datenstand)}</span></div>
      </header>` : "";
    const foot = opts.fuss ? `<footer class="mmc-footer"><div class="mmc-footer-inner">
        <div class="mmc-footer-row">
          <p class="mmc-footer-text">Makermobil ist ein Bildungsangebot des Landesmedienzentrums Baden-Württemberg (LMZ) und wird finanziert und gefördert von:</p>
          <div class="mmc-partners">
            <img src="${IMG("partner/lmz-weiss.svg")}" alt="Landesmedienzentrum Baden-Württemberg">
            <img class="is-tall" src="${IMG("partner/3d-erleben.svg")}" alt="3D erleben">
            <img src="${IMG("partner/km-bw-weiss.svg")}" alt="Baden-Württemberg, Ministerium für Kultus, Jugend und Sport">
          </div>
          <img class="mmc-footer-hex" src="${IMG("mm-hex.svg")}" alt="">
        </div>
        <div class="mmc-footer-meta">
          <span>${esc(D.meta.titel)} · Innovationsphase ${LZ_VON}–${LZ_BIS} · Produktivphase ab ${PROD_Y} · Datenstand ${fmtDate(D.meta.datenstand)}</span>
          <a href="https://makermobil.de">makermobil.de</a>
        </div></div></footer>` : "";
    root.innerHTML = top + (opts.hero ? BLOCKS.titel().html : "") +
      `<nav class="mmc-tabs${opts.hero ? "" : " is-flush"}" role="tablist" aria-label="Projektphasen">
        ${TABS.map((t) => `<button type="button" class="mmc-tab" role="tab" data-key="${esc(t.key)}" aria-selected="false">
          <span class="mmc-tab-hex" style="--c:${col(t.color)}"></span>${esc(t.tab)}<span class="mmc-tab-sub">${esc(t.label)}</span></button>`).join("")}
      </nav>
      <div class="mmc-main"><div class="mmc-container"><div class="mmc-view" role="tabpanel"></div></div></div>` + foot;
    const view = root.querySelector(".mmc-view");
    const tabsEl = root.querySelector(".mmc-tabs");
    let current = null;

    function show(key, scroll) {
      const tab = TABS.find((t) => t.key === key) || TABS[0];
      if (tab.key === current) return;
      current = tab.key;
      root.querySelectorAll(".mmc-tab").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.key === tab.key)));
      renderInto(ctx, view, viewSpecs(tab.key));
      if (scroll) {
        const y = root.querySelector(".mmc-main").getBoundingClientRect().top + window.scrollY - tabsEl.offsetHeight;
        if (window.scrollY > y) window.scrollTo({ top: y, behavior: REDUCED ? "auto" : "smooth" });
      }
    }
    root.querySelectorAll(".mmc-tab").forEach((b) => b.addEventListener("click", () => {
      if (useHash) location.hash = b.dataset.key; else show(b.dataset.key, true);
    }));
    tabsEl.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const btns = [...root.querySelectorAll(".mmc-tab")];
      const i = btns.indexOf(document.activeElement);
      if (i < 0) return;
      const n = btns[(i + (e.key === "ArrowRight" ? 1 : btns.length - 1)) % btns.length];
      n.focus(); n.click();
    });
    window.addEventListener("scroll", () => tabsEl.classList.toggle("is-stuck", tabsEl.getBoundingClientRect().top <= parseFloat(getComputedStyle(tabsEl).top || 0) + 1), { passive: true });
    if (useHash) window.addEventListener("hashchange", () => show(decodeURIComponent(location.hash.slice(1)), true));
    const fromHash = useHash ? decodeURIComponent(location.hash.slice(1)) : "";
    const startTab = TABS.find((t) => t.key === fromHash) ? fromHash : (findPhase(opts.tab) || {}).key || "bilanz";
    show(startTab, false);
  }

  // ── Einzelner Bereich ──────────────────────────────────────────────
  function mountBlock(root, name, opts) {
    root.classList.add("mmc-embed");
    const ctx = makeCtx(root, "block");
    const key = String(name || "").trim().toLowerCase();
    if (!BLOCKS[key]) {
      root.innerHTML = `<div class="mmc-empty">Unbekannter Bereich „${esc(name)}“. Verfügbar: ${Object.keys(BLOCKS).join(", ")}</div>`;
      return;
    }
    const phase = findPhase(opts.jahr);
    if (opts.jahr && !phase) {
      root.innerHTML = `<div class="mmc-empty">Unbekanntes Jahr „${esc(opts.jahr)}“. Verfügbar: ${PHASES.map((p) => esc(p.tab)).join(", ")}</div>`;
      return;
    }
    const view = document.createElement("div");
    view.className = "mmc-view";
    root.innerHTML = "";
    root.appendChild(view);
    renderInto(ctx, view, [[key, { phase }]]);
  }

  // ── Automatisch einbinden ──────────────────────────────────────────
  function mount(root) {
    if (!root || root.dataset.mmcMounted) return;
    root.dataset.mmcMounted = "1";
    root.classList.add("mmc");
    const d = root.dataset;
    if ((d.mmcMount || "app") === "block") mountBlock(root, d.mmcBlock, { jahr: d.mmcJahr });
    else mountApp(root, { kopf: truthy(d.mmcKopf, false), fuss: truthy(d.mmcFuss, false), hero: truthy(d.mmcHero, true), hash: truthy(d.mmcHash, true), tab: d.mmcTab });
  }
  function autoMount() {
    document.querySelectorAll("[data-mmc-mount]").forEach(mount);
    // Abwärtskompatibel: alter Container ohne data-Attribute
    const legacy = document.getElementById("mm-cockpit");
    if (legacy && !legacy.dataset.mmcMounted) { legacy.dataset.mmcKopf = legacy.dataset.mmcKopf || "ja"; legacy.dataset.mmcFuss = legacy.dataset.mmcFuss || "ja"; mount(legacy); }
  }
  window.MMCockpit = { mount, blocks: Object.keys(BLOCKS) };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", autoMount); else autoMount();
})();
