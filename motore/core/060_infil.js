/* ==== INFILTRAZIONE: stealth in tempo reale con linea di vista, luci e rumore ==== */
let TS=40;
let THEME={
 magazzino:{fl:['#4a4e4b','#434744'],wall:'#1b2529',top:'#33434a',face:'#6d6a5e',pat:'cemento',big:'casse'},
 villa:{fl:['#7a5236','#6d4830'],wall:'#1e1d22',top:'#40353a',face:'#a4906d',pat:'parquet',big:'salotto'},
 ufficio:{fl:['#52646a','#4a5b61'],wall:'#17242b',top:'#33464f',face:'#8f9c97',pat:'piastrelle',big:'scrivanie'},
 nave:{fl:['#5b5148','#524940'],wall:'#1c2226',top:'#4a3730',face:'#8d5a43',pat:'lamiera',big:'casse'}
};
/* piante irregolari: # stanza, . vuoto; quattro colonne per tre piani di stanze */
let PLANS={magazzino:['###./####/####','.###/####/###.'],villa:['#.##/####/##.#','####/#..#/####'],ufficio:['####/####/.##.','##../####/####'],nave:['.##./####/.##.','.###/####/###.']};
/* genera un edificio a stanze collegate; restituisce griglia, porte, stanze, oggetti */
function genBuilding(seed,theme,lvl,tech=false){
  const r=new RNG(seed),cw=[],rh=[];const nc=4,nr=3;for(let i=0;i<nc;i++)cw.push(r.int(8,11));for(let i=0;i<nr;i++)rh.push(r.int(6,8));
  const w=cw.reduce((a,b)=>a+b)+nc+1,h=rh.reduce((a,b)=>a+b)+nr+1,g=Array.from({length:h},()=>new Uint8Array(w).fill(1));
  const plan=r.pick(PLANS[theme]),gid=[];const rooms=[],id=(c,q)=>gid[q*nc+c];let y=1;for(let q=0;q<nr;q++){let x=1;for(let c=0;c<nc;c++){if(plan[q*(nc+1)+c]==='.'){gid.push(-1);x+=cw[c]+1;continue;}gid.push(rooms.length);rooms.push({i:rooms.length,c,q,x,y,w:cw[c],h:rh[q],lit:r.chance(.68),links:[],ob:[]});for(let yy=0;yy<rh[q];yy++)for(let xx=0;xx<cw[c];xx++)g[y+yy][x+xx]=0;x+=cw[c]+1;}y+=rh[q]+1;}
  const doors=[],edges=[];for(let q=0;q<nr;q++)for(let c=0;c<nc;c++){if(id(c,q)<0)continue;if(c<nc-1&&id(c+1,q)>=0)edges.push([id(c,q),id(c+1,q)]);if(q<nr-1&&id(c,q+1)>=0)edges.push([id(c,q),id(c,q+1)]);}
  const par=rooms.map((_,i)=>i),find=i=>par[i]===i?i:par[i]=find(par[i]);
  const link=(a,b)=>{const A=rooms[a],B=rooms[b];let dx,dy,v;if(A.q===B.q){dx=A.x+A.w;dy=r.int(A.y+1,A.y+A.h-2);v=true;}else{dy=A.y+A.h;dx=r.int(A.x+2,A.x+A.w-3);v=false;}g[dy][dx]=2;doors.push({x:dx,y:dy,v,open:0,lock:false,a,b});A.links.push(b);B.links.push(a);};
  const rest=[];for(const[a,b]of r.shuffle(edges)){if(find(a)!==find(b)){par[find(a)]=find(b);link(a,b);}else rest.push([a,b]);}
  rest.slice(0,4).forEach(e=>link(...e));
  const start=r.pick(gid.slice(8).filter(i=>i>=0)),sr=rooms[start];sr.lit=true;
  const ex={x:sr.x+Math.floor(sr.w/2),y:sr.y+sr.h};g[ex.y][ex.x]=3;
  /* distanza dall'ingresso */
  const D0=rooms.map(()=>99);D0[start]=0;const Q=[start];while(Q.length){const a=Q.shift();for(const b of rooms[a].links)if(D0[b]>D0[a]+1){D0[b]=D0[a]+1;Q.push(b);}}
  /* una parete cade e crea una sala grande */
  {const d=r.pick(doors.filter(d=>D0[d.a]>0&&D0[d.b]>0)),A=rooms[d.a],B=rooms[d.b];if(d.v)for(let k=Math.max(A.y,B.y)+1;k<Math.min(A.y+A.h,B.y+B.h)-1;k++)g[k][d.x]=0;else for(let k=Math.max(A.x,B.x)+1;k<Math.min(A.x+A.w,B.x+B.w)-1;k++)g[d.y][k]=0;g[d.y][d.x]=0;doors.splice(doors.indexOf(d),1);}
  const walk=t=>t===0||t===2||t===6;
  const connected=()=>{let tot=0;for(const q of g)for(const t of q)if(walk(t))tot++;const seenT=new Uint8Array(w*h),st=[(ex.y-1)*w+ex.x];seenT[st[0]]=1;let n=0;while(st.length){const c=st.pop();n++;for(const d of[1,-1,w,-w]){const e=c+d;if(!seenT[e]&&walk(g[(e/w)|0]?.[e%w])){seenT[e]=1;st.push(e);}}}return n===tot;};
  const solid=(x,y)=>g[y]?.[x]!==0,items=[];const nearDoor=(x,y)=>doors.some(d=>Math.abs(d.x-x)+Math.abs(d.y-y)<=2)||Math.abs(ex.x-x)+Math.abs(ex.y-y)<=3;
  const put=(k,x,y,w=1,h=1,o={})=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(solid(x+i,y+j)||nearDoor(x+i,y+j))return null;for(let j=0;j<h;j++)for(let i=0;i<w;i++)g[y+j][x+i]=k==='tappeto'?0:(o.low?5:4);
    /* un arredo non deve mai isolare un pezzo di pavimento */
    if(k!=='tappeto'&&!connected()){for(let j=0;j<h;j++)for(let i=0;i<w;i++)g[y+j][x+i]=0;return null;}
    const f=Object.assign({k,x,y,w,h},o);items.push(f);return f;};
  const obj=[],far=rooms.slice().sort((a,b)=>D0[b.i]-D0[a.i]).filter(q=>q.i!==start);
  const kinds=r.shuffle(['schedario','terminale','cassaforte','telefono','microfilm']);
  const wallObj=(R,k)=>{for(let n=0;n<60;n++){const x=r.int(R.x,R.x+R.w-1),yy=R.y;const f=put(k,x,yy,1,1,{low:k==='terminale'||k==='telefono'});if(f){g[yy+1][x]=6;const o={k,x:x+.5,y:yy+.5,done:false,p:0,room:R.i};obj.push(o);f.o=o;return o;}}return null;};
  kinds.forEach((k,i)=>wallObj(far[i],k)||wallObj(far[i+4]||far[0],k));
  for(const R of rooms){R.d=D0[R.i];
    if(theme==='villa'||theme==='ufficio')if(r.chance(.75))items.unshift({k:'tappeto',x:R.x+1.5,y:R.y+1.5,w:R.w-3,h:R.h-3,c:r.pick(['#6e2f2a','#2e4a54','#7d6a34','#3d4a37'])});
    const n=r.int(3,5);for(let i=0;i<n;i++){const x=r.int(R.x+1,R.x+R.w-3),yy=r.int(R.y+1,R.y+R.h-3);
      if(theme==='magazzino'||theme==='nave'){r.chance(.55)?put('cassa',x,yy,r.int(1,2),r.int(1,2),{c:r.pick(['#8a6a3d','#78603f','#4d6a68','#93523a'])}):r.chance(.5)?put('scaffale',x,yy,2,1):put('barile',x,yy,1,1,{c:r.pick(['#a7452f','#41707a','#b08a2e'])});}
      else if(theme==='villa'){const q=r.next();q<.35?put('divano',x,yy,2,1,{low:true,c:r.pick(['#7c3b33','#3d5a56','#8a7440'])}):q<.65?put('tavolo',x,yy,2,1,{low:true}):q<.85?put('pianta',x,yy,1,1,{low:true}):put('scaffale',x,yy,2,1);}
      else{const q=r.next();q<.6?put('scrivania',x,yy,2,1,{low:true}):q<.8?put('scaffale',x,yy,2,1):put('pianta',x,yy,1,1,{low:true});}}
    R.sw={x:0,y:0};const d=doors.find(d=>d.a===R.i||d.b===R.i);
    if(d){const inA=d.a===R.i;R.sw=d.v?{x:inA?d.x-.1:d.x+1.1,y:d.y-.55}:{x:d.x-.55,y:inA?d.y-.1:d.y+1.1};}
  }
  for(const q of g)for(let i=0;i<w;i++)if(q[i]===6)q[i]=0;
  doors.forEach(d=>{if(Math.max(D0[d.a],D0[d.b])>=3&&r.chance(.5))d.lock=true;});
  /* barriere a intermittenza sulle porte interne */
  let nl=Math.min(5,1+Math.floor(lvl/2)+(tech?2:0));for(const d of r.shuffle(doors))if(nl>0&&!d.lock&&Math.max(D0[d.a],D0[d.b])>=2){d.laser=r.range(.1,3);nl--;}
  /* quadro elettrico: spegne tutte le barriere */
  let panel=null;if(MODULI.quadro&&doors.some(d=>d.laser!==undefined))for(const R of r.shuffle(rooms.filter(q=>q.d===1||q.d===2))){for(let n=0;n<30&&!panel;n++){const x=r.int(R.x,R.x+R.w-1);if(g[R.y+1][x]===0&&put('quadro',x,R.y))panel={x:x+.5,y:R.y+.5,on:true,room:R.i};}if(panel)break;}
  /* porta blindata col tastierino; il codice sta sempre dal lato dell'ingresso */
  let note=null;const kd=MODULI.codice&&lvl>=1?doors.find(d=>d.laser===undefined&&D0[d.a]&&D0[d.b]&&(d.a===far[0].i||d.b===far[0].i)):null;
  if(kd){const ok=new Set([start]),st=[start];while(st.length){const a=st.pop();for(const b of rooms[a].links){if(ok.has(b)||(kd.a===a&&kd.b===b||kd.a===b&&kd.b===a))continue;ok.add(b);st.push(b);}}
    const L=r.shuffle(rooms.filter(q=>ok.has(q.i)&&q.i!==start&&q.i!==far[0].i));for(const R of L){for(let n=0;n<40&&!note;n++){const x=r.int(R.x,R.x+R.w-1),y=r.int(R.y+1,R.y+R.h-1);if(g[y][x]===0)note={x:x+.5,y:y+.5,room:R.i,got:false};}if(note)break;}if(note){kd.lock=true;kd.code=true;}}
  return{r,g,w,h,rooms,doors,items,obj,ex,start,far,panel,note};
}
let Infil={
  start(opt,cb){
    Object.assign(this,{cb,opt,t:0,over:0,alarm:0,alarms:0,shots:[],puffs:[],noises:[],parts:[],msg:[],shake:0,emp:0,shotsHit:0,stuns:0,seen:false,prog:null,captured:false,end:null,rein:0,radar:0});
    const B=this.B=genBuilding(opt.seed,opt.theme,opt.lvl,opt.tech);if(opt.buio)for(const R of B.rooms)if(R.i!==B.start)R.lit=false;const r=this.r=new RNG(opt.seed^0xabcdef);this.th=THEME[opt.theme];this.need=G.diff?3:2;
    this.P={x:B.ex.x+.5,y:B.ex.y-.6,a:-Math.PI/2,hp:G.hp,walk:0,cd:0,inv:0,vis:0,mode:0};
    const ng=clamp(4+opt.lvl+D().guard+(opt.guardie||0)+(opt.arm?1:0)-(B.rooms.length<10?1:0),opt.guardie<0?1:3,11);this.G=[];const pool=r.shuffle(B.rooms.filter(q=>q.i!==B.start&&q.d>=1));
    for(let i=0;i<ng;i++)this.addGuard(pool[i%pool.length]);
    this.cams=[];r.shuffle(B.rooms.filter(q=>q.d>=2)).slice(0,clamp(1+Math.floor(opt.lvl/2)+D().guard+(opt.tech?1:0),1,5)).forEach(R=>{const left=r.chance(.5);this.cams.push({x:left?R.x+.15:R.x+R.w-.15,y:R.y+.15,b:left?.8:Math.PI-.8,a:0,ph:r.range(0,6),see:0,room:R.i});});
    /* testimoni: disarmati, ma se ti vedono corrono dalla guardia piu' vicina */
    this.civ=[];if(MODULI.testimoni)if(opt.theme==='villa'||opt.theme==='ufficio')for(let i=r.int(1,2);i--;){const R=pool[(i+3)%pool.length],p=this.freeIn(R);this.civ.push({x:p.x,y:p.y,a:r.range(0,TAU),walk:0,sl:0,run:false,cool:0,path:null,wt:r.range(1,3),home:R.i});}
    this.code=false;this.target=null;if(opt.target!==null){const R=B.far[0],p=this.freeIn(R);this.target={x:p.x,y:p.y,a:0,st:'sta',room:R.i,sl:0,walk:0,path:null,wt:2,person:C().persons[opt.target]};}
    this.visG=new Float32Array(0);this.expl=B.g.map(q=>new Uint8Array(q.length));this.floor=this.paint();this.dark=document.createElement('canvas');this.dark.width=W/2;this.dark.height=H/2;this.cx=this.P.x*TS-W/2;this.cy=this.P.y*TS-H/2;
    this.say(opt.target!==null?tx('infil.start.1',this.need):tx('infil.start.2',this.need),7);Audio_.music('stealth');
  },
  say(x,d=3.2){this.msg.push({x,t:d});if(this.msg.length>3)this.msg.shift();},
  addGuard(R,al){const p=this.freeIn(R);this.G.push({x:p.x,y:p.y,a:this.r.range(0,TAU),st:al?'cerca':'ronda',home:R.i,path:null,wt:this.r.range(0,2),see:0,sl:0,cd:0,walk:0,lx:p.x,ly:p.y,look:0,srch:0,sp:this.r.range(1.55,1.9),known:false});return this.G[this.G.length-1];},
  freeIn(R){for(let i=0;i<80;i++){const x=this.r.int(R.x,R.x+R.w-1),y=this.r.int(R.y+1,R.y+R.h-1);if(this.B.g[y][x]===0)return{x:x+.5,y:y+.5};}return{x:R.x+R.w/2,y:R.y+R.h/2};},
  tile(x,y){const q=this.B.g[Math.floor(y)];return q===undefined?1:q[Math.floor(x)]??1;},
  door(x,y){x=Math.floor(x);y=Math.floor(y);return this.B.doors.find(d=>d.x===x&&d.y===y);},
  block(x,y,g){const t=this.tile(x,y);if(t===1||t===4||t===5)return true;if(t===3)return true;if(t===2){const d=this.door(x,y);return !g&&d.lock;}return false;},
  opaque(x,y){const t=this.tile(x,y);if(t===1||t===4||t===3)return true;if(t===2)return this.door(x,y).open<.5;return false;},
  room(x,y){return this.B.rooms.find(R=>x>=R.x-.5&&x<R.x+R.w+.5&&y>=R.y-.5&&y<R.y+R.h+.5);},
  lit(x,y){const R=this.room(x,y);return R?R.lit&&this.emp<=0:false;},
  ray(x,y,a,max){const dx=Math.cos(a),dy=Math.sin(a);let mx=Math.floor(x),my=Math.floor(y);const sx=dx>0?1:-1,sy=dy>0?1:-1,ix=Math.abs(1/dx),iy=Math.abs(1/dy);let tx=(dx>0?mx+1-x:x-mx)*ix,ty=(dy>0?my+1-y:y-my)*iy,t=0;for(let i=0;i<70;i++){if(tx<ty){t=tx;tx+=ix;mx+=sx;}else{t=ty;ty+=iy;my+=sy;}if(t>=max)return max;if(this.opaque(mx+.5,my+.5))return t;}return max;},
  los(ax,ay,bx,by){const d=dist(ax,ay,bx,by);if(d<.01)return true;if(this.ray(ax,ay,Math.atan2(by-ay,bx-ax),d)<d-.05)return false;for(const s of this.puffs){const k=clamp(((s.x-ax)*(bx-ax)+(s.y-ay)*(by-ay))/(d*d),0,1);if(dist(ax+(bx-ax)*k,ay+(by-ay)*k,s.x,s.y)<s.r*.85)return false;}return true;},
  move(o,dx,dy,rad,g){const ok=(x,y)=>!this.block(x-rad,y-rad,g)&&!this.block(x+rad,y-rad,g)&&!this.block(x-rad,y+rad,g)&&!this.block(x+rad,y+rad,g);let m=false;if(ok(o.x+dx,o.y)){o.x+=dx;m=true;}if(ok(o.x,o.y+dy)){o.y+=dy;m=true;}return m;},
  path(ax,ay,bx,by){const B=this.B,w=B.w,s=Math.floor(ay)*w+Math.floor(ax),e=Math.floor(by)*w+Math.floor(bx);if(s===e)return[{x:bx,y:by}];const pr=new Int32Array(w*B.h).fill(-1);pr[s]=s;const q=[s];for(let i=0;i<q.length;i++){const c=q[i];if(c===e)break;const x=c%w,y=(c-x)/w;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=(y+dy)*w+x+dx;if(pr[n]<0&&!this.block(x+dx+.5,y+dy+.5,true)){pr[n]=c;q.push(n);}}}
    if(pr[e]<0)return null;const p=[];let c=e;while(c!==s){p.push({x:c%w+.5,y:Math.floor(c/w)+.5});c=pr[c];}return p.reverse();},
  noise(x,y,r,vis=true){if(vis)this.noises.push({x,y,r,t:0});for(const g of this.G)if(g.sl<=0&&g.st!=='caccia'&&dist(g.x,g.y,x,y)<r){if(g.st==='ronda')sfx('huh');g.st='indaga';g.lx=x;g.ly=y;g.path=null;g.wt=0;g.look=0;}},
  raise(x,y,loud){if(this.alarm<=0){sfx('spot');this.alarms++;this.seen=true;this.say(tx('infil.raise.1'));Audio_.music('alert');this.rein=11;}this.alarm=16;this.ax=x;this.ay=y;if(loud)for(const g of this.G)if(g.sl<=0&&g.st!=='caccia'&&dist(g.x,g.y,x,y)<17){g.st='indaga';g.lx=x;g.ly=y;g.path=null;g.look=0;}},
  hurt(d,x,y){const P=this.P;if(P.inv>0||this.over)return;P.hp-=d;P.inv=.35;this.shake=.35;this.red=.5;sfx('hit');for(let i=0;i<7;i++)this.parts.push({x:P.x,y:P.y,vx:this.rn(-3,3),vy:this.rn(-3,3),t:.4,c:'#dc4a33'});if(P.hp<=0){P.hp=0;this.finish('preso');}},
  rn(a,b){return a+Math.random()*(b-a);},
  finish(why){if(this.over)return;this.over=.001;this.end=why;Audio_.music('off');sfx(why==='uscita'?'good':'bad');},
  update(dt){
    const P=this.P,B=this.B,I=Input;this.t+=dt;if(this.over){this.over+=dt;if(this.over>1.5&&this.cb){const cb=this.cb;this.cb=null;Audio_.stopLoops();G.hp=Math.max(this.end==='uscita'?Math.round(P.hp):25,1);cb({ok:this.end==='uscita',found:B.obj.filter(o=>o.done).map(o=>o.k),captured:this.captured&&this.end==='uscita',alarms:this.alarms,hot:this.alarm>0&&this.end==='uscita',stuns:this.stuns,end:this.end,time:this.t});}return;}
    this.shake=Math.max(0,this.shake-dt);this.red=Math.max(0,(this.red||0)-dt);P.inv-=dt;P.cd-=dt;if(this.emp>0)this.emp-=dt;
    /* movimento */
    let mx=(I.k('KeyD','ArrowRight')?1:0)-(I.k('KeyA','ArrowLeft')?1:0),my=(I.k('KeyS','ArrowDown')?1:0)-(I.k('KeyW','ArrowUp')?1:0);if(TOUCH){mx=I.ax;my=I.ay;}const sneak=TOUCH?I.am<.55:I.k('KeyC','Space'),run=TOUCH?I.am>.96:!sneak&&I.k('ShiftLeft','ShiftRight');P.mode=sneak?0:run?2:1;
    const carry=this.captured?.78:1,sp=(sneak?1.75:run?5:3.2)*carry;if(this.prog)mx=my=0;
    if(mx||my){const l=Math.hypot(mx,my);this.move(P,mx/l*sp*dt,my/l*sp*dt,.27);const o=P.walk;P.walk+=sp*dt*2.1;if(Math.floor(o/2.4)!==Math.floor(P.walk/2.4)){sfx('step',sneak?.25:run?1.5:.8);const nr=(sneak?0:run?6.5:2.6)*(1-G.sk.ombra*.07);if(nr)this.noise(P.x,P.y,nr,run);}}
    if(TOUCH)this.autoAim(mx,my);P.a=Math.atan2((I.my+this.cy)/TS-P.y,(I.mx+this.cx)/TS-P.x);
    /* dardo */
    if(I.clicked&&P.cd<=0&&!this.prog){if(G.gear.dardi>0){G.gear.dardi--;P.cd=.55;sfx('dart');this.shots.push({x:P.x+Math.cos(P.a)*.4,y:P.y+Math.sin(P.a)*.4,a:P.a,v:17,me:true,t:0});this.noise(P.x,P.y,2.2,false);}else{this.say(tx('infil.update.1'));sfx('switch');P.cd=.4;}}
    /* attrezzi */
    const wx=(I.mx+this.cx)/TS,wy=(I.my+this.cy)/TS,use=k=>{if(G.gear[k]>0){G.gear[k]--;evento('attrezzo',{k,M:this});return true;}this.say(GEAR[k].n+tx('infil.update.2'));return false;};
    const thr=()=>{const a=P.a,d=Math.min(8,dist(P.x,P.y,wx,wy)),q=Math.max(.2,Math.min(d,this.ray(P.x,P.y,a,d)-.3));return{x:P.x+Math.cos(a)*q,y:P.y+Math.sin(a)*q};};
    if(I.hit('Digit1')&&use('fumo')){const p=thr();this.puffs.push({x:p.x,y:p.y,r:.3,t:0});sfx('smoke');}
    if(I.hit('Digit2')&&use('esca')){const p=thr();sfx('decoy');this.noise(p.x,p.y,10);this.noise(p.x,p.y,10,false);}
    if(I.hit('Digit3')&&use('emp')){this.emp=12;sfx('emp');this.say(tx('infil.update.3'));}
    if(I.hit('Digit4')&&P.hp<100&&use('benda')){P.hp=Math.min(100,P.hp+40);sfx('take');}
    for(const k of attrezziExtra())if(I.hit(GEAR[k].tasto)&&use(k))GEAR[k].usa(this,thr());
    this.zap=Math.max(0,(this.zap||0)-dt);const dl=this.door(P.x,P.y);if(dl&&this.beam(dl)&&this.zap<=0){this.zap=2.5;this.say(tx('infil.update.4'));this.raise(P.x,P.y,true);}
    this.interact(dt);
    for(const d of B.doors){const near=!d.lock&&dist(P.x,P.y,d.x+.5,d.y+.5)<1.15||this.G.some(g=>g.sl<=0&&dist(g.x,g.y,d.x+.5,d.y+.5)<1.15)||this.civ.some(g=>g.sl<=0&&dist(g.x,g.y,d.x+.5,d.y+.5)<1.1)||this.target&&this.target.st!=='ko'&&dist(this.target.x,this.target.y,d.x+.5,d.y+.5)<1.1;if(near&&d.open<.05)sfx('door',.8);d.open=clamp(d.open+(near?dt*6:-dt*3),0,1);}
    for(const s of this.puffs){s.t+=dt;s.r=s.t<.6?lerp(.3,2.3,s.t/.6):s.t>7?2.3*(9-s.t)/2:2.3;}this.puffs=this.puffs.filter(s=>s.t<8.9);
    for(const n of this.noises)n.t+=dt;this.noises=this.noises.filter(n=>n.t<.7);for(const p of this.parts){p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.93;p.vy*=.93;}this.parts=this.parts.filter(p=>p.t>0);for(const m of this.msg)m.t-=dt;this.msg=this.msg.filter(m=>m.t>0);
    /* visibilita' del giocatore */
    P.vis=lerp(P.vis,(this.lit(P.x,P.y)?1:.36)*(P.mode===0?.72:P.mode===2?1.25:1),dt*8);
    if(this.alarm>0){this.alarm-=dt;if(this.G.some(g=>g.sl<=0&&g.st==='caccia'))this.alarm=Math.max(this.alarm,7);this.rein-=dt;if(this.rein<=0&&this.G.length<13){this.rein=17;const R=B.rooms[B.start],g=this.addGuard(R,true);g.x=B.ex.x+.5;g.y=B.ex.y-.5;g.st='indaga';g.lx=this.ax;g.ly=this.ay;this.say(tx('infil.update.5'));}
      if(Math.floor(this.t*1.2)!==Math.floor((this.t-dt)*1.2))sfx('alarm');if(this.alarm<=0){this.say(tx('infil.update.6'));Audio_.music('stealth');for(const g of this.G)if(g.sl<=0){g.st='ronda';g.path=null;}}}
    for(const g of this.G)this.guard(g,dt);for(const c of this.civ)this.witness(c,dt);this.cameras(dt);if(this.target)this.tgt(dt);
    for(const s of this.shots){s.t+=dt;const n=Math.ceil(s.v*dt/.2);for(let i=0;i<n&&!s.dead;i++){s.x+=Math.cos(s.a)*s.v*dt/n;s.y+=Math.sin(s.a)*s.v*dt/n;const t=this.tile(s.x,s.y);if(t===1||t===4||t===3||t===2&&this.door(s.x,s.y).open<.5){s.dead=true;for(let k=0;k<4;k++)this.parts.push({x:s.x,y:s.y,vx:this.rn(-2,2),vy:this.rn(-2,2),t:.2,c:'#f3d98b'});}
      else if(s.me){for(const g of this.G)if(g.sl<=0&&dist(g.x,g.y,s.x,s.y)<.42){s.dead=true;if(!evento('dardo',{M:this,g}).includes(true))this.sleep(g,38);break;}if(!s.dead)for(const c of this.civ)if(c.sl<=0&&dist(c.x,c.y,s.x,s.y)<.42){s.dead=true;c.sl=45;c.run=false;sfx('thud');break;}const q=this.target;if(!s.dead&&q&&q.st!=='ko'&&!this.captured&&dist(q.x,q.y,s.x,s.y)<.42){s.dead=true;q.st='ko';sfx('thud');this.say(tx('infil.update.7'));}}
      else if(dist(P.x,P.y,s.x,s.y)<.32){s.dead=true;this.hurt(13*D().dmg);}}}
    this.shots=this.shots.filter(s=>!s.dead&&s.t<2);
    if(P.y>B.ex.y-1.15&&Math.abs(P.x-B.ex.x-.5)<.8&&B.obj.filter(o=>o.done).length>=this.need&&I.hit('KeyE'))this.finish('uscita');
    const camx=P.x*TS-W/2+(I.mx-W/2)*(TOUCH?.12:.28),ty=P.y*TS-H/2+(I.my-H/2)*(TOUCH?.12:.28);this.cx=lerp(this.cx,camx,1-Math.exp(-dt*7));this.cy=lerp(this.cy,ty,1-Math.exp(-dt*7));
  },
  /* a dito: si mira da soli alla guardia visibile piu' vicina, altrimenti nella direzione di marcia */
  autoAim(mx,my){const P=this.P,I=Input;let b=null,bd=8.5;const L=this.G.filter(g=>g.sl<=0);L.push(...this.civ.filter(c=>c.run&&c.sl<=0));if(this.target&&!this.captured&&this.target.st!=='ko')L.push(this.target);for(const g of L){const d=dist(P.x,P.y,g.x,g.y);if(d<bd&&this.los(P.x,P.y,g.x,g.y)){bd=d;b=g;}}
    if(mx||my)this.fa=Math.atan2(my,mx);if(this.fa===undefined)this.fa=-Math.PI/2;this.lock=b;const x=b?b.x:P.x+Math.cos(this.fa)*4.5,y=b?b.y:P.y+Math.sin(this.fa)*4.5;I.mx=x*TS-this.cx;I.my=y*TS-this.cy;},
  beam(d){return d.laser!==undefined&&this.emp<=0&&(!this.B.panel||this.B.panel.on)&&(this.t+d.laser)%3.6<1.9;},
  sleep(g,t){g.sl=t;g.see=0;g.st='ronda';g.path=null;this.stuns++;sfx('thud');for(let i=0;i<5;i++)this.parts.push({x:g.x,y:g.y,vx:this.rn(-2,2),vy:this.rn(-2,2),t:.4,c:'#cfe3dd'});},
  interact(dt){
    const P=this.P,B=this.B,I=Input,f=1+G.sk.ombra*.16;this.hint=null;let best=null,bd=1.5;const c=(o,x,y,lab,time,fn,snd)=>{const d=dist(P.x,P.y,x,y);if(d<bd){bd=d;best={o,x,y,lab,time,fn,snd};}};
    for(const o of B.obj)if(!o.done)c(o,o.x,o.y+.5,{schedario:tx('infil.interact.1'),terminale:tx('infil.interact.2'),cassaforte:tx('infil.interact.3'),microfilm:tx('infil.interact.4'),telefono:tx('infil.interact.5')}[o.k],{schedario:2,terminale:3.4,cassaforte:4.6,microfilm:3,telefono:2.6}[o.k]/f,()=>{o.done=true;evento('prova',{k:o.k,o,M:this});sfx('take');const n=B.obj.filter(q=>q.done).length;this.say(n===this.need?tx('infil.interact.6'):tx('infil.interact.7',n,B.obj.length),4);});
    if(B.panel&&B.panel.on)c(B.panel,B.panel.x,B.panel.y+.5,tx('infil.interact.8'),2.2/f,()=>{B.panel.on=false;B.rooms[B.panel.room].lit=false;sfx('emp');this.say(tx('infil.interact.9'));});
    if(B.note&&!B.note.got)c(B.note,B.note.x,B.note.y,tx('infil.interact.10'),0,()=>{B.note.got=this.code=true;sfx('page');this.say(tx('infil.interact.11'));});
    for(const d of B.doors)if(d.lock){const easy=this.code||this.emp>0;if(d.code)c(d,d.x+.5,d.y+.5,easy?tx('infil.interact.12'):tx('infil.interact.13'),(easy?.7:6.5)/f,()=>{d.lock=false;sfx('lock');});else c(d,d.x+.5,d.y+.5,tx('infil.interact.14'),2.4/f,()=>{d.lock=false;sfx('lock');});}
    for(const R of B.rooms)if(R.sw.x&&dist(P.x,P.y,R.sw.x,R.sw.y)<.95&&!best)c(R,R.sw.x,R.sw.y,R.lit?tx('infil.interact.15'):tx('infil.interact.16'),0,()=>{R.lit=!R.lit;sfx('switch');for(const g of this.G)if(g.sl<=0&&g.st==='ronda'&&this.room(g.x,g.y)===R){g.st='indaga';g.lx=R.sw.x;g.ly=R.sw.y;g.path=null;}});
    evento('interazioni',{M:this,aggiungi:c});
    for(const g of this.G)if(g.sl<=0&&g.st!=='caccia'&&dist(P.x,P.y,g.x,g.y)<1.15&&Math.abs(angDiff(g.a,Math.atan2(P.y-g.y,P.x-g.x)))>1.25){best={o:g,x:g.x,y:g.y,lab:tx('infil.interact.17'),time:0,fn:()=>this.sleep(g,55)};bd=0;}
    for(const w of this.civ)if(w.sl<=0&&dist(P.x,P.y,w.x,w.y)<1.15){best={o:w,x:w.x,y:w.y,lab:tx('infil.interact.18'),time:0,fn:()=>{w.sl=50;w.run=false;sfx('thud');}};bd=0;}
    const q=this.target;if(q&&!this.captured&&dist(P.x,P.y,q.x,q.y)<1.2)best={o:q,x:q.x,y:q.y,lab:q.st==='ko'?tx('infil.interact.19'):tx('infil.interact.20'),time:q.st==='ko'?1.2:1.9,fn:()=>{this.captured=true;q.st='preso';sfx('good');this.say(tx('infil.interact.21'),5);}};
    if(!best&&P.y>B.ex.y-1.3&&Math.abs(P.x-B.ex.x-.5)<1){const n=B.obj.filter(o=>o.done).length;this.hint={x:B.ex.x+.5,y:B.ex.y+2.1,lab:n>=this.need?tx('infil.interact.22'):tx('infil.interact.23',this.need-n),e:n>=this.need};this.prog=null;return;}
    if(!best){this.prog=null;return;}this.hint={x:best.x,y:best.y,lab:best.lab,e:true};
    if(!best.time){this.prog=null;if(I.hit('KeyE'))best.fn();return;}
    if(I.k('KeyE')){if(!this.prog||this.prog.o!==best.o)this.prog={o:best.o,p:best.o.p||0,T:best.time};this.prog.p+=dt;best.o.p=this.prog.p;if(Math.floor(this.prog.p*4)!==Math.floor((this.prog.p-dt)*4)){sfx('type');if(best.o.k==='cassaforte'||best.o.code&&best.time>3)this.noise(P.x,P.y,3.4,false);}if(this.prog.p>=this.prog.T){best.o.p=0;this.prog=null;best.fn();}}else this.prog=null;
  },
  sees(g,x,y,rng,fov){const d=dist(g.x,g.y,x,y);if(d>rng)return 0;if(d>1&&Math.abs(angDiff(g.a,Math.atan2(y-g.y,x-g.x)))>fov)return 0;return this.los(g.x,g.y,x,y)?1-d/rng*.72:0;},
  go(g,sp,dt){if(!g.path||!g.path.length)return true;const p=g.path[0],d=dist(g.x,g.y,p.x,p.y);if(d<.14){g.path.shift();return!g.path.length;}const a=Math.atan2(p.y-g.y,p.x-g.x);g.a+=clamp(angDiff(g.a,a),-dt*7,dt*7);const s=Math.min(sp*dt,d);g.x+=(p.x-g.x)/d*s;g.y+=(p.y-g.y)/d*s;g.walk+=sp*dt*2.1;return false;},
  guard(g,dt){
    const P=this.P;if(g.sl>0){g.sl-=dt;if(g.sl<=0){g.st='indaga';g.lx=g.x;g.ly=g.y;this.say(tx('infil.guard.1'));}return;}g.cd-=dt;
    const hunt=g.st==='caccia',v=this.sees(g,P.x,P.y,(hunt?11:8.2)*D().see**.5,hunt?1.25:.62);
    if(v>0){g.see+=v*Math.max(.25,P.vis)*(hunt?6:2.5)*D().see*dt;if(g.see>.38&&g.st==='ronda'){g.st='indaga';g.lx=P.x;g.ly=P.y;g.path=null;g.look=0;sfx('huh');}if(g.see>=1){g.see=1;if(!hunt){g.st='caccia';g.cd=.55;this.raise(P.x,P.y,true);}g.lx=P.x;g.ly=P.y;g.lost=0;}}else g.see=Math.max(0,g.see-dt*(hunt?.25:.4));
    for(const o of this.G)if(o!==g&&o.sl>0&&!o.known&&this.sees(g,o.x,o.y,7,.7)){o.known=true;o.sl=Math.min(o.sl,1.5);this.raise(o.x,o.y,true);g.st='indaga';g.lx=o.x;g.ly=o.y;g.path=null;}
    if(g.st==='caccia'){if(v>0){const a=Math.atan2(P.y-g.y,P.x-g.x),d=dist(P.x,P.y,g.x,g.y);g.a+=clamp(angDiff(g.a,a),-dt*8,dt*8);if(g.cd<=0&&Math.abs(angDiff(g.a,a))<.2){g.cd=this.rn(.75,1.25);sfx('shot',.6);g.fl=.07;this.shots.push({x:g.x+Math.cos(a)*.5,y:g.y+Math.sin(a)*.5,a:a+this.rn(-.13,.13),v:14,t:0});}if(d>4.2){g.rp=(g.rp||0)-dt;if(!g.path||g.rp<=0){g.path=this.path(g.x,g.y,P.x,P.y);g.rp=.4;}const a0=g.a;this.go(g,2.9,dt);g.a=a0;}}
      else{g.lost=(g.lost||0)+dt;g.rp=(g.rp||0)-dt;if(!g.path&&g.rp<=0){g.path=this.path(g.x,g.y,g.lx,g.ly);g.rp=.6;}if(this.go(g,3.7,dt)&&g.lost>.8||g.lost>7){g.st='cerca';g.srch=9;g.path=null;}}if(g.fl>0)g.fl-=dt;return;}
    if(g.st==='indaga'){if(!g.path&&!g.look)g.path=this.path(g.x,g.y,g.lx,g.ly)||[];if(this.go(g,this.alarm>0?3.2:2.3,dt)){g.look+=dt;g.a+=Math.sin(g.look*2.3)*dt*2.4;if(g.look>3){g.look=0;g.st=this.alarm>0?'cerca':'ronda';g.srch=8;g.path=null;}}return;}
    if(g.st==='cerca'){g.srch-=dt;if(this.go(g,2.7,dt)||!g.path){const R=this.room(g.x,g.y),n=R?[R.i,...R.links]:[g.home];const p=this.freeIn(this.B.rooms[n[Math.floor(Math.random()*n.length)]]);g.path=this.path(g.x,g.y,p.x,p.y);}if(g.srch<=0&&this.alarm<=0){g.st='ronda';g.path=null;}return;}
    if(g.wt>0){g.wt-=dt;g.a+=Math.sin(this.t*1.1+g.sp*9)*dt*.9;return;}
    if(!g.path){const h=this.B.rooms[g.home],n=[h.i,h.i,...h.links.filter(i=>i!==this.B.start)],p=this.freeIn(this.B.rooms[n[Math.floor(Math.random()*n.length)]]);g.path=this.path(g.x,g.y,p.x,p.y);}if(this.go(g,g.sp,dt)){g.path=null;g.wt=this.rn(.8,3);}
  },
  witness(c,dt){const P=this.P;c.cool-=dt;if(c.sl>0){c.sl-=dt;return;}
    if(!c.run&&c.cool<=0&&this.sees(c,P.x,P.y,5.5,.6)*P.vis>.36){c.run=true;c.rp=0;sfx('huh');this.say(tx('infil.witness.1'));}
    if(c.run){c.rp-=dt;const g=this.G.filter(q=>q.sl<=0).sort((a,b)=>dist(c.x,c.y,a.x,a.y)-dist(c.x,c.y,b.x,b.y))[0],to=g||{x:this.B.ex.x+.5,y:this.B.ex.y-.6};if(!c.path||c.rp<=0){c.path=this.path(c.x,c.y,to.x,to.y);c.rp=1;}this.go(c,2.9,dt);if(dist(c.x,c.y,to.x,to.y)<1.2){c.run=false;c.cool=20;c.path=null;c.wt=3;this.raise(c.x,c.y,true);}return;}
    if(c.wt>0){c.wt-=dt;return;}if(!c.path){const p=this.freeIn(this.B.rooms[c.home]);c.path=this.path(c.x,c.y,p.x,p.y);}if(this.go(c,1.1,dt)){c.path=null;c.wt=this.rn(2,5);}},
  cameras(dt){for(const c of this.cams){c.a=c.b+Math.sin(this.t*.55+c.ph)*.62;if(this.emp>0){c.see=0;continue;}const v=this.sees(c,this.P.x,this.P.y,7,.42);c.see=clamp(c.see+(v>0?v*Math.max(.3,this.P.vis)*1.7*D().see*dt:-dt*.5),0,1);if(c.see>=1){c.see=.5;this.raise(this.P.x,this.P.y,true);}}},
  tgt(dt){const q=this.target,P=this.P;if(q.st==='preso'){q.x=P.x;q.y=P.y;return;}if(q.st==='ko')return;if(this.alarm>0&&q.st==='sta'){q.st='panico';q.path=null;}
    if(q.wt>0){q.wt-=dt;return;}if(!q.path){const p=this.freeIn(this.B.rooms[q.room]);q.path=this.path(q.x,q.y,p.x,p.y);}if(this.go(q,q.st==='panico'?2.6:1.2,dt)){q.path=null;q.wt=q.st==='panico'?.3:this.rn(2,5);}},
  /* ---- disegno ---- */
  paint(){
    const B=this.B,th=this.th,cv=document.createElement('canvas');cv.width=B.w*TS;cv.height=(B.h+1)*TS;const c=cv.getContext('2d'),r=new RNG(this.opt.seed+7);c.fillStyle='#0a1418';c.fillRect(0,0,cv.width,cv.height);
    for(let y=0;y<B.h;y++)for(let x=0;x<B.w;x++){const g=B.g[y][x];if(g===1)continue;const X=x*TS,Y=y*TS;c.fillStyle=th.fl[(x+y)%2];c.fillRect(X,Y,TS,TS);
      if(th.pat==='parquet'){for(let i=0;i<4;i++){c.fillStyle=`rgba(${r.chance(.5)?'255,220,170':'0,0,0'},${r.range(.02,.09)})`;c.fillRect(X,Y+i*10,TS,9);c.fillStyle='rgba(0,0,0,.22)';c.fillRect(X,Y+i*10+9,TS,1);c.fillRect(X+r.int(4,36),Y+i*10,1,9);}}
      else if(th.pat==='piastrelle'){c.strokeStyle='rgba(0,0,0,.17)';c.strokeRect(X+.5,Y+.5,TS,TS);c.fillStyle='rgba(255,255,255,.035)';c.fillRect(X+2,Y+2,TS-4,3);}
      else if(th.pat==='lamiera'){c.fillStyle='rgba(0,0,0,.2)';c.fillRect(X,Y,TS,1);if(x%3===0)c.fillRect(X,Y,1,TS);c.fillStyle='rgba(255,230,200,.10)';c.fillRect(X+4,Y+4,2,2);c.fillRect(X+33,Y+33,2,2);}
      else{for(let i=0;i<5;i++){c.fillStyle=`rgba(${r.chance(.5)?'255,255,255':'0,0,0'},.05)`;c.fillRect(X+r.int(0,36),Y+r.int(0,36),r.int(1,8),r.int(1,3));}if(x%5===0){c.fillStyle='rgba(0,0,0,.16)';c.fillRect(X,Y,1,TS);}}}
    /* occlusione ambientale vicino ai muri */
    for(let y=1;y<B.h;y++)for(let x=1;x<B.w-1;x++){if(B.g[y][x]===1)continue;const X=x*TS,Y=y*TS,sh=(a,b,w,h,x0,y0,x1,y1)=>{const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'rgba(0,0,0,.5)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(a,b,w,h);};if(B.g[y-1][x]===1)sh(X,Y,TS,22,0,Y,0,Y+22);if(B.g[y][x-1]===1)sh(X,Y,15,TS,X,0,X+15,0);if(B.g[y][x+1]===1)sh(X+TS-10,Y,10,TS,X+TS,0,X+TS-10,0);}
    const box=(x,y,w,h,top,side,hh)=>{c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.roundRect(x+4,y+6,w,h+2,5);c.fill();c.fillStyle=side;c.beginPath();c.roundRect(x,y,w,h,4);c.fill();c.fillStyle=top;c.beginPath();c.roundRect(x,y-2,w,h-hh,4);c.fill();c.fillStyle='rgba(255,255,255,.12)';c.fillRect(x+3,y-1,w-6,2);};
    for(const f of B.items){const x=f.x*TS+3,y=f.y*TS+3,w=f.w*TS-6,h=f.h*TS-6;
      switch(f.k){
        case'tappeto':c.fillStyle=f.c;c.globalAlpha=.75;c.fillRect(x,y,w,h);c.globalAlpha=1;c.strokeStyle='rgba(243,214,140,.4)';c.lineWidth=2;c.strokeRect(x+7,y+7,w-14,h-14);c.setLineDash([4,6]);c.strokeRect(x+13,y+13,w-26,h-26);c.setLineDash([]);break;
        case'cassa':box(x,y,w,h,f.c,'#33261a',9);c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=2;for(let i=9;i<w;i+=11){c.beginPath();c.moveTo(x+i,y);c.lineTo(x+i,y+h-10);c.stroke();}c.strokeStyle='rgba(255,235,190,.18)';c.strokeRect(x+3,y+1,w-6,h-14);break;
        case'scaffale':box(x,y,w,h,'#3e3428','#241d17',14);for(let i=4;i<w-6;i+=6){c.fillStyle=r.pick(['#a5482f','#c39a3c','#4f7f7c','#d8caa6','#5c6a48']);c.fillRect(x+i,y+h-13+r.int(0,3),4.6,10);}break;
        case'barile':c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.arc(x+20,y+22,15,0,TAU);c.fill();c.fillStyle='#241b17';c.beginPath();c.arc(x+17,y+18,15,0,TAU);c.fill();c.fillStyle=f.c;c.beginPath();c.arc(x+17,y+15,14.5,0,TAU);c.fill();c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=2;c.beginPath();c.arc(x+17,y+15,10,0,TAU);c.stroke();c.fillStyle='rgba(0,0,0,.5)';c.beginPath();c.arc(x+21,y+10,2.4,0,TAU);c.fill();break;
        case'divano':box(x,y,w,h,f.c,'rgba(20,12,10,1)',7);c.fillStyle='rgba(0,0,0,.22)';c.fillRect(x,y-2,w,9);c.fillRect(x+w/2-1,y+7,2,h-15);c.fillStyle='rgba(255,255,255,.1)';c.fillRect(x+5,y+9,w/2-9,h-19);c.fillRect(x+w/2+4,y+9,w/2-9,h-19);break;
        case'tavolo':box(x,y,w,h,'#8a5c36','#3a2415',7);c.fillStyle='#e9dfc5';c.fillRect(x+12,y+7,13,9);c.fillStyle='#7c2f28';c.beginPath();c.arc(x+w-16,y+12,4.5,0,TAU);c.fill();c.fillStyle='#f3d58c';c.beginPath();c.arc(x+w-32,y+15,3,0,TAU);c.fill();break;
        case'scrivania':box(x,y,w,h,'#93836a','#3c342a',8);c.fillStyle='#e6e0cf';c.save();c.translate(x+18,y+11);c.rotate(-.12);c.fillRect(-8,-6,17,12);c.restore();c.fillStyle='#1d2c33';c.fillRect(x+w-32,y+2,21,6);c.fillStyle='#7ab8b4';c.fillRect(x+w-31,y+7,19,2);c.fillStyle='#2b3a40';c.fillRect(x+w-30,y+13,17,6);break;
        case'pianta':c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.arc(x+20,y+22,14,0,TAU);c.fill();c.fillStyle='#9c5634';c.beginPath();c.arc(x+17,y+18,9,0,TAU);c.fill();for(let i=0;i<9;i++){const a=i/9*TAU;c.fillStyle=i%2?'#3f6b4b':'#568a5e';c.beginPath();c.ellipse(x+17+Math.cos(a)*9,y+15+Math.sin(a)*9,9,4,a,0,TAU);c.fill();}break;
        case'schedario':box(x,y,w,h,'#7d8a86','#4a5553',18);c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=1.5;c.strokeRect(x+3,y+h-17,w-6,7);c.strokeRect(x+3,y+h-9,w-6,7);c.fillStyle='#f3c22b';c.fillRect(x+13,y+h-15,8,2);c.fillRect(x+13,y+h-7,8,2);break;
        case'terminale':box(x,y,w,h,'#5b5548','#2a2620',8);c.fillStyle='#132026';c.beginPath();c.roundRect(x+4,y+1,26,14,3);c.fill();c.fillStyle='#7fe0c5';c.fillRect(x+7,y+4,20,8);c.fillStyle='#0d3b36';for(let i=0;i<3;i++)c.fillRect(x+8,y+5+i*2.5,6+i*4,1);c.fillStyle='#c9c0a8';c.fillRect(x+7,y+18,20,6);break;
        case'cassaforte':box(x,y,w,h,'#3c4a52','#222d33',17);c.fillStyle='#5a6d77';c.fillRect(x+3,y+h-16,w-6,14);c.fillStyle='#f3c22b';c.beginPath();c.arc(x+17,y+h-9,4.6,0,TAU);c.fill();c.fillStyle='#20292e';c.beginPath();c.arc(x+17,y+h-9,2,0,TAU);c.fill();break;
        case'microfilm':box(x,y,w,h,'#4f5d4c','#262e25',16);c.fillStyle='#d8caa6';for(let i=0;i<3;i++){c.beginPath();c.arc(x+7+i*10,y+h-9,4.2,0,TAU);c.fill();}c.fillStyle='#262e25';for(let i=0;i<3;i++){c.beginPath();c.arc(x+7+i*10,y+h-9,1.6,0,TAU);c.fill();}break;
        case'quadro':box(x+3,y+6,w-6,h-4,'#6b7f86','#2a3439',8);c.fillStyle='#f3c22b';c.beginPath();c.moveTo(x+19,y+9);c.lineTo(x+12,y+19);c.lineTo(x+17,y+19);c.lineTo(x+14,y+26);c.lineTo(x+22,y+16);c.lineTo(x+17,y+16);c.fill();break;
        case'telefono':box(x,y,w,h,'#7b5231','#38230f',8);c.fillStyle='#b83c29';c.beginPath();c.roundRect(x+7,y+4,20,14,4);c.fill();c.fillStyle='#e4d9bf';c.beginPath();c.arc(x+17,y+12,4.4,0,TAU);c.fill();c.fillStyle='#8a2718';c.beginPath();c.roundRect(x+4,y+1,26,5,3);c.fill();break;}}
    /* muri con facciata frontale */
    for(let y=0;y<B.h;y++)for(let x=0;x<B.w;x++)if(B.g[y][x]===1){const X=x*TS,Y=y*TS;c.fillStyle=th.wall;c.fillRect(X,Y,TS,TS);const below=y+1<B.h&&B.g[y+1][x]!==1;c.fillStyle=th.top;c.fillRect(X,Y,TS,below?TS-17:TS);if(below){const g=c.createLinearGradient(0,Y+TS-17,0,Y+TS);g.addColorStop(0,th.face);g.addColorStop(1,'rgba(20,20,20,1)');c.fillStyle=g;c.fillRect(X,Y+TS-17,TS,17);c.fillStyle='rgba(255,255,255,.18)';c.fillRect(X,Y+TS-17,TS,1.5);}c.fillStyle='rgba(255,255,255,.05)';if(B.g[y][x-1]!==undefined&&B.g[y][x-1]!==1)c.fillRect(X,Y,2,TS);if(y&&B.g[y-1][x]!==1)c.fillRect(X,Y,TS,2);}
    const e=B.ex;c.fillStyle='#20363d';c.fillRect(e.x*TS,e.y*TS,TS,TS);c.fillStyle='#5fb08a';c.fillRect(e.x*TS+5,e.y*TS+6,TS-10,5);c.font='600 11px "Barlow Condensed"';c.textAlign='center';c.fillStyle='#d9f0e4';c.fillText(tx('infil.paint.1'),e.x*TS+20,e.y*TS+28);
    return cv;},
  man(c,o,col,kind){const x=o.x*TS,y=o.y*TS;c.save();c.translate(x,y);
    if(o.sl>0||o.st==='ko'){c.rotate(o.a);c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(2,4,22,11,0,0,TAU);c.fill();c.fillStyle=col[0];c.beginPath();c.roundRect(-20,-9,28,18,7);c.fill();c.fillStyle=col[1];c.beginPath();c.roundRect(-26,-7,10,5,2);c.roundRect(-26,2,10,5,2);c.fill();c.fillStyle=col[2];c.beginPath();c.arc(14,0,7,0,TAU);c.fill();c.fillStyle=col[3];c.beginPath();c.arc(16,0,6,0,TAU);c.fill();c.restore();c.fillStyle='#cfe3dd';c.font='italic 600 13px "Bodoni Moda"';c.fillText('z',x+8+Math.sin(this.t*2)*3,y-16-(this.t*8%8));return;}
    c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(3,6,15,12,0,0,TAU);c.fill();c.rotate(o.a);const s=Math.sin(o.walk*1.3)*6;
    c.fillStyle='#12181b';c.beginPath();c.ellipse(s,-5,6,3.6,0,0,TAU);c.ellipse(-s,5,6,3.6,0,0,TAU);c.fill();
    c.fillStyle=col[1];c.beginPath();c.ellipse(-4,0,10,13.5,0,0,TAU);c.fill();c.fillStyle=col[0];c.beginPath();c.ellipse(0,0,8.6,13.5,0,0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.13)';c.beginPath();c.ellipse(2,-6,4,5,0,0,TAU);c.fill();
    if(kind!=='civ'){c.strokeStyle=col[0];c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(3,10);c.lineTo(14,4);c.moveTo(3,-10);c.lineTo(13,1);c.stroke();c.fillStyle='#0b0f11';c.fillRect(13,.5,11,3.6);c.fillStyle=col[2];c.beginPath();c.arc(14,3,2.8,0,TAU);c.fill();}
    c.fillStyle=col[2];c.beginPath();c.arc(2,0,7,0,TAU);c.fill();c.fillStyle=col[3];if(kind==='me'){c.beginPath();c.ellipse(0,0,10.5,9.5,0,0,TAU);c.fill();c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.arc(-1,0,6.2,0,TAU);c.fill();c.fillStyle=PAL.yellow;c.fillRect(-7,-1,1.6,2);}else{c.beginPath();c.arc(0,0,6.8,0,TAU);c.fill();if(kind==='gu'){c.fillStyle='#10181c';c.beginPath();c.ellipse(5,0,3,6,0,0,TAU);c.fill();}}
    if(o.fl>0){c.fillStyle='#ffe39a';c.beginPath();c.moveTo(24,2);c.lineTo(42,-7);c.lineTo(36,2);c.lineTo(42,11);c.fill();}c.restore();},
  cone(c,g,rng,fov,col){c.beginPath();c.moveTo(g.x*TS,g.y*TS);const n=22;for(let i=0;i<=n;i++){const a=g.a-fov+i/n*fov*2,d=this.ray(g.x,g.y,a,rng);c.lineTo((g.x+Math.cos(a)*d)*TS,(g.y+Math.sin(a)*d)*TS);}c.closePath();const gr=c.createRadialGradient(g.x*TS,g.y*TS,8,g.x*TS,g.y*TS,rng*TS);gr.addColorStop(0,col+'88');gr.addColorStop(1,col+'00');c.fillStyle=gr;c.fill();},
  draw(ctx){
    const P=this.P,B=this.B;let ox=-this.cx,oy=-this.cy;if(this.shake>0&&Opt.shake){ox+=this.rn(-6,6)*this.shake*2;oy+=this.rn(-6,6)*this.shake*2;}
    ctx.fillStyle='#070f13';ctx.fillRect(0,0,W,H);ctx.save();ctx.translate(ox,oy);ctx.drawImage(this.floor,0,0);
    /* porte */
    for(const d of B.doors){const X=d.x*TS,Y=d.y*TS,k=1-d.open*.86;ctx.fillStyle='#0d161a';ctx.fillStyle=d.lock?(d.code?'#2f6f9c':'#a5402c'):'#7b5a35';if(d.v){ctx.fillRect(X+14,Y,12,TS*k);ctx.fillStyle='rgba(255,255,255,.2)';ctx.fillRect(X+14,Y,2,TS*k);}else{ctx.fillRect(X,Y+12,TS*k,14);ctx.fillStyle='rgba(255,255,255,.2)';ctx.fillRect(X,Y+12,TS*k,2);}if(d.lock){ctx.fillStyle=PAL.yellow;ctx.beginPath();ctx.arc(X+20,Y+19,3.4,0,TAU);ctx.fill();}}
    for(const R of B.rooms)if(R.sw.x){ctx.fillStyle='#e9dfc5';ctx.fillRect(R.sw.x*TS-4,R.sw.y*TS-4,8,8);ctx.fillStyle=R.lit?PAL.yellow:'#44525a';ctx.fillRect(R.sw.x*TS-2,R.sw.y*TS-2,4,4);}
    for(const o of B.obj)if(!o.done){const p=.5+.5*Math.sin(this.t*4);ctx.strokeStyle=`rgba(243,194,43,${.45+p*.5})`;ctx.lineWidth=2;ctx.strokeRect((o.x-.5)*TS+1-p*2,(o.y-.5)*TS-1-p*2,TS-2+p*4,TS-2+p*4);}else{ctx.fillStyle='rgba(95,176,138,.95)';ctx.font='700 17px "Barlow Condensed"';ctx.textAlign='center';ctx.fillText('\u2713',o.x*TS,o.y*TS-14);}
    for(const n of this.noises){ctx.strokeStyle=`rgba(236,227,207,${.35*(1-n.t/.7)})`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(n.x*TS,n.y*TS,n.r*TS*smooth(n.t/.7),0,TAU);ctx.stroke();}
    if(B.panel&&B.panel.on){ctx.strokeStyle=`rgba(127,224,197,${.5+.3*Math.sin(this.t*3)})`;ctx.lineWidth=2;ctx.strokeRect((B.panel.x-.5)*TS+3,(B.panel.y-.5)*TS+3,TS-6,TS-6);}
    if(B.note&&!B.note.got){const X=B.note.x*TS,Y=B.note.y*TS;ctx.save();ctx.translate(X,Y);ctx.rotate(-.2);ctx.fillStyle='#e9dfc5';ctx.fillRect(-7,-9,14,18);ctx.fillStyle='#2f6f9c';for(let i=0;i<3;i++)ctx.fillRect(-4,-5+i*4,8,1.6);ctx.restore();ctx.strokeStyle='rgba(120,190,230,.8)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(X,Y,15+2*Math.sin(this.t*4),0,TAU);ctx.stroke();}
    /* entita' visibili */
    const see=o=>dist(P.x,P.y,o.x,o.y)<2||this.los(P.x,P.y,o.x,o.y),vg=this.G.filter(see);
    ctx.save();ctx.globalCompositeOperation='lighter';for(const g of vg)if(g.sl<=0)this.cone(ctx,g,g.st==='caccia'?9:7.4,g.st==='caccia'?.8:.62,g.st==='caccia'?'#c03a26':g.st==='ronda'?'#8a7436':'#b8741e');for(const c of this.cams)if(this.emp<=0&&see(c))this.cone(ctx,c,7,.42,c.see>.3?'#c03a26':'#2f7f80');ctx.restore();
    for(const c of this.cams){ctx.save();ctx.translate(c.x*TS,c.y*TS);ctx.rotate(c.a);ctx.fillStyle='#d7d0bd';ctx.fillRect(-5,-5,16,10);ctx.fillStyle=this.emp>0?'#333':c.see>.3?'#ff5a3c':'#5fd0c0';ctx.fillRect(9,-3,4,6);ctx.restore();}
    for(const g of vg)this.man(ctx,g,g.st==='caccia'?['#5a2a26','#3f1b18','#d0a07a','#232a2e']:['#3b4c55','#28363d','#d0a07a','#1c2529'],'gu');
    for(const w of this.civ)if(see(w))this.man(ctx,w,w.run?['#c9764f','#8d4a30','#d8a983','#3a2a22']:['#7f8f7a','#59664f','#d8a983','#3a2a22'],'civ');
    const q=this.target;if(q&&q.st!=='preso'&&see(q)){this.man(ctx,q,['#d9cda9','#a8977a','#d8a983','#4d2f1f'],'civ');ctx.strokeStyle=PAL.yellow;ctx.lineWidth=2;ctx.setLineDash([5,4]);ctx.beginPath();ctx.arc(q.x*TS,q.y*TS,22,this.t,this.t+TAU);ctx.stroke();ctx.setLineDash([]);}
    if(this.captured){ctx.save();ctx.globalAlpha=1;this.man(ctx,{x:P.x-Math.cos(P.a)*.45,y:P.y-Math.sin(P.a)*.45,a:P.a,walk:P.walk+2},['#d9cda9','#a8977a','#d8a983','#4d2f1f'],'civ');ctx.restore();}
    evento('scena',{M:this,ctx,vede:see});
    this.man(ctx,P,['#b08d3e','#7d6229','#e0b48e','#2a2119'],'me');
    for(const s of this.shots){ctx.strokeStyle=s.me?'#a9e6d6':'#ffd27a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(s.x*TS,s.y*TS);ctx.lineTo((s.x-Math.cos(s.a)*.55)*TS,(s.y-Math.sin(s.a)*.55)*TS);ctx.stroke();}
    for(const p of this.parts){ctx.globalAlpha=clamp(p.t*3,0,1);ctx.fillStyle=p.c;ctx.fillRect(p.x*TS-2,p.y*TS-2,4,4);}ctx.globalAlpha=1;
    for(const s of this.puffs)for(let i=0;i<9;i++){const a=i*2.4+s.t*.3,d=i/9*s.r*TS*.75;const x=s.x*TS+Math.cos(a)*d,y=s.y*TS+Math.sin(a)*d,R=s.r*TS*.55;const g=ctx.createRadialGradient(x,y,2,x,y,R);g.addColorStop(0,'rgba(196,205,200,.42)');g.addColorStop(1,'rgba(196,205,200,0)');ctx.fillStyle=g;ctx.fillRect(x-R,y-R,R*2,R*2);}
    ctx.restore();
    /* luce: strato scuro a meta' risoluzione, scavato da cio' che il giocatore vede */
    if(this.dark.width!==Math.round(W/2)||this.dark.height!==Math.round(H/2)){this.dark.width=Math.round(W/2);this.dark.height=Math.round(H/2);}const d=this.dark.getContext('2d');d.setTransform(1,0,0,1,0,0);d.globalCompositeOperation='source-over';d.clearRect(0,0,W,H);d.fillStyle='rgba(4,11,15,.90)';d.fillRect(0,0,W,H);d.setTransform(.5,0,0,.5,ox/2,oy/2);d.globalCompositeOperation='destination-out';
    for(const R of B.rooms){if(!R.vis&&dist(P.x,P.y,clamp(P.x,R.x,R.x+R.w),clamp(P.y,R.y,R.y+R.h))<.2)R.vis=true;if(R.vis){d.fillStyle=`rgba(0,0,0,${R.lit&&this.emp<=0?.42:.22})`;d.fillRect((R.x-1)*TS,(R.y-1)*TS,(R.w+2)*TS,(R.h+2)*TS);}}
    const poly=new Path2D(),N=220;for(let i=0;i<=N;i++){const a=i/N*TAU,l=this.ray(P.x,P.y,a,15)+.42;const x=(P.x+Math.cos(a)*l)*TS,y=(P.y+Math.sin(a)*l)*TS;i?poly.lineTo(x,y):poly.moveTo(x,y);}
    d.save();d.clip(poly);for(const R of B.rooms){const L=R.lit&&this.emp<=0;const cx=(R.x+R.w/2)*TS,cy=(R.y+R.h/2)*TS;if(L){const g=d.createRadialGradient(cx,cy,20,cx,cy,R.w*TS*.85);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,.72)');d.fillStyle=g;}else d.fillStyle='rgba(0,0,0,.34)';d.fillRect((R.x-1)*TS,(R.y-1)*TS,(R.w+2)*TS,(R.h+2)*TS);}
    const pg=d.createRadialGradient(P.x*TS,P.y*TS,10,P.x*TS,P.y*TS,170);pg.addColorStop(0,'rgba(0,0,0,.75)');pg.addColorStop(1,'rgba(0,0,0,0)');d.fillStyle=pg;d.fillRect(P.x*TS-170,P.y*TS-170,340,340);d.restore();
    ctx.drawImage(this.dark,0,0,W,H);
    if(Opt.fx){ctx.save();ctx.translate(ox,oy);ctx.globalCompositeOperation='lighter';if(this.emp<=0)for(const R of B.rooms)if(R.lit&&R.vis){const cx=(R.x+R.w/2)*TS,cy=(R.y+R.h/2)*TS,g=ctx.createRadialGradient(cx,cy,10,cx,cy,R.w*TS*.6);g.addColorStop(0,'rgba(255,190,96,.17)');g.addColorStop(1,'rgba(255,170,80,0)');ctx.fillStyle=g;ctx.fillRect(R.x*TS,R.y*TS,R.w*TS,R.h*TS);}ctx.restore();}
    ctx.save();ctx.translate(ox,oy);for(const d of B.doors)if(d.laser!==undefined&&(dist(P.x,P.y,d.x+.5,d.y+.5)<2||this.los(P.x,P.y,d.x+(d.v?(P.x<d.x?-.2:1.2):.5),d.y+(d.v?.5:(P.y<d.y?-.2:1.2))))){const on=this.beam(d),X=d.x*TS,Y=d.y*TS,near=!on&&this.emp<=0&&(this.t+d.laser)%3.6>3.1;ctx.strokeStyle=on?'#ff5a3c':near?'rgba(243,194,43,.7)':'rgba(255,90,60,.16)';ctx.lineWidth=on?3:1.5;for(let i=0;i<3;i++){const o=8+i*12;ctx.beginPath();if(d.v){ctx.moveTo(X+o,Y);ctx.lineTo(X+o,Y+TS);}else{ctx.moveTo(X,Y+o);ctx.lineTo(X+TS,Y+o);}ctx.stroke();}}
    for(const g of vg)if(g.sl<=0&&(g.see>.05||g.st!=='ronda')){const x=g.x*TS,y=g.y*TS-28;ctx.fillStyle='rgba(6,13,17,.8)';ctx.beginPath();ctx.arc(x,y,11,0,TAU);ctx.fill();ctx.strokeStyle=g.st==='caccia'?PAL.red:PAL.yellow;ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,9,-Math.PI/2,-Math.PI/2+TAU*(g.st==='caccia'?1:g.see));ctx.stroke();ctx.fillStyle='#fff';ctx.font='700 14px "Barlow Condensed"';ctx.textAlign='center';ctx.fillText(g.st==='caccia'?'!':'?',x,y+5);}
    if(this.hint){const h=this.hint,x=h.x*TS,y=h.y*TS-36;ctx.font='600 16px "Barlow"';const tx=(h.e&&!TOUCH?'E  ':'')+h.lab,w=ctx.measureText(tx).width+20;ctx.fillStyle='rgba(6,13,17,.9)';ctx.beginPath();ctx.roundRect(x-w/2,y-15,w,25,4);ctx.fill();ctx.fillStyle=PAL.bone;ctx.textAlign='center';ctx.fillText(tx,x,y+3);if(this.prog){ctx.fillStyle=PAL.yellow;ctx.fillRect(x-w/2,y+10,w*clamp(this.prog.p/this.prog.T,0,1),4);}}ctx.restore();
    if(this.alarm>0){ctx.fillStyle=`rgba(200,50,30,${.05+.05*Math.sin(this.t*7)})`;ctx.fillRect(0,0,W,H);}if(this.red>0){ctx.fillStyle=`rgba(220,60,40,${this.red*.5})`;ctx.fillRect(0,0,W,H);}
    vignette(ctx,.5);this.hud(ctx);},
  hud(ctx){const P=this.P,B=this.B;ctx.textAlign='left';
    ctx.save();if(TOUCH)ctx.translate(0,94+86-H);ctx.fillStyle='rgba(8,18,23,.86)';ctx.fillRect(24,H-86,250,62);ctx.fillStyle=PAL.mute;ctx.font='500 14px "Barlow"';ctx.fillText(tx('infil.hud.1'),38,H-62);ctx.fillText(tx('infil.hud.2'),38,H-37);
    ctx.fillStyle='#22343b';ctx.fillRect(112,H-73,148,11);ctx.fillRect(112,H-48,148,11);ctx.fillStyle=P.hp>35?PAL.green:PAL.red;ctx.fillRect(112,H-73,148*P.hp/100,11);ctx.fillStyle=P.vis>.7?PAL.red:P.vis>.4?PAL.yellow:PAL.mute;ctx.fillRect(112,H-48,148*clamp(P.vis/1.25,0,1),11);ctx.restore();
    if(!TOUCH){const it=[['dardi',tx('comune.click')],['fumo','1'],['esca','2'],['emp','3'],['benda','4'],...attrezziExtra().map(k=>[k,GEAR[k].tasto.slice(-1)])];it.forEach(([k,b],i)=>{const x=W/2-240+i*98;ctx.fillStyle='rgba(8,18,23,.86)';ctx.fillRect(x,H-76,88,52);ctx.globalAlpha=G.gear[k]?1:.4;ctx.fillStyle=PAL.bone;ctx.font='600 22px "Barlow Condensed"';ctx.fillText(G.gear[k],x+10,H-44);ctx.font='500 14px "Barlow"';ctx.fillText(GEAR[k].s,x+30,H-46);ctx.fillStyle=PAL.yellow;ctx.font='500 13px "Barlow"';ctx.fillText(b,x+10,H-29);ctx.globalAlpha=1;});}
    const n=B.obj.filter(o=>o.done).length;ctx.save();if(TOUCH)ctx.translate(50,0);ctx.fillStyle='rgba(8,18,23,.86)';ctx.fillRect(24,24,268,64);ctx.fillStyle=PAL.bone;ctx.font='italic 600 21px "Bodoni Moda"';ctx.fillText(this.opt.name,38,50);ctx.fillStyle=n>=this.need?PAL.green:PAL.mute;ctx.font='500 15px "Barlow"';ctx.fillText(tx('infil.hud.4',n,B.obj.length,this.need)+(this.captured?tx('infil.hud.5'):''),38,74);ctx.restore();
    if(this.alarm>0){ctx.save();if(TOUCH)ctx.translate(0,42);ctx.fillStyle=PAL.red;ctx.fillRect(W/2-90,24,180,32);ctx.fillStyle='#fff';ctx.font='700 19px "Barlow Condensed"';ctx.textAlign='center';ctx.fillText(`${tx('infil.hud.6')}  `+Math.ceil(this.alarm),W/2,46);ctx.restore();}
    /* piantina */
    const s=4.4,x0=W-B.w*s-26,y0=26;ctx.fillStyle='rgba(8,18,23,.84)';ctx.fillRect(x0-8,y0-8,B.w*s+16,B.h*s+16);for(const R of B.rooms){ctx.fillStyle=R.vis?(R.lit?'#8c7a48':'#3a525b'):'#1a2b32';ctx.fillRect(x0+R.x*s,y0+R.y*s,R.w*s,R.h*s);}ctx.fillStyle='#4c666e';for(const d of B.doors)ctx.fillRect(x0+d.x*s,y0+d.y*s,s,s);ctx.fillStyle=PAL.green;ctx.fillRect(x0+B.ex.x*s-1,y0+B.ex.y*s-1,s+2,s);for(const o of B.obj){ctx.fillStyle=o.done?PAL.green:PAL.yellow;ctx.fillRect(x0+o.x*s-3,y0+o.y*s-3,6,6);}for(const o of[B.panel&&B.panel.on&&B.panel,B.note&&!B.note.got&&B.note])if(o&&B.rooms[o.room].vis){ctx.fillStyle='#7ec4e8';ctx.fillRect(x0+o.x*s-2,y0+o.y*s-2,5,5);}ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x0+P.x*s,y0+P.y*s,3.4,0,TAU);ctx.fill();
    ctx.textAlign='center';ctx.font=`500 ${TOUCH?16:18}px "Barlow"`;this.msg.forEach((m,i)=>{ctx.globalAlpha=clamp(m.t*2,0,1);const w=ctx.measureText(m.x).width+30,y=TOUCH?186+i*32:H-140-(this.msg.length-1-i)*34,x=TOUCH?24+w/2:W/2;ctx.fillStyle='rgba(8,18,23,.88)';ctx.fillRect(x-w/2,y-20,w,29);ctx.fillStyle=PAL.bone;ctx.fillText(m.x,x,y);ctx.globalAlpha=1;});
    if(this.t<14&&!TOUCH){ctx.font='500 15px "Barlow"';ctx.fillStyle='rgba(236,227,207,.8)';ctx.fillText(tx('infil.hud.7'),W/2,H-98);}
    if(this.over){ctx.fillStyle=`rgba(6,13,17,${clamp(this.over,0,1)*.85})`;ctx.fillRect(0,0,W,H);ctx.fillStyle=this.end==='uscita'?PAL.yellow:PAL.red;ctx.font='italic 700 64px "Bodoni Moda"';ctx.fillText(this.end==='uscita'?tx('infil.hud.8'):tx('infil.hud.9'),W/2,H/2);}
    if(TOUCH?this.lock:Input.mx){ctx.strokeStyle=PAL.bone;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(Input.mx,Input.my,8,0,TAU);ctx.moveTo(Input.mx-13,Input.my);ctx.lineTo(Input.mx-5,Input.my);ctx.moveTo(Input.mx+5,Input.my);ctx.lineTo(Input.mx+13,Input.my);ctx.stroke();}}
};
