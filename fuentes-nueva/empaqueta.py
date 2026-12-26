from PIL import Image,ImageFilter,ImageEnhance; import json,os,glob,shutil
AQUI=os.path.dirname(os.path.abspath(__file__))+'/'; S=AQUI+'dibujos/'; O=AQUI+'../nueva/img10/'; shutil.rmtree(O,ignore_errors=True); os.makedirs(O); D={'v':{},'c':{},'x':{}}
for p in ['todas','madrid','donostia']:
    for f in ['pc','movil']:
        for m in ['d','n1','n0']: Image.open(f'{S}{p}-{f}-{m}.png').convert('RGB').save(f'{O}{p}-{f}-{m}.webp',quality=82 if m=='d' else 78,method=6)
        b=Image.open(f'{S}{p}-{f}-d.png').convert('RGB'); b=b.resize((b.width//5,b.height//5),Image.LANCZOS).filter(ImageFilter.GaussianBlur(9)); b=Image.blend(b,Image.new('RGB',b.size,(238,242,248)),.58); b.save(f'{O}{p}-{f}-b.webp',quality=80)
        d=json.load(open(f'{S}datos-{p}.{f}.json')); D['v'][p+'-'+f]={k:[[[round(x,1),round(y,1)] for x,y in q] for q in v] for k,v in d['v'].items()}; D['c'][p+'-'+f]=d['c']
c=json.load(open(S+'datos-capas.json'))
for k in ['madrid','donostia']:
    q=c['x'+k]; L=[]
    for i in range(1,7):
        im=Image.open(f'{S}x-{k}-{i}.png'); W,H=im.size; b=im.getchannel('A').point(lambda v:255 if v>2 else 0).getbbox(); im.crop(b).save(f'{O}x-{k}-{i}.webp',quality=84,method=6)
        L.append([round(b[0]/W*100,2),round(b[1]/H*100,2),round((b[2]-b[0])/W*100,2),round((b[3]-b[1])/H*100,2),q['dy'][i]])
    D['x'][k]={'l':L,'an':q['an'],'li':q['li']}
json.dump(D,open(AQUI+'datos-img.json','w'),separators=(',',':'))
