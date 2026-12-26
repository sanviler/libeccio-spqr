/* ==== TINTE E MATTONI GRAFICI ====
   Il core disegna i riquadri in blu notte: qui diventano rosso pompeiano scuro, senza toccare il core */
const TINTE={'rgba(8,18,23,.86)':'rgba(38,14,14,.88)','rgba(8,18,23,.88)':'rgba(38,14,14,.92)','rgba(8,18,23,.84)':'rgba(38,14,14,.82)','rgba(6,13,17,.9)':'rgba(38,14,14,.94)','rgba(6,13,17,.8)':'rgba(38,14,14,.85)',
 '#22343b':'#5c2a22','#4c666e':'#a5795a','#1a2b32':'#3a1a18','#3a525b':'#7a4a38','#8c7a48':'#e3b765','#070f13':'#120808','rgba(5,13,17,.62)':'rgba(60,24,12,.30)','#2f7f80':'#d8b25a','#e9dfc5':'#f3e6c8','#5fb08a':'#86b86a'};
for(const campo of['fillStyle','strokeStyle']){const d=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,campo);
 if(d&&d.set)Object.defineProperty(ctx,campo,{configurable:true,get(){return d.get.call(this);},set(v){d.set.call(this,typeof v==='string'&&TINTE[v]||v);}});}
/* il nome del covo in Cinzel uscirebbe dal riquadro: li' serve un carattere stretto */
{const d=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,'font');
 if(d&&d.set)Object.defineProperty(ctx,'font',{configurable:true,get(){return d.get.call(this);},set(v){d.set.call(this,v==='italic 600 21px "Bodoni Moda"'?'600 22px "Barlow Condensed"':v);}});}
