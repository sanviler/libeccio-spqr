/* cimici: un congegno lasciato nel telefono di un covo passa indizi col tempo. Da Covert Operation
   GEAR.cimice va dichiarato in mondo.js (n, s, c, max, inizio, d), poi:
   cimici({attrezzo:'cimice',ogni:14,max:3,rischio:()=>.15,tracce:10,testi:{messa,indizio,persa,persaTesto}}) */
function cimici(o){const g=o.attrezzo||'cimice',ogni=o.ogni||14,max=o.max||3,T=o.testi,L=()=>C().ext.cimici=C().ext.cimici||[];
  quando('prova',({k,M})=>{const h=M.opt.covo;if(k!=='telefono'||h===undefined||!(G.gear[g]>0)||L().some(b=>b.h===h))return;G.gear[g]--;L().push({h,next:C().t+ogni,n:0});M.say(T.messa,4);addLog('covo',`${T.messa} ${C().hide[h].n}`);});
  quando('tempo',({tel})=>{const c=C();if(c.over)return;for(const b of L().slice())while(b.next<=c.t&&L().includes(b)){const H=c.hide[b.h],via=()=>{c.ext.cimici=L().filter(q=>q!==b);};b.next+=ogni;
    if(rnd()<(o.rischio?o.rischio():.15)){via();addTrace(o.tracce??10,g);tel.push({h:T.persa,x:`${T.persaTesto} ${H.n}`,bad:true});continue;}
    const m=H.m>=0&&free(c.members[H.m])?H.m:-1,q=m>=0?giveClue({only:m,boss:true})||giveClue({city:H.city}):giveClue({city:H.city,trust:false});b.n++;if(b.n>=max)via();
    if(q)tel.push({h:T.indizio,x:q.x+(q.dub?' '+tx('comune.da_verificare'):'')});}});}
