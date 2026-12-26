"""Monta nueva/index.html: motor de la app original + interfaz nueva."""
import re,os,shutil,json,sys
os.chdir(os.path.dirname(os.path.abspath(__file__))); SAL='../nueva/'
s=open('../index.html').read(); css=open('estilo.css').read(); esc=open('escenario.js').read().replace('/*DATOS*/',open('datos-img.json').read()); ui=open('interfaz.js').read()
def r(a,b,n=1):
    global s
    c=s.count(a)
    if c<1 or (n and c!=n): sys.exit(f'!! {c} {a[:80]}')
    s=s.replace(a,b)
def corta(ini,fin,nuevo=''):
    global s
    i=s.index(ini); j=s.index(fin,i); s=s[:i]+nuevo+s[j:]
# cabecera
r('<meta name="theme-color" content="#080c12">','<meta name="theme-color" content="#E6EAF1">'); r('black-translucent','default')
r('<title>Tracker de Alquileres</title>','<title>Alquileres</title>\n<meta name="claude:search" content="App de alquileres de dos viviendas con sus edificios en 3D: balance, gastos por pieza del edificio, meses cobrados como ventanas encendidas, registro de movimientos, fijos y fichas de cada piso. Tracker de ingresos y gastos de alquiler.">')
r('<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>','<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link href="https://fonts.googleapis.com/css2?family=Red+Hat+Display:wght@500;600;700&family=Red+Hat+Text:wght@500;600;700&display=swap" rel="stylesheet">\n<style>\n'+css+'</style>')
r("<style>html,body{margin:0;background:#080c12;color:#e8f4fc;font-family:'Inter',ui-sans-serif,system-ui,sans-serif;}</style>",'<div id="carga"><b>Alquileres</b><i></i></div>')
r('icons/','../icons/',0)
# colores del código
r('madrid:   { m: "#ffd740", rgb: "255,215,64", ink: "#241a00" }','madrid:   { m: "#A8432C", rgb: "168,67,44", ink: "#fff" }')
r('donostia: { m: "#22d3ee", rgb: "34,211,238", ink: "#002a33" }','donostia: { m: "#0E6F86", rgb: "14,111,134", ink: "#fff" }')
r('todas:    { m: "#00e676", rgb: "0,230,118",  ink: "#00230f" }','todas:    { m: "#0B1230", rgb: "11,18,48", ink: "#fff" }')
r('const ACENTO = { m: "#ffd740", rgb: "255,215,64", ink: "#241a00" };','const ACENTO = { m: "#2440C8", rgb: "36,64,200", ink: "#fff" };')
r('? "var(--green)" : "#ff5b6e"','? "var(--green)" : "var(--red)"')
r('["#00e676", "#5cf2a8", "#00b85c", "#9df5c8", "#00916f", "#3ddc97"]','["#0B7F50", "#3FB184", "#8AD3B4", "#075A39", "#66C29C", "#BFE6D6"]')
r('["#ff5b6e", "#ff9385", "#d62f45", "#ffb9a6", "#a8243a", "#ff7a91"]','["#C9303F", "#E8727C", "#F0A5AB", "#8E1F2B", "#D9515E", "#F7CFD2"]')
r('color-scheme:dark','color-scheme:light',0)
r('style: "currency", currency: "EUR",','style: "currency", currency: "EUR", useGrouping: "always",')
# fuera estilos y pantallas antiguas
corta('/* ---------- pantalla de carga (2,6 s) ---------- */','/* ---------- aviso flotante ---------- */')
corta('/* ══════════════ ESTILOS ══════════════ */','/* ══════════════ PIEZAS COMUNES ══════════════ */')
corta('/* ══════════════ INTERFAZ DE ESCRITORIO ══════════════ */','/* ══════════════ ACCIONES Y ARRANQUE ══════════════ */',esc+'\n'+ui+'\n')
corta('/* la fila tabla + anillos acaba','/* ══════════ FICHA DE LAS VIVIENDAS','function ajustarResTop() {}\n\n')
corta('  const st = document.createElement("style");\n  st.textContent = MOBILE','  loadLocal();','  const carga = el("carga");\n  document.body.innerHTML = HTML_APP; document.body.prepend(carga);\n  if (Escena.ok) el("noche").after(Escena.lienzo);\n')
r('  if (MOBILE) initMobile(); else initDesktop();','''  initApp();
  const abrir = () => { if (Escena.ok) Escena.arranca(); carga.classList.add("out"); setTimeout(() => carga.remove(), 550); };
  Promise.race([Promise.all([document.fonts.ready, Escena.lista]), new Promise(r => setTimeout(r, 4000))]).then(() => requestAnimationFrame(abrir));''')
r('    case "fullscreen": pantallaCompleta(); break;','    case "fullscreen": pantallaCompleta(); break;\n    case "ir": irA(ds.s); break;\n    case "ir-mes": irMes(Number(ds.i)); break;')
# el menú lateral ya no existe: las vistas van en la cabecera
r('if (b) { const r = b.getBoundingClientRect(); m.style.left = r.left + "px"; m.style.top = (r.bottom + 8) + "px"; }','')
r('b.innerHTML = \'<i></i>\' +','b.innerHTML = b.closest(".logo") ? "<i></i>" : \'<i></i>\' +')
r('/* mismo acento para las dos viviendas: dorado, el color del balance */','/* color de acción y color propio de cada vivienda */')
r('  Mismo sello visual que el resto de proyectos (Syne + JetBrains\n   Mono, fondo azul noche, acento por vivienda).','  Versión con los edificios en 3D. Usa los mismos datos que la app\n   original: misma clave en el navegador y mismo gist.')
r('pietor12-spec.github.io/alquileres/"','pietor12-spec.github.io/alquileres/nueva/"'); r('pietor12-spec.github.io/alquileres</b>','pietor12-spec.github.io/alquileres/nueva</b>')
k=s.rindex('</body>'); s=s[:k]+'<script>\n'+open('rueda.js').read()+'</script>\n'+s[k:]
os.makedirs(SAL,exist_ok=True); open(SAL+'index.html','w').write(s); 
print(len(s))

w=open('../sw.js').read()
w=w.replace('"alquileres-v3"','"alquileres-3d-v13"').replace('"icons/','"../icons/').replace('  /* siempre se pregunta','  if (url.pathname.endsWith(".mp4")) return; // los vídeos los gestiona el navegador\n  /* los dibujos no cambian: se guardan y no se vuelven a pedir */\n  if (url.pathname.includes("/nueva/img10/")) {\n    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return res; })));\n    return;\n  }\n  /* siempre se pregunta').replace('k !== CACHE)','k !== CACHE && k.startsWith("alquileres-3d-"))')
assert 'startsWith' in w and '/nueva/img10/' in w; open(SAL+'sw.js','w').write(w)
j=json.load(open('../manifest.webmanifest')); j.update(name='Alquileres 3D',short_name='Alquileres 3D',background_color='#E6EAF1',theme_color='#E6EAF1')
for i in j.get('icons',[])+j.get('screenshots',[]): i['src']='../'+i['src'].lstrip('./')
print([k for k in j], json.dumps(j.get('shortcuts'))[:300]); json.dump(j,open(SAL+'manifest.webmanifest','w'),ensure_ascii=False,indent=2)
