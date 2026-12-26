/* ==== FONDALI: titolo, pianta di marmo, tredici quartieri di giorno e di notte, tavolo di lavoro ==== */
const sfuma=(c,x0,y0,x1,y1,L)=>{const g=c.createLinearGradient(x0,y0,x1,y1);L.forEach(([k,q])=>g.addColorStop(k,q));return g;};
function astro(c,x,y,r,col,alone){const g=c.createRadialGradient(x,y,r*.5,x,y,r*4);g.addColorStop(0,alone);g.addColorStop(1,alone.replace(/[\d.]+\)$/,'0)'));c.fillStyle=g;c.fillRect(x-r*4,y-r*4,r*8,r*8);c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();}
function nubi(c,t,n,y0,dy,col){c.fillStyle=col;for(let i=0;i<n;i++){const w=90+(i*73%130),x=((i*287+t*(3+i%4*1.6))%(W+600))-300,y=y0+(i*53%dy);c.beginPath();c.ellipse(x,y,w,8+i%3*4,0,0,TAU);c.ellipse(x+w*.3,y-9,w*.45,12,0,0,TAU);c.ellipse(x-w*.35,y-5,w*.35,8,0,0,TAU);c.fill();}}
function rondini(c,t,n,col,y0,dy){c.strokeStyle=col;c.lineWidth=2;c.lineCap='round';c.beginPath();for(let i=0;i<n;i++){const x=((i*311+t*(34+i*7))%(W+200))-100,y=y0+(i*67%dy)+Math.sin(t*1.3+i)*16,f=Math.sin(t*(9+i%3)+i)*5;c.moveTo(x-9,y-f);c.quadraticCurveTo(x-3,y-4,x,y);c.quadraticCurveTo(x+3,y-4,x+9,y-f);}c.stroke();}
/* acquedotto a due ordini */
function acquedotto(c,x,y,w,h,col,om){const n=Math.round(w/(h*.42)),u=w/n;c.fillStyle=col;c.fillRect(x,y-h,w,h);c.fillStyle=om;c.fillRect(x,y-h+h*.09,w,h*.025);c.fillRect(x,y-h*.46,w,h*.025);c.globalCompositeOperation='destination-out';for(let i=0;i<n;i++)for(const[b,a]of[[y+2,h*.40],[y-h*.50,h*.34]]){const X=x+(i+.5)*u,R=u*.34;c.beginPath();c.arc(X,b-a+R,R,Math.PI,0);c.lineTo(X+R,b);c.lineTo(X-R,b);c.fill();}c.globalCompositeOperation='source-over';}

