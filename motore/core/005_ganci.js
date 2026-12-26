/* ==== GANCI: come un gioco si attacca al core. Vedi "COME FARE UN GIOCO" nello STATO ==== */
/* moduli del core che un gioco puo' spegnere in gioco.json con "moduli":{"rivale":false} */
let MODULI=Object.assign({dubbi:true,tracce:true,rivale:true,sorveglianza:true,interrogatorio:true,appostamento:true,vedetta:true,quadro:true,codice:true,testimoni:true},GIOCO.moduli);
let GANCI={};
let quando=(nome,fn)=>{(GANCI[nome]=GANCI[nome]||[]).push(fn);};
/* avvisa chi ascolta; restituisce le risposte */
let evento=(nome,dati)=>GANCI[nome]?GANCI[nome].map(f=>f(dati)):[];
/* come sopra ma aspetta finestre e scelte; true = il gioco ha preso il controllo, il core si ferma */
async function eventoAtteso(nome,dati){for(const f of GANCI[nome]||[])if(await f(dati)===true)return true;return false;}
/* un valore del core passa da qui e il gioco puo' cambiarlo */
let modifica=(nome,fn)=>quando('mod:'+nome,fn);
let mod=(nome,v,info={})=>{for(const f of GANCI['mod:'+nome]||[]){const r=f(v,info);if(r!==undefined)v=r;}return v;};
/* pezzi di interfaccia: HTML (barra, cifra) o elenchi (citta, negozio) */
let aggiungi=(nome,fn)=>quando('slot:'+nome,fn);
let slot=(nome,info)=>evento('slot:'+nome,info).filter(Boolean).join('');
let slotLista=(nome,info)=>evento('slot:'+nome,info).flat().filter(Boolean);
/* testi: tx(chiave,a,b) riempie {0} {1}; {capo} {rivale} {agenzia} vengono da "nomi" in gioco.json */
let tx=(k,...a)=>{const s=TESTI[k];if(s===undefined){console.error('testo mancante: '+k);return k;}return s.replace(/\{(\w+)\}/g,(m,i)=>/^\d$/.test(i)?a[i]:GIOCO.nomi[i]??m);};
