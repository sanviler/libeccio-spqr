/* usa: finestre note */
/* coperture: un'identita' per caso, che aiuta un'attivita' e ne ostacola un'altra, e si brucia. Da Covert Operation
   coperture({voci:{giornalista:{n:'Giornalista',si:'foto',no:'infil',d:'descrizione',b:'come si brucia'}},
     attivita:{foto:'Appostamento',radio:'...',infil:'...',pedina:'...'},
     testi:{scegli,sotto,riga,bruciata,avviso,negozio,compra}, prezzo:250, ore:6, gratis:()=>false})
   si e no sono le chiavi di "tracce" e "ore" del core: foto, radio, infil, pedina. Senza bruciatura: meta' tracce e un'ora in meno; dal lato sbagliato un quarto di tracce e un'ora in piu' */
const Coperture={o:null,x:()=>C().ext.cop,
  effetto(per){if(!Coperture.o||!G||!G.cas)return 0;const q=Coperture.x();if(!q)return 0;const K=Coperture.o.voci[q.k];return K.no===per?-1:K.si===per&&!q.bruciata?1:0;},
  scegli(annulla,scarta){const{voci,attivita:A,testi:T}=Coperture.o;return scegli(`<h2>${T.scegli}</h2><p class="mute">${T.sotto}</p>`,Object.entries(voci).filter(([k])=>k!==scarta).map(([k,q])=>({t:q.n,v:k,s:`+ ${A[q.si]}, - ${A[q.no]}`,d:q.d})),{annulla});},
  async vesti(){C().ext.cop={k:await Coperture.scegli(false),bruciata:false};autosave();},
  brucia(){const q=Coperture.x();if(!q||q.bruciata)return false;const K=Coperture.o.voci[q.k];q.bruciata=true;addLog('allarme',`${K.n}: ${Coperture.o.testi.avviso}`);avvisa(Coperture.o.testi.avviso,K.b,{bad:true});return true;}};
function coperture(o){Coperture.o=o;const X=Coperture,T=o.testi;ORE.documenti=o.ore??6;
  modifica('tracce',(d,{per})=>{if(d<=0)return d;const f=X.effetto(per);return f>0?d*.5:f<0?d*1.25:d;});
  modifica('ore',(h,{azione})=>h-X.effetto(azione));
  quando('primaFascicolo',async()=>{await X.vesti();});
  const riprendi=resume;resume=async function(){if(!G||!G.cas)return;migrate();if(!C().over&&!X.x())await X.vesti();riprendi();};
  quando('imboscata',({ok})=>{if(!ok)X.brucia();});quando('cattura',()=>{X.brucia();});
  nota('citta',()=>{const q=X.x();return q?[{x:`${q.bruciata?T.bruciata:T.riga} ${o.voci[q.k].n}`,tinta:q.bruciata?'red':''}]:[];});
  aggiungi('negozio',()=>{if(S.scr==='ufficio'||!G.cas||C().over)return[];const q=X.x(),p=o.gratis&&o.gratis()?0:o.prezzo??250;
    return[{nome:T.negozio,testo:T.compra,etichetta:p?String(p):undefined,off:G.money<p,fai:async()=>{const k=await X.scegli(true,q&&!q.bruciata?q.k:null);if(!k)return;G.money-=p;C().ext.cop={k,bruciata:false};sfx('stamp');if(!await spend(ore('documenti')))render();return false;}}];});}
