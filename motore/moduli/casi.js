/* casi: strumenti sul caso in corso. Da Covert Operation
   giornoDelCaso()    giorno, da 0
   cittaDelGiorno()   una citta' del caso al giorno, un giro completo prima di ripetersi
   sposta(i, citta)   manda un membro in una citta' del caso tenendo coerenti i covi: se non c'e' posto, chi c'era fa cambio */
const giornoDelCaso=()=>Math.floor((C().t+8)/24);
function cittaDelGiorno(){const c=C(),giro=(new RNG(c.seed^0x51f1)).shuffle(c.cities);return giro[giornoDelCaso()%giro.length];}
function sposta(i,city){const c=C(),m=c.members[i];if(m.city===city){m.cityK=true;return;}const via=j=>{c.msgs=c.msgs.filter(q=>q.done||q.m!==j||q.k!=='citta');};
  const L=c.hide.map((h,j)=>j).filter(j=>c.hide[j].city===city),v=L.find(j=>c.hide[j].m<0),t=v===undefined?L[0]:v,o=m.hide,altro=c.hide[t].m;
  c.hide[t].m=i;c.hide[o].m=altro;if(altro>=0){const a=c.members[altro];a.hide=o;a.city=c.hide[o].city;a.cityK=false;via(altro);}m.hide=t;m.city=city;m.cityK=true;via(i);}