const ROSSO='#9c2f22',ROSSO2='#6d1d18',AVORIO='#f7eedd',OCRA='#d9a441',NERO='#1c1011',TEGOLA='#b9563a';
/* telefono in verticale: si vede solo la fascia centrale del disegno, larga circa 330 */
const stretto=()=>COMPACT&&View.h>View.w;
vignette=function(ctx,a=.6){const g=ctx.createRadialGradient(W/2,H/2,H*.4,W/2,H/2,W*.7);g.addColorStop(0,'rgba(34,10,8,0)');g.addColorStop(1,`rgba(34,10,8,${a*.8})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);};
/* al posto della pioggia del core: pulviscolo nella luce */
drops=function(ctx,t,n=60,a=.16){if(!Opt.fx)return;ctx.save();ctx.fillStyle='#ffe9b8';for(let i=0;i<n*.4;i++){const x=((i*97.3+t*(9+i%7*4))%(W+60))-30,y=H*((i*.618+t*.006*(1+i%3))%1)+Math.sin(t*.9+i)*11;ctx.globalAlpha=a*1.5*(.3+.7*Math.abs(Math.sin(t*1.1+i*2)));ctx.fillRect(x,y,2,2);}ctx.restore();};

const poli=(c,...p)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();};
/* mescola due colori #rrggbb */
const mix=(a,b,k)=>{const p=s=>{const n=parseInt(s.slice(1),16);return[n>>16,n>>8&255,n&255];},A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(lerp(v,B[i],k)).toString(16).padStart(2,'0')).join('');};
/* greca: una fila di meandri lunga w e alta h */
function greca(c,x,y,w,h,col,sp=h*.16){const n=Math.max(1,Math.round(w/(h*1.25))),u=w/n;c.save();c.strokeStyle=col;c.lineWidth=sp;c.lineJoin='miter';c.beginPath();for(let i=0;i<n;i++){const X=x+i*u,q=u/5,r=h/4;c.moveTo(X,y+h);c.lineTo(X,y);c.lineTo(X+q*4,y);c.lineTo(X+q*4,y+r*3);c.lineTo(X+q*2,y+r*3);c.lineTo(X+q*2,y+r*1.7);}c.moveTo(x,y+h);c.lineTo(x+w,y+h);c.stroke();c.restore();}
/* colonna scanalata; y = base */
function colonna(c,x,y,w,h,ch='#f0e2c6',om='#b99c78'){const g=c.createLinearGradient(x-w/2,0,x+w/2,0);g.addColorStop(0,ch);g.addColorStop(.35,ch);g.addColorStop(1,om);c.fillStyle=g;poli(c,[x-w*.42,y-h+w*.5],[x+w*.42,y-h+w*.5],[x+w*.5,y-w*.3],[x-w*.5,y-w*.3]);c.fillStyle=om;c.globalAlpha*=.55;for(let i=1;i<5;i++){const u=i/5-.5;c.fillRect(x+u*w*.9,y-h+w*.55,Math.max(.7,w*.05),h-w*.9);}c.globalAlpha/=.55;
  c.fillStyle=ch;c.fillRect(x-w*.66,y-w*.3,w*1.32,w*.3);c.fillRect(x-w*.72,y-h,w*1.44,w*.24);c.fillRect(x-w*.56,y-h+w*.24,w*1.12,w*.28);c.fillStyle=om;c.fillRect(x-w*.66,y-w*.06,w*1.32,w*.06);}
/* tempio di fronte; x centro, y base */
function tempio(c,x,y,w,h,n=6,ch='#f0e2c6',om='#b99c78',tetto=TEGOLA,porta='#4a201a'){const g=h*.12,t=h*.27,ch2=h-g-t;c.fillStyle=om;for(let i=0;i<3;i++)c.fillRect(x-w/2-w*.05+i*w*.017,y-g*(i+1)/3,w*1.1-i*w*.034,g/3+.6);c.fillStyle=ch;for(let i=0;i<3;i++)c.fillRect(x-w/2-w*.05+i*w*.017,y-g*(i+1)/3,w*1.1-i*w*.034,g/9);
  c.fillStyle=mix(om.length===7?om:'#b99c78','#2a1010',.45);c.fillRect(x-w*.45,y-g-ch2,w*.9,ch2);c.fillStyle=porta;c.fillRect(x-w*.07,y-g-ch2*.78,w*.14,ch2*.78);
  for(let i=0;i<n;i++)colonna(c,x-w*.45+i*w*.9/(n-1),y-g,Math.min(w*.075,w/n*.5),ch2,ch,om);
  c.fillStyle=ch;c.fillRect(x-w*.52,y-g-ch2-t*.30,w*1.04,t*.32);c.fillStyle=om;c.fillRect(x-w*.52,y-g-ch2-t*.05,w*1.04,t*.06);c.fillStyle=tetto;poli(c,[x-w*.56,y-h+t*.72],[x,y-h],[x+w*.56,y-h+t*.72]);c.fillStyle=ch;poli(c,[x-w*.45,y-h+t*.68],[x,y-h+t*.14],[x+w*.45,y-h+t*.68]);c.fillStyle=mix(ROSSO,'#ffffff',.08);poli(c,[x-w*.36,y-h+t*.63],[x,y-h+t*.24],[x+w*.36,y-h+t*.63]);c.fillStyle=OCRA;c.beginPath();c.arc(x,y-h+t*.5,t*.09,0,TAU);c.arc(x,y-h-t*.02,t*.06,0,TAU);c.fill();}
/* casa popolare a piu' piani */
function insula(c,x,y,w,h,mu,luci,r,tetto=TEGOLA){c.fillStyle=mu;c.fillRect(x,y-h,w,h);c.fillStyle='rgba(60,20,10,.16)';c.fillRect(x+w*.72,y-h,w*.28,h);const pi=Math.max(1,Math.round(h/34)),n=Math.max(1,Math.round(w/24));
  for(let p=0;p<pi;p++){const Y=y-h+8+p*h/pi;if(p){c.fillStyle='rgba(60,20,10,.22)';c.fillRect(x,Y-7,w,2);}for(let i=0;i<n;i++){const X=x+(i+.5)*w/n;if(p===pi-1){c.fillStyle='#4a2018';c.beginPath();c.arc(X,Y+10,w/n*.3,Math.PI,0);c.rect(X-w/n*.3,Y+10,w/n*.6,y-Y-10);c.fill();continue;}if(r.chance(.14))continue;const acc=r.chance(luci);c.fillStyle=acc?'#ffcf73':'#5a2c20';c.fillRect(X-3.5,Y+3,7,12);if(r.chance(.16)){c.fillStyle='#6d3a22';c.fillRect(X-8,Y+15,16,3);c.fillStyle='#5d8a48';c.fillRect(X-7,Y+11,14,4);}}}
  c.fillStyle=tetto;poli(c,[x-5,y-h+2],[x+6,y-h-11],[x+w-6,y-h-11],[x+w+5,y-h+2]);c.fillStyle='rgba(50,10,5,.25)';for(let i=x;i<x+w;i+=6)c.fillRect(i,y-h-9,1.4,10);}
/* pino domestico, con la chioma a ombrello */
function pino(c,x,y,h,col='#3f5d36',tr='#5b3826',t=0){const s=Math.sin(t*.5+x)*h*.008;c.strokeStyle=tr;c.lineCap='round';c.lineWidth=h*.045;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+h*.03,y-h*.4,x+s,y-h*.72);c.stroke();c.lineWidth=h*.022;c.beginPath();c.moveTo(x+h*.015,y-h*.52);c.lineTo(x-h*.17,y-h*.76);c.moveTo(x+h*.012,y-h*.58);c.lineTo(x+h*.2,y-h*.78);c.stroke();
  c.fillStyle=col;c.beginPath();for(const[a,b,r]of[[-.24,-.79,.13],[-.08,-.84,.17],[.1,-.85,.17],[.26,-.80,.12]])c.ellipse(x+a*h+s,y+b*h,r*h,r*h*.52,0,0,TAU);c.fill();c.fillStyle='rgba(255,236,160,.16)';c.beginPath();c.ellipse(x-h*.08+s,y-h*.88,h*.2,h*.045,0,0,TAU);c.fill();}
function cipresso(c,x,y,h,col='#33502f'){c.fillStyle='#4a2c1e';c.fillRect(x-h*.02,y-h*.1,h*.04,h*.1);c.fillStyle=col;c.beginPath();c.moveTo(x,y-h);c.bezierCurveTo(x+h*.13,y-h*.6,x+h*.13,y-h*.1,x,y-h*.05);c.bezierCurveTo(x-h*.13,y-h*.1,x-h*.13,y-h*.6,x,y-h);c.fill();c.fillStyle='rgba(255,236,160,.12)';c.beginPath();c.ellipse(x-h*.035,y-h*.45,h*.025,h*.3,0,0,TAU);c.fill();}
/* oca sacra di profilo, becco verso destra. grida 0..1 */
function oca(c,x,y,s,t=0,grida=0){c.save();c.translate(x,y);c.scale(s,s);const m=Math.sin(t*2)*1.2;c.strokeStyle='#e07a2c';c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(-3,20);c.lineTo(-3,31);c.lineTo(4,31);c.moveTo(7,20);c.lineTo(7,31);c.lineTo(14,31);c.stroke();
  c.fillStyle='#fbf6ea';c.beginPath();c.moveTo(-34,-2);c.quadraticCurveTo(-26,24,2,24);c.quadraticCurveTo(26,22,22,2);c.quadraticCurveTo(10,-8,-10,-2);c.quadraticCurveTo(-22,2,-34,-2);c.fill();c.fillStyle='#d9cdb8';c.beginPath();c.moveTo(-24,3);c.quadraticCurveTo(-6,-3,10,7);c.quadraticCurveTo(-6,18,-24,3);c.fill();
  c.strokeStyle='#fbf6ea';c.lineWidth=10;c.beginPath();c.moveTo(15,6);c.quadraticCurveTo(29,-12,18+grida*5,-32+m);c.stroke();c.translate(18+grida*6,-36+m);c.rotate(-grida*.22);c.fillStyle='#fbf6ea';c.beginPath();c.ellipse(2,0,9.5,7.6,0,0,TAU);c.fill();c.fillStyle='#e8842c';poli(c,[9,-4],[25,-1-grida*4],[9,1]);poli(c,[9,2],[22,3+grida*5],[9,5]);c.fillStyle=NERO;c.beginPath();if(t%5>4.85)c.rect(2,-3,4,1.4);else c.arc(4,-2,1.8,0,TAU);c.fill();c.strokeStyle=NERO;c.lineWidth=1.6;c.beginPath();c.moveTo(0,-7);c.lineTo(7,-4.6);c.stroke();c.restore();}
/* figura in toga, di fronte; y = piedi. o: toga, striscia, pelle, cappuccio, braccio (0..1 alzato), alloro, pelo */
function togato(c,x,y,s,o={}){c.save();c.translate(x,y);c.scale(s,s);const T=o.toga||AVORIO,P=o.pelle||'#c98f68',b=o.braccio||0,om=mix(T.length===7?T:AVORIO,'#5a2a20',.32);
  c.fillStyle='rgba(30,8,6,.28)';c.beginPath();c.ellipse(3,1,25,5,0,0,TAU);c.fill();c.fillStyle='#5a2c1c';c.fillRect(-11,-6,8,6);c.fillRect(4,-6,8,6);
  if(b>0){c.strokeStyle=P;c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(15,-76);c.lineTo(24+b*8,-80-b*32);c.stroke();}
  c.fillStyle=T;c.beginPath();c.moveTo(-15,-84);c.quadraticCurveTo(-26,-60,-21,-6);c.lineTo(20,-6);c.quadraticCurveTo(26,-58,16,-84);c.quadraticCurveTo(0,-92,-15,-84);c.fill();
  c.fillStyle=om;c.beginPath();c.moveTo(16,-82);c.quadraticCurveTo(4,-52,-22,-40);c.lineTo(-21,-30);c.quadraticCurveTo(10,-42,21,-70);c.fill();c.strokeStyle=om;c.lineWidth=1.6;c.beginPath();for(const u of[-12,-4,5,13]){c.moveTo(u,-34);c.quadraticCurveTo(u-3,-18,u-1,-7);}c.stroke();if(o.striscia){c.strokeStyle=o.striscia;c.lineWidth=3.6;c.beginPath();c.moveTo(17,-83);c.quadraticCurveTo(3,-54,-22,-42);c.stroke();c.fillStyle=o.striscia;c.fillRect(-20.6,-11,40.6,3.4);}
  c.fillStyle=P;c.fillRect(-4.5,-95,9,13);c.beginPath();c.ellipse(0,-102,10,12,0,0,TAU);c.fill();if(o.cappuccio){c.fillStyle=o.cappuccio;c.beginPath();c.moveTo(-17,-80);c.quadraticCurveTo(-18,-120,0,-121);c.quadraticCurveTo(18,-120,17,-80);c.quadraticCurveTo(9,-88,8.5,-103);c.quadraticCurveTo(0,-114,-8.5,-103);c.quadraticCurveTo(-9,-88,-17,-80);c.fill();c.fillStyle='rgba(20,4,4,.55)';c.beginPath();c.ellipse(0,-102,8.4,10.5,0,0,TAU);c.fill();}
  else{c.fillStyle=o.pelo||'#4d2f1f';c.beginPath();c.arc(0,-105,10.6,Math.PI*.96,Math.PI*2.04);c.quadraticCurveTo(0,-111,-10.5,-104);c.fill();if(o.volto!==false){c.fillStyle=NERO;c.fillRect(-5,-103,2.4,2.4);c.fillRect(3,-103,2.4,2.4);c.strokeStyle='#7a3a2a';c.lineWidth=1.6;c.beginPath();c.moveTo(-3,-95+(o.umore<0?1.2:0));c.quadraticCurveTo(0,-95+(o.umore||0)*2.6,3.4,-95+(o.umore<0?1.2:0));c.stroke();}if(o.alloro){c.strokeStyle='#5f8a3e';c.lineWidth=3.4;c.beginPath();c.arc(0,-104,11,Math.PI*1.06,Math.PI*1.94);c.stroke();}}
  c.restore();}
/* SPQR inciso */
function incisa(c,s,x,y,z,col,ombra='rgba(255,255,255,.45)'){c.textAlign='center';c.font=`600 ${z}px "Bodoni Moda",serif`;c.fillStyle=ombra;c.fillText(s,x+z*.02,y+z*.035);c.fillStyle=col;c.fillText(s,x,y);}
