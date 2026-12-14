/* Jakin-mina kit: points, streak, study-time advice, paper dictation. Loaded by shell.js on every page.
   API: JM.xp(n), JM.celebrate(), JM.t(eu,es), JM.paperDictation(el, opts) */
(function () {
  const KEY = "jm-prof";
  let P; try { P = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { P = {}; }
  P.xp = P.xp || 0; P.days = P.days || {}; P.streak = P.streak || { last: "", n: 0 };
  let lastSave = 0;
  const save = (force) => { if (window.__jmNoSave) return; const n = Date.now(); if (!force && n - lastSave < 15000) return; lastSave = n; try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} };
  const z = (n) => String(n).padStart(2, "0");
  const ymd = (d) => d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate());
  const day = () => P.days[ymd(new Date())] || (P.days[ymd(new Date())] = { min: 0, xp: 0 });
  const g = () => (window.jmLang ? window.jmLang() : "both");
  const t = (eu, es) => { const l = g(); return l === "eu" ? eu : l === "es" ? es : eu + " / " + es; };
  const LEVELS = [[0, "🌱", "Hazia", "Semilla"], [100, "🧭", "Esploratzailea", "Explorador"], [300, "🏕️", "Abenturazalea", "Aventurero"], [600, "🦉", "Jakituna", "Sabio"], [1000, "🏆", "Txapeldun", "Campeón"], [2000, "🚀", "Maisu", "Leyenda"]];
  const level = () => { let l = LEVELS[0]; for (const x of LEVELS) if (P.xp >= x[0]) l = x; return l; };
  const NOTE = { goal: [20, 30] };

  const css = `
  .jmchip{min-height:44px;flex-shrink:1;min-width:0;max-width:100%;display:flex;gap:8px;align-items:center;background:#00000030;border:1px solid #ffffff44;color:#fff;border-radius:99px;padding:4px 12px;font:600 13px system-ui,sans-serif;cursor:pointer;white-space:nowrap}@media(max-width:420px){.jmchip{gap:5px;padding:3px 8px;font-size:12px}}@media(max-width:340px){.jmchip{gap:3px;padding:3px 6px;font-size:11px}}
  .jmtoast{position:fixed;left:14px;bottom:14px;z-index:9999;background:#17202e;color:#fff;padding:10px 16px;border-radius:14px;font:700 15px system-ui,sans-serif;box-shadow:0 6px 20px #0005;animation:jmin .25s ease-out;max-width:80vw}
  @keyframes jmin{from{transform:translateY(20px);opacity:0}to{transform:none;opacity:1}}
  .jmbanner{position:fixed;left:50%;transform:translateX(-50%);bottom:16px;z-index:9998;width:min(560px,94vw);background:#fff7e6;color:#5c3b00;border:2px solid #f59e0b;border-radius:16px;padding:14px 16px;font:16px/1.4 system-ui,sans-serif;box-shadow:0 10px 30px #0004}
  .jmbanner b{display:block;font-size:1.1em;margin-bottom:4px}.jmbanner button{margin-top:8px;margin-right:8px;border:0;border-radius:99px;padding:8px 16px;font:inherit;font-weight:700;cursor:pointer;background:#f59e0b;color:#fff}
  .jmmodal{position:fixed;inset:0;z-index:9999;background:#0008;display:flex;align-items:center;justify-content:center;padding:14px}
  .jmmodal>div{background:#fff;color:#17202e;border-radius:18px;padding:20px;max-width:440px;width:100%;font:16px/1.5 system-ui,sans-serif}
  .jmmodal h3{margin:0 0 8px}.jmmodal button{border:0;background:#1d5fd1;color:#fff;border-radius:99px;padding:8px 18px;font:inherit;font-weight:700;cursor:pointer;margin-top:10px}
  .jmconf{position:fixed;top:-30px;z-index:9999;font-size:26px;pointer-events:none;animation:jmfall 2.2s linear forwards}
  @keyframes jmfall{to{transform:translateY(110vh) rotate(360deg);opacity:.9}}
  .pd{background:var(--card,#fff);border:1px solid var(--line,#dde3ec);border-radius:16px;padding:16px}
  .pd .pdbig{font-size:2.2rem;font-weight:800;text-align:center;margin:10px 0}
  .pd ol{padding-left:22px}.pd li{margin:4px 0}
  .pd button,.pd select{font:inherit;border:1px solid var(--pri,#1d5fd1);background:var(--card,#fff);color:var(--pri,#1d5fd1);border-radius:99px;padding:7px 15px;cursor:pointer;margin:4px 6px 4px 0}
  .pd button.main{background:var(--pri,#1d5fd1);color:#fff}
  .pd .pdbar{height:12px;background:var(--line,#dde3ec);border-radius:99px;overflow:hidden;margin:8px 0}.pd .pdbar i{display:block;height:100%;background:var(--pri,#1d5fd1);width:0;transition:width .3s}
  .pd .pdrow{display:flex;gap:10px;align-items:center;border-bottom:1px solid var(--line,#dde3ec);padding:6px 0}
  .pd .pdrow input{transform:scale(1.4);margin:0 6px}
  @media (prefers-color-scheme:dark){.jmmodal>div{background:#18202b;color:#e8edf4}.jmbanner{background:#33280f;color:#fde7b0}}
  `;
  const st = document.createElement("style"); st.textContent = css; document.head.append(st);

  /* ---- chip ---- */
  let chip;
  function drawChip() {
    if (!chip) return; const l = level();
    chip.innerHTML = `${l[1]} ⭐ ${P.xp} · 🔥 ${P.streak.n || 0} · ⏱ ${Math.round(day().min)}'`;
  }
  function openModal() {
    const l = level(); const next = LEVELS.find((x) => x[0] > P.xp);
    let learned = 0, texts = 0;
    try { const ing = JSON.parse(localStorage.getItem("ing-v1") || "{}"); learned = Object.values(ing.box || {}).filter((x) => x.b >= 3).length; texts = ((JSON.parse(localStorage.getItem("irak-v1") || "{}")).res || []).length; } catch (e) {}
    const m = document.createElement("div"); m.className = "jmmodal";
    m.innerHTML = `<div><h3>${l[1]} ${t(l[2], l[3])}</h3>
      <p>⭐ ${P.xp} ${t("puntu", "puntos")}${next ? " &middot; " + t("hurrengora", "siguiente nivel") + ": " + next[0] : ""}<br>🔥 ${P.streak.n || 0} ${t("egun jarraian", "días seguidos")}<br>⏱ ${Math.round(day().min)} ${t("minutu gaur", "minutos hoy")}<br>🦁 ${learned} ${t("hitz ikasi dituzu", "palabras aprendidas")}<br>📖 ${texts} ${t("testu irakurri dituzu", "textos leídos")}</p>
      <p><b>${t("Gomendioa", "Consejo")}:</b> ${t("egunero 15-30 minutu, hobe egunero apur bat ordu bat batean baino. Ikasi ondoren, atseden hartu.", "15-30 minutos cada día; mejor un poco cada día que una hora de golpe. Descansa entre sesiones.")}</p>
      <p>✍️ ${t("Idatzi paperean eta egin dictado bat, ikasgelan bezala.", "Escribe en papel y haz un dictado, como en clase.")}</p>
      ${window.JMSync ? `<p><small>${window.JMSync.syncedLine()}</small></p><button type="button" class="jmsyncbtn" data-jmsync="1">${window.jmBi({ eu: "Gorde aurrerapena", es: "Guardar progreso" })}</button>` : ""}
      <button>${t("Ados", "Vale")}</button></div>`;
    m.onclick = (e) => { const sb = e.target.closest && e.target.closest("[data-jmsync]"); if (sb) { m.remove(); window.JMSync.openDialog(); return; } if (e.target === m || e.target.tagName === "BUTTON") m.remove(); };
    document.body.append(m);
  }
  function mountChip() {
    const nav = document.querySelector(".sitebar"); if (!nav || chip) return;
    chip = document.createElement("div"); chip.className = "jmchip"; chip.title = "Jakin-mina"; chip.onclick = openModal;
    chip.setAttribute("role", "button"); chip.tabIndex = 0; chip.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openModal(); } };
    const lb = nav.querySelector(".jmlang"); nav.insertBefore(chip, lb || null); drawChip();
  }
  const iv = setInterval(() => { if (document.querySelector(".sitebar")) { mountChip(); clearInterval(iv); } }, 100);

  /* ---- toast / celebrate ---- */
  function toast(msg, ms) { const e = document.createElement("div"); e.className = "jmtoast"; e.innerHTML = msg; document.body.append(e); setTimeout(() => e.remove(), ms || 1800); }
  function celebrate() { const em = ["🎉", "⭐", "🏆", "✨", "🎈"]; for (let i = 0; i < 28; i++) { const s = document.createElement("span"); s.className = "jmconf"; s.textContent = em[i % em.length]; s.style.left = Math.random() * 96 + "vw"; s.style.animationDelay = Math.random() * 0.8 + "s"; document.body.append(s); setTimeout(() => s.remove(), 3200); } }

  /* ---- xp / streak ---- */
  function xp(n, note) {
    if (!n) return;
    const d = day(), before = level()[0], tdy = ymd(new Date());
    if (P.streak.last !== tdy) {
      const y = new Date(); y.setDate(y.getDate() - 1);
      P.streak.n = P.streak.last === ymd(y) ? (P.streak.n || 0) + 1 : 1; P.streak.last = tdy;
      if (P.streak.n > 1) toast("🔥 " + P.streak.n + " " + t("egun jarraian!", "días seguidos!"), 2500);
    }
    P.xp += n; d.xp += n; save(true); drawChip();
    try { if (!window.__jmPersist && navigator.storage && navigator.storage.persist) { window.__jmPersist = 1; navigator.storage.persist(); } } catch (e) {}
    toast("+" + n + " ⭐" + (note ? " " + note : ""));
    const l = level(); if (l[0] > before) { celebrate(); setTimeout(() => toast(l[1] + " " + t("Maila berria: ", "Nuevo nivel: ") + t(l[2], l[3]), 3000), 600); }
  }

  /* ---- study time advice (gentle, never blocking) ---- */
  let last = Date.now(), sess = 0, shown = {};
  ["pointerdown", "keydown", "scroll", "touchstart"].forEach((e) => addEventListener(e, () => { last = Date.now(); }, { passive: true }));
  function banner(html) { if (document.querySelector(".jmbanner")) return; const b = document.createElement("div"); b.className = "jmbanner"; b.innerHTML = html; b.onclick = (e) => { if (e.target.tagName === "BUTTON") b.remove(); }; document.body.append(b); }
  setInterval(() => {
    if (document.visibilityState !== "visible") return;
    const idle = Date.now() - last;
    if (idle > 300000) { sess = 0; return; }
    if (idle > 60000) return;
    day().min += 5 / 60; sess += 5 / 60; save(false); drawChip();
    const dk = ymd(new Date());
    if (sess >= 20 && !shown.brk) { shown.brk = 1; banner(`<b>🧘 ${t("20 minutu! Atseden hartzeko ordua", "¡20 minutos! Hora de descansar")}</b>${t("Edan ura, mugitu gorputza eta begiratu urrutira 5 minutuz.", "Bebe agua, muévete y mira lejos durante 5 minutos.")}<br><button>${t("Ados", "Vale")}</button>`); }
    if (day().min >= 40 && !shown[dk]) { shown[dk] = 1; banner(`<b>🌟 ${t("Gaur nahikoa! Lan bikaina", "¡Por hoy es suficiente! Gran trabajo")}</b>${t("40 minutu ikasi dituzu. Biharko atseden hartu eta errepasatu: horrela hobeto gogoratzen da.", "Has estudiado 40 minutos. Descansa y repasa mañana: así se recuerda mejor.")}<br><button>${t("Ados", "Vale")}</button>`); }
  }, 5000);
  addEventListener("beforeunload", () => save(true));
  document.addEventListener("visibilitychange", () => save(true));

  /* ---- paper dictation ---- */
  // o: {items:[{say,show,mean}], speak:(text,slow)=>Promise, title, pause, onDone(correct,total,wrong)}
  function paperDictation(el, o) {
    const items = o.items; let pause = o.pause || 8, rep = 2, stop = false, paused = false;
    const sleep = (ms) => new Promise((res) => { let w = 0; const tk = setInterval(() => { if (stop) { clearInterval(tk); res(); return; } if (paused) return; w += 100; if (w >= ms) { clearInterval(tk); res(); } }, 100); });
    function intro() {
      el.innerHTML = `<div class="pd"><h3>✍️ ${o.title || t("Paperezko dictatua", "Dictado en papel")}</h3>
      <ol><li>${t("Hartu papera eta arkatza.", "Coge papel y lápiz.")}</li><li>${t("Idatzi data eta zenbakiak 1etik " + items.length + "ra.", "Escribe la fecha y los números del 1 al " + items.length + ".")}</li><li>${t("Entzun: hitz bakoitza " + rep + " aldiz errepikatuko da.", "Escucha: cada palabra se repite 2 veces.")}</li><li>${t("Ez begiratu pantailari: ikasgelan bezala.", "No mires la pantalla: como en clase.")}</li><li>${t("Amaieran, zuzendu beste kolore batekin.", "Al final, corrige con otro color.")}</li></ol>
      <p>${t("Pausa", "Pausa")}: <select id="pdp"><option value="6">6 s</option><option value="8" selected>8 s</option><option value="12">12 s</option><option value="16">16 s</option></select> <button class="main" id="pds">▶ ${t("Hasi", "Empezar")}</button></p></div>`;
      el.querySelector("#pdp").value = String(pause);
      el.querySelector("#pds").onclick = () => { pause = +el.querySelector("#pdp").value; run(); };
    }
    async function run() {
      stop = false; paused = false;
      el.innerHTML = `<div class="pd"><div class="pdbig" id="pdn"></div><div class="pdbar"><i id="pdi"></i></div><p style="text-align:center">✍️ ${t("Idatzi paperean...", "Escribe en tu papel...")}</p>
      <p style="text-align:center"><button id="pdpause">⏸ ${t("Pausa", "Pausa")}</button><button id="pdrep">🔁 ${t("Errepikatu", "Repetir")}</button><button id="pdstop">⏹ ${t("Amaitu", "Terminar")}</button></p></div>`;
      let again = false;
      el.querySelector("#pdpause").onclick = (e) => { paused = !paused; e.currentTarget.textContent = paused ? "▶ " + t("Jarraitu", "Seguir") : "⏸ " + t("Pausa", "Pausa"); };
      el.querySelector("#pdrep").onclick = () => { again = true; };
      el.querySelector("#pdstop").onclick = () => { stop = true; try { speechSynthesis.cancel(); } catch (e) {} };
      await o.speak("Let's start.", false).catch(() => {}); await sleep(600);
      for (let i = 0; i < items.length && !stop; i++) {
        el.querySelector("#pdn").textContent = (i + 1) + " / " + items.length; el.querySelector("#pdi").style.width = (i * 100 / items.length) + "%";
        await o.speak("Number " + (i + 1), false).catch(() => {}); if (stop) break; await sleep(300);
        do { again = false; for (let r = 0; r < rep && !stop; r++) { await o.speak(items[i].say, r > 0).catch(() => {}); if (stop) break; await sleep(r === 0 ? Math.max(2500, pause * 400) : pause * 600); if (again) break; } } while (again && !stop);
        if (stop) break; await sleep(pause * 250);
      }
      if (!stop) await o.speak("Stop. Let's check.", false).catch(() => {});
      review();
    }
    function review() {
      el.innerHTML = `<div class="pd"><h3>✅ ${t("Zuzenketa", "Corrección")}</h3><p>${t("Alderatu zure paperarekin eta markatu zuzen dauden hitzak.", "Compara con tu papel y marca las palabras que escribiste bien.")}</p>
      ${items.map((x, i) => `<div class="pdrow"><input type="checkbox" data-i="${i}"><b>${i + 1}. ${x.show}</b>${x.mean ? ` <span style="opacity:.7">${x.mean}</span>` : ""}</div>`).join("")}
      <p><button class="main" id="pdok">${t("Amaitu", "Terminar")}</button></p><div id="pdr"></div></div>`;
      el.querySelector("#pdok").onclick = () => {
        const ch = [...el.querySelectorAll("input")]; const good = ch.filter((c) => c.checked).length; const wrong = ch.filter((c) => !c.checked).map((c) => items[+c.dataset.i]);
        const pct = Math.round(good * 100 / items.length);
        el.querySelector("#pdr").innerHTML = `<h3>${good}/${items.length} (${pct}%)</h3>` + (wrong.length ? `<p>✍️ ${t("Idatzi hutsegindako hitzak 3 aldiz koadernoan.", "Copia 3 veces en tu cuaderno las que fallaste.")}</p>` : `<p>🎉 ${t("Bikain!", "¡Perfecto!")}</p>`);
        xp(Math.max(2, good * 2) + (pct >= 80 ? 10 : 0)); if (pct >= 80) celebrate();
        if (o.onDone) o.onDone(good, items.length, wrong);
      };
    }
    intro();
    return { stop: () => { stop = true; } };
  }
  // re-read the profile after the optional sync wrote jm-prof (see gh-sync.js)
  function reloadProf() { try { P = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { P = {}; } P.xp = P.xp || 0; P.days = P.days || {}; P.streak = P.streak || { last: "", n: 0 }; drawChip(); }
  window.JM = { reloadProf, xp, celebrate, t, toast, paperDictation, level, getProf: () => P };
})();
