/* ==== TOCCO E ADATTAMENTO ALLO SCHERMO ==== */
/* geometria: vp = area sicura dello schermo, rot = scena girata di 90 gradi quando si gioca col telefono in verticale */
let View={s:1,ox:0,oy:0,rot:false,w:1280,h:720,map:{x:0,y:0,k:1}};
function fit(){
  const r=$('#safe').getBoundingClientRect(),vw=r.width||innerWidth,vh=r.height||innerHeight;
  COMPACT=TOUCH&&(Math.min(vw,vh)<600||vw<900);View.rot=!!S.mission&&TOUCH&&vh>vw;
  const aw=View.rot?vh:vw,ah=View.rot?vw:vh;
  if(COMPACT){View.w=aw;View.h=ah;View.s=1;}else{View.w=1280;View.h=720;View.s=Math.min(aw/1280,ah/720);}
  const sw=(View.rot?View.h:View.w)*View.s,sh=(View.rot?View.w:View.h)*View.s;View.ox=r.left+(vw-sw)/2+(View.rot?sw:0);View.oy=r.top+(vh-sh)/2;
  STAGE.style.cssText=`left:0;top:0;width:${View.w}px;height:${View.h}px;transform:translate(${View.ox}px,${View.oy}px) ${View.rot?'rotate(90deg) ':''}scale(${View.s})`;
  STAGE.classList.toggle('m',COMPACT);STAGE.classList.toggle('port',COMPACT&&View.h>View.w);STAGE.classList.toggle('t',TOUCH);
  if(S.mission&&COMPACT){H=Math.round(clamp(View.h*1.2,460,640));W=Math.round(H*View.w/View.h);}else{W=1280;H=720;}
  const q=Math.min(2,Math.max(1,View.s*(devicePixelRatio||1)));cv.width=Math.round(View.w*q);cv.height=Math.round(View.h*q);cv.style.width=View.w+'px';cv.style.height=View.h+'px';
}
/* dalle coordinate dello schermo a quelle della scena */
let toStage=(x,y)=>View.rot?[(y-View.oy)/View.s,(View.ox-x)/View.s]:[(x-View.ox)/View.s,(y-View.oy)/View.s];
/* la mappa sta tutta nello spazio lasciato libero dall'interfaccia */
function fitMap(){if(!COMPACT){View.map={x:0,y:0,k:1};return;}const B=$('#body'),L=$('.mlist');if(!B||!L)return;const p=View.h>View.w,w=p?View.w:View.w-L.offsetWidth,h=p?B.offsetHeight-L.offsetHeight:B.offsetHeight,k=Math.min(w/1280,h/720);View.map={x:(w-1280*k)/2,y:B.offsetTop+(h-720*k)/2,k};}
let mapPt=k=>[View.map.x+MX(CITIES[k].lon)*View.map.k,View.map.y+MY(CITIES[k].lat)*View.map.k];
function fullscreen(){const d=document,e=d.documentElement,on=d.fullscreenElement||d.webkitFullscreenElement;try{const r=on?(d.exitFullscreen||d.webkitExitFullscreen).call(d):(e.requestFullscreen||e.webkitRequestFullscreen||(()=>{modal(`<h2>${tx('comune.schermo_intero')}</h2><p>${tx('touch.fullscreen.2')}</p>`,[{t:tx('comune.chiudi'),c:'pri'}]);})).call(e);r&&r.catch&&r.catch(()=>{});}catch(x){}}

