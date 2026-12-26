import { chromium } from 'playwright'; import fs from 'fs'; import { execFileSync } from 'child_process';
// Bucles de vídeo de día.  node mueve.mjs madrid.pc,donostia.movil [segundos] [fotogramas por segundo]
const AQUI=new URL('.',import.meta.url).pathname, CHROME=process.env.CHROME||'/usr/bin/google-chrome', [,, comps, seg='8', fps='24']=process.argv, T0=+seg, F=+fps*T0, X=Math.round(+fps*.8); // X: solape para que el mar no dé saltos
const TAM={pc:[1920,1080],movil:[864,1872]}, VID=AQUI+'../nueva/vid/'; fs.mkdirSync(VID,{recursive:true});
const src=fs.readFileSync(AQUI+'modelos.js','utf8').split('  /* ── datos que llegan de la app ── */')[0]+fs.readFileSync(AQUI+'paisajes.js','utf8');
const b=await chromium.launch({executablePath:CHROME,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for(const q of comps.split(',')){ const [c,f]=q.split('.'),[W,H]=TAM[f],d=AQUI+'dibujos/v-'+c+'-'+f+'/',t1=Date.now(); fs.mkdirSync(d,{recursive:true}); const p=await b.newPage(); p.on('pageerror',e=>console.log('ERR',e.message)); await p.setContent('<body></body>'); await p.addScriptTag({path:AQUI+'node_modules/three/build/three.min.js'}); await p.addScriptTag({content:src});
 await p.evaluate(([c,f,W,H])=>{HORNO.monta(c,f,W,H);HORNO.ligera();HORNO.pinta(0,2,W,H,1);},[c,f,W,H]);
 for(let i=0;i<F+X;i++){ const n=d+String(i).padStart(4,'0')+'.jpg'; if(fs.existsSync(n)) continue; const u=await p.evaluate(([t,T0])=>{HORNO.tiempo(t,T0);return HORNO.cuadro().toDataURL('image/jpeg',.96)},[i/+fps,T0]); fs.writeFileSync(n,Buffer.from(u.split(',')[1],'base64')); }
 await p.close(); execFileSync('python3',[AQUI+'mueve.py',d,String(F),String(X),fps,VID+c+'-'+f+'.mp4']); console.log(q,Math.round((Date.now()-t1)/1000)+'s',Math.round(fs.statSync(VID+c+'-'+f+'.mp4').size/1024)+' KB'); }
await b.close();
