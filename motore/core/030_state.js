/* ==== STATO: carriera, generazione dei casi, indizi, tempo ==== */
let cityDist=(a,b)=>{const A=CITIES[a],B=CITIES[b],r=Math.PI/180,x=(B.lon-A.lon)*r*Math.cos((A.lat+B.lat)/2*r),y=(B.lat-A.lat)*r;return Math.hypot(x,y)*6371;};
let travelHours=(a,b)=>a===b?0:mod('viaggio',Math.round(2+cityDist(a,b)/420)+(G&&G.cas&&Math.max(watchLv(a),watchLv(b))>=2?3:0),{da:a,a:b});
let TKEYS=Object.keys(TRAITS);
let rArt=(R,up)=>{const a=/^[AEIOU]/.test(R.n)?'l’':R.f?`${tx('state.rArt.1')} `:`${tx('state.rArt.2')} `;return(up?a[0].toUpperCase()+a.slice(1):a)+R.n;};
let aCity=c=>CITIES[c].a||'a '+CITIES[c].n;
let G=null; /* carriera corrente */
let C=()=>G.cas, D=()=>DIFF[G.diff], BOSS=()=>C().members.length-1;
let pad=n=>String(n).padStart(2,'0');
let clock=t=>tx('state.clock.1',Math.floor((t+8)/24)+1,pad((t+8)%24));
function newCareer(agentId,diff,mode){
  const a=AGENTS.find(x=>x.id===agentId);
  G={v:3,agent:a.id,diff,mode,sk:Object.assign({},a.sk),rep:50,pts:0,money:900,hp:100,idx:0,score:0,
    gear:Object.fromEntries(Object.keys(GEAR).map(k=>[k,k==='dardi'?5+a.sk.ombra:GEAR[k].inizio||0])),ext:{},stats:{arresti:0,casi:0,errori:0,missioni:0,ore:0},tut:{},cas:null};
  evento('carriera',{});newCase();
}
let agent=()=>AGENTS.find(a=>a.id===G.agent);
function newCase(){
  const seed=newSeed(),r=new RNG(seed);let org,op,n,brief,goal,end;
  if(G.mode==='campagna'){({org,op,n,brief,goal,end}=CAMPAIGN[G.idx]);}
  else{org=r.pick(FREE_ORGS);[op,goal]=r.pick(FREE_OPS);n=r.int(5,7);brief=[tx('state.newCase.1',org),tx('state.newCase.2',goal)];end=tx('state.newCase.3');}
  const cities=r.shuffle(Object.keys(CITIES)).slice(0,6);
  /* schedario: combinazioni di tratti tutte diverse */
  const persons=[],seen=new Set(),sur=r.shuffle(NAMES.s);
  while(persons.length<36){const t={};for(const k of TKEYS)t[k]=r.pick(TRAITS[k].v);const key=JSON.stringify(t);if(seen.has(key))continue;seen.add(key);const g=r.chance(.5)?'f':'m';
    persons.push({id:persons.length,n:r.pick(NAMES[g])+' '+sur[persons.length],g,t,face:r.int(1,1e9)});}
  const order=Object.keys(ROLES).filter(k=>k!=='regista'); /* 'regista' e' la chiave interna di chi dirige */
  const roles=order.filter(x=>x!=='x');while(roles.length>n)roles.splice(r.int(0,roles.length-1),1);
  const who=r.shuffle(persons).slice(0,n+1),hide=[];
  for(const c of cities){const th=r.shuffle(Object.keys(HIDE)).slice(0,2);for(const h of th)hide.push({city:c,theme:h,n:r.pick(HIDE[h])+' '+r.pick(HIDE2[h]),seed:r.int(1,1e9),known:false,hits:0,m:-1});}
  const spots=r.shuffle(cities.map((c,i)=>i)),members=[];
  [...roles,'regista'].forEach((role,i)=>{const ci=spots[i%6];let h=ci*2+r.int(0,1);if(hide[h].m>=0)h^=1;hide[h].m=i;
    members.push({role,pid:who[i].id,city:cities[ci],hide:h,st:'libero',tr:{},dub:{},cityK:false,no:[]});});
  let due=Math.round(D().iv*1.35);const phases=roles.map((role,i)=>{const p={m:i,due,done:false};due+=D().iv;return p;});
  G.cas={seed,rn:seed^0x5bd1e995,org,op,goal,brief,end,cities,persons,members,hide,phases,t:0,loc:cities[r.int(0,5)],msgs:[],log:[],heat:{},flee:0,trace:0,over:null,inform:{},marks:{},ext:{}};
  G.gear.dardi=Math.max(G.gear.dardi,4+G.sk.ombra);G.hp=100;
  G.cas.rival=newRival();
  addLog('caso',tx('state.newCase.4',org,op));
  /* due piste iniziali */
  const m0=r.int(0,n-1);C().members[m0].cityK=true;addLog('indizio',tx('state.newCase.5',rArt(ROLES[roles[m0]]),aCity(members[m0].city)),m0);
  giveTrait(m0,tx('state.newCase.6'));newMsg((m0+1)%n);evento('caso',{r});
  autosave();
}
let rnd=()=>{const r=new RNG(C().rn);const v=r.next();C().rn=(C().rn+0x9E3779B9)>>>0;return v;};
let rpick=a=>a[Math.floor(rnd()*a.length)];
function addLog(k,x,m){C().log.unshift({t:C().t,k,x,m});if(C().log.length>120)C().log.pop();}
let autosave=()=>Store.set('auto',G);
let person=m=>C().persons[m.pid];
let free=m=>m.st==='libero';
let matches=(m,p)=>Object.keys(m.tr).every(k=>p.t[k]===m.tr[k]);
let candidates=m=>C().persons.filter(p=>matches(m,p)&&!m.no.includes(p.id)&&!C().members.some(x=>x!==m&&!free(x)&&x.pid===p.id));

