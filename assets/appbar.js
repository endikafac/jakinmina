/* Jakin-mina app bar: on phones, a bottom tab bar (same look as the athletics app) + a menu sheet that holds the
   global navigation and the page's own sections. Pages can define, before shell.js loads:
     window.APP_TABS = [{id, i:"🏠", eu, es, run:()=>{...} | href:"..."}]   (up to 4; the ☰ Menu button is always added)
   and call window.jmSetTab(id) when the active tab changes. Sections are auto-detected from `.bar nav` (a / button).
   The athletics page already has its own #tabs bar: its ☰ button just opens this menu. */
(function () {
  const base = window.SITE_BASE, SUBJ = window.SITE_SUBJECTS || [];
  const me = document.querySelector('script[src*="assets/shell.js"]');
  const year = (me && me.dataset.year) || "5", cur = (me && me.dataset.subject) || "";
  const yr = base + year + "/";
  const g = () => (window.jmLang ? window.jmLang() : "both");
  const tt = (eu, es) => { const l = g(); return l === "eu" ? eu : l === "es" ? es : eu + " / " + es; };
  const L = (o) => (g() === "es" ? o.es : o.eu);
  const L2 = (o) => (g() === "both" && o.es && o.es !== o.eu ? `<small>${o.es}</small>` : "");

  const css = `
  html{--sbh:0px}
  .bar{top:var(--sbh,0px)!important}
  .sitebar{position:sticky;top:0;z-index:100}
  #jmtabs{display:none}
  .jmov{position:fixed;inset:0;z-index:9991;background:#0006}
  .jmpanel{position:fixed;left:10px;right:10px;bottom:calc(74px + env(safe-area-inset-bottom));z-index:9995;background:var(--card,#fff);color:var(--ink,#17202e);border:1px solid var(--line,#dde3ec);border-radius:18px;padding:14px;max-height:72vh;overflow:auto;box-shadow:0 10px 40px #0006;font:16px/1.4 system-ui,Segoe UI,Roboto,sans-serif}
  .jmpanel h4{margin:10px 0 6px;font-size:.78rem;text-transform:uppercase;letter-spacing:.06em;color:var(--mut,#5a6678)}.jmpanel h4:first-child{margin-top:0}
  .jmpanel .gr{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .jmpanel .gr a,.jmpanel .gr button{display:flex;align-items:center;gap:8px;min-height:46px;padding:8px 12px;border-radius:12px;border:1px solid var(--line,#dde3ec);background:var(--card,#fff);color:inherit;font:inherit;font-size:.95rem;text-decoration:none;cursor:pointer;text-align:left;border-left:5px solid var(--c,#94a3b8)}
  .jmpanel .gr .on{background:var(--pri2,#eef);font-weight:700}
  .jmpanel .seg{display:flex}.jmpanel .seg button{flex:1;min-height:44px;border:1px solid var(--pri,#1d5fd1);background:transparent;color:var(--pri,#1d5fd1);font:inherit;font-weight:700;cursor:pointer}
  .jmpanel .seg button:first-child{border-radius:99px 0 0 99px}.jmpanel .seg button:last-child{border-radius:0 99px 99px 0}.jmpanel .seg .on{background:var(--pri,#1d5fd1);color:#fff}
  .jmpanel{overflow-x:hidden}.jmpanel .gr>*{min-width:0}.jmpanel .gr button{white-space:normal;flex-wrap:wrap;gap:2px 6px}
  .jmpanel .sum{font-size:.9rem;color:var(--mut,#5a6678);margin-top:8px}
  @media (max-width:700px){
   body{padding-bottom:calc(66px + env(safe-area-inset-bottom))}
   .sitebar .row,.sitebar .jmlang{display:none}.sitebar .jmchip{margin-left:auto}
   #jmtabs{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:9990;background:var(--card,#fff);border-top:1px solid var(--line,#dde3ec);padding-bottom:env(safe-area-inset-bottom);box-shadow:0 -4px 18px #0002}
   #jmtabs button{flex:1;border:0;background:none;color:var(--mut,#5a6678);font:inherit;font-size:.72rem;padding:7px 2px 6px;display:flex;flex-direction:column;align-items:center;gap:1px;min-height:58px;cursor:pointer;line-height:1.15}
   #jmtabs button .i{font-size:1.45rem;line-height:1.2}#jmtabs button small{font-size:.62rem;opacity:.75}
   #jmtabs button.on{color:var(--pri,#1d5fd1);font-weight:700}#jmtabs button.on .i{transform:scale(1.12)}
   .jmtoast{bottom:78px}.jmbanner{bottom:78px}
   .bar nav{display:none!important}
  }
  @media (min-width:701px){.jmov,.jmpanel{display:none}}
  `;
  const st = document.createElement("style"); st.textContent = css; document.head.append(st);

  /* sticky offset for page-level bars */
  const setH = () => { const n = document.querySelector(".sitebar"); if (n) document.documentElement.style.setProperty("--sbh", n.offsetHeight + "px"); };
  setH(); addEventListener("resize", setH); addEventListener("jm-lang", () => setTimeout(setH, 50)); setInterval(setH, 1500);

  /* menu sheet */
  function closeMenu() { document.querySelectorAll(".jmov,.jmpanel").forEach((e) => e.remove()); }
  function openMenu() {
    if (document.querySelector(".jmpanel")) { closeMenu(); return; }
    const ov = document.createElement("div"); ov.className = "jmov"; ov.onclick = closeMenu;
    const p = document.createElement("div"); p.className = "jmpanel";
    const secs = [...document.querySelectorAll(".bar nav > a, .bar nav > button")];
    p.innerHTML = `<h4>🚀 Jakin-mina</h4><div class="gr">
      <a href="${base}" style="--c:#475569">🏠 ${tt("Hasiera", "Inicio")}</a><a href="${yr}" style="--c:#475569">🎒 ${year}. maila</a>
      ${SUBJ.map((s) => `<a href="${yr}${s.h}" class="${s.k === cur ? "on" : ""}" style="--c:${s.c}">${s.e} ${s.t}</a>`).join("")}</div>
      ${secs.length ? `<h4>${tt("Orri honetan", "En esta página")}</h4><div class="gr" id="jmsec"></div>` : ""}
      <h4>${tt("Hizkuntza", "Idioma")}</h4><div class="seg"><button data-l="eu">EU</button><button data-l="es">ES</button><button data-l="both">EU+ES</button></div>
      <div class="sum">${(document.querySelector(".jmchip") || {}).textContent || ""}</div>`;
    document.body.append(ov, p);
    const box = p.querySelector("#jmsec");
    secs.forEach((el) => { const b = document.createElement("button"); b.style.setProperty("--c", "var(--pri,#1d5fd1)"); b.innerHTML = el.innerHTML; b.onclick = () => { closeMenu(); el.click(); }; box.append(b); });
    const seg = p.querySelector(".seg");
    seg.querySelectorAll("button").forEach((b) => { b.classList.toggle("on", b.dataset.l === g()); b.onclick = () => { const o = document.querySelector('.jmlang button[data-l="' + b.dataset.l + '"]'); if (o) o.click(); closeMenu(); }; });
  }
  window.jmOpenMenu = openMenu;

  /* bottom tabs */
  const own = document.getElementById("tabs"); // athletics' own bottom bar
  if (own) {
    const mb = own.querySelector('button[data-t="menu"]'); if (mb) mb.onclick = openMenu;
    return;
  }
  const here = location.pathname.replace(/index\.html$/, "");
  const DEF = [
    { id: "home", i: "🏠", eu: "Hasiera", es: "Inicio", href: yr },
    { id: "ingles", i: "🦁", eu: "Ingelesa", es: "Inglés", href: yr + "ingelesa/" },
    { id: "lectura", i: "📖", eu: "Irakurmena", es: "Lectura", href: yr + "irakurmena/" },
    { id: "ef", i: "🏃", eu: "Gorputza", es: "Ed. Fís.", href: yr + "gorputza/" },
  ];
  const bar = document.createElement("div"); bar.id = "jmtabs"; document.body.append(bar);
  let active = "";
  function tabs() { return window.APP_TABS || DEF; }
  function render() {
    const T = tabs();
    bar.innerHTML = T.map((t, k) => `<button data-k="${k}" class="${t.id === active ? "on" : ""}"><span class="i">${t.i}</span><span>${L(t)}</span>${L2(t)}</button>`).join("") +
      `<button data-k="menu"><span class="i">☰</span><span>${g() === "es" ? "Menú" : "Menua"}</span>${g() === "both" ? "<small>Menú</small>" : ""}</button>`;
  }
  bar.onclick = (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.k === "menu") { openMenu(); return; }
    closeMenu(); const t = tabs()[+b.dataset.k];
    if (t.run) t.run(); else if (t.href) location.href = t.href;
  };
  window.jmSetTab = (id) => { active = id; render(); };
  if (!window.APP_TABS) { const t = DEF.find((x) => x.href.replace(/^https?:\/\/[^/]+/, "") === here || (x.id !== "home" && here.startsWith(x.href.replace(/^https?:\/\/[^/]+/, "")))); active = t ? t.id : "home"; if (cur === "inguru") active = ""; }
  render(); addEventListener("jm-lang", render);
})();
