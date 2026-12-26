#!/usr/bin/env python3
"""Libeccio Engine: compone un gioco dal core e dalla cartella del gioco.
Uso:  python3 motore/build.py            dentro il repository di un gioco
      python3 build.py <cartella>        dal motore; senza cartella costruisce modello/
Risultato in <gioco>/docs/: il sito da pubblicare e il file unico da scaricare."""
import base64,glob,hashlib,html,json,os,re,shutil,sys
R=os.path.dirname(os.path.abspath(__file__))
rd=lambda p:open(p,encoding='utf-8').read()
def wr(p,s):
    with open(p,'w',encoding='utf-8') as f:f.write(s)
FONT=[('Bodoni Moda','400 900','normal','bodoni-moda-latin-wght-normal.woff2'),('Bodoni Moda','400 900','italic','bodoni-moda-latin-wght-italic.woff2'),('Barlow','500','normal','barlow-latin-500-normal.woff2'),('Barlow','600','normal','barlow-latin-600-normal.woff2'),('Barlow Condensed','600','normal','barlow-condensed-latin-600-normal.woff2')]
DATI=('testi.js','mondo.js')
def font():
    return ''.join(f"@font-face{{font-family:'{a}';font-weight:{w};font-style:{s};src:url(data:font/woff2;base64,{base64.b64encode(open(f'{R}/fonts/{n}','rb').read()).decode()}) format('woff2')}}\n" for a,w,s,n in FONT)
def cartella():
    if len(sys.argv)>1:return os.path.abspath(sys.argv[1])
    su=os.path.dirname(R)
    return su if os.path.exists(f'{su}/gioco.json') else f'{R}/modello'
def cfg(d):
    p=f'{d}/gioco.json'
    if not os.path.exists(p):sys.exit(f'{d}: manca gioco.json')
    c=json.loads(rd(p))
    for k in('id','nome','titolo','file','versione','descrizione','salvataggi','cache','nomi'):
        if k not in c:sys.exit(f'gioco.json: manca "{k}"')
    c.setdefault('nomeBreve',c['titolo']);c.setdefault('sfondo','#060d11')
    return c
def controlla(c):
    """i giochi stanno tutti su sanviler.github.io e il browser dà loro una memoria sola: i prefissi in registro.json non devono confondersi"""
    reg=json.loads(rd(f'{R}/registro.json'));io=reg.get(c['id'])
    if not io:sys.exit(f"{c['id']}: gioco non iscritto in registro.json del motore")
    for k in('salvataggi','cache'):
        if io[k]!=c[k]:sys.exit(f'"{k}" in gioco.json ({c[k]}) è diverso da registro.json ({io[k]})')
        for n,y in reg.items():
            if n!=c['id'] and (c[k].startswith(y[k]) or y[k].startswith(c[k])):sys.exit(f'"{k}" ({c[k]}) si confonde con quello di {n} ({y[k]})')
def impronte():
    """file del motore con la loro impronta: serve a scoprire una copia ritoccata a mano dentro un gioco"""
    o={}
    for b,_,ff in os.walk(R):
        if '__pycache__' in b:continue
        for f in ff:
            p=os.path.join(b,f)
            if f!='IMPRONTE.json':o[os.path.relpath(p,R).replace(os.sep,'/')]=hashlib.sha1(open(p,'rb').read()).hexdigest()
    return dict(sorted(o.items()))
def ritoccati():
    p=f'{R}/IMPRONTE.json'
    if not os.path.exists(p):return []
    a,b=json.loads(rd(p)),impronte()
    return sorted(k for k in a.keys()|b.keys() if a.get(k)!=b.get(k))
def moduli(chiesti):
    """moduli facoltativi chiesti da "usa" in gioco.json, preceduti da quelli che servono a loro"""
    o=[]
    def metti(m):
        p=f'{R}/moduli/{m}.js'
        if not os.path.exists(p):sys.exit(f'"usa": il modulo {m} non esiste')
        x=re.match(r'/\* usa: ([\w ]+?) \*/',rd(p))
        for k in x[1].split() if x else []:metti(k)
        if m not in o:o.append(m)
    for m in chiesti:metti(m)
    return o
