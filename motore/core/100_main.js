/* ==== CICLO PRINCIPALE ==== */
let cv=$('#cv'),ctx=cv.getContext('2d');
let fitT=0;const refit=()=>{fit();if(!S.mission&&!MOD.classList.contains('v')&&!S.flight&&S.scr!=='brief')render();};
addEventListener('resize',()=>{clearTimeout(fitT);fitT=setTimeout(()=>{if(document.activeElement&&document.activeElement.id==='code')return;refit();},80);});fit();
let DRAG=()=>S.mission===Radio||S.mission===Watch||!!(S.mission&&S.mission.trascina); /* missioni in cui il dito trascina l'inquadratura */
let pos=e=>{const[x,y]=toStage(e.clientX,e.clientY);Input.mx=clamp(x*W/View.w,0,W);Input.my=clamp(y*H/View.h,0,H);};
/* primo tocco su un PC ibrido: passa ai comandi a dito */
addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!TOUCH){TOUCH=true;fit();touchUI();}},true);
addEventListener('pointermove',e=>{if(!(TOUCH&&S.mission&&!DRAG()))pos(e);});
addEventListener('pointerdown',e=>{Audio_.init();if(TOUCH&&S.mission&&!DRAG())return;pos(e);if(e.button===0&&S.mission&&!S.paused){Input.down=true;Input.clicked=!TOUCH;}});
addEventListener('pointerup',()=>Input.down=false);addEventListener('pointercancel',()=>Input.down=false);
/* iOS sblocca l'audio solo a fine tocco */
for(const n of['touchend','click'])addEventListener(n,()=>Audio_.init(),true);
/* niente zoom da doppio tocco o pizzico, niente rimbalzo durante le missioni */
for(const n of['gesturestart','dblclick'])document.addEventListener(n,e=>e.preventDefault());document.addEventListener('touchmove',e=>{if(S.mission&&!S.paused)e.preventDefault();},{passive:false});
addEventListener('contextmenu',e=>{if(S.mission)e.preventDefault();});
addEventListener('keydown',e=>{Audio_.init();if(S.mission){if(e.code==='Escape'&&!e.repeat){if(!S.paused)pause();return;}if(!S.paused){if(!e.repeat)Input.pressed[e.code]=true;Input.keys[e.code]=true;if(!e.ctrlKey&&!e.metaKey&&!/^F\d/.test(e.code))e.preventDefault();}return;}
  if(MOD.classList.contains('v'))return;if(S.scr==='cifra'&&S.put&&!e.ctrlKey&&!e.metaKey){if(/^[a-z]$/i.test(e.key)){e.preventDefault();S.put(e.key.toUpperCase());}else if(e.key==='Backspace'){e.preventDefault();S.put('');}return;}
  if(e.code==='Escape'&&G&&['mappa','citta','rete','cifra','diario'].includes(S.scr))gameMenu();});
addEventListener('keyup',e=>{Input.keys[e.code]=false;});addEventListener('blur',()=>{if(S.mission&&!S.paused&&!TOUCH)pause();Input.keys={};Input.down=false;});
async function pause(){if(!S.mission||S.paused||S.mission.over)return;S.paused=true;Input.reset();touchUI();Audio_.stopLoops();for(;;){const r=await modal(`<h2>${tx('comune.pausa')}</h2>`,[{t:tx('comune.riprendi'),c:'pri',v:0},{t:tx('comune.opzioni'),v:1},{t:tx('main.pause.4'),c:'dan',v:2}]);if(r===1){await options();continue;}S.paused=false;Input.reset();touchUI();if(r===2&&S.mission){const M=S.mission;M.finish(M.abbandono||(M===Infil?'preso':M===Radio||M===Watch?'tempo':M.T?'perso':'preso'));}break;}}
let last=performance.now();
function step(dt){const M=S.mission;if(M&&!S.paused){M.update(dt);evento('passo',{tipo:tipoDi(M),M,dt});Input.flush();if(TOUCH)touchSync();}}
function paintAll(t){const q=cv.width/W;ctx.setTransform(q,0,0,q,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.textAlign='left';const M=S.mission;
  if(M){M.draw(ctx);evento('disegno',{tipo:tipoDi(M),M,ctx});return;}
  if(COMPACT){const d=cv.width/View.w,mp=S.flight||S.scr==='mappa';ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#0b1c23';ctx.fillRect(0,0,cv.width,cv.height);if(mp){const v=View.map;ctx.setTransform(v.k*d,0,0,v.k*d,v.x*d,v.y*d);}else{const k=Math.max(View.w/1280,View.h/720),fx=S.scr==='title'||S.scr==='nuovo'?(View.h>View.w?.79:.6):.5;ctx.setTransform(k*d,0,0,k*d,(View.w-1280*k)*fx*d,(View.h-720*k)*.5*d);}}
  if(S.flight||S.scr==='mappa'){if(!mapCache)buildMap();ctx.drawImage(mapCache,0,0,W,H);if(S.flight){const f=S.flight;f.t+=1/60;const A=CITIES[f.a],B=CITIES[f.b],x0=MX(A.lon),y0=MY(A.lat),x1=MX(B.lon),y1=MY(B.lat),mx=(x0+x1)/2,my=(y0+y1)/2-dist(x0,y0,x1,y1)*.22,k=clamp((performance.now()-(f.s||(f.s=performance.now())))/1150,0,1);const P=u=>[(1-u)*(1-u)*x0+2*u*(1-u)*mx+u*u*x1,(1-u)*(1-u)*y0+2*u*(1-u)*my+u*u*y1];ctx.strokeStyle=PAL.yellow;ctx.lineWidth=3;ctx.setLineDash([9,7]);ctx.beginPath();for(let i=0;i<=40;i++)ctx.lineTo(...P(smooth(k)*i/40));ctx.stroke();ctx.setLineDash([]);const p=P(smooth(k));ctx.fillStyle=PAL.yellow;ctx.beginPath();ctx.arc(p[0],p[1],7,0,TAU);ctx.fill();}
    else{const c=C(),p=(t%2.4)/2.4;ctx.strokeStyle=`rgba(243,194,43,${1-p})`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(MX(CITIES[c.loc].lon),MY(CITIES[c.loc].lat)-12,10+p*34,0,TAU);ctx.stroke();}return;}
  if(S.scr==='citta'&&G)return drawCity(ctx,C().loc,t);if(S.scr==='title'||S.scr==='nuovo')return drawTitle(ctx,t);drawDesk(ctx,t);}
function loop(now){let dt=Math.min(.05,(now-last)/1000);last=now;if(!window.__manual){try{const n=dt>.026?2:1;for(let i=0;i<n;i++)step(dt/n);paintAll(now/1000);}catch(e){console.error(e);if(S.mission){const M=S.mission;S.mission=null;Audio_.stopLoops();modal(`<h2>${tx('main.loop.1')}</h2><p>${tx('main.loop.2')}</p>`,[{t:tx('comune.avanti'),c:'pri'}]).then(()=>go('citta'));}}}requestAnimationFrame(loop);}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&S.mission&&!S.paused)pause();if(document.hidden&&Audio_.ctx)Audio_.ctx.suspend();else if(Audio_.ctx)Audio_.ctx.resume().catch(()=>{});});