/* --- indizi --- */
/* fonti incerte: l'indizio vale "da verificare" e ogni tanto e' falso */
let known=m=>TKEYS.filter(k=>k in m.tr&&!m.dub[k]).length;
let active=r=>C().members.some(m=>free(m)&&(ROLES[m.role].come||m.role)===r);
let lieRate=()=>clamp(mod('bugie',[.1,.22,.28,.32][G.diff]+(active('falsario')?.1:0)),0,1);
function giveTrait(i,src,trust=true){if(!MODULI.dubbi)trust=true;const m=C().members[i],real=person(m).t,un=TKEYS.filter(k=>!(k in m.tr)||trust&&m.dub[k]);if(!un.length)return null;const k=rpick(un),old=m.tr[k];
  if(trust){m.tr[k]=real[k];delete m.dub[k];}else{m.tr[k]=rnd()<lieRate()?rpick(TRAITS[k].v.filter(v=>v!==real[k])):real[k];m.dub[k]=1;}
  const x=(old&&old!==m.tr[k]?`${tx('state.giveTrait.1',old)} `:'')+rpick(TCLUE[k](m.tr[k]));addLog('indizio',x+(trust?'':` ${tx('comune.da_verificare')}`),i);return{m:i,k,x,src,dub:!trust};}
function verify(i){const m=C().members[i],out=[];for(const k of Object.keys(m.dub)){const old=m.tr[k];m.tr[k]=person(m).t[k];const ok=old===m.tr[k];out.push({m:i,k,x:`${TRAITS[k].n}: ${ok?tx('state.verify.1',old):tx('state.verify.2',old,m.tr[k])}`});}m.dub={};for(const o of out)addLog('indizio',`${tx('state.verify.3')} `+o.x,i);return out;}
/* tracce: quanto la rete sa di te. A 100 tende un'imboscata */
/* sorveglianza della citta': 0 calma, 1 controlli, 2 rotte sorvegliate, 3 caccia aperta */
let watchLv=k=>{if(!MODULI.sorveglianza)return 0;const h=C().heat[k]||0;return h>=.8?3:h>=.6?2:h>=.35?1:0;};
function addTrace(d,per=''){if(!MODULI.tracce)return;const c=C();c.trace=clamp(Math.round((c.trace+mod('tracce',d>0&&active('talpa')?d*1.3:d,{per}))*10)/10,0,100);}
/* il Doppio: l'agente specchio che la rete ti ha messo contro. Gira tra le citta', brucia gli informatori, ti aspetta agli arrivi.
   In campagna compare dal secondo caso */