/* ---- comandi a dito ---- */
let TC=$('#tc');
function touchUI(){
  const M=S.mission;if(!M||!TOUCH||S.paused){TC.className='';TC.innerHTML='';TC._m=null;return;}
  const b=(k,l,c='',n='')=>`<button class="tb ${c}" data-k="${k}">${l}${n!==''?`<i>${n}</i>`:''}</button>`;TC._m=M;TC.className='v';let h='<button class="tb ps" data-k="pausa" aria-label="Pausa">II</button>';
  if(M===Radio)h+=b('Space',tx('touch.touchUI.1'),'a1');
  else if(M===Watch)h+=b('fuoco',tx('comune.scatta'),'a1')+(MODULI.vedetta?b('KeyC',tx('touch.touchUI.3'),'a2'):'');
  else if(M.tasti)h+=(M.leva?'<div id="stk"><b></b></div>':'')+M.tasti.map(([k,l,c])=>b(k,l,c)).join('');
  else{h+='<div id="stk"><b></b></div>';
    if(M===Drive)h+=b('KeyW',tx('touch.touchUI.4'),'a1')+b('KeyS',tx('touch.touchUI.5'),'a2')+b('Space',tx('comune.mano'),'a3')+(M.T?b('KeyF',tx('comune.fari'),'a4'):b('KeyE',tx('touch.touchUI.8'),'a4'));
    else h+=b('KeyE',tx('comune.agisci'),'a1')+b('fuoco',tx('comune.dardo'),'a2','0')+'<div class="gd">'+[['Digit1',tx('touch.touchUI.11'),'fumo'],['Digit2',tx('touch.touchUI.12'),'esca'],['Digit3',tx('touch.touchUI.13'),'emp'],['Digit4',tx('touch.touchUI.14'),'benda'],...attrezziExtra().map(k=>[GEAR[k].tasto,GEAR[k].s,k])].map(([k,l])=>b(k,l,'g','0')).join('')+'</div>';}
  TC.innerHTML=h;TC.querySelectorAll('.tb').forEach(bindBtn);const st=$('#stk');if(st)bindStick(st);
}
function bindBtn(e){const k=e.dataset.k;const up=ev=>{ev.preventDefault();e.classList.remove('d');if(k!=='pausa'&&k!=='fuoco')Input.keys[k]=false;};
  e.addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();Audio_.init();try{e.setPointerCapture(ev.pointerId);}catch(x){}if(k==='pausa')return pause();e.classList.add('d');if(k==='fuoco')Input.clicked=true;else{Input.keys[k]=true;Input.pressed[k]=true;}});
  e.addEventListener('pointerup',up);e.addEventListener('pointercancel',up);e.addEventListener('lostpointercapture',up);}
/* leva: nasce dove appoggi il pollice */
function bindStick(z){const n=z.firstChild,R=56;let id=null,x0=0,y0=0;const at=ev=>toStage(ev.clientX,ev.clientY);
  const put=(x,y)=>{n.style.transform=`translate(${x}px,${y}px)`;};
  z.addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();Audio_.init();/* vale sempre l'ultimo dito: se il telefono perde un rilascio la leva non resta bloccata */id=ev.pointerId;Input.ax=Input.ay=Input.am=0;try{z.setPointerCapture(id);}catch(x){}[x0,y0]=at(ev);z.style.setProperty('--x',(x0-z.offsetLeft)+'px');z.style.setProperty('--y',(y0-z.offsetTop)+'px');z.classList.add('d');put(0,0);});
  z.addEventListener('pointermove',ev=>{if(ev.pointerId!==id)return;ev.preventDefault();const[x,y]=at(ev);let dx=x-x0,dy=y-y0;const l=Math.hypot(dx,dy);if(l>R){dx*=R/l;dy*=R/l;}put(dx,dy);const m=Math.min(1,l/R);Input.am=m;if(m<.16){Input.ax=Input.ay=0;}else{Input.ax=dx/R;Input.ay=dy/R;}});
  const up=ev=>{if(ev.pointerId!==id)return;id=null;Input.ax=Input.ay=Input.am=0;z.classList.remove('d');};z.addEventListener('pointerup',up);z.addEventListener('pointercancel',up);z.addEventListener('lostpointercapture',up);}
/* scorte ed etichetta del tasto azione, aggiornate solo quando cambiano */
function touchSync(){if(TC._m!==S.mission||!TC._m)return;const set=(k,n,off)=>{const e=TC.querySelector(`[data-k="${k}"]`);if(!e)return;const i=e.querySelector('i');if(i&&i.textContent!==String(n))i.textContent=n;if(e.classList.contains('off')!==!!off)e.classList.toggle('off',!!off);};
  if(S.mission===Infil){const g=G.gear;set('fuoco',g.dardi,!g.dardi);set('Digit1',g.fumo,!g.fumo);set('Digit2',g.esca,!g.esca);set('Digit3',g.emp,!g.emp);set('Digit4',g.benda,!g.benda||Infil.P.hp>=100);for(const k of attrezziExtra())set(GEAR[k].tasto,g[k],!g[k]);set('KeyE','',!(Infil.hint&&Infil.hint.e));}
  else if(S.mission===Drive&&!Drive.T)set('KeyE','',!Drive.oilN);}
