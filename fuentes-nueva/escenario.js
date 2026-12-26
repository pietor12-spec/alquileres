/* ══════════════════════════════════════════════════════════════
   ESCENARIO · los dos edificios
   Las vistas están dibujadas de antemano (carpeta img): el móvil solo
   funde imágenes, así que desplazarse no cuesta nada.
   De noche, cada ventana es un mes: se enciende si entró el alquiler.
   Solo lee los datos de la app; nunca los cambia.
   ══════════════════════════════════════════════════════════════ */
const Escena = (function () {
  const DIM = /*DATOS*/;
  const RUTA = "img10/", nuevo = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const NS = "http://www.w3.org/2000/svg", TAM = { pc: [2240, 1260], movil: [1080, 2340] };
  const raiz = nuevo("div"); raiz.id = "esce";
  raiz.innerHTML = '<div class="cua dia"><img alt=""><img alt=""><video muted playsinline loop preload="none" disablepictureinpicture tabindex="-1" aria-hidden="true"></video></div><div class="des"></div><div class="cua noc"><canvas></canvas><svg viewBox="0 0 100 100" preserveAspectRatio="none"></svg></div><div id="abi"></div>';
  const cDia = raiz.children[0], des = raiz.children[1], cNoc = raiz.children[2], abi = raiz.children[3], im = cDia.children, lz = cNoc.children[0], sv = cNoc.children[1];
  const D3 = { prop: "todas", vista: "resumen", pagos: { madrid: [], donostia: [] }, gastos: [], gestor: null, mes: 11 };
  let AN = 0, AL = 0, fmt = "", cara = 0, puesta = "", pint = "", marcas = [], ojo = null, listo = null, primera = new Promise(r => listo = r), mov = false;
  const cache = {}, carga = n => cache[n] || (cache[n] = new Promise((ok, no) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => 0) : Promise.resolve()).then(() => ok(i)); i.onerror = () => { delete cache[n]; no(); }; i.src = RUTA + n + ".webp"; }));
  const formato = () => D3.vista === "viviendas" ? "pc" : innerWidth / innerHeight < .82 ? "movil" : "pc";

  /* encuadre: la imagen cubre la pantalla y la casa queda siempre a la vista */
  function encuadra() {
    const f = formato(), [w, h] = TAM[f], ficha = D3.vista === "viviendas" && AN < 760, alto = ficha ? AL * .47 : AL, clave = D3.prop + "-" + f, c = DIM.c[clave]; let e = Math.max(AN / w, alto / h), x, y;
    if (ficha) { const k = c && c[D3.prop]; e *= 1.02; x = AN / 2 - (k ? (k[0] + k[2]) / 200 : .78) * w * e; x = Math.min(0, Math.max(AN - w * e, x)); y = (alto - h * e) * .5; }
    else { x = (AN - w * e) * (f === "pc" ? .86 : .5); y = (alto - h * e) * (f === "pc" ? .55 : .42); }
    raiz.classList.toggle("ficha", ficha);
    [cDia, cNoc].forEach(q => { q.style.width = (w * e).toFixed(1) + "px"; q.style.height = (h * e).toFixed(1) + "px"; q.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)"; });
    D3.marco = [x, y, w * e, h * e]; }
  function viste() {
    const f = formato(), n = D3.prop + "-" + f; if (n !== puesta) { puesta = n; fmt = f; calla();
      carga(n + "-d").then(i => { if (puesta !== n) return; const a = im[cara], b = im[cara = 1 - cara]; b.src = i.src; b.classList.add("on"); a.classList.remove("on"); encuadra(); listo(); despues(); clearTimeout(tv); tv = setTimeout(vida, 450); }, listo);
      des.style.backgroundImage = 'url("' + RUTA + n + '-b.webp")'; pint = ""; lz.style.opacity = 0; }
    else encuadra();
    noche(); abierta(); }
  /* movimiento: un vídeo corto encima del dibujo, solo en la portada. Si el aparato va justo, se quita y queda el dibujo */
  const vd = cDia.children[2]; let tv = 0, sinVida = matchMedia("(prefers-reduced-motion:reduce)").matches || !!(navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || ""))); vd.muted = true; vd.defaultMuted = true;
  try { if (sessionStorage.getItem("alq:sinvida")) sinVida = true; } catch (e) {}
  function calla() { vd.classList.remove("on"); vd.pause(); }
  function vida() { if (sinVida || D3.vista !== "resumen" || document.hidden || document.body.dataset.mom !== "hero") { if (!vd.paused) vd.pause(); return; }
    const u = "vid/" + puesta + ".mp4", n = puesta; if (vd.getAttribute("src") !== u) { vd.classList.remove("on"); vd.src = u; } const p = vd.play(); if (p) p.then(() => { if (puesta !== n) return; vd.classList.add("on"); vigilaRitmo(); }).catch(() => 0); }
  let mirando = 0; function vigilaRitmo() { if (mirando) return; mirando = 1; let a = 0, n = 0, lentos = 0; const f = t => { if (vd.paused || document.hidden) { mirando = 0; return; } if (a && n > 20 && t - a > 40) lentos++; a = t; if (++n < 200) requestAnimationFrame(f); else { mirando = 0; if (lentos > 36) { sinVida = true; try { sessionStorage.setItem("alq:sinvida", "1"); } catch (e) {} calla(); } } }; requestAnimationFrame(f); }
  document.addEventListener("visibilitychange", vida);
  let adel = 0; function despues() { if (adel) return; adel = 1; const f = fmt, idle = window.requestIdleCallback || (g => setTimeout(g, 400)); const cola = []; [D3.prop, "todas", "madrid", "donostia"].forEach(p => ["d", "b", "n1", "n0"].forEach(k => cola.push(p + "-" + f + "-" + k))); ["madrid", "donostia"].forEach(k => { for (let i = 1; i < 7; i++) cola.push("x-" + k + "-" + i); });
    const sig = () => { const n = cola.shift(); if (n) carga(n).catch(() => 0).then(() => idle(sig)); }; idle(sig); }

  /* noche: se encienden las ventanas de los meses cobrados */
  function noche() {
    const n = puesta, v = DIM.v[n], firma = n + JSON.stringify(D3.pagos); if (!v || D3.vista !== "resumen") return;
    marcaMes(); if (firma === pint) return; pint = firma;
    Promise.all([carga(n + "-n0"), carga(n + "-n1")]).then(([a, b]) => { if (pint !== firma) return; const W = lz.width = a.naturalWidth, H = lz.height = a.naturalHeight, x = lz.getContext("2d"); x.drawImage(a, 0, 0); x.save(); x.beginPath(); let hay = 0;
      for (const k in v) v[k].forEach((q, i) => { if (!D3.pagos[k][i]) return; hay = 1; q.forEach((p, j) => x[j ? "lineTo" : "moveTo"](p[0] * W / 100, p[1] * H / 100)); x.closePath(); });
      if (hay) { x.clip(); x.drawImage(b, 0, 0); } x.restore(); lz.style.opacity = 1; }).catch(() => { pint = ""; }); }
  function marcaMes() { const v = DIM.v[puesta]; sv.innerHTML = ""; if (!v) return; for (const k in v) { const q = v[k][D3.mes]; if (!q) continue; const cx = q.reduce((a, p) => a + p[0], 0) / q.length, cy = q.reduce((a, p) => a + p[1], 0) / q.length, p = document.createElementNS(NS, "polygon"); p.setAttribute("points", q.map(o => (cx + (o[0] - cx) * 1.14).toFixed(2) + "," + (cy + (o[1] - cy) * 1.12).toFixed(2)).join(" ")); sv.append(p); } }

  /* la casa abierta por plantas, con sus gastos */
  function abierta() {
    const cj = document.getElementById("marcas"), ley = document.getElementById("gleg"); marcas = []; if (!cj) { abi.innerHTML = ""; abi.dataset.c = ""; return; }
    const una = D3.prop !== "todas", casas = una ? [D3.prop] : ["madrid", "donostia"], nm = AN < 760, tipos = []; D3.gastos.forEach(g => { if (tipos.indexOf(g.t) < 0) tipos.push(g.t); });
    cj.querySelectorAll(".marca").forEach(m => m.remove()); const svg = cj.querySelector("svg"); svg.innerHTML = ""; ley.innerHTML = "";
    if (tipos.length) { ley.className = "gleg c" + casas.length; if (!una) { const f = nuevo("div", "cab-l"); f.append(nuevo("span"), nuevo("b", "", "Madrid"), nuevo("b", "", "Donostia")); ley.append(f); }
      tipos.forEach((t, i) => { const f = nuevo("div"); f.append(nuevo("span", "", t)); casas.forEach(c => { const g = D3.gastos.find(x => x.t === t && x.casa === c); f.append(nuevo("b", "", g ? g.v : "–")); }); ley.append(f); }); }
    /* cajas */
    const vh = cj.clientHeight || innerHeight, R = 1300 / 900, caja = {}; let alto, y0, cx;
    if (nm) { const gt = document.getElementById("gtxt"), arriba = gt ? Math.max(150, gt.offsetTop + gt.offsetHeight + 12) : 150, abajo = vh - ley.offsetHeight - 114; alto = Math.min(abajo - arriba, AN * (una ? 1.02 : .66) * R); y0 = arriba + (abajo - arriba - alto) / 2; cx = una ? [.5] : [.27, .73]; }
    else { alto = Math.min(vh * .86, AN * (una ? .40 : .285) * R); y0 = (vh - alto) / 2 + 26; cx = una ? [.68] : [.545, .79]; }
    if (abi.dataset.c !== casas.join()) { abi.dataset.c = casas.join(); abi.innerHTML = ""; casas.forEach(k => { const b = nuevo("div", "bloq"); DIM.x[k].l.forEach((q, i) => { const m = nuevo("img"); m.alt = ""; m.decoding = "async"; m.src = RUTA + "x-" + k + "-" + (i + 1) + ".webp"; m.style.cssText = "left:" + q[0] + "%;top:" + q[1] + "%;width:" + q[2] + "%;height:" + q[3] + "%"; b.append(m); }); abi.append(b); }); }
    casas.forEach((k, i) => { const w = alto / R, x = cx[i] * AN - w / 2, b = abi.children[i]; caja[k] = [x, y0, w, alto]; b.style.cssText = "left:" + x.toFixed(1) + "px;top:" + y0.toFixed(1) + "px;width:" + w.toFixed(1) + "px;height:" + alto.toFixed(1) + "px"; [...b.children].forEach((m, j) => m.style.setProperty("--dy", (DIM.x[k].l[j][4] * alto / 100).toFixed(1) + "px")); });
    return; /* sin números ni etiquetas: las cifras van juntas en la tabla */
    /* etiquetas */
    const cuenta = {}; D3.gastos.forEach(g => { const d = DIM.x[g.casa], b = caja[g.casa]; if (!b) return; let a = d.an[g.t]; if (!a) { cuenta[g.casa] = (cuenta[g.casa] || 0) + 1; a = d.li[(cuenta[g.casa] - 1) % 3]; } marcas.push({ g, casa: g.casa, x: b[0] + a[0] * b[2] / 100, y: b[1] + a[1] * b[3] / 100 }); });
    const el2 = (t, o) => { const e = document.createElementNS(NS, t); for (const k in o) e.setAttribute(k, o[k]); svg.append(e); return e; };
    if (nm) { const pt = marcas.slice().sort((a, b) => a.y - b.y); pt.forEach((m, i) => { for (let j = 0; j < i; j++) if (Math.hypot(pt[j].x - m.x, pt[j].y - m.y) < 25) m.y = pt[j].y + 25; el2("circle", { r: 11, cx: m.x, cy: m.y }); el2("text", { x: m.x, y: m.y + 4.5 }).textContent = tipos.indexOf(m.g.t) + 1; }); return; }
    const L = [], Rr = []; if (una) marcas.slice().sort((a, b) => a.x - b.x).forEach((m, i, o) => (i < o.length / 2 ? L : Rr).push(m)); else marcas.forEach(m => (m.casa === "madrid" ? L : Rr).push(m));
    const bi = caja[casas[0]], bd = caja[casas[casas.length - 1]], salto = 62, tope = 92, fondo = vh - 30;
    [[L, 0], [Rr, 1]].forEach(([l, der]) => { l.sort((a, b) => a.y - b.y); let y = tope; const ys = l.map(m => { y = Math.max(y, m.y - 24); const r = y; y += salto; return r; }); for (let i = ys.length - 1, lim = fondo - salto; i >= 0; i--) { ys[i] = Math.min(ys[i], lim); lim = ys[i] - salto; }
      l.forEach((m, i) => { const d = nuevo("div", "marca " + (der ? "der" : "izq")); d.append(nuevo("span", "", m.g.t), nuevo("b", "", m.g.v)); cj.append(d); const w = d.offsetWidth, x = der ? Math.min(AN - w - 24, bd[0] + bd[2] * .97) : Math.max(24, bi[0] + bi[2] * .05 - w); d.style.transform = "translate(" + x.toFixed(1) + "px," + ys[i].toFixed(1) + "px)";
        const ax = der ? x - 9 : x + w + 9, ay = ys[i] + 24; el2("path", { d: "M" + ax.toFixed(1) + " " + ay.toFixed(1) + "L" + (ax + (m.x - ax) * .35).toFixed(1) + " " + ay.toFixed(1) + "L" + m.x.toFixed(1) + " " + m.y.toFixed(1) }); el2("circle", { r: 5, cx: m.x, cy: m.y }); }); }); }

  /* qué se ve: lo decide la sección que cruza el centro de la pantalla */
  function momento(n) { const b = document.body; if (b.dataset.mom === n) return; b.dataset.mom = n; b.classList.toggle("nocturno", n === "meses"); b.classList.toggle("con-hoja", n === "cuentas"); vida(); }
  function vigila() { if (ojo) ojo.disconnect(); if (D3.vista !== "resumen") { momento("hero"); return; } ojo = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) momento(e.target.dataset.esc || "cuentas"); }), { rootMargin: "-50% 0px -49% 0px" }); document.querySelectorAll("[data-esc],#cuentas").forEach(e => ojo.observe(e)); }
  function mide() { AN = innerWidth; AL = raiz.clientHeight || innerHeight; viste(); }
  addEventListener("resize", () => { if (mov && (innerWidth !== AN || Math.abs(raiz.clientHeight - AL) > 40)) mide(); });
  addEventListener("click", e => { if (!mov || !D3.elige || document.body.dataset.mom !== "hero" || D3.vista !== "resumen" || e.target.closest("button,input,select,a,.barra,.pie,.modal,.sheet,.ov,.sheet-ov,.pmenu,.pmenu-ov")) return; const c = DIM.c[puesta], q = D3.marco; if (!c || !q) return; const x = (e.clientX - q[0]) / q[2] * 100, y = (e.clientY - q[1]) / q[3] * 100; for (const k in c) if (x > c[k][0] && x < c[k][2] && y > c[k][1] && y < c[k][3]) return D3.elige(k); });

  return { ok: true, lienzo: raiz, get lista() { return primera; },
    pinta(o) { Object.assign(D3, o); if (mov) { mide(); vigila(); } else { mov = true; mide(); vigila(); } },
    arranca() { mide(); }, vista(v) { D3.vista = v; if (v !== "resumen") vd.pause(); }, mes(i) { D3.mes = i; marcaMes(); if (D3.gestor) D3.gestor(i); } };
})();