function newRival(){const c=C();if(!MODULI.rivale||G.mode==='campagna'&&G.idx<(GIOCO.rivaleDalCaso??1))return null;return{city:rpick(c.cities.filter(k=>k!==c.loc)),known:false,next:c.t+20,stun:0,cool:0};}
let rival=()=>{const r=C().rival;return r&&C().t>=r.stun?r:null;};
function moveRival(tel){const c=C(),r=rival();if(!r||c.t<r.next)return;r.next=c.t+28;const old=r.city,hunt=r.city!==c.loc&&rnd()<.15+c.trace/150;
  r.city=hunt?c.loc:rpick(c.cities.filter(k=>k!==old&&k!==c.loc));r.known=hunt||rnd()<.6;c.heat[r.city]=clamp((c.heat[r.city]||0)+.12,0,1);c.inform[r.city]=Math.max(c.inform[r.city]||0,c.t+20);
  if(hunt){addTrace(8,'rivale');const x=tx('state.moveRival.1',aCity(r.city));addLog('allarme',x);tel.push({h:tx('state.moveRival.2'),x,bad:true});}
  else if(r.known)addLog('allarme',tx('state.moveRival.3',aCity(r.city)));}
/* salvataggi della versione 1: aggiunge cio' che mancava */
function migrate(){if(!G)return;G.ext=G.ext||{};if(G.cas)G.cas.ext=G.cas.ext||{};for(const k in GEAR)if(!(k in G.gear))G.gear[k]=GEAR[k].inizio||0;const da=G.v||1;evento('migra',{da});migrateCore();}
function migrateCore(){if(G.v>=3)return;const c=G.cas;if(!(G.v>=2)){c.trace=c.trace||0;for(const m of c.members)m.dub=m.dub||{};for(const p of c.persons){const r=new RNG(p.face^77);for(const k of TKEYS)if(!(k in p.t))p.t[k]=r.pick(TRAITS[k].v);}for(const m of c.members)if(!free(m))for(const k of TKEYS)m.tr[k]=person(m).t[k];}c.rival=newRival();G.v=3;}
function giveCity(i,src){const m=C().members[i];if(m.cityK)return null;m.cityK=true;const x=tx('state.giveCity.1',rArt(ROLES[m.role],1),aCity(m.city));addLog('indizio',x,i);return{m:i,k:'citta',x,src};}
function giveHide(h){const H=C().hide[h];if(H.known)return null;H.known=true;const x=tx('state.giveHide.1',aCity(H.city),H.n);addLog('covo',x);return{m:-1,k:'covo',x};}
/* sceglie la rivelazione piu' utile; city = preferisci chi opera qui */
function giveClue({city=null,boss=false,only=null,trust=true}={}){
  let L=C().members.map((m,i)=>i).filter(i=>free(C().members[i])&&(only===null||only===i)&&(boss||i!==BOSS()));
  if(city&&rnd()<.72){const l=L.filter(i=>C().members[i].city===city);if(l.length)L=l;}
  L=L.filter(i=>!C().members[i].cityK||known(C().members[i])<TKEYS.length);
  if(!L.length){if(!boss)return giveClue({boss:true,trust});return null;}
  const i=rpick(L),m=C().members[i];
  if(!m.cityK&&(rnd()<.45||candidates(m).length<=1))return giveCity(i);
  if(candidates(m).length<=1&&m.cityK){const o=L.filter(j=>j!==i&&candidates(C().members[j]).length>1);if(o.length)return giveTrait(rpick(o),'',trust);}
  return giveTrait(i,'',trust)||giveCity(i);
}
/* --- messaggi cifrati: il testo in chiaro contiene davvero l'indizio --- */
let plainUp=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,' ').toUpperCase();
function newMsg(i=null){
  const c=C();if(c.msgs.filter(m=>!m.done).length>=5)return null;
  if(i===null){const L=c.members.map((m,j)=>j).filter(j=>free(c.members[j])&&(!c.members[j].cityK||known(c.members[j])<TKEYS.length));if(!L.length)return null;i=rnd()<.4&&L.includes(BOSS())?BOSS():rpick(L);}
  const m=c.members[i],un=TKEYS.filter(k=>!(k in m.tr)||m.dub[k]),k=!m.cityK&&(rnd()<.5||!un.length)?'citta':un.length?rpick(un):null;if(!k)return null;
  const head=rpick(MSG_INIZIO),tail=rpick(MSG_FINE);
  const body=k==='citta'?tx('state.newMsg.1',rArt(ROLES[m.role],1),aCity(m.city)):`${rArt(ROLES[m.role],1)} ${MSGT[k](person(m).t[k])}`;
  const plain=plainUp(`${head} ${body} ${tail}`).replace(/\s+/g,' ');
  const r=new RNG(Math.floor(rnd()*4e9)),A=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];let sh;do{sh=r.shuffle(A);}while(sh.some((x,j)=>x===A[j]));
  const key={};A.forEach((x,j)=>key[x]=sh[j]);
  const used=[...new Set(plain.replace(/ /g,''))],nk=Math.min(used.length-4,Math.max(2,D().keys+G.sk.cifra-(active('cifrista')?2:0))),given=r.shuffle(used).slice(0,nk);
  const msg={id:c.log.length+'_'+Math.floor(rnd()*1e6),m:i,k,plain,key,given,sol:{},done:false};c.msgs.push(msg);addLog('cifra',tx('state.newMsg.2'));return msg;
}
function solveMsg(msg){msg.done=true;const m=C().members[msg.m],out=[];
  if(msg.k==='citta'){m.cityK=true;out.push({m:msg.m,k:'citta',x:tx('state.solveMsg.1',rArt(ROLES[m.role],1),aCity(m.city))});}
  else{m.tr[msg.k]=person(m).t[msg.k];delete m.dub[msg.k];out.push({m:msg.m,k:msg.k,x:`${TRAITS[msg.k].n}: ${m.tr[msg.k]}.`});}
  addLog('indizio',`${tx('state.solveMsg.2')} `+out[0].x,msg.m);const e=giveClue({boss:true,only:free(m)?msg.m:null});if(e)out.push(e);evento('messaggio',{msg,indizi:out});return out;}

