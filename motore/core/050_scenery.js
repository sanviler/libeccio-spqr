/* ==== FONDALI: titolo, mappa nautica, profili di citta' ==== */
let PAL=Object.assign({ink:'#0c1a21',deep:'#10262f',sea:'#163742',line:'#2f5a63',mute:'#7fa39f',bone:'#ece3cf',yellow:'#f3c22b',red:'#dc4a33',green:'#5fb08a'},GIOCO.colori);
let MARE=['#1d4450','#08151b'];
function drops(ctx,t,n=110,a=.16){if(!Opt.fx)return;ctx.strokeStyle=`rgba(200,225,230,${a})`;ctx.lineWidth=1;ctx.beginPath();for(let i=0;i<n;i++){const sp=700+(i*53%400),x=((i*97.3+t*-160)%1400+1400)%1400-60,y=(i*61.7+t*sp)%(H+60)-30;ctx.moveTo(x,y);ctx.lineTo(x-4,y+16);}ctx.stroke();}
function vignette(ctx,a=.6){const g=ctx.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,W*.68);g.addColorStop(0,'rgba(6,13,17,0)');g.addColorStop(1,`rgba(6,13,17,${a})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
function seaBand(ctx,y0,t,tint,lights){
  const g=ctx.createLinearGradient(0,y0,0,H);g.addColorStop(0,MARE[0]);g.addColorStop(1,MARE[1]);ctx.fillStyle=g;ctx.fillRect(0,y0,W,H-y0);
  for(const l of lights){ctx.fillStyle=l.c;for(let y=y0+3;y<H;y+=6){const k=(y-y0)/(H-y0);ctx.globalAlpha=(l.a||.4)*(1-k)*(0.55+.45*Math.sin(y*.7+t*2.1+l.x));const w=l.w*(1+k*2.2),x=l.x+Math.sin(y*.13+t*1.4)*(3+k*14);ctx.fillRect(x-w/2,y,w,2.4);}}
  ctx.globalAlpha=1;ctx.strokeStyle=tint||'rgba(190,220,220,.10)';ctx.lineWidth=1.2;for(let i=0;i<34;i++){const k=i/34,y=y0+6+k*k*(H-y0),x=((i*211+t*(8+k*30))%1500)-100,w=30+k*150;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+w/2,y-3-k*4,x+w,y);ctx.stroke();}
}
/* scena del titolo: faro, scogli, un'auto che aspetta */
function drawTitle(ctx,t){
  const g=ctx.createLinearGradient(0,0,0,430);g.addColorStop(0,'#0a161d');g.addColorStop(.6,'#1a3b46');g.addColorStop(1,'#c98a3a');ctx.fillStyle=g;ctx.fillRect(0,0,W,430);
  ctx.fillStyle='#f0d9a0';for(let i=0;i<70;i++){ctx.globalAlpha=.25+.35*Math.abs(Math.sin(t*.7+i));ctx.fillRect((i*173)%W,(i*67)%240,1.6,1.6);}ctx.globalAlpha=1;
  for(let i=0;i<7;i++){ctx.fillStyle=`rgba(9,22,29,${.25+i*.03})`;const x=((i*260+t*(5+i))%1700)-250;ctx.beginPath();ctx.ellipse(x,120+i*36,240,14+i*3,0,0,TAU);ctx.ellipse(x+90,108+i*36,130,16,0,0,TAU);ctx.fill();}
  ctx.fillStyle='#12262e';ctx.beginPath();ctx.moveTo(0,430);[[0,372],[90,350],[170,366],[260,335],[380,372],[470,390],[600,404],[760,430]].forEach(p=>ctx.lineTo(...p));ctx.fill();
  const lx=1010,ly=196;seaBand(ctx,428,t,null,[{x:lx,w:26,c:'#f3c22b',a:.6},{x:240,w:8,c:'#e8a14b'},{x:120,w:6,c:'#e8a14b'},{x:410,w:6,c:'#dc4a33'}]);
  ctx.fillStyle='#f0b04f';[[120,362],[136,366],[240,347],[252,352],[300,352],[330,362],[410,380]].forEach(([x,y],i)=>{if(Math.sin(t*.6+i*3)>-.85)ctx.fillRect(x,y,4,5);});
  /* fascio del faro */
  const a=t*.55;for(const s of[0,Math.PI]){const c=Math.cos(a+s),w=Math.abs(Math.sin(a+s));ctx.save();ctx.globalCompositeOperation='lighter';const L=1300*c,sp=60+w*230;const bg=ctx.createLinearGradient(lx,ly,lx+L,ly);bg.addColorStop(0,`rgba(255,214,110,${.55})`);bg.addColorStop(1,'rgba(255,214,110,0)');ctx.fillStyle=bg;ctx.beginPath();ctx.moveTo(lx,ly-5);ctx.lineTo(lx+L,ly-sp*.8);ctx.lineTo(lx+L,ly+sp*.6);ctx.lineTo(lx,ly+5);ctx.fill();ctx.restore();}
  /* scogliera e torre */
  ctx.fillStyle='#0a151a';ctx.beginPath();ctx.moveTo(780,470);[[850,440],[905,425],[930,400],[1085,398],[1130,420],[1190,415],[1280,380],[1280,500],[1215,492],[1140,508],[1060,494],[985,505],[910,488],[850,494],[800,480],[760,478]].forEach(p=>ctx.lineTo(...p));ctx.fill();
  const tg=ctx.createLinearGradient(980,0,1040,0);tg.addColorStop(0,'#e4d8bd');tg.addColorStop(.45,'#b59f7c');tg.addColorStop(1,'#33434a');ctx.fillStyle=tg;ctx.beginPath();ctx.moveTo(985,402);ctx.lineTo(994,216);ctx.lineTo(1026,216);ctx.lineTo(1036,402);ctx.fill();
  ctx.fillStyle='rgba(190,60,40,.85)';[[268,34],[338,34]].forEach(([y,h])=>{const k=(y-216)/186,k2=(y+h-216)/186;ctx.beginPath();ctx.moveTo(994-9*k,y);ctx.lineTo(1026+10*k,y);ctx.lineTo(1026+10*k2,y+h);ctx.lineTo(994-9*k2,y+h);ctx.fill();});
  ctx.fillStyle='#0d1b21';ctx.fillRect(985,210,50,7);ctx.fillRect(997,180,26,4);ctx.beginPath();ctx.moveTo(994,181);ctx.lineTo(1010,164);ctx.lineTo(1026,181);ctx.fill();ctx.fillStyle='#ffe7a0';ctx.fillRect(999,184,22,26);
  const gl=ctx.createRadialGradient(lx,ly,2,lx,ly,130);gl.addColorStop(0,'rgba(255,226,140,.95)');gl.addColorStop(1,'rgba(255,200,90,0)');ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.55+.45*Math.abs(Math.sin(a));ctx.fillStyle=gl;ctx.fillRect(lx-130,ly-130,260,260);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  /* figura con ombrello */
  ctx.fillStyle='#060d11';ctx.beginPath();ctx.arc(890,402,17,Math.PI,0);ctx.fill();ctx.fillRect(889,400,2,18);ctx.beginPath();ctx.arc(884,410,4.4,0,TAU);ctx.fill();ctx.beginPath();ctx.moveTo(878,416);ctx.lineTo(890,416);ctx.lineTo(894,442);ctx.lineTo(874,442);ctx.fill();
  drops(ctx,t);vignette(ctx,.75);
}
/* ---- mappa ---- */
let MAPV={x0:-12,x1:34.5,y0:29,y1:47.6};
let merc=la=>Math.log(Math.tan(Math.PI/4+la*Math.PI/360))*180/Math.PI;
let MX=lon=>(lon-MAPV.x0)/(MAPV.x1-MAPV.x0)*W,MY=lat=>H-(merc(lat)-merc(MAPV.y0))/(merc(MAPV.y1)-merc(MAPV.y0))*H;
let mapCache=null;
function buildMap(){
  const cv=document.createElement('canvas');cv.width=W*1.5;cv.height=H*1.5;const c=cv.getContext('2d');c.scale(1.5,1.5);
  const g=c.createRadialGradient(660,400,60,660,400,800);g.addColorStop(0,'#1c4753');g.addColorStop(1,'#0e2730');c.fillStyle=g;c.fillRect(0,0,W,H);
  const p=new Path2D();for(const[,a]of COAST){for(let i=0;i<a.length;i+=2){const x=MX(a[i]/100),y=MY(a[i+1]/100);i?p.lineTo(x,y):p.moveTo(x,y);}p.closePath();}
  /* linee batimetriche: bordi concentrici attorno alla costa */
  c.lineJoin='round';for(const[w,s]of[[46,'rgba(120,175,175,.05)'],[30,'rgba(120,175,175,.07)'],[16,'rgba(130,185,180,.10)']]){c.strokeStyle=s;c.lineWidth=w;c.stroke(p);}
  c.save();c.shadowColor='rgba(0,0,0,.55)';c.shadowBlur=14;c.shadowOffsetY=5;c.fillStyle='#d9cda9';c.fill(p,'evenodd');c.restore();
  c.save();c.clip(p,'evenodd');const lg=c.createLinearGradient(0,0,0,H);lg.addColorStop(0,'#5a6a5c');lg.addColorStop(.55,'#4b5a50');lg.addColorStop(1,'#6b6245');c.fillStyle=lg;c.fillRect(0,0,W,H);
  const r=new RNG(9);c.lineWidth=1;c.strokeStyle='rgba(236,227,207,.07)';for(let i=0;i<150;i++){const x=r.range(0,W),y=r.range(0,H),s=r.range(8,34);c.beginPath();for(let k=0;k<3;k++)c.ellipse(x,y,s+k*7,(s+k*7)*.55,r.range(-.2,.2),0,TAU);c.stroke();}c.restore();
  c.strokeStyle='#cbbd93';c.lineWidth=1.3;c.stroke(p);
  c.strokeStyle='rgba(236,227,207,.08)';c.lineWidth=1;for(let lo=-10;lo<=34;lo+=4){c.beginPath();c.moveTo(MX(lo),0);c.lineTo(MX(lo),H);c.stroke();}for(let la=30;la<48;la+=3){c.beginPath();c.moveTo(0,MY(la));c.lineTo(W,MY(la));c.stroke();}
  /* rosa dei venti con le linee di rombo */
  const rx=MX(19),ry=MY(34.6);c.strokeStyle='rgba(243,194,43,.10)';for(let i=0;i<32;i++){const a=i/32*TAU;c.beginPath();c.moveTo(rx,ry);c.lineTo(rx+Math.cos(a)*1400,ry+Math.sin(a)*1400);c.stroke();}
  for(let i=0;i<16;i++){const a=i/16*TAU-Math.PI/2,L=i%4===0?46:i%2===0?32:20,b=.2;c.fillStyle=i===10?PAL.yellow:'rgba(236,227,207,.6)';c.beginPath();c.moveTo(rx,ry);c.lineTo(rx+Math.cos(a-b)*L*.32,ry+Math.sin(a-b)*L*.32);c.lineTo(rx+Math.cos(a)*L,ry+Math.sin(a)*L);c.fill();c.globalAlpha=.55;c.beginPath();c.moveTo(rx,ry);c.lineTo(rx+Math.cos(a+b)*L*.32,ry+Math.sin(a+b)*L*.32);c.lineTo(rx+Math.cos(a)*L,ry+Math.sin(a)*L);c.fill();c.globalAlpha=1;}
  c.fillStyle='rgba(236,227,207,.30)';c.font='italic 500 21px "Bodoni Moda",serif';c.textAlign='center';const T=(s,lo,la,a=0,z=21)=>{c.save();c.translate(MX(lo),MY(la));c.rotate(a);c.font=`italic 500 ${z}px "Bodoni Moda",serif`;c.fillText(s,0,0);c.restore();};
  T(tx('scenery.buildMap.1'),11.9,39.9,.1,17);T(tx('scenery.buildMap.2'),18.6,37.6,0,17);T(tx('scenery.buildMap.3'),15.9,43.05,.62,15);T(tx('scenery.buildMap.4'),29,33.4,0,19);T(tx('scenery.buildMap.5'),-3,36.05,0,12);T(tx('scenery.buildMap.6'),-10.2,42.4,-1.2,16);T(tx('scenery.buildMap.7'),25.1,38.85,0,13);
  const v=c.createRadialGradient(640,360,300,640,360,860);v.addColorStop(0,'rgba(6,13,17,0)');v.addColorStop(1,'rgba(6,13,17,.7)');c.fillStyle=v;c.fillRect(0,0,W,H);mapCache=cv;
}
/* ---- profilo della citta' ---- */
let skyC={};
function buildSky(id){
  if(skyC[id])return skyC[id];const ct=CITIES[id],r=new RNG(hash(id)),lay=[];const lights=[];
  for(let L=0;L<3;L++){const cv=document.createElement('canvas');cv.width=W+80;cv.height=460;const c=cv.getContext('2d');const col=['#28434c','#182f38','#0c1b22'][L],base=[330,395,450][L];c.fillStyle=col;
    const win=(x,y,w,h)=>{for(let yy=y+9;yy<base-8;yy+=13)for(let xx=x+6;xx<x+w-7;xx+=11)if(r.chance([.12,.2,.24][L])){c.fillStyle=r.pick(['#f1bf5b','#e79a45','#ffdf94','#9fd0c6']);c.globalAlpha=[.35,.65,.9][L];c.fillRect(xx,yy,4,6);c.globalAlpha=1;if(L===2&&r.chance(.12))lights.push({x:xx-40,w:7,c:'#f1bf5b',a:.35});}c.fillStyle=col;};
    let x=-10;while(x<W+90){const w=r.range(38,98),kind=ct.sky;let hill=kind==='colli'?90*Math.sin(x/250+L)+40:kind==='medina'?80*Math.sin(x/420+L*1.4)+30:kind==='bastioni'?35:20*Math.sin(x/200+L);
      let h=r.range(50,130)+Math.max(0,hill)-(L*18);if(kind==='medina'||kind==='colli')h*=.85;const y=base-h;c.fillRect(x,y,w+1,h+60);
      const roll=r.next();
      if(kind==='cupole'&&roll<.22){c.beginPath();c.arc(x+w/2,y,w*.36,Math.PI,0);c.fill();c.fillRect(x+w/2-1.5,y-w*.36-16,3,18);if(roll<.1){c.fillRect(x+w+2,y-70,7,90);c.beginPath();c.moveTo(x+w,y-70);c.lineTo(x+w+5.5,y-94);c.lineTo(x+w+11,y-70);c.fill();}}
      else if(kind==='guglie'&&roll<.2)for(let i=0;i<3;i++){c.beginPath();c.moveTo(x+i*w/3,y+4);c.quadraticCurveTo(x+(i+.5)*w/3-3,y-50,x+(i+.5)*w/3,y-80-i%2*26);c.quadraticCurveTo(x+(i+.5)*w/3+3,y-50,x+(i+1)*w/3,y+4);c.fill();}
      else if(kind==='colli'&&roll<.6||roll>.86){c.beginPath();c.moveTo(x-3,y+1);c.lineTo(x+w/2,y-17);c.lineTo(x+w+3,y+1);c.fill();}
      else if(kind==='bastioni'){for(let i=0;i<w;i+=12)c.fillRect(x+i,y-7,7,8);}
      else if(roll<.3){c.fillRect(x+w*.6,y-22,2,22);c.fillRect(x+w*.6-7,y-20,16,1.5);c.fillRect(x+w*.6-5,y-14,12,1.5);}
      win(x,y,w,h);x+=w;}
    if(L===1&&(ct.sky==='porto'||ct.sky==='guglie'))for(let i=0;i<4;i++){const gx=120+i*310+r.range(-40,40);c.fillStyle='#132932';c.fillRect(gx,base-215,9,215);c.fillRect(gx+52,base-215,9,215);c.fillRect(gx-70,base-222,210,9);c.beginPath();c.moveTo(gx+26,base-262);c.lineTo(gx+10,base-222);c.lineTo(gx+48,base-222);c.fill();c.strokeStyle='#132932';c.lineWidth=2;c.beginPath();c.moveTo(gx-70,base-220);c.lineTo(gx+28,base-262);c.lineTo(gx+138,base-220);c.moveTo(gx-46,base-216);c.lineTo(gx-46,base-150);c.stroke();c.fillStyle='#dc4a33';c.fillRect(gx+25,base-266,4,4);}
    if(L===1&&(ct.sky==='faro')){c.fillStyle='#101f27';c.beginPath();c.moveTo(925,base);c.lineTo(936,base-235);c.lineTo(960,base-235);c.lineTo(971,base);c.fill();c.fillRect(930,base-240,36,6);c.fillStyle='#ffe19a';c.fillRect(940,base-258,16,18);lights.push({x:910,w:20,c:'#ffd97a',a:.55});}
    lay.push(cv);}
  return skyC[id]={lay,lights:lights.slice(0,26),hue:ct.hue};
}
function drawCity(ctx,id,t){
  const s=buildSky(id),px=(Input.mx/W-.5);const g=ctx.createLinearGradient(0,0,0,470);g.addColorStop(0,'#0a171e');g.addColorStop(.55,'#1b3a45');g.addColorStop(1,`hsl(${s.hue},58%,48%)`);ctx.fillStyle=g;ctx.fillRect(0,0,W,480);
  if(!COMPACT){ctx.fillStyle='rgba(240,226,190,.9)';ctx.beginPath();ctx.arc(610-px*8,150,26,0,TAU);ctx.fill();}for(let i=0;i<6;i++){ctx.fillStyle='rgba(10,24,31,.34)';const x=((i*310+t*(4+i*1.5))%1800)-300;ctx.beginPath();ctx.ellipse(x,90+i*34,260,12+i*2,0,0,TAU);ctx.fill();}
  s.lay.forEach((l,i)=>{ctx.drawImage(l,-40-px*(8+i*16),60+i*8);if(i<2){const m=ctx.createLinearGradient(0,300,0,480);m.addColorStop(0,`hsla(${s.hue},50%,45%,0)`);m.addColorStop(1,`hsla(${s.hue},50%,45%,.22)`);ctx.fillStyle=m;ctx.fillRect(0,300,W,190);}});
  ctx.fillStyle='#0a151a';ctx.fillRect(0,508,W,14);seaBand(ctx,518,t,null,s.lights);drops(ctx,t,80,.12);vignette(ctx,.7);
}
function drawDesk(ctx,t){const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,'#16323b');g.addColorStop(1,'#0c1a21');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.save();ctx.globalAlpha=.10;ctx.fillStyle=PAL.yellow;ctx.translate(Math.sin(t*.1)*10,0);for(let i=0;i<9;i++){ctx.beginPath();ctx.moveTo(760+i*4,60+i*62);ctx.lineTo(1300,-60+i*62);ctx.lineTo(1300,-26+i*62);ctx.lineTo(760+i*4,88+i*62);ctx.fill();}ctx.restore();vignette(ctx,.65);}
