/* pezzi: un oggetto da comporre, i cui frammenti aprono qualcosa in una citta' del caso. Dalle mappe del tesoro di Arrrrr!!
   const mappa=pezzi({id:'mappa',n:3})
   mappa.trova()   aggiunge un pezzo. Risponde null se e' gia' completa, altrimenti {n, completa, citta}
   mappa.pronta()  null, oppure {citta, seed}   mappa.usa()  la consuma   mappa.n()  pezzi in mano */
function pezzi({id,n=3}){const x=()=>G.ext[id]=G.ext[id]||{n:0,pronta:null};
  quando('caso',()=>{const e=x();if(e.pronta&&!C().cities.includes(e.pronta.citta))e.pronta.citta=rpick(C().cities.filter(k=>k!==C().loc));});
  return{n:()=>x().n,pronta:()=>x().pronta,usa(){x().pronta=null;},
    trova(){const e=x();if(e.pronta)return null;e.n++;if(e.n<n)return{n:e.n,completa:false};e.n=0;e.pronta={citta:rpick(C().cities.filter(k=>k!==C().loc)),seed:Math.floor(rnd()*1e9)};return{n,completa:true,citta:e.pronta.citta};}};}