/* --- scorrere del tempo: restituisce i telegrammi da mostrare --- */
function advance(h){
  const c=C(),tel=[];if(c.over)return tel;
  const from=c.t;c.t+=h;G.stats.ore+=h;
  for(const k in c.heat)c.heat[k]=Math.max(0,c.heat[k]-h*.012);
  for(const p of c.phases)if(!p.done&&p.due<=c.t){p.done=true;const m=c.members[p.m],R=ROLES[m.role];
    const x=free(m)?tx('state.advance.1',R.ph,rArt(R,1)):tx('state.advance.2',R.ph);addLog('allarme',x);tel.push({h:`${tx('state.advance.3')} `+c.op,x,bad:true});}
  if(c.phases.every(p=>p.done)&&!c.flee){c.over='fallito';addLog('allarme',tx('state.advance.4'));}
  if(c.flee&&c.t>=c.flee&&!c.over){c.over='parziale';addLog('allarme',tx('state.advance.5'));}
  if(!c.over)moveRival(tel);
  if(!c.over&&Math.floor(from/30)!==Math.floor(c.t/30)){const e=rnd();
    if(e<.3){const q=giveClue({trust:false});if(q)tel.push({h:tx('state.advance.6'),x:`${tx('state.advance.7')} `+q.x+(q.dub?` ${tx('comune.da_verificare')}`:'')});}
    else if(e<.5){const q=newMsg();if(q)tel.push({h:tx('state.advance.9'),x:tx('state.advance.10')});}
    else if(e<.65){G.money+=250;tel.push({h:tx('state.advance.11'),x:tx('state.advance.12')});}
    else if(e<(active('corriere')?.9:.76)){const f=c.members.map((m,i)=>i).filter(i=>free(c.members[i])&&i!==BOSS());if(f.length){const i=rpick(f);if(moveMember(i))tel.push({h:tx('state.advance.13'),x:tx('state.advance.14',rArt(ROLES[c.members[i].role])),bad:true});}}}
  evento('tempo',{ore:h,da:from,tel});autosave();return tel;
}
function moveMember(i){const c=C(),m=c.members[i],o=c.hide.map((h,j)=>j).filter(j=>c.hide[j].m<0&&c.hide[j].city!==m.city);if(!o.length)return false;c.hide[m.hide].m=-1;m.hide=rpick(o);c.hide[m.hide].m=i;m.city=c.hide[m.hide].city;m.cityK=false;
  for(const q of c.msgs)if(!q.done&&q.m===i&&q.k==='citta')c.msgs=c.msgs.filter(z=>z!==q);addLog('allarme',tx('state.moveMember.1',rArt(ROLES[m.role],1)),i);return true;}
