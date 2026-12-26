/* ==== SEGNI: una condizione del caso che cambia da sola col passare delle ore (auspici, meteo, umore della corte...) ====
   const seg=segni({id:'auspicio', dura:[18,30], elenco:{giove:{n,x,peso,annuncia}, ...}, titolo:'...'})
   seg.e('giove') vero se e' il segno di adesso; seg.ora() la voce {id,n,x,...}; seg.restano() ore; seg.testo(id) l'effetto a parole; seg.cambia(id,ore) lo impone il gioco.
   Con annuncia:true il cambio viene raccontato. Gli effetti li mette il gioco con modifica(...) e seg.e(...) */
function segni(o){const L=o.elenco,ids=Object.keys(L),D=o.dura||[18,30],q=()=>G&&G.cas&&G.cas.ext[o.id];
  const R={ora:()=>{const s=q();return s&&L[s.k]?Object.assign({id:s.k},L[s.k]):null;},e:k=>{const s=q();return !!s&&s.k===k;},testo:k=>L[k].e||L[k].x,restano:()=>{const s=q();return s?Math.max(0,s.fino-C().t):0;},
    cambia(k,h){const era=q()&&q().k;if(!k){const B=[];for(const i of ids)if(i!==era)for(let n=L[i].peso||1;n--;)B.push(i);k=rpick(B);}C().ext[o.id]={k,fino:C().t+(h||D[0]+Math.floor(rnd()*(D[1]-D[0]+1)))};evento('segno',{id:o.id,k,era});return R.ora();}};
  quando('caso',()=>{C().ext[o.id]=null;R.cambia();});quando('migra',()=>{if(G.cas&&!R.ora())R.cambia();});
  quando('tempo',({tel})=>{if(C().over||R.restano()>0)return;const s=R.cambia();if(s.annuncia)tel.push({h:(o.titolo?o.titolo+': ':'')+s.n,x:s.x,bad:!!s.male});});
  return R;}