let titoloC=null;
drawTitle=function(ctx,t){
  const st=stretto(),dx=st?-32:0;ctx.save();
  ctx.fillStyle=sfuma(ctx,0,0,0,520,[[0,'#2a0f1c'],[.42,'#7a2222'],[.78,'#cf5a32'],[1,'#f2b45a']]);ctx.fillRect(0,0,W,H);ctx.fillStyle='#ffe9c0';for(let i=0;i<50;i++){ctx.globalAlpha=.2+.4*Math.abs(Math.sin(t*.7+i));ctx.fillRect((i*173)%W,(i*67)%170,1.8,1.8);}ctx.globalAlpha=1;ctx.translate(dx,0);
  astro(ctx,905,300,96,'#ffd98a','rgba(255,196,96,.45)');ctx.fillStyle='rgba(230,120,60,.22)';for(let i=0;i<5;i++)ctx.fillRect(809,300+i*19,192,3+i*2);nubi(ctx,t,8,120,170,'rgba(70,16,28,.34)');nubi(ctx,t*1.4,6,200,130,'rgba(255,190,110,.20)');
  if(!titoloC){const k=titoloC=document.createElement('canvas');k.width=1700;k.height=720;const c=k.getContext('2d'),r=new RNG(753);c.translate(20,0);
    c.fillStyle='#7a2a2c';c.beginPath();c.moveTo(-20,560);for(let x=-20;x<1700;x+=20)c.lineTo(x,452-34*Math.sin(x*.0052+.6)-12*Math.sin(x*.017));c.lineTo(1700,560);c.fill();
    const L=document.createElement('canvas');L.width=1700;L.height=720;const q=L.getContext('2d');acquedotto(q,0,498,1700,110,'#5c1e25','#451419');c.drawImage(L,-20,0);
    /* il colle, le case, il tempio */
    c.fillStyle='#3f1319';c.beginPath();c.moveTo(420,620);c.bezierCurveTo(610,560,680,440,770,424);c.lineTo(1050,424);c.bezierCurveTo(1160,440,1250,540,1420,600);c.lineTo(1420,720);c.lineTo(420,720);c.fill();tempio(c,908,428,250,196,6,'#5e2024','#3a1016','#2c0c12','#ffb84f');
    for(const[x0,x1,b,s]of[[-20,560,560,1],[1120,1690,560,1],[560,1130,540,.6]])for(let x=x0;x<x1;){const w=r.range(40,74)*s,h=r.range(50,130)*s;insula(c,x,b+34*s,w,h,r.pick(['#4a171c','#421319','#531c20']),.3,r,'#300c12');x+=w+r.range(-2,8);}
    c.fillStyle='#240a0f';c.fillRect(-20,592,1700,140);
    for(const[x,h]of[[575,160],[640,120],[1130,190],[1240,150]])pino(c,x,600,h,'#2c0f14','#2c0f14');for(const[x,h]of[[1068,120],[1092,150],[700,110]])cipresso(c,x,596,h,'#2c0f14');
  }
  ctx.drawImage(titoloC,-20,0);rondini(ctx,t,7,'rgba(40,8,16,.8)',170,140);
  /* terrazza: greca, colonne, tre congiurati e una testimone */
  ctx.fillStyle='#e9d6b4';ctx.fillRect(-60,628,1500,20);ctx.fillStyle='#b98d63';ctx.fillRect(-60,646,1500,3);ctx.fillStyle='#8c2a1e';ctx.fillRect(-60,649,1500,71);greca(ctx,-60,664,1500,30,'#e8b95c');
  colonna(ctx,1236,630,62,690,'#efdcba','#a26d4e');if(!st)colonna(ctx,652,630,54,690,'#e6cda6','#93583f');
  const b=k=>Math.sin(t*1.1+k)*1.2,occhi=(x,y,s)=>{if(Math.sin(t*.9+x)>-.93){ctx.fillStyle='#ffce5a';ctx.fillRect(x-5*s,y,3.4*s,2.6*s);ctx.fillRect(x+2*s,y,3.4*s,2.6*s);}};
  for(const[x,s,q]of[[842,1.62,'#5a1a1c'],[1000,1.6,'#3a2a38']]){togato(ctx,x,632+b(x),s,{toga:q,cappuccio:mix(q,'#000000',.25)});occhi(x,632+b(x)-105*s,s);}togato(ctx,922,636,1.84,{toga:'#1f1318',cappuccio:'#120a0d'});occhi(922,636-105*1.84,1.84);
  /* sotto i mantelli brillano i pugnali */
  for(const[x,y,a]of[[872,520,.5],[966,516,-.5]]){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle='#e8e2d2';poli(ctx,[-3.4,0],[3.4,0],[0,-34]);ctx.fillStyle='#d9a441';ctx.fillRect(-9,0,18,4);ctx.fillStyle='#4a2416';ctx.fillRect(-2.6,4,5.2,13);ctx.restore();}
  const g=t%10,gr=g>8.2&&g<9.6?1:0;oca(ctx,1120,592,1.22,t,gr);if(gr){ctx.fillStyle='rgba(247,238,221,.96)';ctx.beginPath();ctx.roundRect(1052,482,96,34,4);ctx.moveTo(1128,514);ctx.lineTo(1142,530);ctx.lineTo(1112,514);ctx.fill();ctx.fillStyle='#8c2a1e';ctx.font='600 19px "Bodoni Moda"';ctx.textAlign='center';ctx.fillText('Quack?',1100,506);ctx.textAlign='left';}
  ctx.restore();if(!st){const q=ctx.createLinearGradient(0,0,660,0);q.addColorStop(0,'rgba(34,8,14,.72)');q.addColorStop(1,'rgba(34,8,14,0)');ctx.fillStyle=q;ctx.fillRect(0,0,660,H);}drops(ctx,t,70,.2);vignette(ctx,.55);
};