function rep(d){G.rep=clamp(Math.round(G.rep+d),0,100);}

/* --- arresti --- */
function capture(i){const c=C(),m=c.members[i];m.st='in arresto';m.cityK=true;c.hide[m.hide].m=-1;for(const k of TKEYS)m.tr[k]=person(m).t[k];m.dub={};G.stats.arresti++;G.score+=i===BOSS()?500:150;rep(i===BOSS()?6:3);
  addLog('arresto',tx('state.capture.1',person(m).n,ROLES[m.role].n),i);evento('arresto',{i});
  if(i===BOSS()){c.over='vinto';return;}
  let hit=false;for(const p of c.phases){if(p.m===i)hit=true;if(hit&&!p.done)p.due+=24;}
  if(c.members.slice(0,-1).every(x=>!free(x))&&!c.flee){c.flee=c.t+72;addLog('caso',tx('state.capture.2'));}
}
function interrogate(i,n){const c=C(),out=[];c.members[i].st='interrogato';if(n<1)return out;const b=c.members[BOSS()];let e=(rnd()<.6&&known(b)<TKEYS.length)?giveTrait(BOSS()):(giveCity(BOSS())||giveTrait(BOSS()));if(e)out.push(e);if(n>1){e=giveClue({boss:true});if(e)out.push(e);}if(n>2){e=giveClue();if(e)out.push(e);}return out;}
function deal(i){const c=C(),out=[];evento('accordo',{i,indizi:out});c.members[i].st='collabora';for(const p of c.phases)if(!p.done)p.due+=20;const f=c.members.map((m,j)=>j).filter(j=>free(c.members[j])&&!c.members[j].cityK);if(f.length){const e=giveCity(rpick(f));if(e)out.push(e);}G.money+=200;addTrace(-15,'accordo');addLog('arresto',tx('state.deal.1',rArt(ROLES[c.members[i].role],1)));return out;}
function warrant(i,pid){const c=C(),m=c.members[i];if(m.pid===pid&&m.city===c.loc){capture(i);return true;}m.no.push(pid);G.stats.errori++;rep(-10*D().rep);addTrace(10,'mandato');addLog('errore',tx('state.warrant.1',c.persons[pid].n,rArt(ROLES[m.role])),i);return false;}
let nextDue=()=>{const c=C();if(c.flee)return c.flee-c.t;const p=c.phases[c.phases.length-1];return p.due-c.t;};
function closeCase(){const c=C(),ar=c.members.filter(m=>!free(m)).length,tot=c.members.length,win=c.over==='vinto',part=c.over==='parziale';
  const left=Math.max(0,nextDue()),bonus=win?ar*60+left*3:part?ar*40:0;const pts=win?1+Math.floor(ar/2):part?1:0;
  G.score+=bonus;G.pts+=pts;rep(win?8+ar:part?0:-24*D().rep);G.money+=win?700:part?400:200;if(win||part)G.stats.casi++;
  return{ar,tot,win,part,bonus,pts,dead:G.rep<=0};}
let rank=()=>RANKS[clamp(Math.floor(G.score/2700),0,5)];
