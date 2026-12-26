/* ==== RITRATTI: volti vettoriali generati dai tratti, luce laterale da romanzo giallo ==== */
let PCACHE={};
function portrait(t,g,seed,size=160,bare=false){
  const key=[JSON.stringify(t),g,seed,size,bare].join();if(PCACHE[key])return PCACHE[key];
  const cv=document.createElement('canvas');cv.width=size;cv.height=size*1.2;const c=cv.getContext('2d');c.scale(size/100,size/100);
  const r=new RNG(seed),f=g==='f';
  const bgs=[['#c9a227','#8f6d12'],['#7c9a92','#3f5c59'],['#b86b4b','#6e3627'],['#8d93a8','#494f66'],['#a7a06b','#5f5b34']];const bg=r.pick(bgs);
  const gr=c.createLinearGradient(0,0,100,120);gr.addColorStop(0,bg[0]);gr.addColorStop(1,bg[1]);c.fillStyle=gr;if(!bare)c.fillRect(0,0,100,120);
  c.globalAlpha=.14;c.fillStyle='#0b1a22';if(!bare)for(let i=0;i<9;i++)c.fillRect(0,i*15-3,100,6);c.globalAlpha=1; /* persiane */
  const skin=r.pick([['#e8bd97','#b57f5d'],['#d9a67c','#9c6a48'],['#c08a5f','#83573a'],['#f0cfae','#c1916f'],['#9a6844','#66412a']]);
  const hc={neri:['#1d1b22','#3b3846'],castani:['#4d2f1f','#7a4e33'],biondi:['#c99a45','#ecca7d'],rossi:['#97381d','#cf6636'],grigi:['#8b9094','#c5c9ca']}[t.capelli];
  const fw=(f?21:23)+r.range(-2,2.5),fh=29+r.range(-2,3),cx=50,cy=54,jaw=f?.52:.7+r.range(-.08,.12),style=r.int(0,3);
  const coat=r.pick(['#22323b','#3a2b2a','#2c3529','#40372a','#2a2a3d']);
  /* capelli dietro */
  c.fillStyle=hc[0];if(f){c.beginPath();if(style===0)c.ellipse(cx,cy+6,fw+8,fh+14,0,0,TAU);else if(style===1)c.ellipse(cx,cy-2,fw+7,fh+4,0,0,TAU);else if(style===2){c.ellipse(cx,cy-6,fw+5,fh,0,0,TAU);c.ellipse(cx+13,cy-33,11,10,0,0,TAU);}else{c.ellipse(cx,cy-3,fw+9,fh+3,0,0,TAU);c.rect(cx-fw-7,cy,fw*2+14,20);}c.fill();}
  /* collo, spalle */
  c.fillStyle=skin[1];c.fillRect(cx-9,cy+20,18,24);
  c.fillStyle=coat;c.beginPath();c.moveTo(4,120);c.quadraticCurveTo(10,95,36,90);c.lineTo(50,104);c.lineTo(64,90);c.quadraticCurveTo(90,95,96,120);c.fill();
  c.fillStyle='rgba(255,255,255,.1)';c.beginPath();c.moveTo(36,90);c.lineTo(50,120);c.lineTo(34,112);c.lineTo(26,95);c.fill();c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.moveTo(64,90);c.lineTo(50,120);c.lineTo(68,112);c.lineTo(74,95);c.fill();
  if(!f){c.fillStyle='#e6dfcd';c.beginPath();c.moveTo(41,91);c.lineTo(50,104);c.lineTo(59,91);c.lineTo(50,97);c.fill();}
  /* volto */
  const face=()=>{c.beginPath();c.moveTo(cx-fw,cy-8);c.bezierCurveTo(cx-fw,cy-fh-6,cx+fw,cy-fh-6,cx+fw,cy-8);c.bezierCurveTo(cx+fw,cy+14,cx+fw*jaw,cy+fh,cx,cy+fh);c.bezierCurveTo(cx-fw*jaw,cy+fh,cx-fw,cy+14,cx-fw,cy-8);c.closePath();};
  c.fillStyle=skin[1];c.beginPath();c.ellipse(cx-fw,cy+1,4,7,0,0,TAU);c.ellipse(cx+fw,cy+1,4,7,0,0,TAU);c.fill();
  face();c.fillStyle=skin[0];c.fill();
  c.save();face();c.clip();c.fillStyle=skin[1];c.globalAlpha=.75;c.beginPath();c.moveTo(cx+3,cy-40);c.lineTo(cx+7,cy-8);c.lineTo(cx+12,cy+4);c.lineTo(cx+5,cy+9);c.lineTo(cx+8,cy+40);c.lineTo(90,cy+40);c.lineTo(90,cy-40);c.fill();c.globalAlpha=1;
  if(!f&&r.chance(.45)){c.fillStyle=hc[0];c.globalAlpha=.5;c.beginPath();c.ellipse(cx,cy+22,fw*.95,14,0,0,TAU);c.fill();c.globalAlpha=1;}c.restore();
  /* tatuaggio sul collo */
  if(t.segno==='tatuaggio'){c.strokeStyle='#1d4a52';c.lineWidth=1.7;c.beginPath();c.moveTo(cx-8,cy+40);c.bezierCurveTo(cx-1,cy+30,cx-9,cy+31,cx-3,cy+36);c.bezierCurveTo(cx+2,cy+41,cx+4,cy+31,cx+8,cy+34);c.stroke();c.beginPath();c.arc(cx-5,cy+35,1.6,0,TAU);c.fillStyle='#1d4a52';c.fill();}
  /* occhi */
  const ey=cy-1,ex=9.5+r.range(-.8,1),lid=r.range(.2,.55),iris=r.pick(['#3a2a1c','#3d5a4c','#3c5870','#5a4326']);
  for(const s of[-1,1]){const x=cx+s*ex;c.fillStyle='#f1e8da';c.beginPath();c.ellipse(x,ey,5,3,0,0,TAU);c.fill();c.fillStyle=iris;c.beginPath();c.arc(x+.6,ey,2.6,0,TAU);c.fill();c.fillStyle='#0d0d10';c.beginPath();c.arc(x+.6,ey,1.3,0,TAU);c.fill();c.fillStyle='#fff';c.fillRect(x-.6,ey-1.6,1,1);
    c.fillStyle=s<0?skin[0]:skin[1];c.beginPath();c.ellipse(x,ey-3.2,5.8,3*lid+1.2,0,0,TAU);c.fill();c.strokeStyle='#241712';c.lineWidth=f?1.5:.9;c.beginPath();c.moveTo(x-5.2,ey-.4);c.quadraticCurveTo(x,ey-3.3+lid,x+5.2,ey-.4);c.stroke();
    c.strokeStyle=hc[0];c.lineWidth=f?1.6:2.9;c.beginPath();const br=r.range(-1.2,1.6);c.moveTo(x-s*6,ey-7-br*.3);c.quadraticCurveTo(x,ey-10,x+s*6.5,ey-7.4+br);c.stroke();}
  /* naso e bocca */
  c.strokeStyle=skin[1];c.lineWidth=1.8;const nl=r.range(8,12);c.beginPath();c.moveTo(cx+1,ey+1);c.lineTo(cx+3.2,ey+nl);c.lineTo(cx-2.6,ey+nl+1);c.stroke();
  const my=cy+17+r.range(-1,1),mw=6+r.range(0,3),cur=r.range(-1.4,1.8);if(f){c.fillStyle='#a33a36';c.beginPath();c.moveTo(cx-mw,my);c.quadraticCurveTo(cx-2,my-3.4,cx,my-2);c.quadraticCurveTo(cx+2,my-3.4,cx+mw,my);c.quadraticCurveTo(cx,my+4.4,cx-mw,my);c.fill();}
  c.strokeStyle='#5d2c22';c.lineWidth=1.2;c.beginPath();c.moveTo(cx-mw,my);c.quadraticCurveTo(cx,my+cur,cx+mw,my);c.stroke();
  if(!f&&r.chance(.35)){c.fillStyle=hc[0];c.beginPath();c.moveTo(cx-10,my-2);c.quadraticCurveTo(cx,my-9,cx+10,my-2);c.quadraticCurveTo(cx,my-4,cx-10,my-2);c.fill();}
  /* segno */
  if(t.segno==='cicatrice'){c.strokeStyle='#8f3b32';c.lineWidth=1.8;c.beginPath();c.moveTo(cx-17,cy+3);c.lineTo(cx-10,cy+17);c.stroke();c.lineWidth=1;for(let i=1;i<4;i++){const x=cx-17+i*1.8,y=cy+3+i*3.5;c.beginPath();c.moveTo(x-2.4,y+1.2);c.lineTo(x+2.4,y-1.2);c.stroke();}}
  if(t.segno==='neo'){c.fillStyle='#2c1611';c.beginPath();c.arc(cx-12.5,cy+9,1.9,0,TAU);c.fill();}
  /* capelli davanti */
  c.fillStyle=hc[0];c.beginPath();const top=cy-fh-5;
  if(f){if(style%2){c.moveTo(cx-fw-3,cy+2);c.bezierCurveTo(cx-fw-6,top-6,cx+fw+6,top-6,cx+fw+3,cy+2);c.quadraticCurveTo(cx+fw-1,cy-19,cx+4,cy-20);c.quadraticCurveTo(cx-fw+3,cy-18,cx-fw-3,cy+2);}else{c.moveTo(cx-fw-3,cy+6);c.bezierCurveTo(cx-fw-7,top-7,cx+fw+7,top-7,cx+fw+3,cy+6);c.quadraticCurveTo(cx+fw+1,cy-15,cx-8,cy-23);c.quadraticCurveTo(cx-fw+1,cy-14,cx-fw-3,cy+6);}}
  else if(style===0){c.moveTo(cx-fw-1,cy-6);c.bezierCurveTo(cx-fw-3,top-4,cx+fw+3,top-4,cx+fw+1,cy-6);c.quadraticCurveTo(cx+fw-3,cy-20,cx,cy-19);c.quadraticCurveTo(cx-fw+3,cy-20,cx-fw-1,cy-6);}
  else if(style===1){c.moveTo(cx-fw-1,cy-4);c.bezierCurveTo(cx-fw-5,top-9,cx+fw+7,top-7,cx+fw+1,cy-4);c.quadraticCurveTo(cx+fw-1,cy-16,cx+12,cy-21);c.quadraticCurveTo(cx-6,cy-14,cx-fw+3,cy-19);c.closePath();}
  else if(style===2){c.moveTo(cx-fw-1,cy-3);c.quadraticCurveTo(cx-fw-4,cy-22,cx-fw+5,cy-23);c.lineTo(cx-fw+3,cy-10);c.closePath();c.moveTo(cx+fw+1,cy-3);c.quadraticCurveTo(cx+fw+4,cy-22,cx+fw-5,cy-23);c.lineTo(cx+fw-3,cy-10);c.closePath();}
  else{c.moveTo(cx-fw-1,cy-6);for(let i=0;i<=8;i++){const a=Math.PI+i/8*Math.PI;c.lineTo(cx+Math.cos(a)*(fw+4+(i%2)*3),cy-13+Math.sin(a)*(fh-10+(i%2)*4));}c.lineTo(cx+fw+1,cy-6);c.quadraticCurveTo(cx+fw-3,cy-19,cx,cy-18);c.quadraticCurveTo(cx-fw+3,cy-19,cx-fw-1,cy-6);}
  c.fill();c.save();c.clip();c.strokeStyle=hc[1];c.lineWidth=1.3;c.globalAlpha=.8;if(style!==2||f)for(let i=0;i<4;i++){c.beginPath();c.arc(cx-5,cy-10,fh-7+i*1.6,Math.PI*1.12+i*.05,Math.PI*1.42-i*.03);c.stroke();}c.globalAlpha=1;c.restore();
  /* copricapo */
  if(t.copricapo==='coppola'){c.fillStyle='#4a4d45';c.beginPath();c.moveTo(cx-fw-6,cy-16);c.bezierCurveTo(cx-fw-9,cy-fh-15,cx+fw+7,cy-fh-17,cx+fw+7,cy-17);c.quadraticCurveTo(cx,cy-25,cx-fw-6,cy-16);c.fill();c.fillStyle='#33362f';c.beginPath();c.moveTo(cx-fw-8,cy-15);c.quadraticCurveTo(cx-4,cy-28,cx+fw-3,cy-20);c.quadraticCurveTo(cx-4,cy-17,cx-fw-8,cy-15);c.fill();c.strokeStyle='#6a6d62';c.lineWidth=1;c.beginPath();c.moveTo(cx,cy-fh-11);c.quadraticCurveTo(cx-8,cy-fh+2,cx-9,cy-22);c.stroke();}
  if(t.copricapo==='basco'){c.fillStyle='#7d2b2b';c.beginPath();c.ellipse(cx+5,cy-fh+3,fw+9,11,-.16,0,TAU);c.fill();c.fillStyle='#5f1f20';c.beginPath();c.ellipse(cx,cy-fh+11,fw+1,4,-.1,0,TAU);c.fill();c.strokeStyle='#5f1f20';c.lineWidth=2.4;c.beginPath();c.moveTo(cx+8,cy-fh-7);c.lineTo(cx+10,cy-fh-12);c.stroke();}
  /* occhiali */
  if(t.occhiali[0]==='c'){c.strokeStyle='#14161b';c.lineWidth=2;const rd=r.chance(.5);for(const s of[-1,1]){const x=cx+s*ex;c.beginPath();if(rd)c.arc(x,ey,7.2,0,TAU);else c.roundRect(x-7.5,ey-5.6,15,11.5,3);c.fillStyle='rgba(200,230,235,.2)';c.fill();c.stroke();c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.moveTo(x-4,ey-4);c.lineTo(x-1,ey-4);c.lineTo(x-4.5,ey+3);c.fill();}c.beginPath();c.moveTo(cx-ex+7,ey-1);c.lineTo(cx+ex-7,ey-1);c.moveTo(cx-ex-7,ey-1);c.lineTo(cx-fw-2,ey-2);c.moveTo(cx+ex+7,ey-1);c.lineTo(cx+fw+2,ey-2);c.stroke();}
  if(!bare)c.globalAlpha=.08;if(!bare)for(let i=0;i<500;i++){c.fillStyle=i%2?'#000':'#fff';c.fillRect(r.next()*100,r.next()*120,.8,.8);}c.globalAlpha=1;
  return PCACHE[key]=cv;
}
let portraitURL=(p,s)=>{const cv=portrait(p.t,p.g,p.face,s);return cv._u||(cv._u=cv.toDataURL('image/jpeg',.86));};
let agentURL=(a,s=200)=>{const cv=portrait(a.look,a.g,hash(a.id),s);return cv._u||(cv._u=cv.toDataURL('image/jpeg',.88));};