/* ---- pianta di Roma incisa nel marmo. lon e lat dei quartieri sono gia' pixel ---- */
MX=lon=>lon;MY=lat=>lat;cityDist=(a,b)=>dist(CITIES[a].lon,CITIES[a].lat,CITIES[b].lon,CITIES[b].lat)*1.2;
/* il corso del Tevere, usato anche per le barche */
const TEVERE=[[208,-20],[262,60],[222,132],[118,196],[104,262],[202,318],[318,352],[322,420],[286,470],[300,540],[352,590],[330,660],[256,740]];
function curva(c,P){c.beginPath();c.moveTo(...P[0]);for(let i=1;i<P.length-1;i++)c.quadraticCurveTo(P[i][0],P[i][1],(P[i][0]+P[i+1][0])/2,(P[i][1]+P[i+1][1])/2);c.lineTo(...P[P.length-1]);}
buildMap=function(){
  const cv=document.createElement('canvas');cv.width=W*1.5;cv.height=H*1.5;const c=cv.getContext('2d'),r=new RNG(753);c.scale(1.5,1.5);
  const g=c.createRadialGradient(620,340,80,640,360,820);g.addColorStop(0,'#f1e6d2');g.addColorStop(.7,'#e2d2b8');g.addColorStop(1,'#bfa583');c.fillStyle=g;c.fillRect(0,0,W,H);
  /* venature */
  for(let i=0;i<26;i++){let x=r.range(-100,W),y=r.range(0,H);c.strokeStyle=`rgba(${r.pick(['120,84,66','150,130,120','90,70,66'])},${r.range(.07,.2)})`;c.lineWidth=r.range(.6,2.8);c.beginPath();c.moveTo(x,y);for(let k=0;k<9;k++){x+=r.range(20,64);y+=r.range(-24,34);c.lineTo(x,y);}c.stroke();}
  /* isolati incisi: muri sottili come sulla pianta marmorea antica */
  const quartiere=(X,Y,n,ra)=>{for(let i=0;i<n;i++){const a=r.range(0,TAU),d=Math.sqrt(r.next())*ra,x=X+Math.cos(a)*d*1.35,y=Y+Math.sin(a)*d,w=r.range(16,38),h=r.range(12,28);c.save();c.translate(x,y);c.rotate(r.pick([-.3,.12,.12,.5]));c.strokeStyle='rgba(134,62,40,.42)';c.lineWidth=1;c.strokeRect(-w/2,-h/2,w,h);c.beginPath();const q=r.int(1,3);for(let k=1;k<=q;k++){c.moveTo(-w/2+k*w/(q+1),-h/2);c.lineTo(-w/2+k*w/(q+1),h/2-4);}c.moveTo(-w/2,0);c.lineTo(w/4,0);c.stroke();if(r.chance(.2)){c.fillStyle='rgba(134,62,40,.55)';for(let k=0;k<5;k++)c.fillRect(-w/2+3+k*(w-8)/4,h/2+2,1.8,1.8);}c.restore();}};
  for(const k in CITIES)quartiere(CITIES[k].lon,CITIES[k].lat,k==='campo'||k==='appia'?10:30,86);
  /* colli in rilievo */
  for(const k of['quirinale','esquilino','campidoglio','palatino','celio','aventino']){const X=CITIES[k].lon,Y=CITIES[k].lat+6;for(let i=0;i<34;i++){const a=i/34*TAU,R=1+.12*Math.sin(a*3+X);c.strokeStyle='rgba(120,70,44,.34)';c.lineWidth=1.6;c.beginPath();c.moveTo(X+Math.cos(a)*92*R,Y+Math.sin(a)*60*R);c.lineTo(X+Math.cos(a)*108*R,Y+Math.sin(a)*72*R);c.stroke();}}
  /* strade */
  const F=CITIES.foro,vie=[[[620,352],[540,250],[420,190],[300,120],[260,-10]],[[620,352],[760,300],[900,230],[1300,150]],[[620,352],[720,440],[860,520],[1050,620],[1290,740]],[[620,352],[500,400],[322,404],[165,432],[-10,470]],[[610,120],[640,220],[620,352]],[[478,622],[600,560],[735,578],[860,520]],[[890,446],[1060,440],[1290,400]]];
  for(const[w,q]of[[11,'rgba(150,104,72,.55)'],[7,'#efe3cc']]){c.strokeStyle=q;c.lineWidth=w;c.lineCap='round';for(const v of vie){curva(c,v);c.stroke();}}
  /* Tevere */
  c.lineJoin='round';for(const[w,q]of[[64,'rgba(90,60,44,.35)'],[56,'#4f8088'],[44,'#5f949b']]){c.strokeStyle=q;c.lineWidth=w;curva(c,TEVERE);c.stroke();}c.strokeStyle='rgba(235,248,240,.32)';c.lineWidth=1.6;for(const o of[-13,-4,6,14]){c.save();c.translate(o,o*.3);c.setLineDash([r.range(18,40),r.range(14,34)]);curva(c,TEVERE);c.stroke();c.restore();}
  /* isola a forma di nave e ponti */
  c.fillStyle='#e9dabd';c.strokeStyle='#8a4a30';c.lineWidth=1.6;c.beginPath();c.ellipse(322,392,11,30,-.12,0,TAU);c.fill();c.stroke();c.fillStyle='#8a4a30';c.fillRect(318,380,8,10);
  for(const[x,y,a]of[[322,404,.1],[318,540,.5],[230,120,-.7]]){c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#d8c3a0';c.fillRect(-40,-6,80,12);c.strokeStyle='#8a4a30';c.lineWidth=1.4;c.strokeRect(-40,-6,80,12);c.restore();}
  /* mura con porte */
  const M=[[210,330],[330,232],[470,80],[640,40],[860,60],[1080,140],[1110,330],[1030,480],[900,560],[800,660],[560,694],[400,650],[330,590]];for(const[w,q]of[[10,'rgba(90,40,26,.7)'],[6,'#c98b66']]){c.strokeStyle=q;c.lineWidth=w;c.lineJoin='round';c.beginPath();M.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke();}c.fillStyle='#a5532f';for(const[x,y]of M)c.fillRect(x-6,y-6,12,12);
  /* monumenti in miniatura */
  const mini=(x,y,w=34)=>{tempio(c,x,y,w,w*.86,4,'#f7ecd6','#b88f68','#b5462f','#7a2a1e');};mini(CITIES.campidoglio.lon-52,CITIES.campidoglio.lat-14,46);mini(F.lon+64,F.lat+2,36);mini(F.lon-66,F.lat+18,28);mini(CITIES.aventino.lon-60,CITIES.aventino.lat+2,30);mini(CITIES.quirinale.lon+66,CITIES.quirinale.lat+8,30);
  c.save();c.translate(CITIES.circo.lon-20,CITIES.circo.lat-46);c.rotate(-.16);c.fillStyle='#d9b27e';c.strokeStyle='#8a4a30';c.lineWidth=3;c.beginPath();c.roundRect(-92,-19,184,38,19);c.fill();c.stroke();c.strokeStyle='#b5462f';c.lineWidth=4;c.beginPath();c.moveTo(-62,0);c.lineTo(62,0);c.stroke();c.restore();
  c.save();c.strokeStyle='#8a4a30';c.lineWidth=2.4;c.beginPath();for(let x=1110;x<1290;x+=17)c.arc(x+8.5,262,7,Math.PI,0);c.stroke();c.beginPath();c.moveTo(1110,252);c.lineTo(1290,252);c.stroke();c.restore();
  for(let i=0;i<26;i++){const u=i/25,x=lerp(930,1250,u)+r.range(-24,24),y=lerp(548,712,u)+(i%2?-34:32)+r.range(-6,6);i%3?pino(c,x,y,r.range(26,38),'#6d8a4e','#7a5236'):cipresso(c,x,y,r.range(26,36),'#5a7a48');}for(let i=0;i<16;i++)pino(c,r.range(60,190),r.range(520,700),r.range(20,34),'#7f9a5c','#7a5236');
  /* iscrizione, scala, cornice */
  incisa(c,'ROMA',1144,134,52,'#9c2f22');c.font='600 15px "Bodoni Moda"';c.fillStyle='#7a4a34';c.fillText('AB VRBE CONDITA',1144,158);c.save();c.translate(158,250);c.rotate(-1.1);c.font='600 17px "Bodoni Moda"';c.fillStyle='#e9f4ee';c.restore();c.save();c.translate(255,505);c.rotate(1.35);c.restore();
  c.save();c.font='600 19px "Bodoni Moda"';c.fillStyle='rgba(240,250,244,.9)';c.textAlign='center';c.translate(296,508);c.rotate(1.42);c.fillText(tx('scenery.buildMap.1'),0,6);c.restore();
  /* fratture della lastra: la pianta antica e' arrivata a pezzi */
  for(const P of[[[430,-5],[446,70],[418,140],[450,232],[436,300]],[[1284,330],[1200,346],[1120,402],[1050,396]],[[660,725],[672,660],[640,612]]]){for(const[o,q,w]of[[0,'rgba(70,34,22,.6)',2.4],[2,'rgba(255,250,236,.8)',1.4]]){c.strokeStyle=q;c.lineWidth=w;c.beginPath();P.forEach(([x,y],i)=>i?c.lineTo(x+o,y+o):c.moveTo(x+o,y+o));c.stroke();}}
  c.fillStyle='#8c2a1e';c.fillRect(0,0,W,20);c.fillRect(0,H-20,W,20);c.fillRect(0,0,20,H);c.fillRect(W-20,0,20,H);greca(c,24,4,W-48,12,'#e8b95c',2);greca(c,24,H-16,W-48,12,'#e8b95c',2);
  const v=c.createRadialGradient(640,360,380,640,360,860);v.addColorStop(0,'rgba(70,24,10,0)');v.addColorStop(1,'rgba(70,24,10,.42)');c.fillStyle=v;c.fillRect(0,0,W,H);mapCache=cv;
};
/* lettiga vista di fianco: e' cosi' che ci si sposta a Roma con discrezione */
function lettiga(c,x,y,s,dir,t){c.save();c.translate(x,y);c.scale(s*dir,s);const b=Math.sin(t*9)*2;for(const X of[-46,46]){c.strokeStyle='#5a2c1c';c.lineWidth=5;c.beginPath();c.moveTo(X,-6);c.lineTo(X+Math.sin(t*9+X)*8,14);c.moveTo(X,-6);c.lineTo(X-Math.sin(t*9+X)*8,14);c.stroke();c.fillStyle='#e6cf9c';c.fillRect(X-7,-28,14,24);c.fillStyle='#b57a50';c.beginPath();c.arc(X,-35,6.5,0,TAU);c.fill();}c.translate(0,b);c.fillStyle='#5a2c1c';c.fillRect(-58,-20,116,4);c.fillStyle='#9c2f22';c.fillRect(-32,-46,64,32);c.fillStyle='#d9a441';c.beginPath();c.moveTo(-37,-46);c.quadraticCurveTo(0,-66,37,-46);c.fill();c.fillStyle='rgba(0,0,0,.2)';for(let i=-24;i<30;i+=12)c.fillRect(i,-46,3,32);c.restore();}
const scenaCore=paintAll;
paintAll=function(t){if(S.mission||!(S.flight||S.scr==='mappa'))return scenaCore(t);if(!mapCache)buildMap();const q=cv.width/W;
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.fillStyle='#2a1110';ctx.fillRect(0,0,cv.width,cv.height);
  if(COMPACT){const d=cv.width/View.w,v=View.map;ctx.setTransform(v.k*d,0,0,v.k*d,v.x*d,v.y*d);}else ctx.setTransform(q,0,0,q,0,0);ctx.drawImage(mapCache,0,0,W,H);
  /* barche sul Tevere */
  if(Opt.fx)for(let i=0;i<3;i++){const u=(t*.012+i*.33)%1*(TEVERE.length-2),k=Math.floor(u),a=TEVERE[k],b=TEVERE[k+1],e=TEVERE[k+2]||b,f=u-k,x0=(a[0]+b[0])/2,y0=(a[1]+b[1])/2,x1=(b[0]+e[0])/2,y1=(b[1]+e[1])/2,x=(1-f)*(1-f)*x0+2*f*(1-f)*b[0]+f*f*x1,y=(1-f)*(1-f)*y0+2*f*(1-f)*b[1]+f*f*y1;ctx.fillStyle='#5a2c1c';ctx.beginPath();ctx.ellipse(x,y,6,11,Math.atan2(y1-y0,x1-x0)-Math.PI/2,0,TAU);ctx.fill();ctx.fillStyle='#f3e6c8';ctx.fillRect(x-5,y-4,10,7);}
  evento('mappaDisegno',{ctx,t});
  if(S.flight){const f=S.flight,A=CITIES[f.a],B=CITIES[f.b],x0=A.lon,y0=A.lat,x1=B.lon,y1=B.lat,mx=(x0+x1)/2,my=(y0+y1)/2-dist(x0,y0,x1,y1)*.16,k=smooth(clamp((performance.now()-(f.s||(f.s=performance.now())))/1150,0,1)),P=u=>[(1-u)*(1-u)*x0+2*u*(1-u)*mx+u*u*x1,(1-u)*(1-u)*y0+2*u*(1-u)*my+u*u*y1];
    ctx.fillStyle='#9c2f22';for(let i=0;i<=26;i++)if(i/26<=k){const[x,y]=P(i/26);ctx.beginPath();ctx.ellipse(x+(i%2?3:-3),y,3.6,5.4,.3,0,TAU);ctx.fill();}const p=P(k);lettiga(ctx,p[0],p[1]-6,.8,x1<x0?-1:1,t);}
  else if(G){const c=C(),p=(t%2.4)/2.4;ctx.strokeStyle=`rgba(156,47,34,${1-p})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(CITIES[c.loc].lon,CITIES[c.loc].lat-12,10+p*34,0,TAU);ctx.stroke();}};

/* ---- quartieri. L'ora del gioco decide la luce: alba, giorno, tramonto, notte ---- */
const oraDelGiorno=()=>G&&G.cas?(C().t+8)%24:18;
const LUCI={alba:{alto:'#5a6f9c',medio:'#e59a83',basso:'#ffdca0',velo:'#8a5a6a',k:.24,acc:.25,sole:['#fff0c0','rgba(255,214,140,.5)',300]},giorno:{alto:'#3f86b8',medio:'#8fc2d0',basso:'#f6e8c4',velo:'#9ab2b8',k:.10,acc:0,sole:['#fffbe6','rgba(255,250,214,.5)',120]},sera:{alto:'#4a2348',medio:'#c4513f',basso:'#ffc266',velo:'#5e2438',k:.36,acc:.4,sole:['#ffd98a','rgba(255,190,90,.5)',330]},notte:{alto:'#0d1230',medio:'#26284f',basso:'#6a4a62',velo:'#14143a',k:.62,acc:.55,sole:['#f6eed6','rgba(220,220,255,.28)',130]}};
const luceOra=(h=oraDelGiorno())=>h<5||h>=21?'notte':h<8?'alba':h<17?'giorno':'sera';
buildSky=function(id){
  const mo=luceOra(),key=id+mo;if(skyC[key])return skyC[key];for(const k in skyC)if(Object.keys(skyC).length>3)delete skyC[k];
  const ct=CITIES[id],r=new RNG(hash(id)),Z=LUCI[mo],lay=[],T=(q,k)=>mix(q,Z.velo,Math.min(.92,Z.k*k+(k>1.2?.18:0)));
  for(let L=0;L<3;L++){const cv=document.createElement('canvas');cv.width=1360;cv.height=460;const c=cv.getContext('2d'),B=[330,395,450][L];
    if(L===0){/* colli lontani, acquedotto */
      c.fillStyle=T(ct.sky==='fiume'?'#8fa06a':'#a3a574',1.7);c.beginPath();c.moveTo(0,460);for(let x=0;x<=1360;x+=20)c.lineTo(x,B-46-30*Math.sin(x*.0057+ct.lon)-13*Math.sin(x*.019+ct.lat));c.lineTo(1360,460);c.fill();
      if(['strada','colle','campo'].includes(ct.sky)){const q=document.createElement('canvas');q.width=1360;q.height=460;acquedotto(q.getContext('2d'),0,B+14,1360,104,T('#d9ae82',1.4),T('#9a6e50',1.4));c.drawImage(q,0,0);}
      for(let x=0;x<1360;x+=r.range(24,60)){r.chance(.4)?cipresso(c,x,B+10,r.range(34,60),T('#55703f',1.6)):insula(c,x,B+24,r.range(26,46),r.range(26,60),T(r.pick(['#e2b98a','#d99a70','#e8cfa4']),1.6),Z.acc*.6,r,T(TEGOLA,1.6));}}
    else if(L===1){const muri=['#e8c594','#dd9c70','#efdcb4','#cf7f5a','#e3ae7e'],m=()=>T(r.pick(muri),.9),te=T(TEGOLA,.9),ch=T('#f6ead2',.7),om=T('#bf9a74',.8);
      const file=(x0,x1,h0,h1,s=1)=>{for(let x=x0;x<x1;){const w=r.range(48,86)*s;insula(c,x,B+22,w,r.range(h0,h1),m(),Z.acc,r,te);x+=w+r.range(-2,12);}};
      if(ct.sky==='templi'){file(-10,300,60,120);file(1040,1370,60,120);c.fillStyle=T('#d8b98a',.9);c.fillRect(280,B-26,780,60);tempio(c,520,B-24,250,196,6,ch,om,te,T('#5a2418',.7));tempio(c,806,B-24,176,146,4,ch,om,te,T('#5a2418',.7));for(const x of[360,662,936,1010])colonna(c,x,B-24,17,118,ch,om);for(const x of[360,936]){c.fillStyle=T('#d9a441',.6);c.beginPath();c.arc(x,B-150,8,0,TAU);c.fill();c.fillRect(x-5,B-145,10,18);}}
      else if(ct.sky==='colle'){c.fillStyle=T('#8f9a5c',.9);c.beginPath();c.moveTo(0,460);for(let x=0;x<=1360;x+=20)c.lineTo(x,B-10-54*Math.pow(Math.sin(x/1360*Math.PI),1.4)-6*Math.sin(x*.03));c.lineTo(1360,460);c.fill();for(const[x,w,h]of[[250,210,80],[560,270,104],[900,220,78]]){const y=B-28-34*Math.sin(x/1360*Math.PI);c.fillStyle=m();c.fillRect(x-w/2,y-h*.62,w,h*.62+30);c.fillStyle=te;poli(c,[x-w/2-8,y-h*.6],[x-w/2+16,y-h*.86],[x+w/2-16,y-h*.86],[x+w/2+8,y-h*.6]);c.fillStyle=T(ROSSO,.8);c.fillRect(x-w/2,y-h*.1,w,h*.1);for(let i=0;i<7;i++)colonna(c,x-w*.42+i*w*.14,y+2,11,h*.58,ch,om);c.fillStyle=Z.acc?'#ffcf73':T('#5a2418',.7);c.fillRect(x-10,y-h*.36,20,h*.37);}for(let i=0;i<15;i++){const x=r.range(0,1360);r.chance(.5)?cipresso(c,x,B-4,r.range(80,130),T('#4a6a3a',.8)):pino(c,x,B-4,r.range(80,130),T('#5d7a42',.8),T('#6b4630',.8));}}
      else if(ct.sky==='circo'){c.fillStyle=T('#e2bb88',.8);c.fillRect(120,B-128,1120,180);for(let p=0;p<2;p++)for(let i=0;i<22;i++){const x=134+i*50,y=B-104+p*62;c.fillStyle=p&&Z.acc?'#d98a3a':T('#6a3222',.8);c.beginPath();c.arc(x+18,y+14,14,Math.PI,0);c.rect(x+4,y+14,28,34);c.fill();}c.fillStyle=T('#f3dfba',.7);c.fillRect(112,B-134,1136,8);c.fillRect(112,B-58,1136,6);for(let i=0;i<13;i++){const x=150+i*88;c.fillStyle=T('#6a3a24',.7);c.fillRect(x,B-196,4,64);c.fillStyle=[['#c93a2a','#3f7fae','#f6ead2','#4f8f4a'][i%4]].map(q=>T(q,.5))[0];poli(c,[x+4,B-195],[x+44,B-186],[x+4,B-170]);}}
      else if(ct.sky==='fiume'){file(-10,1370,56,120);c.strokeStyle=T('#6a3f28',.7);c.lineWidth=7;for(const x of[250,760,1120]){c.beginPath();c.moveTo(x,B+20);c.lineTo(x+10,B-170);c.lineTo(x+120,B-196);c.moveTo(x+10,B-96);c.lineTo(x+62,B-182);c.stroke();c.lineWidth=2;c.beginPath();c.moveTo(x+118,B-196);c.lineTo(x+118,B-90);c.stroke();c.lineWidth=7;c.fillStyle=T('#b5643c',.6);c.beginPath();c.ellipse(x+118,B-74,10,18,0,0,TAU);c.fill();}c.fillStyle=T('#c98a5c',.8);c.beginPath();c.moveTo(420,B+30);c.quadraticCurveTo(560,B-150,700,B+30);c.fill();for(let i=0;i<120;i++){const u=r.next(),x=lerp(440,680,u),y=B+20-r.next()*110*Math.sin(u*Math.PI);c.fillStyle=T(r.pick(['#a5532f','#dba070','#8a4028']),.7);c.fillRect(x,y,r.range(5,11),3.4);}}
      else if(ct.sky==='strada'||ct.sky==='campo'){c.fillStyle=T(ct.sky==='campo'?'#a3b36a':'#b8a864',.8);c.beginPath();c.moveTo(0,460);for(let x=0;x<=1360;x+=30)c.lineTo(x,B-14-9*Math.sin(x*.011));c.lineTo(1360,460);c.fill();for(let i=0;i<9;i++){const x=70+i*150+r.range(-24,24),q=i%3;if(ct.sky==='campo'&&q===1){c.fillStyle=ch;c.fillRect(x-52,B-80,104,74);c.fillStyle=te;poli(c,[x-60,B-78],[x,B-106],[x+60,B-78]);for(let k=0;k<5;k++)colonna(c,x-42+k*21,B-6,9,72,ch,om);}else if(q===0){c.fillStyle=T('#cfa984',.8);c.beginPath();c.ellipse(x,B-64,44,17,0,Math.PI,0);c.rect(x-44,B-64,88,60);c.fill();c.fillStyle=T('#8a5f44',.8);for(let k=0;k<7;k++)c.fillRect(x-40+k*13,B-60,3,50);}else if(q===2){c.fillStyle=ch;c.fillRect(x-19,B-104,38,100);poli(c,[x-25,B-102],[x,B-124],[x+25,B-102]);c.fillStyle=T(ROSSO,.6);c.fillRect(x-11,B-88,22,30);}}for(let i=0;i<12;i++)pino(c,30+i*118+r.range(-20,20),B-4,r.range(130,220),T('#5d7a42',.7),T('#6b4630',.7));}
      else file(-10,1370,110,230);/* insule alte */}
    else{/* primo piano: portico, banchi, anfore, gente */
      c.fillStyle=T('#8a6a4e',.7);c.fillRect(0,B-34,1360,60);c.fillStyle=T('#e8cfa2',.5);c.fillRect(0,B-40,1360,8);for(let i=0;i<5;i++){const x=-10+i*330+r.range(-24,24);if(i===2)continue;c.fillStyle=T('#4a2018',.6);c.fillRect(x,B-124,150,90);for(let k=0;k<4;k++)colonna(c,x+k*50,B-36,13,96,T('#c9543c',.45),T('#7a2a20',.6));c.fillStyle=T(TEGOLA,.5);poli(c,[x-16,B-128],[x+4,B-152],[x+146,B-152],[x+166,B-128]);if(Z.acc)for(const k of[25,75,125]){c.fillStyle='rgba(255,196,96,.35)';c.beginPath();c.arc(x+k,B-96,18,0,TAU);c.fill();c.fillStyle='#ffd982';c.beginPath();c.arc(x+k,B-96,4,0,TAU);c.fill();}}
      for(let i=0;i<15;i++){const x=r.range(20,1340);if(r.chance(.5)){c.fillStyle=T('#a5532f',.5);c.beginPath();c.ellipse(x,B-56,8,17,0,0,TAU);c.fill();c.fillRect(x-3,B-80,6,12);}else togato(c,x,B-34,r.range(.44,.54),{toga:T(r.pick(['#f7eedd','#e6d2a4','#c9634a','#7a8a5a','#54808a']),.5),pelle:T('#c98f68',.4),striscia:r.chance(.3)?T('#8c2a3a',.4):0,volto:false});}}
    lay.push(cv);}
  return skyC[key]={lay,lights:[],hue:ct.hue,Z,mo};
};
/* cielo comune a quartieri e mercato */
function cielo(ctx,s,t,h,px=0){const Z=s.Z;ctx.fillStyle=sfuma(ctx,0,0,0,h,[[0,Z.alto],[.55,Z.medio],[1,Z.basso]]);ctx.fillRect(0,0,W,h+4);if(s.mo==='notte'){ctx.fillStyle='#fff3d6';for(let i=0;i<80;i++){ctx.globalAlpha=.25+.5*Math.abs(Math.sin(t*.8+i*1.7));ctx.fillRect((i*173.3)%W,(i*61.7)%(h*.6),1.8,1.8);}ctx.globalAlpha=1;}astro(ctx,(stretto()&&!S.mission?700:W*.42)-px*6,Z.sole[2]*h/480,s.mo==='giorno'?30:38,Z.sole[0],Z.sole[1]);nubi(ctx,t,6,h*.12,h*.36,s.mo==='giorno'?'rgba(255,255,250,.6)':s.mo==='notte'?'rgba(60,60,110,.35)':'rgba(255,214,170,.28)');}
drawCity=function(ctx,id,t){const s=buildSky(id),px=TOUCH?0:(Input.mx/W-.5),ho=530;
  cielo(ctx,s,t,480,px);if(s.mo!=='notte')rondini(ctx,t,5,'rgba(50,20,24,.6)',90,140);s.lay.forEach((l,i)=>ctx.drawImage(l,-40-px*(8+i*16),64+i*12));
  /* selciato in prospettiva, oppure il fiume */
  const ac=CITIES[id].sky==='fiume';ctx.fillStyle=sfuma(ctx,0,ho,0,H,ac?[[0,mix('#6d9aa0',s.Z.velo,s.Z.k)],[1,mix('#2f5a66',s.Z.velo,s.Z.k)]]:[[0,mix('#cdb08a',s.Z.velo,s.Z.k*.8)],[1,mix('#86664c',s.Z.velo,s.Z.k*.8)]]);ctx.fillRect(0,ho,W,H-ho);
  if(ac){MARE=[mix('#6d9aa0',s.Z.velo,s.Z.k),mix('#28505c',s.Z.velo,s.Z.k)];seaBand(ctx,ho,t,'rgba(240,250,240,.2)',s.mo==='giorno'?[]:[{x:W*.42,w:60,c:s.Z.sole[0],a:.5}]);
    /* il pontile, dove stanno i passanti */ctx.fillStyle=mix('#a5794e',s.Z.velo,s.Z.k*.8);ctx.fillRect(0,630,W,H-630);ctx.fillStyle=mix('#5e3a24',s.Z.velo,s.Z.k*.8);ctx.fillRect(0,642,W,3);for(let x=8;x<W;x+=46)ctx.fillRect(x,630,2.5,H-630);for(let x=60;x<W;x+=210){ctx.fillRect(x,606,16,30);ctx.fillRect(x-3,602,22,6);}}
  else{ctx.strokeStyle='rgba(60,26,16,.26)';ctx.lineWidth=2;ctx.beginPath();for(let i=0;i<8;i++){const y=ho+4+i*i*3.1;ctx.moveTo(0,y);ctx.lineTo(W,y);const y2=ho+4+(i+1)*(i+1)*3.1;for(let x=-14;x<=14;x++){const k=(x+(i%2)*.5)*W*.06;ctx.moveTo(W/2+k*(1+(y-ho)/90),y);ctx.lineTo(W/2+k*(1+(y2-ho)/90),y2);}}ctx.stroke();}
  /* un passante, un'oca, e il Sosia quando c'e' */
  const u=(t*.02+hash(id)%100/100)%1;togato(ctx,lerp(-60,W+60,u),668,.92,{toga:mix('#c9634a',s.Z.velo,s.Z.k*.6)});const x0=stretto()?566:240;oca(ctx,x0,652,1,t,t%7<.7?1:0);if(G&&G.cas&&rival()&&rival().city===id){togato(ctx,stretto()?760:520,650,.96,{toga:'#4a3a2e',cappuccio:'#33241c'});}
  if(s.mo==='notte'||s.mo==='sera'){for(const x of stretto()?[500,780]:[90,610]){const f=.85+.15*Math.sin(t*13+x),g=ctx.createRadialGradient(x,560,4,x,560,150*f);g.addColorStop(0,'rgba(255,190,90,.55)');g.addColorStop(1,'rgba(255,150,60,0)');ctx.fillStyle=g;ctx.fillRect(x-150,410,300,300);ctx.fillStyle='#2c1410';ctx.fillRect(x-4,572,8,90);poli(ctx,[x-17,566],[x+17,566],[x+8,584],[x-8,584]);ctx.fillStyle='#ffb347';ctx.beginPath();ctx.moveTo(x-12,566);ctx.quadraticCurveTo(x-9,546,x+Math.sin(t*9+x)*5,530-6*f);ctx.quadraticCurveTo(x+10,548,x+12,566);ctx.fill();ctx.fillStyle='#fff0b8';ctx.beginPath();ctx.ellipse(x,560,5,9,0,0,TAU);ctx.fill();}}
  drops(ctx,t,50,.14);vignette(ctx,.5);};
/* tavolo dell'Ufficio: parete dipinta, scaffale di papiri, acqua che riflette dal lucernario */
let tavoloC=null;
drawDesk=function(ctx,t){if(!tavoloC){const k=tavoloC=document.createElement('canvas');k.width=1280;k.height=720;const c=k.getContext('2d'),r=new RNG(12);c.fillStyle=sfuma(c,0,0,0,720,[[0,'#7d261d'],[1,'#4f1613']]);c.fillRect(0,0,1280,720);c.fillStyle='#241113';c.fillRect(0,560,1280,160);greca(c,0,520,1280,30,'#c98f45');c.fillStyle='#d9a441';c.fillRect(0,512,1280,3);c.fillRect(0,556,1280,3);
    for(let i=0;i<4;i++){const x=30+i*318;c.strokeStyle='#d9a441';c.lineWidth=2.4;c.strokeRect(x,40,266,440);c.strokeStyle='rgba(247,238,221,.35)';c.lineWidth=1;c.strokeRect(x+9,49,248,422);c.save();c.translate(x+133,250);c.globalAlpha=.55;if(i%2)oca(c,0,0,1.5,1);else{c.strokeStyle='#e8c878';c.lineWidth=2;for(let a=0;a<6;a++){c.beginPath();c.moveTo(0,70);c.quadraticCurveTo((a-2.5)*30,0,(a-2.5)*22,-70);c.stroke();c.fillStyle='#8fa85c';c.beginPath();c.ellipse((a-2.5)*22,-70,5,12,(a-2.5)*.2,0,TAU);c.fill();}}c.restore();}
    for(let i=0;i<900;i++){c.fillStyle=i%2?'rgba(20,4,2,.10)':'rgba(255,220,180,.06)';c.fillRect(r.range(0,1280),r.range(0,720),r.range(1,5),r.range(1,3));}}
  ctx.drawImage(tavoloC,0,0,W,H);if(Opt.fx){ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba(255,220,150,.07)';ctx.lineWidth=7;for(let i=0;i<9;i++){ctx.beginPath();for(let x=0;x<=W;x+=40)ctx.lineTo(x,H*(.1+i*.085)+Math.sin(x*.012+t*.7+i*1.4)*13+Math.sin(x*.031-t*.5+i)*7);ctx.stroke();}ctx.restore();}vignette(ctx,.75);};
