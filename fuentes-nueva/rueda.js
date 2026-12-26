/* con ratón o teclado: cada giro de rueda o flecha pasa a la pantalla siguiente o anterior, sin quedarse a medias */
(function(){
  let quieta = 0, ultimo = 0, fuerza = 0;
  const pantallas = () => [...document.querySelectorAll(".esc, #cuentas, #panel")].filter(e => e.offsetHeight);
  const sigue = (t, dy) => { for (let e = t; e && e !== document.body && e.nodeType === 1; e = e.parentElement) { if (e.scrollHeight > e.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(e).overflowY) && (dy > 0 ? e.scrollTop + e.clientHeight < e.scrollHeight - 2 : e.scrollTop > 1)) return true; } return false; };
  const bloqueado = () => !document.documentElement.classList.contains("encaje") || document.querySelector(".modal-overlay.open,.nav-drawer.open,.modal.open,.ov.open,.sheet.open,.pmenu.open");
  /* devuelve true si se encarga del paso; false si toca desplazarse normal (pantalla larga o extremos) */
  function paso(dir) {
    const P = pantallas(), vh = innerHeight; if (P.length < 2) return false;
    let i = 0; P.forEach((p, j) => { if (p.getBoundingClientRect().top <= vh * .5) i = j; }); const r = P[i].getBoundingClientRect();
    if (r.height > vh * 1.06 && (dir > 0 ? r.bottom > vh + 4 : r.top < -4)) return false; // una pantalla larga se recorre normal
    const j = i + dir; if (j < 0 || j >= P.length) return false;
    quieta = performance.now() + 750;
    scrollTo({ top: Math.round(P[j].getBoundingClientRect().top + scrollY), behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
    return true;
  }
  addEventListener("wheel", e => {
    if (bloqueado() || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY) return;
    const dy = e.deltaY, ah = performance.now(), hueco = ah - ultimo, f = Math.abs(dy);
    /* la inercia del panel táctil manda golpes cada vez más flojos: no cuentan como gesto nuevo */
    const nuevo = hueco > 260 || f > fuerza * 2 + 12; ultimo = ah; fuerza = f;
    if (ah < quieta) { e.preventDefault(); return; }
    if (sigue(e.target, dy)) return;
    const P = pantallas(), vh = innerHeight; let i = 0; P.forEach((p, j) => { if (p.getBoundingClientRect().top <= vh * .5) i = j; });
    const r = P[i] && P[i].getBoundingClientRect(); if (!r || (r.height > vh * 1.06 && (dy > 0 ? r.bottom > vh + 4 : r.top < -4))) return;
    const j = i + (dy > 0 ? 1 : -1); if (j < 0 || j >= P.length) return;
    e.preventDefault(); if (!nuevo) return; paso(dy > 0 ? 1 : -1);
  }, { passive: false });
  addEventListener("keydown", e => {
    const k = e.key, dir = k === "ArrowDown" || k === "PageDown" || (k === " " && !e.shiftKey) ? 1 : k === "ArrowUp" || k === "PageUp" || (k === " " && e.shiftKey) ? -1 : 0;
    if (!dir || bloqueado() || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (performance.now() < quieta) { e.preventDefault(); return; }
    if (paso(dir)) e.preventDefault();
  });
})();
