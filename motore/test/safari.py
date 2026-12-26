"""Motore di Safari (WebKit): avvio, schermate compatte, missioni con PointerEvent, audio."""
import sys,time,os;sys.path.insert(0,os.path.dirname(__file__));from wk import WK
import json;R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SU=os.path.dirname(R)
D=os.path.abspath(os.environ['GIOCO']) if os.environ.get('GIOCO') else SU if os.path.exists(SU+'/gioco.json') else R+'/modello';GF=D+'/docs/'+json.load(open(D+'/gioco.json'))['file']
k=WK(w=844,h=440)
try:
    k.go('file://'+GF);time.sleep(1.5)
    k.js("window.__e=[];window.addEventListener('error',e=>__e.push(e.message));console.error=(...a)=>__e.push(String(a[0]&&a[0].stack||a[0]));TOUCH=true;fit();go('title')")
    k.shot('/tmp/k1.png');k.js("newCareer('dalila',1,'campagna');for(let i=0;i<9;i++)giveClue();C().hide.forEach(h=>h.known=true);Audio_.init();go('rete')");time.sleep(.4);k.shot('/tmp/k2.png')
    for i,m in enumerate(['radio','pedina','infil','foto']):
        k.js(f"launch('{m}',0)");time.sleep(.3)
        k.js("""const z=document.querySelector('#stk'),g=document.querySelector('.a1');const ev=(e,t,x,y,id)=>e.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:x,clientY:y,pointerId:id,pointerType:'touch',button:0}));window.__p=S.mission.P&&[S.mission.P.x,S.mission.P.y];if(z){const r=z.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;ev(z,'pointerdown',x,y,5);ev(z,'pointermove',x+20,y-50,5);}""");time.sleep(1.2)
        print(m,k.js("return [__p,S.mission&&S.mission.P&&[S.mission.P.x,S.mission.P.y],Input.ax,W,H]"));k.shot(f'/tmp/k{i+3}.png');k.js("S.mission=null;S.paused=false;Audio_.stopLoops();touchUI();fit();go('citta')")
    print('ms disegno',k.js("const o=[];for(const[M,a]of[[Infil,{seed:7,theme:'villa',name:'x',lvl:2,target:null}],[Drive,{seed:5,city:'genova',mode:'fuga',lvl:1}],[Radio,{seed:3}]]){begin(M,a,()=>{});const t=performance.now();for(let i=0;i<15;i++){M.update(1/60);paintAll(1);}o.push(((performance.now()-t)/15).toFixed(1));S.mission=null;}touchUI();fit();go('title');return o"))
    print('audio',k.js("return Audio_.ctx&&Audio_.ctx.state"),'errori',k.js("return __e"))
finally:k.end()
