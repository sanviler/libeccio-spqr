/* ==== AUTO: pedinamento e fuga in una citta' notturna con palazzi in prospettiva ==== */
let RW=128;
let Drive={
  start(opt,cb){
    Object.assign(this,{cb,opt,t:0,over:0,end:null,sus:0,lost:0,lights:true,parts:[],skid:[],msg:[],shake:0,hp:100,free:0,oil:[],oilN:3,hits:0,steered:false,stuck:0,rev:0,T:null,safe:null,d:300});
    const r=this.r=new RNG(opt.seed),xs=[0],ys=[0];for(let i=0;i<10;i++)xs.push(xs[i]+r.int(400,640));for(let i=0;i<8;i++)ys.push(ys[i]+r.int(380,560));this.xs=xs;this.ys=ys;
    const hue=CITIES[opt.city].hue;this.bl=[];this.trees=[];this.lamps=[];this.water=[];
    for(let i=0;i<xs.length-1;i++)for(let j=0;j<ys.length-1;j++){const x=xs[i]+RW/2,y=ys[j]+RW/2,w=xs[i+1]-xs[i]-RW,h=ys[j+1]-ys[j]-RW,q=r.next();
      if(q<.13){for(let k=0;k<9;k++)this.trees.push({x:x+r.range(40,w-40),y:y+r.range(40,h-40),r:r.range(18,32),h:r.range(.05,.12)});this.bl.push({x,y,w,h,park:true,b:[]});}
      else{const b=[],m=24,nx=w>330?2:1,ny=h>300?2:1;for(let a=0;a<nx;a++)for(let c=0;c<ny;c++){const bw=(w-2*m)/nx-(nx>1?8:0),bh=(h-2*m)/ny-(ny>1?8:0),bx=x+m+a*(bw+16),by=y+m+c*(bh+16);if(r.chance(.08))continue;b.push({x:bx,y:by,w:bw,h:bh,z:r.range(.10,.34),c:`hsl(${hue+r.range(-14,14)},${r.range(12,30)}%,${r.range(19,31)}%)`,s:r.int(1,1e6),dome:r.chance(.12),win:Array.from({length:60},()=>r.chance(.34))});}this.bl.push({x,y,w,h,park:false,b});}
    }
    for(let i=0;i<xs.length;i++)for(let j=0;j<ys.length-1;j++){this.lamps.push({x:xs[i]+RW/2-6,y:(ys[j]+ys[j+1])/2+r.range(-50,50)});}
    for(let j=0;j<ys.length;j++)for(let i=0;i<xs.length-1;i++)this.lamps.push({x:(xs[i]+xs[i+1])/2+r.range(-50,50),y:ys[j]+RW/2-6});
    const si=4,sj=3;this.P={x:xs[si]+30,y:ys[sj]+190,a:-Math.PI/2,vx:0,vy:0,sp:0};this.cars=[];const cols=['#7a3b30','#38535c','#8f7a42','#5d6468','#4a5a3c','#a79b82'];
    for(let i=0;i<16;i++){const a=r.int(0,xs.length-1),b=r.int(0,ys.length-1);if(Math.abs(a-si)+Math.abs(b-sj)<2)continue;this.cars.push(this.car(a,b,r.pick(cols),r.range(110,150)));}
    this.cam={x:this.P.x,y:this.P.y};this.pur=[];
    if(opt.mode==='pedina'){this.T=this.car(si,sj,'#e6dcc2',188);this.T.x=xs[si]+30;this.T.y=ys[sj]-60;this.T.i=si;this.T.j=sj;this.T.di=0;this.T.dj=-1;this.T.ni=si;this.T.nj=sj-1;this.T.a=-Math.PI/2;this.T.left=22+D().guard*2;this.T.main=true;this.say(tx('drive.start.1'),6);Audio_.music('drive');}
    else{const g=clamp(2+D().guard+(opt.lvl>2?1:0),1,4);for(let i=0;i<g;i++){const c={x:this.P.x+(i-1)*30-30,y:this.P.y+230+i*90,a:-Math.PI/2,vx:0,vy:0,sp:0,col:'#1c2327',pu:true,stun:0};this.pur.push(c);}let bi=si,bj=sj;for(let k=0;k<99;k++){bi=r.int(0,xs.length-1);bj=r.int(0,ys.length-1);if(Math.abs(bi-si)+Math.abs(bj-sj)>=6)break;}this.safe={x:xs[bi],y:ys[bj]};this.say(tx('drive.start.2'),6);Audio_.music('alert');}
  },
  say(x,d=3.4){this.msg=[{x,t:d}];},
  car(i,j,col,v){const o={i,j,col,v,sp:v,a:0,wait:0,bump:0};o.x=this.xs[i];o.y=this.ys[j];o.di=0;o.dj=0;this.turn(o);o.x+=-o.dj*30;o.y+=o.di*30;return o;},
  turn(o){const L=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>{const ni=o.i+a,nj=o.j+b;return ni>=0&&nj>=0&&ni<this.xs.length&&nj<this.ys.length&&!(a===-o.di&&b===-o.dj&&(o.di||o.dj));});const s=L.find(([a,b])=>a===o.di&&b===o.dj);const[a,b]=s&&Math.random()<.42?s:L[Math.floor(Math.random()*L.length)];o.di=a;o.dj=b;o.ni=o.i+a;o.nj=o.j+b;},
  aim(o){return{x:this.xs[o.ni]-o.dj*30-o.di*34,y:this.ys[o.nj]+o.di*30-o.dj*34};},
  ai(o,dt){
    o.bump=Math.max(0,o.bump-dt);if(o.done)return;if(o.wait>0){o.wait-=dt;o.sp=Math.max(0,o.sp-dt*420);}
    else{let want=o.v;const ah=c=>{const dx=c.x-o.x,dy=c.y-o.y,f=dx*Math.cos(o.a)+dy*Math.sin(o.a),s=Math.abs(-dx*Math.sin(o.a)+dy*Math.cos(o.a));return f>0&&f<105&&s<24;};if(!o.main&&(ah(this.P)||this.T&&ah(this.T)||this.cars.some(c=>c!==o&&ah(c)))){want=0;o.st=(o.st||0)+dt;if(o.st>4)want=o.v*.5;if(o.st>6)o.st=0;}else o.st=0;if(o.main&&this.sus>.72)want*=1.32;o.sp+=clamp(want-o.sp,-dt*460,dt*170);}
    const p=this.aim(o),d=dist(o.x,o.y,p.x,p.y),a=Math.atan2(p.y-o.y,p.x-o.x);if(d>6)o.a+=clamp(angDiff(o.a,a),-dt*5.5,dt*5.5);const m=o.sp*dt;if(d>0){const k=Math.min(1,m/d);o.x+=(p.x-o.x)*k;o.y+=(p.y-o.y)*k;}
    if(d<12){o.i=o.ni;o.j=o.nj;if(o.main){o.left--;if(o.left<=0){o.done=true;o.sp=0;return;}if(Math.random()<.17)o.wait=this.r.range(1,2.4);}else if(Math.random()<.2)o.wait=Math.random()*1.8;this.turn(o);}
  },
  hitB(x,y,rad){for(const b of this.bl){if(x<b.x-rad||y<b.y-rad||x>b.x+b.w+rad||y>b.y+b.h+rad)continue;for(const q of b.b)if(x>q.x-rad&&x<q.x+q.w+rad&&y>q.y-rad&&y<q.y+q.h+rad)return q;}return null;},
  los(a,b){const n=Math.ceil(dist(a.x,a.y,b.x,b.y)/40);for(let i=1;i<n;i++)if(this.hitB(lerp(a.x,b.x,i/n),lerp(a.y,b.y,i/n),0))return false;return true;},
  phys(o,thr,st,hb,dt,max,grip){
    const c=Math.cos(o.a),s=Math.sin(o.a);let f=o.vx*c+o.vy*s,l=-o.vx*s+o.vy*c;f+=thr*(thr>0?(f<0?900:390):(f>0?780:260))*dt;f*=Math.exp(-dt*(.32+(thr?0:.7)));f=clamp(f,-150,max);l*=Math.exp(-dt*(hb?1.5:grip));if(hb)f*=Math.exp(-dt*.9);
    o.a+=st*dt*(hb?3.7:2.75)*clamp(Math.abs(f)/130,0,1)*(f<0?-1:1)*(1-clamp(Math.abs(f)/900,0,.35));const c2=Math.cos(o.a),s2=Math.sin(o.a);o.vx=c*f-s*l;o.vy=s*f+c*l;o.sp=f;o.lat=l;
    if(Math.abs(l)>70&&this.skid.length<700){this.skid.push({x:o.x-c2*15-s2*8,y:o.y-s2*15+c2*8},{x:o.x-c2*15+s2*8,y:o.y-s2*15-c2*8});}
    let h=0;const lim=[-RW/2+14,this.xs[this.xs.length-1]+RW/2-14,-RW/2+14,this.ys[this.ys.length-1]+RW/2-14];
    const nx=o.x+o.vx*dt;if(this.hitB(nx,o.y,14)||nx<lim[0]||nx>lim[1]){h=Math.abs(o.vx);o.vx*=-.35;o.vy*=.8;}else o.x=nx;const ny=o.y+o.vy*dt;if(this.hitB(o.x,ny,14)||ny<lim[2]||ny>lim[3]){h=Math.max(h,Math.abs(o.vy));o.vy*=-.35;o.vx*=.8;}else o.y=ny;return h;},
  finish(e){if(this.over)return;this.over=.001;this.end=e;sfx(e==='ok'?'good':'bad');Audio_.music('off');Audio_.stopLoops();},
  /* comandi: tastiera classica, oppure leva a dito che indica la direzione sullo schermo (quanto la spingi = quanto corri) */
  drive(dt,max){
    const I=Input,P=this.P,gas=I.k('KeyW','ArrowUp'),brk=I.k('KeyS','ArrowDown');
    if(!TOUCH||I.am<.16){this.stuck=this.rev=0;return[(gas?1:0)-(brk?1:0),(I.k('KeyD','ArrowRight')?1:0)-(I.k('KeyA','ArrowLeft')?1:0)];}
    this.steered=true;const e=angDiff(P.a,Math.atan2(I.ay,I.ax)),back=P.sp<0?-1:1,st=clamp(e*2.8,-1.35,1.35)*back;
    if(brk)return[-1,st];
    /* muso contro un muro: retromarcia breve, girando verso la direzione chiesta */
    if(this.rev>0){this.rev-=dt;return[-1,st];}
    this.stuck=Math.abs(P.sp)<30?(this.stuck||0)+dt:0;if(this.stuck>.45){this.stuck=0;this.rev=.75;}
    let want=gas?max:max*clamp((I.am-.1)/.8,.2,1);if(Math.abs(e)>.6)want=Math.min(want,Math.abs(e)>1.1?95:180);
    return[P.sp<want?1:P.sp>want+45?-1:0,st];
  },
  update(dt){
    const P=this.P,I=Input;this.t+=dt;if(this.over){this.over+=dt;P.vx*=.95;P.vy*=.95;if(this.over>1.6&&this.cb){const cb=this.cb;this.cb=null;Audio_.stopLoops();cb({ok:this.end==='ok',end:this.end,sus:this.sus,hp:this.hp});}return;}
    const v=1+G.sk.volante*.045,[thr,st]=this.drive(dt,372*v);if(TOUCH&&!this.steered&&this.t>4&&!this.msg.length)this.say(tx('drive.update.1'),2);
    if(I.hit('KeyF')){this.lights=!this.lights;sfx('switch');}
    const h=this.phys(P,thr,st,I.k('Space'),dt,372*v,5+G.sk.volante*.7);this.shake=Math.max(0,this.shake-dt);
    if(h>90){sfx('crash',clamp(h/300,.2,1));this.shake=.25;this.hits++;for(let i=0;i<8;i++)this.parts.push({x:P.x,y:P.y,vx:(Math.random()-.5)*260,vy:(Math.random()-.5)*260,t:.4});if(this.opt.mode==='pedina')this.sus+=h/2600;else this.hp-=h/22;}
    for(const c of this.cars){this.ai(c,dt);const d=dist(c.x,c.y,P.x,P.y);if(d<30&&c.bump<=0){c.bump=1;c.wait=1.6;const f=Math.hypot(P.vx,P.vy);P.vx*=-.3;P.vy*=-.3;const a=Math.atan2(P.y-c.y,P.x-c.x);P.x+=Math.cos(a)*7;P.y+=Math.sin(a)*7;sfx('crash',clamp(f/350,.2,.9));sfx('horn',2);this.shake=.2;if(this.opt.mode==='pedina')this.sus+=.09;else this.hp-=f/30;}}
    if(this.T)this.tail(dt);else this.chase(dt);
    for(const p of this.parts){p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;}this.parts=this.parts.filter(p=>p.t>0);if(this.skid.length>600)this.skid.splice(0,60);for(const m of this.msg)m.t-=dt;this.msg=this.msg.filter(m=>m.t>0);
    const lx=P.x+P.vx*.42,ly=P.y+P.vy*.34;this.cam.x=lerp(this.cam.x,lx,1-Math.exp(-dt*4));this.cam.y=lerp(this.cam.y,ly,1-Math.exp(-dt*4));Audio_.engine('p',Math.abs(P.sp),.085);Audio_.rain(.035);
  },
  tail(dt){const T=this.T,P=this.P;this.ai(T,dt);const d=dist(T.x,T.y,P.x,P.y),see=d<620&&this.los(T,P),k=(this.lights?1:.42)*(this.opt.aut?1.18:1)*D().see*(1-G.sk.volante*.07);this.d=d;
    let ds=-.045;if(see){if(d<200)ds=(.10+.42*(1-d/200))*k;else if(d<380)ds=.040*k-.008;else ds=-.03;}if(d<34){ds=1.2;}this.sus=clamp(this.sus+ds*dt,0,1);
    if(d>880||(!see&&d>640)){this.lost+=dt;if(this.lost>1&&this.msg.length===0)this.say(tx('drive.tail.1'),1);}else this.lost=Math.max(0,this.lost-dt*2);if(this.sus>=1){this.say(tx('comune.ti_ha_riconosciuto'));this.finish('scoperto');}else if(this.lost>8)this.finish('perso');else if(T.done){this.finish(d<900?'ok':'perso');}},
  chase(dt){const P=this.P;if(Input.hit('KeyE')&&this.oilN>0){this.oilN--;this.oil.push({x:P.x-Math.cos(P.a)*34,y:P.y-Math.sin(P.a)*34,t:9});sfx('smoke');}for(const o of this.oil)o.t-=dt;this.oil=this.oil.filter(o=>o.t>0);let mn=1e9;
    for(const c of this.pur){const d=dist(c.x,c.y,P.x,P.y);if(c.stun>0){c.stun-=dt;c.a+=dt*7;c.vx*=.97;c.vy*=.97;c.x+=c.vx*dt*.5;c.y+=c.vy*dt*.5;if(this.hitB(c.x,c.y,14)){c.x-=c.vx*dt*.5;c.y-=c.vy*dt*.5;c.vx=c.vy=0;}mn=Math.min(mn,d+300);continue;}
      const see=d<760&&this.los(c,P);let tx,ty;if(see){const q=clamp(d/420,0,.7);tx=P.x+P.vx*q;ty=P.y+P.vy*q;c.wp=null;c.lx=P.x;c.ly=P.y;}else{if(!c.wp||dist(c.x,c.y,c.wp.x,c.wp.y)<52){const ni=(a,v)=>{let b=0;a.forEach((q,i)=>{if(Math.abs(q-v)<Math.abs(a[b]-v))b=i;});return b;};const i=ni(this.xs,c.x),j=ni(this.ys,c.y),here=dist(c.x,c.y,this.xs[i],this.ys[j])<62;if(!here)c.wp={x:this.xs[i],y:this.ys[j]};else{let bd=1e9;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=this.xs[i+a],Y=this.ys[j+b];if(X===undefined||Y===undefined)continue;const q=Math.abs(X-P.x)+Math.abs(Y-P.y)+Math.random()*60;if(q<bd){bd=q;c.wp={x:X,y:Y};}}}}tx=c.wp.x;ty=c.wp.y;}
      const a=angDiff(c.a,Math.atan2(ty-c.y,tx-c.x)),tight=Math.abs(a)>.9;const hit=this.phys(c,c.back>0?-1:tight&&c.sp>170?-.4:1,c.back>0?-Math.sign(a):clamp(a*3,-1,1),false,dt,(see?338:312)*(.94+D().see*.05),4.6);if(c.back>0)c.back-=dt;if(hit>25&&Math.abs(c.sp)<90)c.back=.7;c.slow=Math.abs(c.sp)<25?(c.slow||0)+dt:0;if(c.slow>1.2){c.back=.8;c.slow=0;}
      if(d<32){const f=Math.hypot(P.vx-c.vx,P.vy-c.vy);const an=Math.atan2(P.y-c.y,P.x-c.x);if(!c.cool||c.cool<=0){c.cool=.7;this.hp-=(5+f/28)*D().dmg;sfx('crash',.8);this.shake=.3;P.vx+=Math.cos(an)*110;P.vy+=Math.sin(an)*110;c.vx*=.3;c.vy*=.3;}const nx=P.x+Math.cos(an)*4,ny=P.y+Math.sin(an)*4;if(!this.hitB(nx,ny,14)){P.x=nx;P.y=ny;}}if(c.cool>0)c.cool-=dt;
      for(const o of this.oil)if(dist(c.x,c.y,o.x,o.y)<38){c.stun=2.6;o.t=Math.min(o.t,2);sfx('crash',.5);}
      for(const e of this.pur)if(e!==c&&dist(e.x,e.y,c.x,c.y)<34){const an=Math.atan2(c.y-e.y,c.x-e.x);if(!this.hitB(c.x+Math.cos(an)*3,c.y+Math.sin(an)*3,14)){c.x+=Math.cos(an)*3;c.y+=Math.sin(an)*3;}}mn=Math.min(mn,see?d:d+200);}
    if(mn>780)this.free+=dt;else this.free=Math.max(0,this.free-dt*1.5);if(this.hp<=0){this.hp=0;this.finish('preso');}else if(this.free>6||dist(P.x,P.y,this.safe.x,this.safe.y)<70)this.finish('ok');if(Math.floor(this.t*1.3)!==Math.floor((this.t-dt)*1.3)&&mn<600)sfx('alarm');},
  dcar(c,o,me){c.save();c.translate(o.x,o.y);c.rotate(o.a);c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.roundRect(-23,-10,49,25,7);c.fill();c.fillStyle='#0a0e10';for(const[x,y]of[[-15,-13],[11,-13],[-15,9],[11,9]])c.fillRect(x,y,9,4);const g=c.createLinearGradient(0,-12,0,12);g.addColorStop(0,'#ffffff44');g.addColorStop(.3,'#ffffff00');g.addColorStop(1,'#00000066');c.fillStyle=o.col;c.beginPath();c.roundRect(-25,-11.5,50,23,8);c.fill();c.fillStyle=g;c.fill();
    c.fillStyle='#0f1c22';c.beginPath();c.roundRect(-13,-9,25,18,5);c.fill();c.fillStyle='rgba(160,215,220,.35)';c.beginPath();c.moveTo(6,-8);c.lineTo(12,-6);c.lineTo(12,6);c.lineTo(6,8);c.fill();c.fillStyle=o.col;c.beginPath();c.roundRect(-9,-8,14,16,3);c.fill();c.fillStyle='rgba(255,255,255,.16)';c.fillRect(-9,-7,14,3);if(me){c.fillStyle=PAL.ink;c.fillRect(13,-2,11,1.6);c.fillRect(13,2,11,1.6);}
    const on=me?this.lights:true;c.fillStyle=on?'#fff0bf':'#555';c.fillRect(22,-9,4,5);c.fillRect(22,4,4,5);c.fillStyle=o.wait>0||me&&Input.k('KeyS','ArrowDown')?'#ff4a30':'#8d2418';c.fillRect(-26,-9,3,5);c.fillRect(-26,4,3,5);if(o.pu){c.fillStyle=Math.sin(this.t*14)>0?'#ff4a30':'#f3c22b';c.beginPath();c.arc(-2,0,3.4,0,TAU);c.fill();}c.restore();},
  draw(ctx){
    let cx=this.cam.x-W/2,cy=this.cam.y-H/2;if(this.shake>0&&Opt.shake){cx+=(Math.random()-.5)*20*this.shake*2;cy+=(Math.random()-.5)*20*this.shake*2;}const X0=cx-60,Y0=cy-60,X1=cx+W+60,Y1=cy+H+60,vis=(x,y,w,h)=>x<X1&&y<Y1&&x+w>X0&&y+h>Y0;
    const mxX=this.xs[this.xs.length-1],mxY=this.ys[this.ys.length-1];ctx.fillStyle='#0b2430';ctx.fillRect(0,0,W,H);ctx.save();ctx.translate(-cx,-cy);
    ctx.strokeStyle='rgba(150,200,205,.12)';ctx.lineWidth=2;for(let y=Math.floor(Y0/46)*46;y<Y1;y+=46){ctx.beginPath();for(let x=X0;x<X1;x+=30)ctx.lineTo(x,y+Math.sin(x*.02+this.t+y)*5);ctx.stroke();}
    ctx.fillStyle='#6b6250';ctx.fillRect(-RW/2-16,-RW/2-16,mxX+RW+32,mxY+RW+32);const rg='#232c31';ctx.fillStyle=rg;ctx.fillRect(-RW/2,-RW/2,mxX+RW,mxY+RW);
    /* segnaletica */
    ctx.fillStyle='rgba(236,227,207,.34)';for(const x of this.xs)for(let j=0;j<this.ys.length-1;j++)if(vis(x-3,this.ys[j],6,700))for(let y=this.ys[j]+88;y<this.ys[j+1]-86;y+=44)ctx.fillRect(x-1.5,y,3,22);for(const y of this.ys)for(let i=0;i<this.xs.length-1;i++)if(vis(this.xs[i],y-3,700,6))for(let x=this.xs[i]+88;x<this.xs[i+1]-86;x+=44)ctx.fillRect(x,y-1.5,22,3);
    for(const x of this.xs)for(const y of this.ys)if(vis(x-90,y-90,180,180)){for(let k=-50;k<=44;k+=18){ctx.fillRect(x+k,y-82,9,13);ctx.fillRect(x+k,y+69,9,13);ctx.fillRect(x-82,y+k,13,9);ctx.fillRect(x+69,y+k,13,9);}}
    ctx.fillStyle='rgba(5,8,10,.55)';for(const s of this.skid)if(vis(s.x,s.y,3,3))ctx.fillRect(s.x-1.6,s.y-1.6,3.4,3.4);
    for(const b of this.bl)if(vis(b.x,b.y,b.w,b.h)){ctx.fillStyle='#4d4a42';ctx.beginPath();ctx.roundRect(b.x,b.y,b.w,b.h,16);ctx.fill();ctx.fillStyle=b.park?'#26402f':'#3b3a35';ctx.beginPath();ctx.roundRect(b.x+4,b.y+4,b.w-8,b.h-8,13);ctx.fill();if(b.park){ctx.strokeStyle='#8a7d5d';ctx.lineWidth=13;ctx.beginPath();ctx.moveTo(b.x+14,b.y+14);ctx.lineTo(b.x+b.w-14,b.y+b.h-14);ctx.moveTo(b.x+b.w-14,b.y+14);ctx.lineTo(b.x+14,b.y+b.h-14);ctx.stroke();ctx.fillStyle='#8a7d5d';ctx.beginPath();ctx.arc(b.x+b.w/2,b.y+b.h/2,36,0,TAU);ctx.fill();ctx.fillStyle='#2f6470';ctx.beginPath();ctx.arc(b.x+b.w/2,b.y+b.h/2,22,0,TAU);ctx.fill();}}
    for(const o of this.oil){ctx.fillStyle=`rgba(5,7,9,${clamp(o.t,0,1)*.85})`;ctx.beginPath();ctx.ellipse(o.x,o.y,36,28,.4,0,TAU);ctx.fill();}
    if(this.safe){const p=.5+.5*Math.sin(this.t*4);ctx.strokeStyle=PAL.green;ctx.lineWidth=5;ctx.beginPath();ctx.arc(this.safe.x,this.safe.y,44+p*14,0,TAU);ctx.stroke();ctx.fillStyle='rgba(95,176,138,.25)';ctx.fill();}
    /* luci sul bagnato */
    ctx.globalCompositeOperation='lighter';for(const l of this.lamps)if(vis(l.x-110,l.y-110,220,220)){const g=ctx.createRadialGradient(l.x,l.y,2,l.x,l.y,115);g.addColorStop(0,'rgba(255,180,84,.42)');g.addColorStop(1,'rgba(255,160,60,0)');ctx.fillStyle=g;ctx.fillRect(l.x-115,l.y-115,230,230);}
    const beam=(o,L,a)=>{ctx.save();ctx.translate(o.x,o.y);ctx.rotate(o.a);const g=ctx.createRadialGradient(24,0,6,24,0,L);g.addColorStop(0,`rgba(255,238,180,${a})`);g.addColorStop(1,'rgba(255,238,180,0)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(22,-8);ctx.lineTo(L,-L*.36);ctx.lineTo(L,L*.36);ctx.lineTo(22,8);ctx.fill();ctx.restore();};
    for(const c of this.cars)if(vis(c.x-200,c.y-200,400,400))beam(c,170,.26);if(this.T)beam(this.T,190,.32);for(const c of this.pur)beam(c,230,.4);if(this.lights)beam(this.P,330,.5);ctx.globalCompositeOperation='source-over';
    for(const c of this.cars)if(vis(c.x-40,c.y-40,80,80))this.dcar(ctx,c);if(this.T){this.dcar(ctx,this.T);ctx.strokeStyle=PAL.yellow;ctx.lineWidth=2;ctx.setLineDash([6,6]);ctx.beginPath();ctx.arc(this.T.x,this.T.y,38,this.t,this.t+TAU);ctx.stroke();ctx.setLineDash([]);}for(const c of this.pur)this.dcar(ctx,c);this.dcar(ctx,Object.assign({col:'#b5862a'},this.P),true);
    for(const p of this.parts){ctx.fillStyle='#ffd27a';ctx.globalAlpha=p.t*2.4;ctx.fillRect(p.x-2,p.y-2,4,4);}ctx.globalAlpha=1;
    /* palazzi estrusi rispetto al centro dell'inquadratura */
    const mx=cx+W/2,my=cy+H/2,L=[];for(const b of this.bl)if(vis(b.x-120,b.y-120,b.w+240,b.h+240))for(const q of b.b)L.push(q);L.sort((a,b)=>dist(b.x+b.w/2,b.y+b.h/2,mx,my)-dist(a.x+a.w/2,a.y+a.h/2,mx,my));
    for(const q of L){const k=1+q.z,ax=mx+(q.x-mx)*k,ay=my+(q.y-my)*k,bx=mx+(q.x+q.w-mx)*k,by=my+(q.y+q.h-my)*k;const side=(p1,p2,p3,p4,dark,n,o)=>{ctx.fillStyle=q.c;ctx.beginPath();ctx.moveTo(...p1);ctx.lineTo(...p2);ctx.lineTo(...p3);ctx.lineTo(...p4);ctx.fill();ctx.fillStyle=`rgba(5,10,14,${dark})`;ctx.fill();
        const rows=q.z>.2?3:2;ctx.fillStyle='#f2b95c';for(let r=0;r<rows;r++)for(let i=0;i<n;i++){if(!q.win[(o+r*n+i)%60])continue;const u0=(i+.3)/n,u1=(i+.7)/n,v0=(r+.3)/rows,v1=(r+.72)/rows,P=(u,v)=>[lerp(lerp(p1[0],p2[0],u),lerp(p4[0],p3[0],u),v),lerp(lerp(p1[1],p2[1],u),lerp(p4[1],p3[1],u),v)];ctx.beginPath();ctx.moveTo(...P(u0,v0));ctx.lineTo(...P(u1,v0));ctx.lineTo(...P(u1,v1));ctx.lineTo(...P(u0,v1));ctx.fill();}};
      const nx=Math.max(2,Math.round(q.w/38)),ny=Math.max(2,Math.round(q.h/38));if(q.y>my)side([q.x,q.y],[q.x+q.w,q.y],[bx,ay],[ax,ay],.32,nx,0);if(q.y+q.h<my)side([q.x,q.y+q.h],[q.x+q.w,q.y+q.h],[bx,by],[ax,by],.12,nx,20);if(q.x>mx)side([q.x,q.y],[q.x,q.y+q.h],[ax,by],[ax,ay],.42,ny,7);if(q.x+q.w<mx)side([q.x+q.w,q.y],[q.x+q.w,q.y+q.h],[bx,by],[bx,ay],.24,ny,33);
      ctx.fillStyle=q.c;ctx.fillRect(ax,ay,bx-ax,by-ay);ctx.fillStyle='rgba(8,16,21,.28)';ctx.fillRect(ax,ay,bx-ax,by-ay);ctx.strokeStyle='rgba(255,230,190,.16)';ctx.lineWidth=3;ctx.strokeRect(ax+3,ay+3,bx-ax-6,by-ay-6);const rr=q.s%3,w=bx-ax,h=by-ay;if(q.dome){const g=ctx.createRadialGradient(ax+w*.42,ay+h*.4,4,ax+w/2,ay+h/2,Math.min(w,h)*.34);g.addColorStop(0,'#c9a96a');g.addColorStop(1,'#5b4a33');ctx.fillStyle=g;ctx.beginPath();ctx.arc(ax+w/2,ay+h/2,Math.min(w,h)*.32,0,TAU);ctx.fill();}else if(rr===0){ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(ax+w*.2,ay+h*.25,w*.22,h*.2);ctx.fillStyle='rgba(255,240,210,.10)';ctx.fillRect(ax+w*.2,ay+h*.22,w*.22,h*.18);}else if(rr===1){ctx.strokeStyle='rgba(0,0,0,.22)';ctx.beginPath();for(let i=1;i<8;i++){ctx.moveTo(ax+w*i/8,ay+4);ctx.lineTo(ax+w*i/8,by-4);}ctx.stroke();}else{ctx.fillStyle='#7c4a35';ctx.fillRect(ax+w*.55,ay+h*.5,w*.28,h*.26);ctx.fillStyle='rgba(243,194,43,.5)';ctx.fillRect(ax+w*.6,ay+h*.57,w*.08,h*.08);}}
    for(const t of this.trees)if(vis(t.x-60,t.y-60,120,120)){const k=1+t.h,x=mx+(t.x-mx)*k,y=my+(t.y-my)*k;ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.arc(t.x+4,t.y+6,t.r,0,TAU);ctx.fill();ctx.fillStyle='#2c5a3d';ctx.beginPath();ctx.arc(x,y,t.r,0,TAU);ctx.fill();ctx.fillStyle='#41784f';ctx.beginPath();ctx.arc(x-t.r*.25,y-t.r*.25,t.r*.62,0,TAU);ctx.fill();}
    ctx.restore();if(!this.lights){ctx.fillStyle='rgba(3,9,13,.42)';ctx.fillRect(0,0,W,H);}
    /* freccia fuori campo */
    const q=this.T||this.safe;const sx=q.x-cx,sy=q.y-cy;if(sx<30||sy<30||sx>W-30||sy>H-30){const a=Math.atan2(sy-H/2,sx-W/2),R=Math.min((W/2-70)/Math.max(.01,Math.abs(Math.cos(a))),(H/2-70)/Math.max(.01,Math.abs(Math.sin(a))));ctx.save();ctx.translate(W/2+Math.cos(a)*R,H/2+Math.sin(a)*R);ctx.rotate(a);ctx.fillStyle=this.T?PAL.yellow:PAL.green;ctx.beginPath();ctx.moveTo(22,0);ctx.lineTo(-12,-15);ctx.lineTo(-5,0);ctx.lineTo(-12,15);ctx.fill();ctx.restore();}
    drops(ctx,this.t,100,.2);vignette(ctx,.6);this.hud(ctx);},
  hud(ctx){
    const bar=(x,y,w,lab,v,col)=>{ctx.fillStyle='rgba(8,18,23,.86)';ctx.fillRect(x,y,w,52);ctx.fillStyle=PAL.bone;ctx.font='500 15px "Barlow"';ctx.textAlign='left';ctx.fillText(lab,x+12,y+21);ctx.fillStyle='#22343b';ctx.fillRect(x+12,y+30,w-24,11);ctx.fillStyle=col;ctx.fillRect(x+12,y+30,(w-24)*clamp(v,0,1),11);};
    const[b1,w1,b2,w2,b3]=TOUCH?[74,190,272,176,456]:[24,260,300,220,536];if(this.T){bar(b1,24,w1,tx('drive.hud.1'),this.sus,this.sus>.7?PAL.red:PAL.yellow);bar(b2,24,w2,this.d<200?tx('drive.hud.2'):this.d>640?tx('drive.hud.3'):tx('drive.hud.4'),1-clamp(this.d/900,0,1),this.d<200||this.d>640?PAL.red:PAL.green);}
    else{bar(b1,24,w1,tx('drive.hud.5'),this.hp/100,this.hp>35?PAL.green:PAL.red);bar(b2,24,w2,tx('comune.seminati'),this.free/6,PAL.green);ctx.fillStyle='rgba(8,18,23,.86)';ctx.fillRect(b3,24,TOUCH?90:130,52);ctx.fillStyle=PAL.bone;ctx.fillText(`${tx('drive.hud.7')} `+this.oilN,b3+14,TOUCH?55:46);if(!TOUCH){ctx.fillStyle=PAL.yellow;ctx.fillText(tx('drive.hud.8'),550,66);}}
    const s=190/this.xs[this.xs.length-1],x0=W-216,y0=26;ctx.fillStyle='rgba(8,18,23,.84)';ctx.fillRect(x0-8,y0-8,206,this.ys[this.ys.length-1]*s+16);ctx.strokeStyle='#4c666e';ctx.lineWidth=3;ctx.beginPath();for(const x of this.xs){ctx.moveTo(x0+x*s,y0);ctx.lineTo(x0+x*s,y0+this.ys[this.ys.length-1]*s);}for(const y of this.ys){ctx.moveTo(x0,y0+y*s);ctx.lineTo(x0+190,y0+y*s);}ctx.stroke();const dot=(o,c,r)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x0+o.x*s,y0+o.y*s,r,0,TAU);ctx.fill();};if(this.T)dot(this.T,PAL.yellow,5);if(this.safe)dot(this.safe,PAL.green,6);for(const c of this.pur)dot(c,PAL.red,4);dot(this.P,'#fff',4);
    ctx.textAlign='center';ctx.font='500 18px "Barlow"';for(const m of this.msg){const w=ctx.measureText(m.x).width+30;ctx.fillStyle='rgba(8,18,23,.88)';const y=TOUCH?107:H-87,x=TOUCH?74+w/2:W/2;ctx.fillRect(x-w/2,y-21,w,30);ctx.fillStyle=PAL.bone;ctx.fillText(m.x,x,y);}if(!TOUCH){ctx.font='500 15px "Barlow"';ctx.fillStyle='rgba(236,227,207,.85)';ctx.fillText(tx('drive.hud.9',this.lights?'accesi':'spenti'),W/2,H-34);}
    if(this.over){ctx.fillStyle=`rgba(6,13,17,${clamp(this.over,0,1)*.85})`;ctx.fillRect(0,0,W,H);ctx.fillStyle=this.end==='ok'?PAL.yellow:PAL.red;ctx.font='italic 700 60px "Bodoni Moda"';ctx.fillText({ok:this.T?tx('drive.hud.10'):tx('drive.hud.11'),scoperto:tx('comune.ti_ha_riconosciuto'),perso:tx('drive.hud.13'),preso:tx('drive.hud.14')}[this.end],W/2,H/2);}}
};
