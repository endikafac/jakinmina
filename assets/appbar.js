/* Jakin-mina app bar (phones): ONE fixed bottom bar, identical on every page:
     🏠 Inicio  |  🦁 Inglés  |  📖 Lectura  |  🏃 Educ. Física  |  ☰ Menú
   Menu = course, all subjects, language, progress, install. Each app keeps its own sections in a scrollable pill row
   under the top bar (`.bar nav` of the page). Desktop keeps the top navigation. */
(function () {
  const base = window.SITE_BASE, SUBJ = window.SITE_SUBJECTS || [], YEARS = window.SITE_YEARS || [];
  const me = document.querySelector('script[src*="assets/shell.js"]');
  const year = (me && me.dataset.year) || "";
  const cur = (me && me.dataset.subject) || "";
  const y = year, yr = base + (y || "5") + "/";
  const ysub = () => (window.SITE_YEAR_SUBJ ? SITE_YEAR_SUBJ(y) : SUBJ);
  const g = () => (window.jmLang ? window.jmLang() : "both");
  const tt = (eu, es) => { const l = g(); return l === "eu" ? eu : l === "es" ? es : eu + " / " + es; };
  const bi = (o) => window.jmBi(o);

  const css = `
  html{--sbh:0px;-webkit-text-size-adjust:100%}body{-webkit-tap-highlight-color:transparent}
  .bar{top:var(--sbh,0px)!important}
  .sitebar{position:sticky;top:0;z-index:100}
  #jmtabs{display:none}
  #jmsecbar{display:none;position:sticky;top:var(--sbh,0px);z-index:90;background:var(--card,#fff);border-bottom:1px solid var(--line,#dde3ec);padding:6px 10px}
  #jmsecbar button{display:flex;align-items:center;gap:8px;width:100%;min-height:46px;padding:8px 14px;border-radius:14px;border:1px solid var(--pri,#1d5fd1);background:var(--pri2,#eef);color:var(--pri,#1d5fd1);font:inherit;font-weight:700;cursor:pointer;text-align:left}
  #jmsecbar button span.l{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .jmov{position:fixed;inset:0;z-index:9991;background:#0006}
  .jmpanel{position:fixed;left:10px;right:10px;bottom:calc(74px + env(safe-area-inset-bottom));z-index:9995;background:var(--card,#fff);color:var(--ink,#17202e);border:1px solid var(--line,#dde3ec);border-radius:18px;padding:14px;max-height:74vh;overflow:auto;overflow-x:hidden;box-shadow:0 10px 40px #0006;font:16px/1.4 system-ui,Segoe UI,Roboto,sans-serif}
  .jmpanel h4{margin:12px 0 6px;font-size:.78rem;text-transform:uppercase;letter-spacing:.06em;color:var(--mut,#5a6678)}.jmpanel h4:first-child{margin-top:0}
  .jmpanel .gr{display:grid;grid-template-columns:1fr 1fr;gap:8px}.jmpanel .gr>*{min-width:0}
  .jmpanel .gr a,.jmpanel .gr button{display:flex;align-items:center;gap:8px;min-height:48px;padding:8px 12px;border-radius:12px;border:1px solid var(--line,#dde3ec);background:var(--card,#fff);color:inherit;font:inherit;font-size:.95rem;text-decoration:none;cursor:pointer;text-align:left;border-left:5px solid var(--c,#94a3b8);white-space:normal}
  .jmpanel .gr .on{background:var(--pri2,#eef);font-weight:700}.jmpanel .gr .soon{opacity:.5;pointer-events:none}
  .jmpanel .seg{display:flex}.jmpanel .seg button{flex:1;min-height:46px;border:1px solid #1d5fd1;background:transparent;color:#1d5fd1;font:inherit;font-weight:700;cursor:pointer}
  .jmpanel .seg button:first-child{border-radius:99px 0 0 99px}.jmpanel .seg button:last-child{border-radius:0 99px 99px 0}.jmpanel .seg .on{background:#1d5fd1;color:#fff}
  .jmpanel .sum{font-size:.9rem;color:var(--mut,#5a6678);margin-top:10px}
  @media (display-mode:standalone){body{overscroll-behavior-y:contain;user-select:none;-webkit-user-select:none}input,textarea,.txt,.pd{user-select:text;-webkit-user-select:text}}
  @media (max-width:700px){
   body{padding-bottom:calc(70px + env(safe-area-inset-bottom))}
   .sitebar{background:var(--sc,#17202e)!important;gap:8px;padding:max(8px,env(safe-area-inset-top)) 10px 8px!important;min-height:54px;flex-wrap:nowrap}
   .sitebar a.brand,.sitebar .row,.sitebar .jmlang{display:none}
   .sitebar .back{display:flex;align-items:center;justify-content:center;width:40px;height:40px;font-size:30px;line-height:1;border:0;padding:0 0 4px}
   .sitebar .ptitle{display:block;font-weight:800;font-size:1.1rem;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
   [data-l=both] .sitebar .ptitle .es{display:none}
   .sitebar .jmchip{margin-left:0!important;font-size:12px;padding:4px 9px}
   header,.ls-head{display:none}
   .hero{padding:18px 14px!important}.hero h1{font-size:1.5rem!important}
   button.b,.tools button,.opt,.tile,.spk{min-height:44px}
   /* the page's own sections never scroll sideways: a single selector opens a list */
   .bar{display:block!important;padding:0!important;border:0!important;background:transparent!important;min-height:0!important;height:0;overflow:visible;position:static!important}
   .bar nav,.bar .apptitle,.bar #vtest,.bar .lang{display:none!important}
   .bar #stop{position:fixed;right:12px;bottom:84px;z-index:60;width:48px;height:48px;padding:0;border-radius:50%;box-shadow:0 4px 12px #0003;background:var(--card,#fff)}
   #jmsecbar{display:block}
   .tw{overflow-x:visible!important}.tw table{min-width:0!important;width:100%}
   th,td{word-break:break-word;padding:6px 6px!important}
   #tabs{display:none!important}
   #jmtabs{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:9990;background:var(--card,#fff);border-top:1px solid var(--line,#dde3ec);padding-bottom:env(safe-area-inset-bottom);box-shadow:0 -4px 18px #0002}
   #jmtabs button{flex:1;border:0;background:none;color:var(--mut,#5a6678);font:inherit;font-size:.72rem;padding:7px 2px 6px;display:flex;flex-direction:column;align-items:center;gap:1px;min-height:60px;cursor:pointer;line-height:1.15;border-top:3px solid transparent}
   #jmtabs button .i{font-size:1.45rem;line-height:1.2}#jmtabs button small{font-size:.62rem;opacity:.75}
   #jmtabs button.on{color:var(--c,#1d5fd1);font-weight:700;border-top-color:var(--c,#1d5fd1)}#jmtabs button.on .i{transform:scale(1.12)}
   .jmtoast{bottom:84px}.jmbanner{bottom:84px}
   #stop{bottom:84px!important}
   .sticky{bottom:calc(66px + env(safe-area-inset-bottom))!important}
  }
  @media (min-width:701px){.jmov,.jmpanel{display:none}}
  `;
  const st = document.createElement("style"); st.textContent = css; document.head.append(st);

  const setH = () => { const n = document.querySelector(".sitebar"); if (n) document.documentElement.style.setProperty("--sbh", n.offsetHeight + "px"); };
  setH(); addEventListener("resize", setH); addEventListener("jm-lang", () => setTimeout(setH, 50)); setInterval(setH, 1500);

  function closeMenu() { document.querySelectorAll(".jmov,.jmpanel").forEach((e) => e.remove()); }
  function openMenu() {
    if (document.querySelector(".jmpanel")) { closeMenu(); return; }
    const ov = document.createElement("div"); ov.className = "jmov"; ov.onclick = closeMenu;
    const p = document.createElement("div"); p.className = "jmpanel";
    p.innerHTML = `<h4>${tt("Ikasturtea", "Curso")}</h4><div class="gr">${YEARS.map((o) => `<a href="${o.h || "#"}" class="${o.y === y ? "on" : ""} ${o.h ? "" : "soon"}" style="--c:#475569">${o.e} ${o.t}</a>`).join("")}</div>
      ${y ? `<h4>${tt("Ikasgaiak", "Asignaturas")}</h4>` : ""}<div class="gr">${(y ? ysub() : []).map((s) => `<a href="${yr}${s.h}" class="${s.k === cur ? "on" : ""}" style="--c:${s.c}">${s.e} ${bi({ eu: s.t, es: s.es })}</a>`).join("")}</div>
      <h4>${tt("Hizkuntza", "Idioma")}</h4><div class="seg"><button data-l="eu">EU</button><button data-l="es">ES</button><button data-l="both">EU+ES</button></div>
      ${window.jmCanInstall && jmCanInstall() ? `<h4>App</h4><div class="gr"><button id="jminst" style="--c:#1d5fd1">📲 ${tt("Instalatu", "Instalar")}</button></div>` : ""}
      <div class="sum">${(document.querySelector(".jmchip") || {}).textContent || ""}</div>`;
    document.body.append(ov, p);
    const ib = p.querySelector("#jminst"); if (ib) ib.onclick = () => { closeMenu(); window.jmInstall(); };
    p.querySelectorAll(".seg button").forEach((b) => { b.classList.toggle("on", b.dataset.l === g()); b.onclick = () => { const o = document.querySelector('.jmlang button[data-l="' + b.dataset.l + '"]'); if (o) o.click(); closeMenu(); }; });
  }
  window.jmOpenMenu = openMenu; window.jmSetTab = () => {};

  /* sections selector (replaces sideways-scrolling pills) */
  const items = () => [...document.querySelectorAll(".bar nav > a, .bar nav > button")];
  function activeItem() {
    const it = items(); let a = it.find((e) => e.classList.contains("on") || e.classList.contains("active"));
    if (!a) { const open = document.querySelector("main > section:not(.col)"); if (open && open.id) a = it.find((e) => (e.getAttribute("href") || "") === "#" + open.id); }
    return a;
  }
  const sb = document.createElement("div"); sb.id = "jmsecbar";
  const hdr = document.querySelector(".sitebar"); if (hdr) hdr.after(sb); else document.body.prepend(sb);
  function renderSec() {
    const it = items(); if (it.length < 2) { sb.style.display = "none"; return; } sb.style.removeProperty("display");
    const a = activeItem(); const lab = a ? a.innerHTML : tt("Atalak", "Secciones");
    const html = '<button type="button">📑 <span class="l">' + lab + '</span> <span>▾</span></button>';
    if (sb.dataset.h !== html) { sb.innerHTML = html; sb.dataset.h = html; sb.firstChild.onclick = openSections; }
  }
  function openSections() {
    if (document.querySelector(".jmpanel")) { closeMenu(); return; }
    const ov = document.createElement("div"); ov.className = "jmov"; ov.onclick = closeMenu;
    const p = document.createElement("div"); p.className = "jmpanel"; p.innerHTML = '<h4>' + tt("Atalak", "Secciones") + '</h4><div class="gr"></div>';
    document.body.append(ov, p); const box = p.querySelector(".gr"); const act = activeItem();
    items().forEach((el) => { const b = document.createElement("button"); b.style.setProperty("--c", "var(--pri,#1d5fd1)"); if (el === act) b.className = "on"; b.innerHTML = "<span>" + el.innerHTML + "</span>"; b.onclick = () => { closeMenu(); el.click(); setTimeout(renderSec, 150); }; box.append(b); });
    p.style.bottom = "calc(74px + env(safe-area-inset-bottom))";
  }
  renderSec(); setInterval(renderSec, 500); addEventListener("jm-lang", () => setTimeout(renderSec, 60));

  /* tabs follow the context: on the home page the courses, inside a course its subjects */
  const TABS = [{ id: "home", i: "🏠", eu: "Hasiera", es: "Inicio", href: base, c: "#1d5fd1" }].concat(
    y ? ysub().slice(0, 3).map((s) => ({ id: s.k, i: s.e, eu: s.t.split(" ")[0], es: s.es.length > 11 ? s.es.split(" ")[0] : s.es, href: yr + s.h, c: s.c }))
      : [{ id: "lh", i: "🎒", eu: "LH 1-6", es: "Primaria", href: base + "#lh", c: "#475569" }, { id: "eso", i: "🎓", eu: "DBH 1-4", es: "ESO", href: base + "#eso", c: "#475569" }, { id: "bach", i: "🏛️", eu: "Batx", es: "Bach", href: base + "#bach", c: "#475569" }]);
  const bar = document.createElement("div"); bar.id = "jmtabs"; document.body.append(bar);
  function render() {
    const l = g();
    bar.innerHTML = TABS.map((t, k) => `<button data-k="${k}" style="--c:${t.c}" class="${(cur || "home") === t.id ? "on" : ""}"><span class="i">${t.i}</span><span>${l === "es" ? t.es : t.eu}</span>${l === "both" && t.es !== t.eu ? `<small>${t.es}</small>` : ""}</button>`).join("") +
      `<button data-k="menu"><span class="i">☰</span><span>${l === "es" ? "Menú" : "Menua"}</span>${l === "both" ? "<small>Menú</small>" : ""}</button>`;
  }
  bar.onclick = (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.k === "menu") { openMenu(); return; }
    closeMenu(); location.href = TABS[+b.dataset.k].href;
  };
  render(); addEventListener("jm-lang", render);
})();
