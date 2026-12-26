/* finestre: scelte grandi e notizie rimandate. Da Covert Operation e Arrrrr!!
   scegli(testa, [{t,s,d,v,off}], {annulla:true})  -> v della voce scelta, null con Annulla
   avvisa(titolo, testo, {bad, dopo})              -> notizia al prossimo scorrere del tempo; con dopo:true alla fine dell'azione */
async function scegli(testa,voci,{annulla=true}={}){const B=voci.map(q=>({t:q.t,v:q.v,off:q.off}));if(annulla)B.push({t:tx('comune.annulla'),c:'vis',v:null});
  const p=modal(`${testa}<div class="scelte">${voci.map((q,i)=>`<button class="act" data-j="${i}" ${q.off?'disabled':''}><b>${esc(q.t)}</b><span>${esc(q.s||'')}</span><small>${esc(q.d||'')}</small></button>`).join('')}</div>`,B,'scf'+(annulla?'':' sola'));
  MOD.querySelectorAll('.scelte .act').forEach(b=>b.onclick=()=>{sfx('ui');modalDone(+b.dataset.j);});return p;}
const codaAvvisi=()=>G.ext.coda=G.ext.coda||[];
function avvisa(h,x,{bad=false,dopo=false}={}){codaAvvisi().push({h,x,bad,dopo});}
quando('tempo',({tel})=>{if(C().over)return;const L=codaAvvisi();tel.push(...L.filter(q=>!q.dopo).map(({h,x,bad})=>({h,x,bad})));G.ext.coda=L.filter(q=>q.dopo);});
quando('dopo',async()=>{for(let q;(q=codaAvvisi().find(a=>a.dopo));){G.ext.coda=codaAvvisi().filter(a=>a!==q);sfx('take');await modal(`<h2>${esc(q.h)}</h2><p>${esc(q.x)}</p>`,[{t:tx('comune.avanti'),c:'pri'}],'tel'+(q.bad?' bad':''));}});
