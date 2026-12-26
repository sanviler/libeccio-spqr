/* note: righe del gioco nelle schermate del core. Da Covert Operation
   nota('citta',()=>[{x,tinta}])  sotto il nome della citta'; tinta: red, yel, grn
   nota('diario',()=>[{x}])       in cima al diario
   nota('mappa',()=>[{citta,x,tinta}])  accanto a una citta' della mappa. x puo' contenere HTML */
let nota=(dove,fn)=>quando('nota:'+dove,fn);
const noteDi=dove=>evento('nota:'+dove).flat().filter(Boolean);
{const citta=scrCity,diario=scrLog,mappa=scrMap;
scrCity=function(){citta();const h=$('.cityhd');if(h)h.insertAdjacentHTML('beforeend',noteDi('citta').map(q=>`<p class="nota ${q.tinta||''}">${q.x}</p>`).join(''));};
scrLog=function(){diario();const h=$('.diar h2');if(h)h.insertAdjacentHTML('afterend',noteDi('diario').map(q=>`<div class="clue ${q.tinta||''}">${q.x}</div>`).join(''));};
scrMap=function(){mappa();for(const q of noteDi('mappa')){const s=`<small class="${q.tinta||''}">${q.x}</small>`,a=UI.querySelector(`.mlist .act[data-k="${q.citta}"]`);if(a){a.insertAdjacentHTML('beforeend',s);continue;}
  const p=[...UI.querySelectorAll('.pin')].find(e=>e.childNodes[1]&&e.childNodes[1].textContent===CITIES[q.citta].n);if(p)p.insertAdjacentHTML('beforeend',s);}};}
