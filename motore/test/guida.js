/* guida a dito: tocchi veri (CDP) sul pomello, fuori dal pomello, solo leva, leva + gas. node test/guida.js [file] */
const {chromium}=require('playwright');const F=process.argv[2]||require('./_gioco').file;
(async()=>{const b=await chromium.launch();for(const vp of[{width:750,height:342},{width:390,height:664},{width:320,height:568},{width:1180,height:820}])for(const mode of['pedina','fuga']){
 const c=await b.newContext({viewport:vp,isMobile:true,hasTouch:true}),p=await c.newPage(),er=[];p.on('pageerror',e=>er.push(e.message));await p.goto('file://'+require('path').resolve(F));await p.waitForTimeout(400);await p.evaluate(()=>newCareer('nives',1,'campagna'));
 const cdp=await c.newCDPSession(p),T=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y,id])=>({x,y,id}))});const out=[];
 for(const [n,part,dir,gas] of[['pomello, avanti','b','su',0],['fuori pomello, avanti','z','su',0],['pomello, destra+gas','b','dx',1],['fuori, destra+gas','z','dx',1],['solo gas','','',1]]){
  await p.evaluate(m=>begin(Drive,{seed:5,city:'genova',mode:m,lvl:1},()=>{}),mode);await p.waitForTimeout(150);
  const g=await p.evaluate(()=>{const f=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};return{b:f(document.querySelector('#stk b')),z:f(document.querySelector('#stk')),a:f(document.querySelector('.a1')),rot:View.rot,P:[Drive.P.x,Drive.P.y,Drive.P.a]}});
  const pts=[];if(gas){pts.push([...g.a,2]);await T('touchStart',pts);}
  if(part){const q=[...g[part],1];pts.push(q);await T('touchStart',pts);const s=dir==='su'?[0,-50]:[50,0],d=g.rot?[-s[1],s[0]]:s;for(let i=1;i<=4;i++){q[0]+=d[0]/4;q[1]+=d[1]/4;await T('touchMove',pts);}}
  await p.waitForTimeout(700);const r=await p.evaluate(P=>[Math.hypot(Drive.P.x-P[0],Drive.P.y-P[1]),Drive.P.a-P[2],Input.ax],g.P);out.push(`${n}: spazio ${r[0]|0} sterzo ${r[1].toFixed(2)} leva ${r[2].toFixed(2)}`);await T('touchEnd',[]);await p.waitForTimeout(60);
  await p.evaluate(()=>{S.mission=null;Audio_.stopLoops();touchUI();fit()});}
 console.log(vp.width+'x'+vp.height,mode,'\n  '+out.join('\n  '),er);await c.close();}
await b.close();})();
