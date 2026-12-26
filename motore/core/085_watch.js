/* ==== APPOSTAMENTO: dal molo, col teleobiettivo. Riconosci il contatto dalla descrizione e fotografalo ==== */
let Watch={
  start(opt,cb){const r=this.r=new RNG(opt.seed);Object.assign(this,{cb,opt,t:0,over:0,end:null,left:88,low:false,eye:0,nextEye:MODULI.vedetta?r.range(7,10):1e9,got:0,film:7,sus:0,cd:0,flash:0,msg:tx('watch.start.1'),mt:6,x:W/2,y:H*.62,lx:null});
    const V=this.keys=['capelli','occhiali','segno','copricapo'],mk=()=>{const t={};for(const k of V)t[k]=r.pick(TRAITS[k].v);return t;},want=this.want=mk(),n=20+D().guard*2;this.pp=[];
    /* le comparse condividono due o tre tratti col contatto, mai tutti */
    for(let i=0;i<n;i++){let t=Object.assign({},want);if(i){const ch=r.shuffle(V).slice(0,r.int(1,2));for(const k of ch)t[k]=r.pick(TRAITS[k].v.filter(v=>v!==want[k]));}
      const g=r.chance(.5)?'f':'m',lane=i%3;this.pp.push({t,g,face:r.int(1,1e9),real:!i,lane,x:r.range(0,1),v:r.range(.018,.034)*(r.chance(.5)?1:-1),turn:r.range(2,7),back:false,ph:r.range(0,6),coat:r.pick(['#22323b','#3a2b2a','#2c3529','#40372a','#2a2a3d'])});}
    this.pp.sort((a,b)=>a.lane-b.lane);this.lastT=-9;buildSky(opt.city);Audio_.music('stealth');},
  /* posizione sullo schermo e altezza del busto */
  at(p){const s=1+p.lane*.16;return{x:-60+p.x*(W+120),y:H*(.6+p.lane*.105),s:s*H/720};},
  finish(e){if(this.over)return;this.over=.001;this.end=e;sfx(e==='ok'?'good':'bad');},
  say(x,t=2.4){this.msg=x;this.mt=t;},
  update(dt){const I=Input;this.t+=dt;if(this.over){this.over+=dt;if(this.over>1.5&&this.cb){const cb=this.cb;this.cb=null;Audio_.stopLoops();cb({ok:this.end==='ok',end:this.end,clean:this.sus<.3});}return;}
    this.left-=dt;this.mt-=dt;this.cd-=dt;this.flash=Math.max(0,this.flash-dt*4);
    const kx=(I.k('KeyD','ArrowRight')?1:0)-(I.k('KeyA','ArrowLeft')?1:0),ky=(I.k('KeyS','ArrowDown')?1:0)-(I.k('KeyW','ArrowUp')?1:0);
    if(kx||ky){this.x+=kx*420*dt;this.y+=ky*420*dt;}else if(TOUCH){if(I.down){if(this.lx!==null){this.x+=(I.mx-this.lx)*1.35;this.y+=(I.my-this.ly)*1.35;}this.lx=I.mx;this.ly=I.my;}else this.lx=null;}else if(this.lx!==I.mx||this.ly!==I.my){this.x=I.mx;this.y=I.my;this.lx=I.mx;this.ly=I.my;}
    this.x=clamp(this.x,0,W);this.y=clamp(this.y,H*.3,H);
    for(const p of this.pp){p.turn-=dt;if(p.turn<=0){p.turn=p.back?this.r.range(1.2,2.4):this.r.range(3.5,8);p.back=!p.back;if(this.r.chance(.3))p.v*=-1;}p.x+=p.v*dt*(p.back?.5:1);if(p.x>1){p.x=1;p.v=-Math.abs(p.v);}if(p.x<0){p.x=0;p.v=Math.abs(p.v);}}
    this.low=!!I.k('Space','KeyC');
    /* la vedetta: avviso, poi sguardo. eye>0 guarda, nextEye<1.1 si sta voltando */
    if(this.eye>0){this.eye-=dt;if(!this.low){this.sus+=dt*.36*D().see;if(this.mt<=0)this.say(tx('watch.update.1'),.6);if(this.sus>=1)return this.finish('scoperto');}if(this.eye<=0)this.nextEye=this.r.range(8,13);}
    else{const o=this.nextEye;this.nextEye-=dt;if(o>1.1&&this.nextEye<=1.1)sfx('huh');if(this.nextEye<=0)this.eye=this.r.range(2,3);}
    if((I.clicked||I.hit('Enter'))&&!this.low&&this.cd<=0&&this.film>0)this.shoot();
    if(this.left<=0)this.finish('tempo');else if(this.film<=0&&this.got<3&&!this.over)this.finish('rullino');},
  /* il soggetto piu' vicino al centro del mirino */
  aim(){let b=null,bd=46*H/720;for(const p of this.pp){const a=this.at(p),d=dist(this.x,this.y,a.x,a.y-46*a.s);if(d<bd){bd=d;b=p;}}return b;},
  shoot(){const p=this.aim();this.cd=.9;this.film--;this.flash=1;sfx('switch');sfx('type');
    if(!p){this.say(tx('watch.shoot.1'));return;}
    if(p.back){this.say(tx('watch.shoot.2'));return;}
    if(!p.real){this.sus+=.26*D().see;sfx('huh');this.say(tx('watch.shoot.3'));if(this.sus>=1)this.finish('scoperto');return;}
    if(this.t-this.lastT<4){this.say(tx('watch.shoot.4'));this.film++;return;}
    this.got++;this.lastT=this.t;sfx('take');p.v=-p.v*1.15;this.say(this.got<3?tx('watch.shoot.5',this.got):tx('watch.shoot.6'));if(this.got>=3)this.finish('ok');},
  scene(c,near){const s=buildSky(this.opt.city),k=W/1280,g=c.createLinearGradient(0,0,0,H*.62);g.addColorStop(0,'#0a171e');g.addColorStop(.6,'#1b3a45');g.addColorStop(1,`hsl(${s.hue},58%,46%)`);c.fillStyle=g;c.fillRect(0,0,W,H);
    s.lay.forEach((l,i)=>c.drawImage(l,-40*k,H*.56-(330+i*50)*k,l.width*k,l.height*k));
    const q=c.createLinearGradient(0,H*.52,0,H);q.addColorStop(0,'#4a4e4b');q.addColorStop(1,'#23292a');c.fillStyle=q;c.fillRect(0,H*.52,W,H*.48);c.fillStyle='rgba(0,0,0,.22)';for(let y=0;y<7;y++)c.fillRect(0,H*(.54+y*y*.0098),W,2);
    c.fillStyle='rgba(255,186,92,.16)';for(let i=0;i<5;i++){const x=W*(.1+i*.2);c.beginPath();c.ellipse(x,H*.7,W*.09,H*.12,0,0,TAU);c.fill();}
    for(let i=0;i<5;i++){const x=W*(.1+i*.2);c.fillStyle='#0b161b';c.fillRect(x-2,H*.25,4,H*.3);c.fillStyle='#ffdf94';c.beginPath();c.arc(x,H*.25,6,0,TAU);c.fill();}
    for(const p of this.pp){const a=this.at(p),z=a.s,b=Math.abs(Math.sin(this.t*5*Math.abs(p.v)*40+p.ph))*2;c.save();c.translate(a.x,a.y-b*z);c.scale(z,z);c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(0,70+b,22,5,0,0,TAU);c.fill();
      const st=Math.sin(this.t*5+p.ph)*6*(p.back?.4:1);c.strokeStyle='#0d1417';c.lineWidth=8;c.beginPath();c.moveTo(-5,34);c.lineTo(-5+st,68);c.moveTo(5,34);c.lineTo(5-st,68);c.stroke();
      c.fillStyle=p.coat;c.beginPath();c.moveTo(-19,-17);c.lineTo(19,-17);c.lineTo(23,46);c.lineTo(-23,46);c.fill();
      if(p.back){c.fillStyle={neri:'#1d1b22',castani:'#4d2f1f',biondi:'#c99a45',rossi:'#97381d',grigi:'#8b9094'}[p.t.capelli];c.beginPath();c.ellipse(0,-46,13,17,0,0,TAU);c.fill();if(p.t.copricapo!=='testa scoperta'){c.fillStyle=p.t.copricapo==='basco'?'#7d2b2b':'#4a4d45';c.beginPath();c.ellipse(0,-57,16,8,0,0,TAU);c.fill();}c.fillStyle=p.coat;c.fillRect(-16,-30,32,16);}
      else c.drawImage(portrait(p.t,p.g,p.face,200,true),-30,-80,60,72);c.restore();}},
  draw(ctx){const R=Math.min(H*.26,190),Z=2.3;
    ctx.save();this.scene(ctx);ctx.restore();ctx.fillStyle='rgba(5,13,17,.62)';ctx.fillRect(0,0,W,H);drops(ctx,this.t,70,.12);
    /* torretta della vedetta */
    const vx=W*.5,vy=H*.3,st=this.eye>0?2:this.nextEye<1.1?1:0,vz=MODULI.vedetta?H/720:0;ctx.save();ctx.translate(vx,vy);ctx.scale(vz||1e-6,vz||1e-6);ctx.fillStyle='#0b161b';ctx.fillRect(-34,-30,68,250);ctx.beginPath();ctx.moveTo(-44,-30);ctx.lineTo(0,-58);ctx.lineTo(44,-30);ctx.fill();ctx.fillStyle=['#7d6a35','#c79a35','#ffdf94'][st];ctx.fillRect(-24,-20,48,40);ctx.fillStyle='#10181c';ctx.beginPath();ctx.arc(st===2?0:st?-4:-9,-2,9,0,TAU);ctx.fill();ctx.fillRect(st===2?-13:st?-17:-22,6,26,14);
    if(st===2){ctx.fillStyle='#ff5a3c';ctx.beginPath();ctx.arc(-4,-3,3,0,TAU);ctx.arc(5,-3,3,0,TAU);ctx.fill();}ctx.restore();
    if(!this.low){
    ctx.save();ctx.beginPath();ctx.arc(this.x,this.y-R*.1,R,0,TAU);ctx.clip();ctx.translate(this.x,this.y-R*.1);ctx.scale(Z,Z);ctx.translate(-this.x,-this.y);this.scene(ctx);ctx.restore();
    if(this.flash>0){ctx.fillStyle=`rgba(255,250,230,${this.flash*.5})`;ctx.fillRect(0,0,W,H);}
    const y0=this.y-R*.1;ctx.strokeStyle='#0a1216';ctx.lineWidth=12;ctx.beginPath();ctx.arc(this.x,y0,R+5,0,TAU);ctx.stroke();ctx.strokeStyle='rgba(236,227,207,.55)';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(this.x,y0,R-6,0,TAU);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){ctx.moveTo(this.x+a*R*.86,y0+b*R*.86);ctx.lineTo(this.x+a*R*.62,y0+b*R*.62);}ctx.stroke();}
    vignette(ctx,.4);const x0=TOUCH?74:24;ctx.textAlign='left';ctx.fillStyle='rgba(8,18,23,.88)';ctx.fillRect(x0,20,330,84);ctx.fillStyle=PAL.mute;ctx.font='500 14px "Barlow"';ctx.fillText(tx('watch.draw.1'),x0+14,41);ctx.fillStyle=PAL.bone;ctx.font='500 18px "Barlow"';ctx.fillText(tx('watch.draw.2',this.want.capelli,this.want.occhiali),x0+14,65);ctx.fillText(`${this.want.segno}, ${this.want.copricapo}`,x0+14,90);
    const x1=W-250;ctx.fillStyle='rgba(8,18,23,.88)';ctx.fillRect(x1,20,226,84);ctx.fillStyle=PAL.bone;ctx.font='500 16px "Barlow"';ctx.fillText(tx('watch.draw.3',this.got),x1+14,43);ctx.fillText(tx('watch.draw.4',this.film),x1+14,66);ctx.fillStyle=this.left<15?PAL.red:PAL.bone;ctx.fillText(tx('watch.draw.5',Math.ceil(this.left)),x1+126,66);ctx.fillStyle='#22343b';ctx.fillRect(x1+14,80,198,10);ctx.fillStyle=PAL.red;ctx.fillRect(x1+14,80,198*clamp(this.sus,0,1),10);
    const gap=x1-x0-330,xm=gap>200?(x0+330+x1)/2:x1+134,ym=gap>200?20:108;ctx.textAlign='center';if(MODULI.vedetta){ctx.fillStyle=st===2?PAL.red:'rgba(8,18,23,.88)';ctx.fillRect(xm-92,ym,184,34);ctx.fillStyle=st===1?PAL.yellow:PAL.bone;ctx.font='500 16px "Barlow"';ctx.fillText(st===2?(this.low?tx('watch.draw.6'):tx('watch.draw.7')):st?tx('watch.draw.8'):tx('watch.draw.9'),xm,ym+22);}
    if(this.mt>0){ctx.font='500 17px "Barlow"';const w=ctx.measureText(this.msg).width+28,y=TOUCH?(gap>200?132:166):H-78,x=TOUCH?Math.max(x0+w/2,Math.min(W/2,W-w/2-10-(gap>200?0:216))):W/2;ctx.fillStyle='rgba(8,18,23,.88)';ctx.fillRect(x-w/2,y-20,w,29);ctx.fillStyle=PAL.yellow;ctx.fillText(this.msg,x,y);}
    if(!TOUCH){ctx.font='500 15px "Barlow"';ctx.fillStyle='rgba(236,227,207,.85)';ctx.fillText(tx('watch.draw.10'),W/2,H-30);}
    if(this.over){ctx.fillStyle=`rgba(6,13,17,${clamp(this.over,0,1)*.85})`;ctx.fillRect(0,0,W,H);ctx.fillStyle=this.end==='ok'?PAL.yellow:PAL.red;ctx.font='italic 700 56px "Bodoni Moda"';ctx.fillText({ok:tx('watch.draw.11'),tempo:tx('watch.draw.12'),rullino:tx('watch.draw.13'),scoperto:tx('watch.draw.14')}[this.end],W/2,H/2);}}
};
