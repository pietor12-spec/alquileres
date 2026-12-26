import { chromium } from 'playwright'; import fs from 'fs'; import { execSync } from 'child_process';
// node dibuja.mjs salida escala comps(madrid.pc,...)|capas  modos(d,n1,n0)
const AQUI=new URL('.',import.meta.url).pathname, CHROME=process.env.CHROME||'/usr/bin/google-chrome'; // Chrome instalado
const [,, out, esc, comps, modos='d']=process.argv; fs.mkdirSync(out,{recursive:true});
const src=fs.readFileSync(AQUI+'modelos.js','utf8').split('  /* ── datos que llegan de la app ── */')[0]+fs.readFileSync(AQUI+'paisajes.js','utf8');
const TAM={pc:[2240,1260],movil:[1080,2340]}, S=+esc; 
const b=await chromium.launch({executablePath:CHROME,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
async function pag(){const p=await b.newPage(); p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,500))); p.on('console',m=>{if(m.type()=='error')console.log(m.text().slice(0,500))}); await p.setContent('<body></body>'); await p.addScriptTag({path:AQUI+'node_modules/three/build/three.min.js'}); await p.addScriptTag({content:src}); return p;}
const guarda=async(p,f,n,W,H)=>{const u=await p.evaluate(([f,W,H])=>{const g=eval(f),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(g,0,0,W,H);return c.toDataURL('image/png')},[f,W,H]); fs.writeFileSync(n,Buffer.from(u.split(',')[1],'base64'));};
const dat={};
for(const q of comps.split(',')){ const t0=Date.now(); const p=await pag();
 if(q.startsWith('capas')){const W=Math.round(900*S),H=Math.round(1300*S); for(const k of ['madrid','donostia']){dat['x'+k]=await p.evaluate(([k,W,H])=>HORNO.abierta(k,W,H),[k,W,H]); for(let i=1;i<7;i++) await guarda(p,`HORNO.capa('${k}',${i},${W},${H},2)`,`${out}/x-${k}-${i}.png`,W,H);} }
 else {const [c,f]=q.split('.'),[W,H]=TAM[f].map(v=>Math.round(v*S)); await p.evaluate(([c,f,W,H])=>HORNO.monta(c,f,W,H),[c,f,W,H]); dat[q]=await p.evaluate(()=>HORNO.datos());
  const ss=S<1?1.5:2; for(const m of modos.split(',')) await guarda(p,`HORNO.pinta(${m[0]=='n'?1:0},${m=='d'?2:+m[1]},${W},${H},${ss})`,`${out}/${c}-${f}-${m}.png`,W,H);}
 await p.close(); console.log(q,Date.now()-t0); fs.writeFileSync(`${out}/datos-${q}.json`,JSON.stringify(dat[q]||{xmadrid:dat.xmadrid,xdonostia:dat.xdonostia}));}
await b.close();
