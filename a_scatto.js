/* ==== SCATTO: una spinta breve durante la guida, con ricarica ====
   scatto({nome:'Frusta', tasto:'KeyQ', etichetta:'Frusta', dura:1.1, ricarica:5, spinta:1.34, sospetto:.06, suono:()=>{}, pronto:'...', attesa:'...'})
   Il tasto a dito ha classe "scatto": la posizione sta nel CSS del gioco. Drive.scT = tempo di spinta rimasto, Drive.scR = ricarica */
function scatto(o){const D=o.dura??1.1,R=o.ricarica??5,S=o.spinta??1.34,fis=Drive.phys;
  Drive.phys=function(q,thr,st,hb,dt,max,grip){const io=q===this.P&&this.scT>0;if(io&&!hb&&!Input.k('KeyS','ArrowDown')){q.vx+=Math.cos(q.a)*330*dt;q.vy+=Math.sin(q.a)*330*dt;thr=1;}return fis.call(this,q,thr,st,hb,dt,io?max*S:max,grip);};
  quando('inizio',({M})=>{if(M===Drive)M.scT=M.scR=0;});
  quando('passo',({M,dt})=>{if(M!==Drive||M.over)return;M.scT=Math.max(0,M.scT-dt);M.scR=Math.max(0,M.scR-dt);if(Input.hit(o.tasto)&&M.scR<=0){M.scT=D;M.scR=R;if(M.T&&M.d<420)M.sus=clamp(M.sus+(o.sospetto||0),0,.98);o.suono&&o.suono();}});
  quando('disegno',({M,ctx})=>{if(M!==Drive||M.over||TOUCH)return;ctx.save();ctx.fillStyle=PAL.deep;ctx.globalAlpha=.9;const x=M.T?536:690;ctx.fillRect(x,24,150,52);ctx.globalAlpha=1;ctx.textAlign='left';ctx.font='500 15px "Barlow"';ctx.fillStyle=PAL.bone;ctx.fillText(M.scR>0?o.attesa:o.pronto,x+12,45);ctx.fillStyle=PAL.line;ctx.fillRect(x+12,54,126,11);ctx.fillStyle=PAL.yellow;ctx.fillRect(x+12,54,126*(1-M.scR/R),11);ctx.textAlign='right';ctx.fillText(o.tasto.slice(-1),x+138,45);ctx.restore();});
  const tasti=touchUI;touchUI=function(){tasti();if(TC._m!==Drive||!TC._m)return;const b=document.createElement('button');b.className='tb scatto';b.dataset.k=o.tasto;b.textContent=o.etichetta||o.nome;TC.append(b);bindBtn(b);};
  const sync=touchSync;touchSync=function(){sync();if(S.mission!==Drive||TC._m!==Drive)return;const e=TC.querySelector('.scatto'),off=Drive.scR>0;if(e&&e.classList.contains('off')!==off)e.classList.toggle('off',off);};}
