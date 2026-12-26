/* ══════════════ INTERFAZ ══════════════
   Misma app y mismos datos; cambia lo que se ve. */
const HTML_APP = `<div id="cielo"></div><div id="noche"></div><div id="velo"></div>
<header class="barra">
  <button class="logo" id="ab-menu" data-act="pmenu" aria-label="Menú" aria-haspopup="true"><i class="sync"></i><span>Alquileres</span>${ICO.menu}</button>
  <nav class="enl" id="enl"></nav>
  <div class="seg" id="prop-seg"></div>
  <button class="mas" data-act="nuevo">Añadir</button>
  <button class="btn-fs" id="btn-fs" data-act="fullscreen" title="Pantalla completa" aria-label="Pantalla completa">${ICO.expand}</button>
</header>
<main class="vista" id="app"></main>
<nav class="pie" id="pie"></nav>
<div class="pmenu-ov" id="pmenu-ov" data-act="pmenu-close"></div><div class="pmenu" id="pmenu" role="menu"></div>
<div class="ov" id="ov-form" data-act="close-ov"><div class="modal" id="modal-form"></div></div>
<div class="ov" id="ov-data" data-act="close-ov"><div class="modal" id="modal-data"></div></div>
<div class="ov" id="ov-ask" data-act="close-ov"><div class="modal" id="modal-ask" style="max-width:400px"></div></div>
<div class="sheet-ov" id="ov" data-act="close-sheet"></div><div class="sheet" id="sheet"></div>
<div class="toast" id="toast" role="status"></div>`;

const vistaAct = () => MOBILE ? U.view : U.tab;
let _vistaAnt = null, _mesSel = null;

