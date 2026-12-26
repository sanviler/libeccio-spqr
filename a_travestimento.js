/* ==== TRAVESTIMENTO: per qualche secondo guardie e testimoni non ti riconoscono ====
   Attrezzo per l'incursione. Non inganna chi ti insegue gia', ne' le telecamere, ne' chi ti sta addosso.
   travestimento({id:'toga', durata:10, vicino:1.2, attrezzo:{n,s,c,max,inizio,d,tasto}, suTi:'...', finito:'...', corri:'...'})
   Infil.trav = secondi rimasti: il gioco lo legge per vestire la figura del giocatore */
function travestimento(o){const V=o.vicino??1.2,T=o.durata??10;
  GEAR[o.id]=Object.assign({usa(M){M.trav=T;M.say(o.suTi,3);sfx('page');}},o.attrezzo);
  const vede=Infil.sees;Infil.sees=function(g,x,y,rng,fov){const P=this.P;if(this.trav>0&&x===P.x&&y===P.y&&g.st!=='caccia'&&!this.cams.includes(g)&&P.mode<2&&dist(g.x,g.y,x,y)>V)return 0;return vede.call(this,g,x,y,rng,fov);};
  quando('inizio',({tipo,M})=>{if(tipo==='infil')M.trav=0;});
  quando('passo',({tipo,M,dt})=>{if(tipo!=='infil'||M.over||!(M.trav>0))return;M.trav-=dt;if(M.P.mode===2&&!M._corri){M._corri=1;M.say(o.corri,2);}if(M.P.mode<2)M._corri=0;if(M.trav<=0){M.trav=0;M.say(o.finito,2.5);sfx('huh');}});
  quando('disegno',({tipo,M,ctx})=>{if(tipo!=='infil'||M.over||!(M.trav>0))return;const x=M.P.x*TS-M.cx,y=M.P.y*TS-M.cy;ctx.save();ctx.lineWidth=4;ctx.strokeStyle='rgba(20,8,8,.6)';ctx.beginPath();ctx.arc(x,y,24,0,TAU);ctx.stroke();ctx.strokeStyle=M.trav<2.5?PAL.red:PAL.bone;ctx.beginPath();ctx.arc(x,y,24,-Math.PI/2,-Math.PI/2+TAU*M.trav/T);ctx.stroke();ctx.restore();});}
