/* Word by word dictation (courses 1 and 2). The child hears ONE word at a time, very slowly, and decides when to
 * go on (or lets the timer do it). The words are never shown: they are written on paper, as in class.
 * Pure logic (tokens, stepper) is testable in node; mount() builds the controls. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.JMDW = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // speech synthesis rate (1 = normal). Very slow on purpose: first graders write letter by letter.
  const RATES = [
    { id: "slow", r: 0.6, eu: "Poliki", es: "Despacio" },
    { id: "vslow", r: 0.42, eu: "Oso poliki", es: "Muy despacio" },
    { id: "xslow", r: 0.3, eu: "Mantso-mantso", es: "Lentísimo" },
  ];
  const PAUSES = [4, 7, 10, 15];
  const PUNCT = {
    es: { ",": "coma", ".": "punto", "?": "interrogación", "!": "exclamación", ":": "dos puntos", ";": "punto y coma" },
    eu: { ",": "koma", ".": "puntua", "?": "galdera ikurra", "!": "harridura ikurra", ":": "bi puntu", ";": "puntu eta koma" },
    en: { ",": "comma", ".": "full stop", "?": "question mark", "!": "exclamation mark", ":": "colon", ";": "semicolon" },
  };

  // sentences -> [{say, word}] one token per word; punctuation is read after its word when withPunct.
  function tokens(sentences, lang, withPunct) {
    const names = PUNCT[lang] || PUNCT.es, out = [];
    for (const s of sentences) {
      for (const raw of String(s).split(/\s+/)) {
        if (!raw) continue;
        const core = raw.replace(/^[¿¡"'«(]+/, "").replace(/[.,;:!?"'»)…]+$/, "");
        if (!core) continue;
        const marks = (raw.match(/[.,;:!?]+$/) || [""])[0].replace(/\.{2,}/g, ".").split("");
        const said = withPunct && marks.length ? core + ", " + [...new Set(marks)].map((m) => names[m]).filter(Boolean).join(", ") : core;
        out.push({ say: said, word: core });
      }
    }
    return out;
  }

  function stepper(list) {
    let i = 0;
    return {
      get index() { return i; },
      get count() { return list.length; },
      get done() { return i >= list.length; },
      cur() { return list[i] || null; },
      next() { if (i < list.length) i++; return i < list.length; },
      prev() { if (i > 0) i--; return true; },
      restart() { i = 0; },
    };
  }

  // Wait after a word in automatic mode: the fixed pause plus a little for long words.
  function autoDelay(pauseSec, word) { return Math.round(pauseSec * 1000 + Math.max(0, String(word).length - 4) * 250); }

  function load(key, def) { try { const v = localStorage.getItem(key); return v === null ? def : v; } catch (e) { return def; } }
  function save(key, v) { try { localStorage.setItem(key, v); } catch (e) { /* storage blocked */ } }

  // o: {sentences, lang, speak(text, rate) -> Promise, t(eu, es) -> string, onDone()}
  function mount(el, o) {
    const T = o.t, rateSaved = load("jm-dw-rate", "vslow"), pauseSaved = +load("jm-dw-pause", "7");
    let withPunct = load("jm-dw-punct", "1") === "1", gen = 0, timer = null, auto = false, rate = RATES.find((r) => r.id === rateSaved) || RATES[1], pause = PAUSES.includes(pauseSaved) ? pauseSaved : 7;
    let st = stepper(tokens(o.sentences, o.lang, withPunct));
    const q = (s) => el.querySelector(s);

    el.innerHTML = `<div class="wbw"><h3>&#128034; ${T("Hitzez hitz", "Palabra por palabra")}</h3>
      <p class="note">${T("Hitz bakoitza poliki-poliki entzungo duzu. Idatzi koadernoan. Prest zaudenean, sakatu «Hurrengoa».", "Escucharás cada palabra muy despacio. Escríbela en el cuaderno. Cuando estés listo, pulsa «Siguiente».")}</p>
      <div class="tools"><label>${T("Abiadura", "Velocidad")} <select id="wr">${RATES.map((r) => `<option value="${r.id}"${r.id === rate.id ? " selected" : ""}>${T(r.eu, r.es)}</option>`).join("")}</select></label>
      <label><input type="checkbox" id="wp"${withPunct ? " checked" : ""}> ${T("Puntuazioa esan", "Decir la puntuación")}</label></div>
      <div class="tools"><label><input type="checkbox" id="wa"> ${T("Automatikoa", "Automático")}</label> <label>${T("Etena", "Pausa")} <select id="wt">${PAUSES.map((p) => `<option value="${p}"${p === pause ? " selected" : ""}>${p} s</option>`).join("")}</select></label></div>
      <p class="note" id="wc" role="status" aria-live="polite"></p>
      <div class="tools"><button class="b" id="wprev">&#9198; ${T("Aurrekoa", "Anterior")}</button><button class="b main" id="wsay">&#128266; ${T("Esan hitza", "Decir la palabra")}</button><button class="b" id="wnext">&#9197; ${T("Hurrengoa", "Siguiente")}</button></div>
      <div class="tools"><button class="b" id="wrest">&#8634; ${T("Hasieratik", "Empezar de nuevo")}</button><button class="b" id="wstop">&#9209; ${T("Gelditu", "Parar")}</button></div></div>`;

    function label() {
      q("#wc").textContent = st.done ? T("Amaitu duzu! Ikusi testua eta zuzendu.", "¡Terminado! Mira el texto y corrígelo.") : T("Hitza: ", "Palabra: ") + (st.index + 1) + " / " + st.count;
      q("#wprev").disabled = st.index === 0;
      q("#wnext").disabled = st.done;
      q("#wsay").disabled = st.done;
    }
    function halt() { gen++; if (timer) { clearTimeout(timer); timer = null; } try { speechSynthesis.cancel(); } catch (e) { /* no speech */ } }
    function say() {
      const tok = st.cur(); label(); if (!tok) { if (o.onDone) o.onDone(); return Promise.resolve(); }
      const my = ++gen; if (timer) { clearTimeout(timer); timer = null; }
      return Promise.resolve(o.speak(tok.say, rate.r)).catch(() => {}).then(() => {
        if (my !== gen || !auto) return;
        timer = setTimeout(() => { if (my !== gen || !auto) return; st.next(); say(); }, autoDelay(pause, tok.word));
      });
    }
    function setAuto(on) { auto = on; q("#wa").checked = on; if (!on) { halt(); } }
    q("#wsay").onclick = () => { say(); };
    q("#wnext").onclick = () => { halt(); st.next(); say(); };
    q("#wprev").onclick = () => { halt(); st.prev(); say(); };
    q("#wrest").onclick = () => { halt(); st.restart(); label(); };
    q("#wstop").onclick = () => { setAuto(false); halt(); };
    q("#wa").onchange = (e) => { auto = e.target.checked; if (auto) say(); else halt(); };
    q("#wr").onchange = (e) => { rate = RATES.find((r) => r.id === e.target.value) || rate; save("jm-dw-rate", rate.id); };
    q("#wt").onchange = (e) => { pause = +e.target.value; save("jm-dw-pause", String(pause)); };
    q("#wp").onchange = (e) => { withPunct = e.target.checked; save("jm-dw-punct", withPunct ? "1" : "0"); halt(); const at = st.index; st = stepper(tokens(o.sentences, o.lang, withPunct)); for (let k = 0; k < at; k++) st.next(); label(); };
    label();
    return { destroy() { auto = false; halt(); } };
  }

  return { RATES, PAUSES, tokens, stepper, autoDelay, mount };
});
