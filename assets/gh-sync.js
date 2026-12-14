/* Optional "save my progress with a Games Hub account" (protocol v1, popup bridge over postMessage).
   Loaded by shell.js on every page. It makes NO network request and opens nothing until the user clicks the
   explicit button. Jakin-mina still has no accounts: the default is that nothing leaves the device.
   UMD: the pure part (whitelist, validation, never-lower guard) is also required by node tests (tools/gh-sync.test.mjs). */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root && root.document) root.JMSync = api;
})(typeof window !== "undefined" ? window : globalThis, function (root) {
  "use strict";
  // UNVERIFIED default: confirm the real Games Hub origin before release. Only this constant decides who we talk to.
  const GH_ORIGIN = "https://gameshub-efc.web.app";
  const PAGE_PATH = "/jakinmina-sync.html?v=1";
  const V = 1;
  const MAX_LEN = 100000;
  const SYNC_KEY = "jm-gh-sync";
  const WHITELIST = ["jm-prof", "ing-v1", "irak-v1", "irak1-v1", "irak2-v1", "irak3-v1", "irak4-v1", "irak5-v1", "irak6-v1", "irake1-v1", "irake2-v1", "irake3-v1", "irake4-v1", "irakb1-v1", "irakb2-v1"];
  const ALLOWED = new Set(WHITELIST);
  const POLLUTED = new Set(["__proto__", "constructor", "prototype"]);
  const hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const isObj = (x) => x !== null && typeof x === "object" && !Array.isArray(x);
  const isNum = (x) => typeof x === "number" && Number.isFinite(x);

  // GH_ORIGIN can be overridden (tests) only on localhost / 127.0.0.1, through window.JM_GH_ORIGIN.
  function resolveOrigin(hostname, override) {
    if ((hostname === "localhost" || hostname === "127.0.0.1") && typeof override === "string") {
      try { const u = new URL(override); if (u.protocol === "http:" || u.protocol === "https:") return u.origin; } catch (e) { /* fall through */ }
    }
    return GH_ORIGIN;
  }

  // true when any object in the tree has an own key that could pollute prototypes, or the tree is absurdly deep
  function polluted(x, depth) {
    if (depth > 12) return true;
    if (Array.isArray(x)) return x.some((v) => polluted(v, depth + 1));
    if (isObj(x)) return Object.keys(x).some((k) => POLLUTED.has(k) || polluted(x[k], depth + 1));
    return false;
  }

  // Parse and shape-check one stored value. Returns the object or null.
  function parseKey(key, str) {
    if (!ALLOWED.has(key) || typeof str !== "string" || str.length === 0 || str.length > MAX_LEN) return null;
    let o; try { o = JSON.parse(str); } catch (e) { return null; }
    if (!isObj(o) || polluted(o, 0)) return null;
    if (key === "jm-prof") {
      if (hasOwn(o, "xp") && !(isNum(o.xp) && o.xp >= 0)) return null;
      if (hasOwn(o, "days") && !isObj(o.days)) return null;
      if (hasOwn(o, "streak") && !isObj(o.streak)) return null;
    } else if (key === "ing-v1") {
      for (const f of ["known", "weak", "box", "mis", "dict"]) if (hasOwn(o, f) && !isObj(o[f])) return null;
    } else {
      if (hasOwn(o, "res") && !Array.isArray(o.res)) return null;
      if (hasOwn(o, "seen") && !isObj(o.seen)) return null;
    }
    return o;
  }

  // Collect the whitelisted keys that exist and fit the size limit, exactly as stored.
  function collectState(storage) {
    const keys = {};
    for (const k of WHITELIST) {
      let s = null; try { s = storage.getItem(k); } catch (e) { s = null; }
      if (typeof s === "string" && s.length > 0 && s.length <= MAX_LEN) keys[k] = s;
    }
    return keys;
  }

  // Validate a protocol message from the popup. Returns {type,...} or null (malformed, ignore).
  function validateMessage(d) {
    if (!isObj(d) || d.v !== V || typeof d.type !== "string") return null;
    if (d.type === "gh-sync:ready") return { type: "ready" };
    if (d.type === "gh-sync:error") return { type: "error", code: typeof d.code === "string" && /^[a-z0-9_-]{1,40}$/i.test(d.code) ? d.code : "unknown" };
    if (d.type === "gh-sync:merged") {
      if (!isObj(d.keys) || polluted(d.keys, 0)) return null;
      const keys = {};
      for (const k of Object.keys(d.keys)) {
        if (!ALLOWED.has(k)) continue; // anything outside the whitelist is dropped
        if (parseKey(k, d.keys[k]) === null) return null; // one bad value rejects the whole message
        keys[k] = d.keys[k];
      }
      const at = isNum(d.at) && d.at > 0 ? Math.floor(d.at) : null;
      return { type: "merged", keys, at };
    }
    return null;
  }

  // Only trust a message from the expected origin AND the popup window we opened.
  function isTrustedEvent(ev, popup, origin) {
    return !!ev && !!popup && ev.origin === origin && ev.source === popup;
  }

  // Defence in depth: whatever the server merged, never lower xp and never drop local history.
  function guardMerge(key, localStr, mergedStr) {
    const m = parseKey(key, mergedStr);
    if (!m) return null;
    const l = typeof localStr === "string" ? parseKey(key, localStr) : null;
    if (!l) return mergedStr;
    const addMissing = (a, b) => { // copy entries of b that a lacks
      for (const k of Object.keys(b)) if (!POLLUTED.has(k) && !hasOwn(a, k)) a[k] = b[k];
    };
    if (key === "jm-prof") {
      m.xp = Math.max(isNum(m.xp) ? m.xp : 0, isNum(l.xp) ? l.xp : 0);
      m.days = isObj(m.days) ? m.days : {};
      if (isObj(l.days)) for (const d of Object.keys(l.days)) {
        if (POLLUTED.has(d)) continue;
        const a = m.days[d], b = l.days[d];
        if (!isObj(a)) m.days[d] = b;
        else if (isObj(b)) m.days[d] = { ...a, min: Math.max(isNum(a.min) ? a.min : 0, isNum(b.min) ? b.min : 0), xp: Math.max(isNum(a.xp) ? a.xp : 0, isNum(b.xp) ? b.xp : 0) };
      }
      const ms = isObj(m.streak) ? m.streak : null, ls = isObj(l.streak) ? l.streak : null;
      if (!ms) { if (ls) m.streak = ls; }
      else if (ls) {
        const lk = String(ls.last || ""), mk = String(ms.last || "");
        if (lk > mk || (lk === mk && (isNum(ls.n) ? ls.n : 0) > (isNum(ms.n) ? ms.n : 0))) m.streak = ls;
      }
    } else if (key === "ing-v1") {
      for (const f of ["known", "weak", "box", "mis"]) if (isObj(l[f])) { m[f] = isObj(m[f]) ? m[f] : {}; addMissing(m[f], l[f]); }
      if (isObj(l.dict)) {
        m.dict = isObj(m.dict) ? m.dict : {};
        for (const f of ["best", "runs"]) if (isNum(l.dict[f]) && !(isNum(m.dict[f]) && m.dict[f] >= l.dict[f])) m.dict[f] = l.dict[f];
      }
    } else {
      if (Array.isArray(l.res)) {
        m.res = Array.isArray(m.res) ? m.res : [];
        const have = new Set(m.res.map((r) => JSON.stringify(r)));
        for (const r of l.res) if (!have.has(JSON.stringify(r))) m.res.push(r);
      }
      if (isObj(l.seen)) { m.seen = isObj(m.seen) ? m.seen : {}; addMissing(m.seen, l.seen); }
    }
    return JSON.stringify(m);
  }

  // Validate and write a merged result. All or nothing. Returns {ok, changed:[keys], at} or {ok:false}.
  function applyMerged(storage, msg, now) {
    if (!msg || msg.type !== "merged") return { ok: false };
    const out = {};
    for (const k of Object.keys(msg.keys)) {
      let local = null; try { local = storage.getItem(k); } catch (e) { local = null; }
      const g = guardMerge(k, local, msg.keys[k]);
      if (g === null) return { ok: false };
      out[k] = { next: g, prev: local };
    }
    const at = msg.at || now || Date.now();
    const written = [], changed = [];
    try {
      for (const k of Object.keys(out)) {
        if (out[k].next !== out[k].prev) changed.push(k);
        storage.setItem(k, out[k].next); written.push(k);
      }
      storage.setItem(SYNC_KEY, JSON.stringify({ at }));
    } catch (e) {
      for (const k of written) { try { if (out[k].prev === null) storage.removeItem(k); else storage.setItem(k, out[k].prev); } catch (e2) { /* best effort */ } }
      return { ok: false };
    }
    return { ok: true, changed, at };
  }

  function lastSynced(storage) {
    try { const o = JSON.parse(storage.getItem(SYNC_KEY)); return isObj(o) && isNum(o.at) ? o.at : null; } catch (e) { return null; }
  }

  const api = { GH_ORIGIN, PAGE_PATH, WHITELIST, MAX_LEN, SYNC_KEY, resolveOrigin, collectState, validateMessage, isTrustedEvent, guardMerge, applyMerged, lastSynced, parseKey };
  if (!(root && root.document)) return api;

  /* ---------------- browser UI (only runs in a page) ---------------- */
  const doc = root.document;
  const bi = (eu, es) => (root.jmBi ? root.jmBi({ eu, es }) : `<span class="eu">${eu}</span><span class="es">${es}</span>`);
  const MSG = {
    wait: ["Games Hub leihoa irekita dago. Hasi saioa han eta itxaron.", "La ventana de Games Hub está abierta. Inicia sesión allí y espera."],
    ok: ["Aurrerapena gorde da.", "Progreso guardado."],
    blocked: ["Nabigatzaileak leihoa blokeatu du. Baimendu leiho gainerakorrak eta saiatu berriro.", "El navegador ha bloqueado la ventana. Permite las ventanas emergentes e inténtalo de nuevo."],
    offline: ["Konexiorik ez. Konektatu internetera eta saiatu berriro.", "Sin conexión. Conéctate a internet e inténtalo de nuevo."],
    closed: ["Leihoa itxi da gorde gabe. Ez da ezer aldatu.", "La ventana se cerró sin guardar. No se ha cambiado nada."],
    error: ["Ezin izan da gorde. Ez da ezer aldatu zure gailuan.", "No se ha podido guardar. No se ha cambiado nada en tu dispositivo."],
    invalid: ["Games Hub-en erantzuna ez da zuzena. Ez da ezer aldatu.", "La respuesta de Games Hub no es válida. No se ha cambiado nada."],
  };
  let origin = resolveOrigin(root.location && root.location.hostname, root.JM_GH_ORIGIN);
  let popup = null, ready = false, done = false, closedTimer = 0, onMsg = null;
  const when = (at) => { try { return new Date(at).toLocaleString(); } catch (e) { return ""; } };
  api.syncedLine = () => { const at = lastSynced(root.localStorage); return at ? bi("Azken sinkronizazioa: ", "Última sincronización: ") + " " + when(at) : ""; };

  const css = `.jmsd{position:fixed;inset:0;z-index:10000;background:#0009;display:flex;align-items:center;justify-content:center;padding:14px}
  .jmsd>div{background:#fff;color:#17202e;border-radius:18px;padding:20px;max-width:460px;width:100%;max-height:92vh;overflow:auto;font:16px/1.5 system-ui,sans-serif}
  .jmsd h2{margin:0 0 8px;font-size:1.2rem}.jmsd ul{padding-left:20px;margin:8px 0}.jmsd li{margin:4px 0}
  .jmsd button,.jmsd a.jmsb{display:inline-flex;align-items:center;justify-content:center;min-height:44px;min-width:44px;border:0;border-radius:99px;padding:8px 18px;margin:8px 8px 0 0;font:inherit;font-weight:700;cursor:pointer;background:#1d5fd1;color:#fff;text-decoration:none}
  .jmsd button.sec{background:#e8edf4;color:#17202e}.jmsd .jms-st{margin-top:10px;padding:10px;border-radius:12px;background:#eef3fb;min-height:1.5em}.jmsd .jms-st.bad{background:#fdecec;color:#7a1212}.jmsd .jms-st.good{background:#e6f6ec;color:#0b4a22}
  .jmsd :focus-visible{outline:3px solid #f59e0b;outline-offset:2px}.jmsd small{display:block;margin-top:8px;color:#4a5668}
  .jmsyncbtn{display:inline-flex;align-items:center;justify-content:center;min-height:44px;min-width:44px;border:1px solid #1d5fd1!important;background:#fff!important;color:#1d5fd1!important;margin-right:8px}
  @media (prefers-color-scheme:dark){.jmsd>div{background:#18202b;color:#e8edf4}.jmsd button.sec{background:#2a3544;color:#e8edf4}.jmsd .jms-st{background:#222d3b}.jmsd .jms-st.bad{background:#4a1c1c;color:#ffd5d5}.jmsd .jms-st.good{background:#173a26;color:#c9f0d6}.jmsd small{color:#aab6c6}}`;

  function cleanup() {
    if (onMsg) { root.removeEventListener("message", onMsg); onMsg = null; }
    clearInterval(closedTimer); closedTimer = 0; popup = null; ready = false;
  }
  function openDialog() {
    if (doc.querySelector(".jmsd")) return;
    if (!doc.getElementById("jmsd-css")) { const st = doc.createElement("style"); st.id = "jmsd-css"; st.textContent = css; doc.head.append(st); }
    const opener = doc.activeElement;
    const w = doc.createElement("div"); w.className = "jmsd";
    w.innerHTML = `<div role="dialog" aria-modal="true" aria-labelledby="jmsd-t"><h2 id="jmsd-t">${bi("Gorde aurrerapena", "Guardar progreso")}</h2>
      <p>${bi("Aukerakoa da. Zure aurrerapena Games Hub kontu batekin gorde dezakezu, beste gailu batean jarraitzeko.", "Es opcional. Puedes guardar tu progreso con una cuenta de Games Hub para seguir en otro dispositivo.")}</p>
      <ul><li>${bi("Partekatzen da: puntuak, egunak, ikasitako hitzak eta irakurritako testuen historia.", "Se comparte: puntos, días, palabras aprendidas e historial de textos leídos.")}</li>
      <li>${bi("Ez da partekatzen: ezer gehiago (hizkuntza, soinuak...).", "No se comparte nada más (idioma, sonidos...).")}</li>
      <li>${bi("Games Hub kontua behar da. Sakatu arte, ez da ezer bidaltzen.", "Hace falta una cuenta de Games Hub. Hasta que pulses, no se envía nada.")}</li></ul>
      <p class="jms-last"><small>${api.syncedLine()}</small></p>
      <div class="jms-st" role="status" aria-live="polite"></div>
      <button type="button" class="go">${bi("Games Hub-ekin gorde", "Guardar con Games Hub")}</button><button type="button" class="sec close">${bi("Itxi", "Cerrar")}</button></div>`;
    doc.body.append(w);
    const box = w.firstElementChild, st = w.querySelector(".jms-st"), go = w.querySelector(".go");
    const show = (k, cls) => { st.className = "jms-st" + (cls ? " " + cls : ""); st.innerHTML = bi(MSG[k][0], MSG[k][1]); };
    const showFallback = () => {
      const a = doc.createElement("a"); a.className = "jmsb"; a.target = "_blank"; a.rel = "noopener noreferrer"; a.href = origin + "/"; a.textContent = "Games Hub";
      st.append(doc.createElement("br"), a);
    };
    const close = () => { cleanup(); w.remove(); try { if (opener && opener.focus) opener.focus(); } catch (e) { /* ignore */ } };
    w.querySelector(".close").onclick = close;
    w.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { e.preventDefault(); close(); return; }
      if (e.key !== "Tab") return;
      const f = [...box.querySelectorAll("button,a[href]")].filter((x) => !x.disabled); if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (doc.activeElement === first || !box.contains(doc.activeElement))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (doc.activeElement === last || !box.contains(doc.activeElement))) { e.preventDefault(); first.focus(); }
    });
    w.addEventListener("click", (e) => { if (e.target === w) close(); });
    go.focus();

    go.onclick = () => {
      if (root.navigator && root.navigator.onLine === false) { show("offline", "bad"); return; }
      cleanup(); done = false; origin = resolveOrigin(root.location.hostname, root.JM_GH_ORIGIN);
      const p = root.open(origin + PAGE_PATH, "jm-gh-sync", "popup,width=480,height=640");
      if (!p) { show("blocked", "bad"); showFallback(); return; }
      popup = p; show("wait"); go.disabled = true;
      onMsg = (ev) => {
        if (done || !isTrustedEvent(ev, popup, origin)) return;
        const m = validateMessage(ev.data);
        if (!m) { // the trusted popup answered with an unusable result: say so, change nothing
          if (ready && isObj(ev.data) && ev.data.type === "gh-sync:merged") { done = true; clearInterval(closedTimer); show("invalid", "bad"); go.disabled = false; try { popup.close(); } catch (e) { /* ignore */ } }
          return;
        }
        if (m.type === "ready") {
          if (ready) return; ready = true;
          try { popup.postMessage({ type: "jm:state", v: V, keys: collectState(root.localStorage) }, origin); } catch (e) { show("error", "bad"); go.disabled = false; }
        } else if (m.type === "error") { done = true; show("error", "bad"); go.disabled = false; clearInterval(closedTimer); try { popup.close(); } catch (e) { /* ignore */ } }
        else if (m.type === "merged" && ready) {
          const r = applyMerged(root.localStorage, m, Date.now());
          done = true; clearInterval(closedTimer);
          if (!r.ok) { show("invalid", "bad"); go.disabled = false; return; }
          try { popup.close(); } catch (e) { /* ignore */ }
          if (root.JM && root.JM.reloadProf) root.JM.reloadProf();
          show("ok", "good"); go.disabled = false;
          w.querySelector(".jms-last").innerHTML = `<small>${api.syncedLine()}</small>`;
          const others = r.changed.filter((k) => k !== "jm-prof");
          if (others.length) { // pages keep their own copy in memory: a reload shows the merged data
            const b = doc.createElement("button"); b.type = "button"; b.innerHTML = bi("Orria eguneratu", "Recargar la página"); b.onclick = () => root.location.reload(); st.append(doc.createElement("br"), b);
          }
        }
      };
      root.addEventListener("message", onMsg);
      closedTimer = setInterval(() => { if (popup && popup.closed && !done) { clearInterval(closedTimer); done = true; show("closed"); go.disabled = false; } }, 800);
    };
  }
  api.openDialog = openDialog;
  return api;
});