function initApp() {
  const eurG = (n) => { const s = money0(n).replace(/\s?€/, ""); return s + '<small>€</small>'; };
  const enTotal = () => U.colM === "total";

  function vacioHTML() {
    return '<section class="esc s-hero" data-esc="hero"><div class="fijo-e"><div class="txt"><h1 class="titular">Aún no hay movimientos</h1>' +
      '<p class="baj">Añade el alquiler o el primer gasto. También puedes cargar una copia desde el menú, en Datos y copia.</p>' +
      '<div class="acc-h" style="display:flex"><button class="mas" data-act="nuevo">Añadir movimiento</button><button class="bt2" data-act="datos">Cargar una copia</button></div></div></div></section>';
  }

  function vResumen() {
    const st = stats(listRes(U.prop));
    if (!st.n && !S.fijos.length) return vacioHTML();
    const anyo = anyoElegido(st), tot = enTotal();
    const ing = tot ? st.I.grand : (st.I.colTotals[anyo] || 0), gas = tot ? st.G.grand : (st.G.colTotals[anyo] || 0);
    const quien = U.prop === "todas" ? "las dos viviendas" : PROPS[U.prop].label;
    const act = fijosOf(U.prop).filter(f => f.active);
    const max = Math.max.apply(null, (st.I.byMonth[anyo] || [0]).concat(st.G.byMonth[anyo] || [0])) || 1;
    let h = '<section class="esc s-hero" data-esc="hero"><div class="fijo-e"><h1 class="vh" style="position:absolute;clip-path:inset(50%)">Resumen de ' + quien + '</h1><div class="txt">' +
      '<div class="lead">' + (MOBILE ? "Balance" : "Balance de " + quien) + navAnyoHTML(st, tot ? "total" : "anyo", anyo).replace('class="anav"', 'class="anav" style="margin-left:10px"') + '</div>' +
      '<button class="balance" data-act="colM-toggle" title="Cambiar entre año y total" aria-label="Balance ' + money0(ing - gas) + '. Cambiar entre año y total">' + eurG(ing - gas) + '</button>' +
      '<div class="abajo"><div class="par"><div class="ing"><b>' + money0(ing) + '</b>Ingresos</div><div class="gas"><b>' + money0(gas) + '</b>Gastos</div>' +
      (MOBILE ? '<button class="bt2" data-act="ir" data-s="cuentas">Cuentas</button>' : '') + '</div>' +
      '<div class="acc-h"><button class="mas" data-act="ir" data-s="cuentas">Ver cuentas</button><button class="bt2" data-act="ir" data-s="meses">Mes a mes</button></div></div></div></div></section>';
    if (st.G.types.length) h += '<section class="esc" data-esc="gastos"><div class="fijo-e"><div class="txt" id="gtxt" style="' + (MOBILE ? '' : (U.prop === "todas" ? 'width:min(25vw,380px)' : 'width:min(33vw,480px)')) + '">' +
      '<h2 class="titular"' + (MOBILE ? ' style="font-size:min(11.4vw,50px);white-space:nowrap"' : U.prop === "todas" ? ' style="font-size:clamp(40px,4.4vw,76px)"' : '') + '>' + money0(gas) + ' en gastos</h2><p class="baj">' + (MOBILE ? '' : 'Cada pieza del edificio lleva el gasto que le toca. ') + (tot ? 'Desde el principio.' : 'Año ' + anyo + '.') + '</p></div>' +
      '<div id="marcas" style="position:absolute;inset:0"><svg class="hilos"></svg><div id="gleg" class="gleg"></div></div></div></section>';
    h += '<section class="esc" data-esc="meses"><div class="fijo-e noct"><div class="txt"><h2 class="titular" id="mes-t">Enero</h2>' +
      '<div class="mesdat" id="mes-d"></div><p class="baj" id="mes-n"></p></div><div class="tira">' +
      MESES.map((m, i) => { const a = (st.I.byMonth[anyo] || [])[i] || 0, b = (st.G.byMonth[anyo] || [])[i] || 0;
        return '<button data-act="ir-mes" data-i="' + i + '" data-l="' + m[0] + '" aria-label="' + m + '"><i><u style="height:' + (a / max * 100).toFixed(1) + '%"></u><u style="height:' + (b / max * 100).toFixed(1) + '%"></u></i>' + (MOBILE ? '' : MESES_C[i]) + '</button>'; }).join("") +
      '</div></div></section>';

    /* la hoja: todas las cuentas, igual que en la app de siempre */
    const ys = st.years.length ? st.years : [YEAR_NOW], iy = Math.max(0, ys.indexOf(U.mesAnyo) >= 0 ? ys.indexOf(U.mesAnyo) : ys.length - 1), ay = ys[iy];
    h += '<section class="hoja" id="cuentas"><div class="anc"><div class="cab"><h2>Cuentas</h2><p>' + esc(PROPS[U.prop].full) + ', sin contar la comunidad</p></div>' +
      '<div class="kpis">' + [["Ingresos totales", money(st.I.grand)], ["Gastos totales", money(st.G.grand)], ["Balance " + YEAR_NOW, money(st.balAnyo)], ["Ingreso mensual", money(st.I.grand / (st.nY * 12))], ["Gasto mensual", money(st.G.grand / (st.nY * 12))], ["Fijos activos", act.length]]
        .map(k => '<div>' + k[0] + '<b>' + k[1] + '</b></div>').join("") + '</div>' +
      '<div class="tres"><div class="chart-card"><div class="chart-head"><div class="chart-title">Ingresos, gastos y balance</div></div><div class="wrapx">' + (MOBILE ? balanceHTML(st, tot ? "total" : "anyo", anyo) : balanceHTML(st)) + '</div></div>' +
      '<div class="donas"><div class="chart-card"><div class="chart-head"><div class="chart-title">De dónde viene</div></div>' + donutHTML(st.I, "ingreso", 5) + '</div>' +
      '<div class="chart-card"><div class="chart-head"><div class="chart-title">En qué se va</div></div>' + donutHTML(st.G, "gasto", 6) + '</div></div>' +
      '<div class="mitad"><div class="chart-card"><div class="chart-head"><div class="chart-title">Por meses</div><div class="yearnav"><button data-act="mesAnyo" data-d="-1"' + (iy <= 0 ? ' disabled' : '') + ' aria-label="Año anterior">‹</button><span>' + ay + '</span><button data-act="mesAnyo" data-d="1"' + (iy >= ys.length - 1 ? ' disabled' : '') + ' aria-label="Año siguiente">›</button></div></div>' +
      monthBarsHTML(st, ay, true, true) + '<div class="mes-cifras"><div><i class="ing"></i>Ingresos <b>' + money0(st.I.colTotals[ay] || 0) + '</b></div><div><i class="gas"></i>Gastos <b>' + money0(st.G.colTotals[ay] || 0) + '</b></div></div></div>' +
      '<div class="chart-card"><div class="chart-head"><div class="chart-title">Por años</div></div>' + barsHTML(st) + '</div></div></div></div></section>';
    return h;
  }

  /* lo que la escena necesita saber */
  function datosEscena() {
    const st = stats(listRes(U.prop)), anyo = anyoElegido(st), tot = enTotal(), pagos = { madrid: [], donostia: [] };
    S.movs.forEach(m => { if (esIng(m) && /alquiler/i.test(m.type) && yOf(m) === anyo && num(m.amount) > 0) pagos[m.property][mOf(m)] = 1; });
    const gastos = []; (U.prop === "todas" ? ["madrid", "donostia"] : [U.prop]).forEach(casa => { const o = {}; listRes(casa).forEach(m => { if (!esIng(m) && (tot || yOf(m) === anyo)) o[m.type] = (o[m.type] || 0) + num(m.amount); });
      Object.keys(o).sort((a, b) => o[b] - o[a]).slice(0, 7).forEach(t => { if (o[t]) gastos.push({ casa: casa, t: t, v: money0(o[t]) }); }); });
    const nMes = (i) => {
      const t = el("mes-t"); if (!t) return; const I = (st.I.byMonth[anyo] || [])[i] || 0, G2 = (st.G.byMonth[anyo] || [])[i] || 0, futuro = anyo === YEAR_NOW && i > NOW.getMonth();
      t.textContent = MESES[i]; el("mes-d").innerHTML = '<div class="ing"><b>' + money0(I) + '</b>Ingresos</div><div class="gas"><b>' + money0(G2) + '</b>Gastos</div><div><b>' + money0(I - G2) + '</b>Balance</div>';
      const c = ["madrid", "donostia"].filter(k => (U.prop === "todas" || U.prop === k) && pagos[k][i]).map(k => PROPS[k].label);
      el("mes-n").textContent = c.length ? "Alquiler cobrado en " + c.join(" y ") + "." : futuro ? "Este mes aún no ha llegado." : "Ningún alquiler apuntado este mes.";
      document.querySelectorAll(".tira button").forEach((b, j) => b.classList.toggle("on", j === i)); };
    Escena.pinta({ prop: vistaAct() === "viviendas" ? U.vprop : U.prop, vista: vistaAct(), pagos, gastos, gestor: nMes, elige: (k) => { if (vistaAct() !== "resumen") return; act("prop", { p: U.prop === k ? "todas" : k }); } });
    const mIni = _mesSel != null ? _mesSel : anyo === YEAR_NOW ? NOW.getMonth() : 11; Escena.ok ? Escena.mes(mIni) : nMes(mIni); document.body.classList.toggle("osc", vistaAct() === "resumen" && U.prop !== "donostia"); document.documentElement.classList.toggle("encaje", vistaAct() === "resumen");
  }

  function tablaMovs(list) {
    let h = '<div class="wrapx"><table class="rank-table"><thead><tr><th class="sortable" data-act="sort" data-s="tipo">Concepto</th>' + (U.prop === "todas" ? '<th>Vivienda</th>' : '') +
      '<th class="sortable" data-act="sort" data-s="fecha">Fecha</th><th class="r sortable" data-act="sort" data-s="importe">Importe</th><th></th></tr></thead><tbody>';
    list.forEach(m => { const c = colorKind(m.kind);
      h += '<tr><td><div class="tname"><div class="ini" style="background:color-mix(in srgb,' + c + ' 11%,#fff);color:' + c + '">' + iniTipo(m.type) + '</div>' + esc(m.type) + (m.fijoId ? ' <span class="tag">fijo</span>' : '') + '</div></td>' +
        (U.prop === "todas" ? '<td>' + PROPS[m.property].label + '</td>' : '') + '<td>' + fechaLarga(m.date) + '</td><td class="r num" style="color:' + c + '">' + (m.kind === "ingreso" ? "+" : "−") + money(m.amount) + '</td>' +
        '<td class="r"><button class="rowbtn" data-act="editar" data-id="' + esc(m.id) + '" title="Editar" aria-label="Editar">' + ICO.lapiz + '</button><button class="rowbtn dan" data-act="borrar" data-id="' + esc(m.id) + '" title="Eliminar" aria-label="Eliminar">' + ICO.papelera + '</button></td></tr>'; });
    return h + '</tbody></table></div>';
  }
  function filas(arr) {
    return arr.map(m => { const c = colorKind(m.kind);
      return '<div class="row"><div class="row-main" data-act="editar" data-id="' + esc(m.id) + '"><div class="row-name">' + esc(m.type) + (m.fijoId ? ' <span class="tag">fijo</span>' : '') + '</div><div class="row-meta">' + fechaLarga(m.date) + (U.prop === "todas" ? ', ' + PROPS[m.property].label : '') + '</div></div>' +
        '<div class="row-val" style="color:' + c + '">' + money(m.amount) + '</div><button class="rowbtn dan" data-act="borrar" data-id="' + esc(m.id) + '" aria-label="Eliminar">' + ICO.papelera + '</button></div>'; }).join("");
  }
  function vRegistro() {
    const st = stats(listOf(U.prop)), list = filtrada();
    let h = '<div class="pag"><div class="anc"><div class="cab"><h2>Registro</h2><p>' + list.length + (list.length === 1 ? ' movimiento' : ' movimientos') + '</p></div><div class="toolbar">' + filtrosHTML(st) + '<button class="btn-primary" data-act="nuevo">Añadir movimiento</button></div>';
    if (!list.length) return h + '<div class="chart-card"><div class="empty"><b>Sin movimientos</b>Prueba con otro filtro o añade uno nuevo.</div></div></div></div>';
    ["ingreso", "gasto"].forEach(kind => { const arr = list.filter(m => m.kind === kind); if (!arr.length) return; const ab = U.openSec.indexOf(kind) >= 0, tot = arr.reduce((a, m) => a + num(m.amount), 0);
      h += '<div class="chart-card plegable"><button class="sec-head" data-act="sec" data-s="' + kind + '" aria-expanded="' + ab + '"><div class="chart-title ' + (kind === "ingreso" ? "green" : "red") + '">' + KINDS[kind].plural + '</div><div class="sec-right"><span class="sec-n">' + arr.length + (arr.length === 1 ? ' movimiento' : ' movimientos') + '</span><b>' + money(tot) + '</b><span class="chev' + (ab ? ' open' : '') + '">▾</span></div></button>' +
        (ab ? '<div class="sec-body">' + (MOBILE ? filas(arr) : tablaMovs(arr)) + '</div>' : '') + '</div>'; });
    return h + '</div></div>';
  }
  function vFijos() {
    const lista = fijosOf(U.prop, U.fijoKind), activos = lista.filter(f => f.active), suma = activos.reduce((a, f) => a + num(f.amount), 0), es = U.fijoKind === "ingreso";
    let h = '<div class="pag"><div class="anc"><div class="cab"><h2>' + (es ? "Ingresos" : "Gastos") + ' fijos</h2><p>' + activos.length + (activos.length === 1 ? ' activo, ' : ' activos, ') + '<b style="color:' + colorKind(U.fijoKind) + '">' + money(suma) + '</b> al mes</p></div>' +
      '<div class="toolbar"><div class="seg2"><button class="gas' + (es ? '' : ' on') + '" data-act="fijoKind" data-k="gasto">Gastos fijos</button><button class="ing' + (es ? ' on' : '') + '" data-act="fijoKind" data-k="ingreso">Ingresos fijos</button></div><button class="btn-primary" data-act="nuevo-fijo">Añadir ' + (es ? "ingreso" : "gasto") + ' fijo</button></div>';
    return h + (lista.length ? '<div class="fijos-grid">' + lista.map(fijoCardHTML).join("") + '</div>' : '<div class="chart-card"><div class="empty"><b>Sin ' + (es ? "ingresos" : "gastos") + ' fijos</b>Se registran solos cada mes en la fecha que marques.</div></div>') + '</div></div>';
  }

  repaint = function () {
    if (!VISTAS_M.some(x => x[0] === U.tab)) U.tab = "resumen"; if (!VISTAS_M.some(x => x[0] === U.view)) U.view = "resumen";
    const vis = vistaAct(), app = el("app"); aplicarAcento(); el("prop-seg").innerHTML = botonesProp();
    const at = MOBILE ? "view-m" : "tab", at2 = MOBILE ? "v" : "t";
    el("enl").innerHTML = VISTAS_M.map(([k, n]) => '<button data-act="' + at + '" data-' + at2 + '="' + k + '"' + (vis === k ? ' class="on"' : '') + '>' + n + '</button>').join("");
    const bot = ([k, n]) => '<button data-act="' + at + '" data-' + at2 + '="' + k + '"' + (vis === k ? ' class="on"' : '') + '>' + ICO[k] + n + '</button>';
    el("pie").innerHTML = VISTAS_M.slice(0, 2).map(bot).join("") + '<button class="add" data-act="nuevo" aria-label="Añadir movimiento">+</button>' + VISTAS_M.slice(2).map(bot).join("");
    const y = window.scrollY, cambia = _vistaAnt !== vis; _vistaAnt = vis;
    document.body.classList.toggle("sin-escena", !Escena.ok || (vis !== "resumen" && vis !== "viviendas")); if (vis !== "resumen") document.body.classList.remove("nocturno", "con-hoja", "osc"); if (vis !== "resumen") document.documentElement.classList.remove("encaje");
    if (vis === "viviendas") document.body.classList.toggle("con-hoja", false);
    app.innerHTML = vis === "registro" ? vRegistro() : vis === "fijos" ? vFijos() : vis === "viviendas" ? '<div class="pag fichas"><div class="anc">' + vViviendas() + '</div></div>' : vResumen();
    if (cambia) { window.scrollTo(0, 0); Escena.vista(vis); } else if (Math.abs(window.scrollY - y) > 2) window.scrollTo(0, y);
    if (vis === "resumen" || vis === "viviendas") datosEscena();
    const q = el("q"); if (q) q.oninput = function () { U.q = q.value; const p = q.selectionStart; repaint(); const q2 = el("q"); if (q2) { q2.focus(); try { q2.setSelectionRange(p, p); } catch (e) {} } };
    syncBadge();
  };

  /* ventanas: hoja inferior en el móvil, centrada en el ordenador */
  function abre(id, tit, sub, cuerpo) {
    if (MOBILE) { el("sheet").innerHTML = '<button class="sheet-x" data-act="close-sheet" aria-label="Cerrar">✕</button><h3 id="f-title">' + tit + '</h3><div class="sub">' + sub + '</div>' + cuerpo; el("sheet").scrollTop = 0; el("sheet").classList.add("open"); el("ov").classList.add("open"); }
    else { el("modal-" + id).innerHTML = '<div class="mhead"><div><h3 id="f-title">' + tit + '</h3><div class="sub">' + sub + '</div></div><button class="mclose" data-act="close-ov" aria-label="Cerrar">✕</button></div>' + cuerpo; el("ov-" + id).classList.add("open"); }
  }
  abrirForm = function (m, kind) { editing = m || null; editingFijo = null; formInit(m, kind); abre("form", m ? "Editar " + KINDS[F.kind].label.toLowerCase() : "Nuevo movimiento", "Alquiler, garaje, IBI, comunidad, seguros…", formMovHTML(m)); };
  abrirFijo = function (f, kind) { editingFijo = f || null; editing = null; formInit(f, kind); abre("form", (f ? "Editar " : "Nuevo ") + (F.kind === "ingreso" ? "ingreso fijo" : "gasto fijo"), "Se registrará solo cada mes", formFijoHTML(f)); };
  abrirDatos = function () { D_MODO = "replace"; abre("data", "Datos y copia", S.movs.length + " movimientos y " + S.fijos.length + " fijos, " + (SYNC.mode === "cloud" ? "sincronizados" : "solo en este dispositivo"), dataHTML()); syncBadge(); };
  preguntar = function (texto, onSi) { ASK = onSi; const c = MOBILE ? "close-sheet" : "close-ov"; abre("ask", texto, "Esta acción no se puede deshacer.", '<div class="btn2"><button class="btn gho" data-act="' + c + '">Cancelar</button><button class="btn dan" data-act="ask-si">Eliminar</button></div>'); };
  cerrarTodo = function () { document.querySelectorAll(".ov,.sheet,.sheet-ov").forEach(o => o.classList.remove("open")); editing = null; editingFijo = null; };
  abrirNav = function () {};
  document.addEventListener("keydown", ev => { if (ev.key === "Escape") { cerrarTodo(); pmenu(false); } });
  repaint();
}
/* desplazamientos dentro del resumen */
function irA(s) { const e = el(s) || document.querySelector('[data-esc="' + s + '"]'); if (e) window.scrollTo({ top: e.getBoundingClientRect().top + window.scrollY - 0, behavior: "smooth" }); }
function irMes(i) { _mesSel = i; if (Escena.ok) Escena.mes(i); }
