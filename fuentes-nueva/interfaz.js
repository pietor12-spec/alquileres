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

  /* un solo selector de año para resumen, gastos, ingresos y cuentas: los años y «Total» */
  const anyosDisp = () => { const o = {}; stats(listRes("todas")).years.forEach(y => { o[y] = 1; }); o[YEAR_NOW] = 1; if (new Date().getMonth() === 11) o[YEAR_NOW + 1] = 1; return Object.keys(o).map(Number).sort((a, b) => a - b); };
  const anyoDef = anyoElegido;
  anyoElegido = (st) => anyosDisp().indexOf(U.anyoSel) >= 0 ? U.anyoSel : anyoDef(st);
  navAnyoHTML = (st, solo, anyo) => '<span class="anav-l">' + (solo === "total" ? "Total" : anyo) + '</span>';
  const selAnyoHTML = (st) => { const a = anyoElegido(st), tot = enTotal(), b = (y, n, on) => '<button data-act="anyoPick" data-y="' + y + '" aria-pressed="' + on + '"' + (on ? ' class="on"' : '') + '>' + n + '</button>';
    const ys = anyosDisp(), i = ys.indexOf(a), fl = (d, t, n) => { const y = ys[i + d]; return '<button class="fl" data-act="anyoPick" data-y="' + y + '" aria-label="' + n + '"' + (tot || !y ? ' disabled' : '') + '>' + t + '</button>'; };
    /* desde tres años: flechas y lista, siempre con el mismo ancho */
    if (ys.length > 2) return '<div class="sel-a corto" role="group" aria-label="Elegir año">' + fl(-1, "‹", "Año anterior") +
      (tot ? b(a, a, false) : '<label class="on"><select class="sel-y" aria-label="Año">' + ys.slice().reverse().map(y => '<option value="' + y + '"' + (y === a ? ' selected' : '') + '>' + y + '</option>').join("") + '</select></label>') +
      fl(1, "›", "Año siguiente") + b("total", "Total", tot) + '</div>';
    return '<div class="sel-a" role="group" aria-label="Elegir año"><div>' + anyosDisp().map(y => b(y, y, !tot && y === a)).join("") + '</div>' + b("total", "Total", tot) + '</div>'; };
  /* los doce meses del año elegido o, en Total, la suma de todos los años */
  const mesesDe = (B, anyo, tot) => MESES.map((m, i) => tot ? Object.keys(B.byMonth).reduce((s, y) => s + ((B.byMonth[y] || [])[i] || 0), 0) : (B.byMonth[anyo] || [])[i] || 0);
  const soloAnyo = (B, y) => { const o = { types: B.types, grand: B.colTotals[y] || 0, rowTotals: {} }; B.types.forEach(t => { o.rowTotals[t] = (B.matrix[t] || {})[y] || 0; }); return o; };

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
    const max = Math.max.apply(null, mesesDe(st.I, anyo, tot).concat(mesesDe(st.G, anyo, tot))) || 1, mI = mesesDe(st.I, anyo, tot), mG = mesesDe(st.G, anyo, tot);
    let h = '<section class="esc s-hero" data-esc="hero"><div class="fijo-e"><h1 class="vh" style="position:absolute;clip-path:inset(50%)">Resumen de ' + quien + '</h1><div class="txt">' +
      '<div class="tarj nada"><div class="lead">' + "Balance" + selAnyoHTML(st) + '</div>' +
      '<button class="balance" data-act="colM-toggle" title="Cambiar entre año y total" aria-label="Balance ' + money0(ing - gas) + '. Cambiar entre año y total">' + eurG(ing - gas) + '</button>' +
      '<div class="abajo"><div class="par"><div class="ing"><b>' + money0(ing) + '</b>Ingresos</div><div class="gas"><b>' + money0(gas) + '</b>Gastos</div>' +
      (MOBILE ? '<button class="bt2" data-act="ir" data-s="cuentas">Cuentas</button>' : '') + '</div>' +
      '</div></div></div></div></section>';
    if (st.G.types.length) h += '<section class="esc" data-esc="gastos"><div class="fijo-e"><div class="txt" id="gtxt" style="' + (MOBILE ? '' : (U.prop === "todas" ? 'width:min(25vw,380px)' : 'width:min(33vw,480px)')) + '">' +
      selAnyoHTML(st) + '<h2 class="titular g-anyo">' + (tot ? 'Total' : 'Año ' + anyo) + '</h2><div class="lead g-lab">Gastos</div><div class="g-cifra">' + money0(gas) + '</div></div>' +
      '<div id="marcas" style="position:absolute;inset:0"><svg class="hilos"></svg><div id="gleg" class="gleg"></div></div></div></section>';
    h += '<section class="esc" data-esc="meses"><div class="fijo-e noct"><div class="txt"><div class="tarj osc"><div class="lead m-lab">Ingresos' + selAnyoHTML(st) + '</div><h2 class="titular m-mes" id="mes-t">Enero</h2>' +
      '<div class="mesdat" id="mes-d"></div><button class="m-tot" data-act="ir-mes" data-i="-1">‹ Ver ' + (tot ? 'el total' : 'todo ' + anyo) + '</button></div></div><div class="tira">' +
      MESES.map((m, i) => { const a = mI[i], b = mG[i];
        return '<button data-act="ir-mes" data-i="' + i + '" data-l="' + m[0] + '" aria-label="' + m + '"><i><u style="height:' + (a / max * 100).toFixed(1) + '%"></u><u style="height:' + (b / max * 100).toFixed(1) + '%"></u></i>' + (MOBILE ? '' : MESES_C[i]) + '</button>'; }).join("") +
      '</div></div></section>';

    /* la hoja: todas las cuentas, igual que en la app de siempre */
    const cI = tot ? st.I : soloAnyo(st.I, anyo), cG = tot ? st.G : soloAnyo(st.G, anyo), cM = { I: { byMonth: { [anyo]: mI } }, G: { byMonth: { [anyo]: mG } } };
    h += '<section class="hoja" id="cuentas"><div class="anc"><div class="cab"><h2>Cuentas</h2>' + selAnyoHTML(st) + '<p>' + esc(PROPS[U.prop].full) + ', sin contar la comunidad</p><button class="osc-btn" data-act="cuentas-osc" aria-pressed="' + document.body.classList.contains("c-osc") + '">' + (document.body.classList.contains("c-osc") ? "☀️ Modo claro" : "🌙 Modo oscuro") + '</button></div>' +
      '<div class="tres"><div class="chart-card"><div class="chart-head"><div class="chart-title">Ingresos, gastos y balance</div></div><div class="wrapx">' + balanceHTML(st, tot ? "total" : "anyo", anyo) + '</div></div>' +
      '<div class="donas"><div class="chart-card"><div class="chart-head"><div class="chart-title">De dónde viene</div></div>' + roscoHTML(cI, "ingreso") + '</div>' +
      '<div class="chart-card"><div class="chart-head"><div class="chart-title">En qué se va</div></div>' + roscoHTML(cG, "gasto") + '</div></div>' +
      '<div class="mitad"><div class="chart-card"><div class="chart-head"><div class="chart-title">Por meses' + (tot ? ', todos los años' : ' de ' + anyo) + '</div></div>' +
      mesesHTML(cM, anyo) + '<div class="mes-cifras"><div><i class="ing"></i>Ingresos <b>' + money0(ing) + '</b></div><div><i class="gas"></i>Gastos <b>' + money0(gas) + '</b></div></div></div>' +
      '<div class="chart-card"><div class="chart-head"><div class="chart-title">Por años</div></div>' + anyosHTML(st, tot ? null : anyo) + '</div></div></div></div></section>';
    return h;
  }

  /* lo que la escena necesita saber */
  function datosEscena() {
    const st = stats(listRes(U.prop)), anyo = anyoElegido(st), tot = enTotal(), pagos = { madrid: [], donostia: [] };
    S.movs.forEach(m => { if (esIng(m) && /alquiler/i.test(m.type) && yOf(m) === anyo && num(m.amount) > 0) pagos[m.property][mOf(m)] = 1; });
    const gastos = []; (U.prop === "todas" ? ["madrid", "donostia"] : [U.prop]).forEach(casa => { const o = {}; listRes(casa).forEach(m => { if (!esIng(m) && (tot || yOf(m) === anyo)) o[m.type] = (o[m.type] || 0) + num(m.amount); });
      Object.keys(o).sort((a, b) => o[b] - o[a]).slice(0, 7).forEach(t => { if (o[t]) gastos.push({ casa: casa, t: t, v: money0(o[t]) }); }); });
    const nMes = (i) => { document.body.dataset.prop = U.prop;
      const t = el("mes-t"); if (!t) return; const todo = i < 0;
      const I = todo ? (tot ? st.I.grand : (st.I.colTotals[anyo] || 0)) : mesesDe(st.I, anyo, tot)[i], G2 = todo ? (tot ? st.G.grand : (st.G.colTotals[anyo] || 0)) : mesesDe(st.G, anyo, tot)[i];
      if (todo) t.innerHTML = 'Total' + (tot ? '' : ' <span class="m-anyo">' + anyo + '</span>'); else t.innerHTML = MESES[i] + ' <span class="m-anyo">' + (tot ? 'total' : anyo) + '</span>';
      const bt = document.querySelector(".m-tot"); if (bt) bt.classList.toggle("oculto", todo); el("mes-d").innerHTML = '<div class="ing"><b>' + money0(I) + '</b>Ingresos</div><div class="gas"><b>' + money0(G2) + '</b>Gastos</div><div class="bal"><b>' + money0(I - G2) + '</b>Balance</div>';
      document.querySelectorAll(".tira button").forEach((b, j) => b.classList.toggle("on", j === i)); };
    Escena.pinta({ prop: vistaAct() === "viviendas" ? U.vprop : U.prop, vista: vistaAct(), pagos, gastos, gestor: nMes, elige: (k) => { if (vistaAct() !== "resumen") return; act("prop", { p: U.prop === k ? "todas" : k }); } });
    const mIni = _mesSel != null ? _mesSel : -1; /* empieza siempre en el total */ Escena.ok ? Escena.mes(mIni) : nMes(mIni); document.body.classList.toggle("osc", vistaAct() === "resumen"); document.documentElement.classList.toggle("encaje", vistaAct() === "resumen");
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
  document.addEventListener("change", ev => { if (ev.target.classList && ev.target.classList.contains("sel-y")) act("anyoPick", { y: ev.target.value }); });
  document.addEventListener("keydown", ev => { if (ev.key === "Escape") { cerrarTodo(); pmenu(false); } });
  repaint();
}
/* ── gráficos de la hoja de cuentas ── */
function repartoHTML(B, kind) {
  const tonos = kind === "ingreso" ? ["#0B7F50", "#2FA272", "#66C29C", "#9BD8BD", "#C7EADB", "#075A39"] : ["#C9303F", "#E0606B", "#EC8E95", "#F3B5BA", "#F8D6D9", "#8E1F2B"];
  const tot = B.grand || 0, filas = B.types.map(t => [t, B.rowTotals[t] || 0]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]);
  if (!tot || !filas.length) return '<div class="rep-vacio">Sin ' + (kind === "ingreso" ? "ingresos" : "gastos") + ' todavía</div>';
  const pct = v => v / tot * 100, mx = filas[0][1];
  let h = '<div class="rep ' + kind + '"><div class="rep-tot"><b>' + money0(tot) + '</b><span>' + (kind === "ingreso" ? "ingresos" : "gastos") + ' en total</span></div>' +
    '<div class="rep-barra">' + filas.map((f, i) => '<i style="flex:' + f[1] + ';background:' + tonos[i % tonos.length] + '" title="' + esc(f[0]) + ': ' + money0(f[1]) + '"></i>').join("") + '</div><div class="rep-filas">';
  filas.forEach((f, i) => { h += '<div class="rep-f"><div class="rep-n"><i style="background:' + tonos[i % tonos.length] + '"></i>' + esc(f[0]) + '</div><b>' + money0(f[1]) + '</b><span>' + Math.round(pct(f[1])) + '%</span>' +
    '<div class="rep-t"><u style="width:' + (f[1] / mx * 100).toFixed(1) + '%;background:' + tonos[i % tonos.length] + '"></u></div></div>'; });
  return h + '</div></div>';
}
function roscoHTML(B, kind) {
  const tonos = kind === "ingreso" ? ["#0B7F50", "#34A877", "#74C9A3", "#A6DDC4", "#075A39", "#CDEDE0"] : ["#C9303F", "#E46A74", "#F0A0A6", "#8E1F2B", "#D9515E", "#F6CDD1"];
  const tot = B.grand || 0, filas = B.types.map(t => [t, B.rowTotals[t] || 0]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]);
  if (!tot || !filas.length) return '<div class="rep-vacio">Sin ' + (kind === "ingreso" ? "ingresos" : "gastos") + ' todavía</div>';
  const R = 46, C = 2 * Math.PI * R, hueco = filas.length > 1 ? 1.6 : 0; let ac = 0, arcos = "";
  filas.forEach((f, i) => { const l = f[1] / tot * C, d = Math.max(.01, l - hueco); arcos += '<circle r="' + R + '" cx="60" cy="60" fill="none" stroke="' + tonos[i % tonos.length] + '" stroke-width="11" stroke-dasharray="' + d.toFixed(2) + ' ' + (C - d).toFixed(2) + '" stroke-dashoffset="' + (-ac).toFixed(2) + '" transform="rotate(-90 60 60)"><title>' + esc(f[0]) + ': ' + money0(f[1]) + '</title></circle>'; ac += l; });
  let h = '<div class="ros ' + kind + '"><div class="ros-g"><svg viewBox="0 0 120 120" aria-hidden="true"><circle r="' + R + '" cx="60" cy="60" fill="none" stroke="var(--surface2)" stroke-width="11"/>' + arcos + '</svg>' +
    '<div class="ros-c"><b>' + money0(tot) + '</b><span>' + (kind === "ingreso" ? "Ingresos" : "Gastos") + '</span></div></div><div class="ros-l">';
  filas.forEach((f, i) => { h += '<div class="ros-f"><i style="background:' + tonos[i % tonos.length] + '"></i><span>' + esc(f[0]) + '</span><b>' + money0(f[1]) + '</b><em>' + Math.round(f[1] / tot * 100) + '%</em></div>'; });
  return h + '</div></div>';
}
function mesesHTML(st, y) {
  const I = st.I.byMonth[y] || new Array(12).fill(0), G = st.G.byMonth[y] || new Array(12).fill(0), mx = Math.max.apply(null, I.concat(G)) || 1, paso = Math.pow(10, Math.floor(Math.log10(mx))), tope = Math.ceil(mx / paso) * paso;
  let h = '<div class="gm"><div class="gm-ejes">' + [1, .5, 0].map(f => '<span style="bottom:' + f * 100 + '%">' + money0(tope * f) + '</span>').join("") + '</div><div class="gm-cols">';
  MESES.forEach((m, i) => { h += '<div class="gm-c" title="' + m + ': ingresos ' + money0(I[i]) + ', gastos ' + money0(G[i]) + '"><div class="gm-b"><u class="ing" style="height:' + (I[i] / tope * 100).toFixed(1) + '%"></u><u class="gas" style="height:' + (G[i] / tope * 100).toFixed(1) + '%"></u></div><span>' + MESES_C[i] + '</span></div>'; });
  return h + '</div></div>';
}
function anyosHTML(st, sel) {
  /* como mucho tres años: el elegido y sus vecinos; en Total, los tres últimos */
  const todos = st.years.length ? st.years : [YEAR_NOW], k0 = todos.indexOf(sel), ini = Math.max(0, Math.min(todos.length - 3, k0 < 0 ? todos.length : k0 - 1));
  const ys = todos.slice(ini, ini + 3), vals = ys.map(y => [st.I.colTotals[y] || 0, st.G.colTotals[y] || 0, st.bal[y] || 0]), mx = Math.max.apply(null, [].concat(...vals).map(Math.abs)) || 1;
  let h = '<div class="ga-ley"><span class="ing">Ingresos</span><span class="gas">Gastos</span><span class="bal">Balance</span></div><div class="ga">';
  ys.forEach((y, k) => { h += '<div class="ga-y"><div class="ga-bs">' + ["ing", "gas", "bal"].map((c, j) => '<div class="ga-b ' + c + '"><em>' + money0(vals[k][j]) + '</em><u style="height:' + (Math.max(0, vals[k][j]) / mx * 100).toFixed(1) + '%"></u></div>').join("") + '</div><span>' + y + '</span></div>'; });
  return h + '</div>';
}
/* modo oscuro: solo cambia la hoja de cuentas; se recuerda en este aparato */
try { if (localStorage.getItem("alq:cuentas-osc") === "1") document.body.classList.add("c-osc"); } catch (e) {}
function cuentasOscuras() { const on = !document.body.classList.contains("c-osc"); document.body.classList.toggle("c-osc", on); try { localStorage.setItem("alq:cuentas-osc", on ? "1" : "0"); } catch (e) {} repaint(); }
/* desplazamientos dentro del resumen */
function irA(s) { const e = el(s) || document.querySelector('[data-esc="' + s + '"]'); if (e) window.scrollTo({ top: e.getBoundingClientRect().top + window.scrollY - 0, behavior: "smooth" }); }
function irMes(i) { _mesSel = i; if (Escena.ok) Escena.mes(i); }
