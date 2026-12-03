/* Makermobil Cockpit – Backend: Zeilen verwalten, Shortcodes kopieren, Import/Export */
(function () {
  "use strict";
  let counter = Date.now();

  document.addEventListener("click", (e) => {
    const t = e.target;

    // Shortcode kopieren
    const copy = t.closest(".mmc-copy");
    if (copy) {
      const code = copy.dataset.code;
      const done = () => { const old = copy.textContent; copy.textContent = "Kopiert ✓"; copy.classList.add("is-done"); setTimeout(() => { copy.textContent = old; copy.classList.remove("is-done"); }, 1600); };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(code).then(done, () => fallback(copy, code, done));
      } else fallback(copy, code, done);
      return;
    }

    // Zeile hinzufügen
    const add = t.closest(".mmc-rep-add");
    if (add) {
      const rep = add.closest(".mmc-repeater");
      const tpl = rep.querySelector("template.mmc-rep-tpl");
      const html = tpl.innerHTML.replace(/__i__/g, "n" + (++counter));
      const tbody = rep.querySelector("tbody");
      tbody.insertAdjacentHTML("beforeend", html);
      const row = tbody.lastElementChild;
      const first = row.querySelector("input:not([type=hidden]), select, textarea");
      if (first) first.focus();
      count(rep);
      return;
    }

    const row = t.closest(".mmc-rep-row");
    if (!row) return;
    if (t.closest(".mmc-rep-del")) {
      const rep = row.closest(".mmc-repeater");
      row.remove();
      count(rep);
    } else if (t.closest(".mmc-rep-up") && row.previousElementSibling) {
      row.parentNode.insertBefore(row, row.previousElementSibling);
    } else if (t.closest(".mmc-rep-down") && row.nextElementSibling) {
      row.parentNode.insertBefore(row.nextElementSibling, row);
    }
  });

  function fallback(btn, code, done) {
    const input = btn.parentNode.querySelector("input");
    input.select();
    try { document.execCommand("copy"); done(); } catch (e) { /* Text bleibt markiert */ }
  }

  function count(rep) {
    const n = rep.querySelectorAll("tbody .mmc-rep-row").length;
    const d = rep.querySelector(".mmc-rep-add + .description");
    if (d) d.textContent = n + " Einträge";
  }

  // Export als Datei
  const dl = document.querySelector(".mmc-download");
  if (dl) dl.addEventListener("click", () => {
    const text = document.querySelector(".mmc-export").value;
    const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url; a.download = dl.dataset.filename || "makermobil-cockpit.json";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  // Import: Datei in das Textfeld laden
  const file = document.querySelector(".mmc-import-file");
  if (file) file.addEventListener("change", () => {
    const f = file.files && file.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => { document.querySelector(".mmc-import").value = r.result; };
    r.readAsText(f);
  });

  // Hinweis bei ungespeicherten Änderungen
  const form = document.querySelector(".mmc-form");
  if (form) {
    let dirty = false;
    form.addEventListener("input", () => { dirty = true; });
    form.addEventListener("click", (e) => { if (e.target.closest(".mmc-rep-add, .mmc-rep-del, .mmc-rep-up, .mmc-rep-down")) dirty = true; });
    form.addEventListener("submit", () => { dirty = false; });
    window.addEventListener("beforeunload", (e) => { if (dirty) { e.preventDefault(); e.returnValue = ""; } });
  }
})();