def componi(d):
    c=cfg(d);n=c['id'];controlla(c);core=sorted(glob.glob(f'{R}/core/*.js'))
    for f in DATI:
        if not os.path.exists(f'{d}/{f}'):sys.exit(f'{n}: manca {f}')
    mod=moduli(c.get('usa',[]))
    altri=[p for p in sorted(glob.glob(f'{d}/*.js')) if os.path.basename(p) not in DATI]
    num=lambda p:int(os.path.basename(p)[:3])
    c['core']=rd(f'{R}/core/VERSIONE').strip()
    ordine=[p for p in core if num(p)<10]+[f'{d}/testi.js']+[p for p in core if 10<=num(p)<20]+[f'{d}/mondo.js']+[p for p in core if 20<=num(p)<900]+[f'{R}/moduli/{m}.js' for m in mod]+altri+[p for p in core if num(p)>=900]
    js="'use strict';\nconst GIOCO="+json.dumps(c,ensure_ascii=False).replace('</','<\\/')+';\n'+'\n'.join(rd(p) for p in ordine)
    if '</script' in js:sys.exit(f'{n}: </script nel codice')
    chiavi=set(re.findall(r"\btx\('([^']+)'",js));testi=rd(f'{R}/core/006_testi.js')+rd(f'{d}/testi.js')
    manca=sorted(k for k in chiavi if not re.search(r'["\']'+re.escape(k)+r'["\']\s*:',testi))
    if manca:sys.exit(f'{n}: testi mancanti in testi.js: '+', '.join(manca))
    css=font()+rd(f'{R}/core/style.css')
    for m in mod:
        if os.path.exists(f'{R}/moduli/{m}.css'):css+='\n'+rd(f'{R}/moduli/{m}.css')
    if os.path.exists(f'{d}/stile.css'):
        css+='\n'+re.sub(r'url\((font/[^)]+\.woff2)\)',lambda m:'url(data:font/woff2;base64,'+base64.b64encode(open(f'{d}/{m[1]}','rb').read()).decode()+')',rd(f'{d}/stile.css'))
    e=html.escape;tit,sf=e(c['titolo']),c['sfondo']
    def page(extra=''):return f'''<!DOCTYPE html>
<html lang="it"><head><meta charset="utf-8"><title>{tit}</title><meta name="claude:search" content="{e(c['descrizione'])}">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="{sf}"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="{e(c['nomeBreve'])}">{extra}<style>
{css}</style></head><body><div id="safe"></div>
<div id="boot"><h1>{tit}</h1><p>Caricamento…</p><p id="berr">Se resti su questa schermata, il file è aperto in un’anteprima che blocca i giochi. Su iPhone e iPad succede con File, Mail e le chat: apri il gioco dal suo indirizzo web in Safari.</p></div>
<script>window.onerror=function(m,u,l){{var e=document.getElementById('berr');if(e&&!window.__ok)e.textContent='Il gioco non è partito su questo browser. Errore: '+m+' (riga '+l+')';}};</script>
<div id="stage"><canvas id="cv"></canvas><div id="ui"></div><div id="tc"></div><div id="modal"></div></div><script>
{js}</script></body></html>
'''
    b=f'{d}/docs';os.makedirs(b,exist_ok=True)
    wr(f"{b}/{c['file']}",page())
    p=page('<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-192.png">');wr(f'{b}/index.html',p)
    for s in(180,192,512):
        i=f'{d}/icone/icon-{s}.png'
        shutil.copyfile(i if os.path.exists(i) else f'{R}/icone/icon-{s}.png',f'{b}/icon-{s}.png')
    ic=[{'src':'icon-192.png','sizes':'192x192','type':'image/png'}]+[{'src':'icon-512.png','sizes':'512x512','type':'image/png','purpose':x} for x in('any','maskable')]
    wr(f'{b}/manifest.webmanifest',json.dumps({'name':c['nome'],'short_name':c['nomeBreve'],'lang':'it','start_url':'./','scope':'./','display':'fullscreen','display_override':['fullscreen','standalone'],'background_color':sf,'theme_color':sf,'icons':ic},ensure_ascii=False))
    wr(f'{b}/sw.js',SW.replace('@P@',c['cache']).replace('@V@',hashlib.sha1(p.encode()).hexdigest()[:10]))
    wr(f'{b}/.nojekyll','')
    os.makedirs(f'{b}/licenze',exist_ok=True)
    for p in glob.glob(f'{R}/fonts/OFL-*.txt')+glob.glob(f'{d}/font/OFL-*.txt'):shutil.copyfile(p,f'{b}/licenze/{os.path.basename(p)}')
    print(f"{n} {c['versione']} (core {c['core']}): {os.path.getsize(f'{b}/'+c['file'])//1024} KB")
SW='''/* prima la rete, poi la copia salvata: si aggiorna da solo e funziona offline */
const V='@P@@V@',F=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('@P@')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(k=>k.put(e.request,c));}return r;}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))));});
'''
if __name__=='__main__':
    x=ritoccati()
    if x:print('ATTENZIONE: file del motore cambiati a mano in questo gioco, al prossimo aggiornamento andrebbero persi:',', '.join(x))
    componi(cartella())
