/* ==== SENATO, AUSPICI, PLEBE, LUDI, TOGA E FRUSTA: le regole proprie di "SPQR" ==== */
const avanti=()=>[{t:tx('comune.avanti'),c:'pri'}];

/* ---- auspici: il cielo cambia idea ogni giorno o quasi ---- */
const auspici=segni({id:'auspicio',titolo:'Auspici',dura:[18,31],elenco:{
  giove:{n:'Aquila di Giove',b:'Aquila',x:'Un’aquila sorvola la Curia da destra. Cinque senatori la prendono per un consiglio di voto.',e:'In Senato cinque seggi sono già tuoi.',annuncia:1},
  mercurio:{n:'Galli di Mercurio',b:'Galli',x:'I galli cantano a tutte le ore. In giornate così anche i portinai parlano volentieri.',e:'Gli informatori costano 100 sesterzi in meno.'},
  marte:{n:'Picchio di Marte',b:'Picchio',x:'Un picchio batte sugli scudi del tempio. Chi ha una lancia, oggi, la tiene in mano.',e:'Una guardia in più nei covi.',annuncia:1,male:1},
  diana:{n:'Civetta di Diana',b:'Civetta',x:'Una civetta in pieno giorno. Gli olii delle lucerne finiscono presto, dicono.',e:'Nei covi le lucerne restano spente per i primi 20 secondi.'},
  fortuna:{n:'Ruota della Fortuna',b:'Ruota',x:'Tutti i portatori di lettiga hanno dormito bene. Non succedeva da anni.',e:'Ogni tragitto dura un’ora in meno.'},
  minerva:{n:'Olivo di Minerva',b:'Olivo',x:'Un ramo d’olivo galleggia controcorrente. I bugiardi, oggi, balbettano.',e:'Metà degli indizi falsi viene a galla da sola.'},
  saturno:{n:'Giorno di Saturno',b:'Nefasto',x:'Il fegato della pecora era dalla parte sbagliata. Fino al prossimo segno il Senato resta chiuso.',e:'Giorno nefasto: la Curia è chiusa.',annuncia:1,male:1}}});
modifica('viaggio',n=>G&&G.cas?Math.max(1,n-(auspici.e('fortuna')?1:0)+(plebe.v()<30?1:plebe.v()>=75?-1:0)):n);
modifica('prezzo',(n,{cosa})=>cosa==='voci'?Math.max(100,n-(auspici.e('mercurio')?100:0)+(plebe.v()<30?100:plebe.v()>=75?-100:0)):n);
modifica('bugie',n=>auspici.e('minerva')?n/2:n);
modifica('opzioni',(o,{tipo})=>{if(tipo!=='infil'||!auspici.e('marte'))return o;return o.arm?Object.assign({},o,{lvl:o.lvl+1}):Object.assign({},o,{arm:true});});
quando('inizio',({tipo,M})=>{if(tipo==='infil'&&M.msg&&auspici.e('diana')){M.emp=20;M.say('La civetta di Diana: per venti secondi nessuno trova l’olio.',4);}});
nota('citta',()=>{const s=auspici.ora();return s?[{x:`${s.n}, ancora ${auspici.restano()} ore. ${s.e}`,tinta:s.male?'red':'yel'}]:[];});
async function auguri(){const ora=auspici.ora(),v=await scegli(`<h2>Il collegio degli àuguri</h2><p>Tre sacerdoti, un bastone ricurvo e un tariffario. Per 120 sesterzi il cielo può essere riletto con più attenzione.</p>`,
    ['giove','mercurio','diana','fortuna','minerva'].filter(k=>k!==ora.id).map(k=>({t:{giove:'L’aquila di Giove',mercurio:'I galli di Mercurio',diana:'La civetta di Diana',fortuna:'La ruota della Fortuna',minerva:'L’olivo di Minerva'}[k],s:auspici.testo(k),v:k})),{annulla:true});if(!v)return;
  G.money-=120;const s=auspici.cambia(v,26);sfx('good');await modal(`<h2>${s.n}</h2><p>${s.x}</p><p class="yel">${s.e}</p>`,avanti());if(!await spend(ore('auguri')))render();}

/* ---- plebe: la citta' ti aiuta, oppure ti rovescia il carro ---- */
const plebe=risorsa({id:'plebe',nome:'Plebe',inizio:60,ora:-.45,minimoCaso:50,eventi:{arresto:6,cattura:-8},
  soglie:[{sotto:30,h:'La plebe mormora',x:'Il pane è caro e qualcuno ha detto che è colpa tua. Ogni tragitto dura un’ora in più e gli informatori alzano il prezzo. Offri del pane, vinci al circo o arresta qualcuno.'}],
  zero:async R=>{R.piu(35);sfx('folla',1.4);const q=Math.min(G.money,150);G.money-=q;rep(-3);await modal(`<h2>Tumulto</h2><p>Cavoli, tegole e un discorso molto lungo. Quando la folla si stanca, la bottega sotto l’ufficio ha perso la porta e tu ${q} sesterzi. In compenso adesso sono tutti di buon umore.</p>`,avanti(),'tel bad');if(G.rep<=0){await dismissed();return true;}return spend(4);}});
async function pane(){G.money-=150;plebe.piu(25);sfx('folla');await modal(`<h2>Pane per tutti</h2><p>${rpick(['Un fornaio, sei ceste e una fila fino al fiume. Ti benedicono in quattro dialetti.','Il pane finisce in mezz’ora. Le benedizioni durano fino a sera.','Una vecchina ne prende due e ti assicura che voterà per te. Non sei candidato, ma ringrazi.','Un poeta improvvisa dei versi in tuo onore. Il pane era molto buono.'])}</p>`,avanti());if(!await spend(ore('pane')))render();}

/* ---- ludi: ogni caso ha un quartiere dove si corre ---- */
const ludi=()=>G&&G.cas&&G.cas.ext.ludi;
const preparaLudi=()=>{const c=C();if(c.ext.ludi)return;c.ext.ludi={citta:c.cities.includes('circo')?'circo':rpick(c.cities),dopo:0};};
quando('caso',()=>{C().ext.ludi=null;C().ext.oratoDi=0;C().ext.rinvii=0;preparaLudi();});quando('migra',()=>{if(G.cas)preparaLudi();});

/* ---- dove siede il Senato oggi ---- */
const giorno=()=>Math.floor((C().t+8)/24)+1;
const curia=()=>{const c=C(),r=new RNG(c.seed+giorno()*7919);return c.cities[r.int(0,c.cities.length-1)];};
const senatoAperto=()=>!auspici.e('saturno')&&C().ext.oratoDi!==giorno();
nota('mappa',()=>{const L=[{citta:curia(),x:auspici.e('saturno')?'Curia chiusa':'Senato',tinta:'red'}];if(ludi())L.push({citta:ludi().citta,x:'Ludi',tinta:'yel'});return L;});
quando('mappaDisegno',({ctx,t})=>{if(!G||!G.cas)return;const a=CITIES[curia()],l=ludi()&&CITIES[ludi().citta];ctx.save();ctx.globalAlpha=auspici.e('saturno')?.45:1;tempio(ctx,a.lon,a.lat-20,58,40,6);ctx.globalAlpha=1;if(l){const x=l.lon+(l===a?52:0),y=l.lat-30;ctx.fillStyle='#d9b98a';ctx.strokeStyle='#8c2a1e';ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(x-24,y-10,48,20,10);ctx.fill();ctx.stroke();ctx.fillStyle='#8c2a1e';ctx.fillRect(x-12,y-1.5,24,3);const u=t*1.6;ctx.beginPath();ctx.arc(x+Math.cos(u)*17,y+Math.sin(u)*5.5,2.8,0,TAU);ctx.fill();}ctx.restore();});

modifica('ore',(n,{azione})=>({senato:4,corsa:5,pane:3,auguri:2})[azione]??n);
aggiungi('citta',()=>{const c=C(),L=[],qui=curia()===c.loc,l=ludi();
  if(qui)L.push({id:'senato',nome:'Parla in Senato',costo:ore('senato')+' ore',testo:auspici.e('saturno')?'Giorno nefasto. Sul portone c’è un cartello e davanti al cartello un littore.':c.ext.oratoDi===giorno()?'Hai già parlato oggi. I senatori si stanno ancora svegliando.':'Se convinci l’aula ottieni un decreto: più tempo, strade sicure o sesterzi.',off:!senatoAperto(),fai:()=>preMission('senato')});
  if(l&&l.citta===c.loc)L.push({id:'corsa',nome:'Corri ai ludi',costo:ore('corsa')+' ore',testo:l.dopo>c.t?`Stanno spianando la sabbia. Prossima corsa fra ${l.dopo-c.t} ore.`:'Cinque giri, quattro bighe. Chi vince ha 300 sesterzi e l’affetto della plebe.',off:l.dopo>c.t,fai:()=>preMission('corsa')});
  L.push({id:'auguri',nome:'Consulta gli àuguri',costo:`${ore('auguri')} ore, 120 sesterzi`,testo:`Oggi: ${auspici.ora()?auspici.ora().n:'cielo muto'}. Con l’offerta giusta il cielo si rilegge.`,off:G.money<120,fai:auguri});
  L.push({id:'pane',nome:'Pane per tutti',costo:`${ore('pane')} ore, 150 sesterzi`,testo:plebe.v()>=95?'La plebe ti adora già. Di più sarebbe una dittatura.':`Favore della plebe ${Math.ceil(plebe.v())}. Una distribuzione vale 25 punti.`,off:G.money<150||plebe.v()>=95,fai:pane});
  return L;});

/* ==== IL SENATO ==== */
const tavoletta=(c,x,y,s)=>{c.save();c.translate(x,y);c.scale(s/30,s/30);c.rotate(-.08);c.fillStyle='#b5713c';c.fillRect(-24,-20,48,40);c.fillStyle='#f7eedd';c.fillRect(-19,-15,17,30);c.fillRect(2,-15,17,30);c.strokeStyle='#7a2a20';c.lineWidth=2.6;c.beginPath();for(let i=0;i<4;i++){c.moveTo(-16,-9+i*6);c.lineTo(-6,-9+i*6);c.moveTo(5,-9+i*6);c.lineTo(15,-9+i*6);}c.stroke();c.restore();};
const fiamma=(c,x,y,s)=>{c.save();c.translate(x,y);c.scale(s/30,s/30);c.fillStyle='#e8552e';c.beginPath();c.moveTo(0,-28);c.quadraticCurveTo(26,-4,17,16);c.quadraticCurveTo(0,32,-17,16);c.quadraticCurveTo(-25,0,-9,-10);c.quadraticCurveTo(-2,-16,0,-28);c.fill();c.fillStyle='#ffd166';c.beginPath();c.moveTo(1,-8);c.quadraticCurveTo(14,8,7,17);c.quadraticCurveTo(0,23,-8,16);c.quadraticCurveTo(-11,6,1,-8);c.fill();c.restore();};
const fascio=(c,x,y,s)=>{c.save();c.translate(x,y);c.scale(s/30,s/30);c.strokeStyle='#7fae5c';c.lineWidth=4;c.beginPath();c.arc(0,2,21,Math.PI*.62,Math.PI*2.38);c.stroke();c.fillStyle='#9ccf74';for(let i=0;i<12;i++){const a=Math.PI*(.66+i*.153);c.save();c.translate(Math.cos(a)*21,2+Math.sin(a)*21);c.rotate(a+1.1);c.beginPath();c.ellipse(0,0,8,3.6,0,0,TAU);c.fill();c.restore();}c.fillStyle='#ffd166';c.font='700 21px "Bodoni Moda"';c.textAlign='center';c.fillText('S',0,10);c.restore();};
let curiaFondo=null;
function fondaleCuria(ctx,M){const k=`${W}x${H}`;if(!curiaFondo||curiaFondo.k!==k){const q=document.createElement('canvas');q.width=W;q.height=H;q.k=k;const c=q.getContext('2d'),s=H/720;
    const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#6e2219');g.addColorStop(.5,'#a33a28');g.addColorStop(1,'#7a2a1e');c.fillStyle=g;c.fillRect(0,0,W,H);
    /* lacunari e trabeazione */
    c.fillStyle='#e7d3ae';c.fillRect(0,H*.085,W,H*.045);greca(c,0,H*.092,W,H*.03,'#8c2a1e');const n=Math.round(W/(150*s));for(let i=0;i<=n;i++){const x=i*W/n;if(i<n){const p=c.createLinearGradient(0,H*.14,0,H*.5);p.addColorStop(0,'#c65a3c');p.addColorStop(1,'#8d3022');c.fillStyle=p;c.fillRect(x+W/n*.2,H*.16,W/n*.6,H*.36);c.strokeStyle='#e8b45c';c.lineWidth=2*s;c.strokeRect(x+W/n*.23,H*.175,W/n*.54,H*.33);}colonna(c,x,H*.13,30*s,H*.5);}
    /* tre raggi di luce */
    for(const u of[.22,.52,.8]){const r=c.createLinearGradient(W*u,0,W*u-160*s,H);r.addColorStop(0,'rgba(255,226,160,.30)');r.addColorStop(1,'rgba(255,226,160,0)');c.fillStyle=r;poli(c,[W*u,0],[W*u+70*s,0],[W*u-110*s,H],[W*u-330*s,H]);}
    /* gradoni di marmo ad arco, dal piu' alto al piu' basso */
    const cx=W/2,cy=H*.80;for(let f=2;f>=0;f--){const R=1+f*.20,rx=Math.min(W*.36,560*s)*R+62*s,ry=H*.40*R+5*s;c.fillStyle=['#efdfc0','#e2cda6','#d3b98e'][f];c.beginPath();c.ellipse(cx,cy,rx,ry,0,Math.PI,TAU);c.lineTo(cx+rx,H);c.lineTo(cx-rx,H);c.fill();c.strokeStyle='rgba(120,60,34,.5)';c.lineWidth=3*s;c.beginPath();c.ellipse(cx,cy,rx,ry,0,Math.PI,TAU);c.stroke();}
    /* pavimento a marmi colorati */
    const rx=Math.min(W*.36,560*s)-40*s,ry=H*.31;c.fillStyle='#f4e8cf';c.beginPath();c.ellipse(cx,cy,rx,ry,0,Math.PI,TAU);c.lineTo(cx+rx,H);c.lineTo(cx-rx,H);c.fill();c.save();c.clip();for(let i=0;i<9;i++)for(let j=0;j<5;j++){const z=.35+j*.24,x=cx+(i-4)*120*s*z,y=H*.56+j*j*13*s+j*34*s;c.fillStyle=(i+j)%2?'#c9684a':'#6f8f63';poli(c,[x,y-20*s*z],[x+38*s*z,y],[x,y+20*s*z],[x-38*s*z,y]);c.strokeStyle='#e8b45c';c.lineWidth=1.5*s;c.stroke();}c.restore();
    curiaFondo=q;}
  ctx.drawImage(curiaFondo,0,0);
  if(Opt.fx){for(let i=0;i<16;i++){const u=(M.t*.03+i*.137)%1;ctx.fillStyle=`rgba(255,232,180,${.35*Math.sin(u*Math.PI)})`;ctx.fillRect(((i*173+M.t*9)%W),H*(1-u)*.8,2.4,2.4);}}}
const PELI=['#d8cfc4','#8a7a6e','#4d2f1f','#2c1a14','#b9aea2','#7a4a2a'],PELLI=['#d9a37c','#c98f68','#a86c48','#e0b08a'];
const TINTA=op=>op>.35?'#3f8a4a':op>0?'#7fae5c':op>-.35?'#d58a5a':'#a5281c';
const Senato=arringa({musica:'senato',registri:[{nome:'Prove',tasto:'Digit1',classe:'rg1',icona:tavoletta},{nome:'Passione',tasto:'Digit2',classe:'rg2',icona:fiamma},{nome:'Autorità',tasto:'Digit3',classe:'rg3',icona:fascio}],
  frasi:[['Ho qui tre tavolette e un sigillo, padri coscritti.','I conti del grano non tornano: eccoli.','Chi ha pagato i gladiatori? C’è la firma.','Due testimoni, stessa ora, stesso vicolo.','Leggete la cera. Leggetela voi.','Questa ricevuta è datata domani.'],
    ['Fino a quando, dico io, fino a quando?','Pensate ai vostri figli. E ai loro debiti.','Roma non dorme! Io, almeno, no!','Piangerei, se la toga non fosse in affitto!','O tempi! O modi! O che spavento!','Guardatelo negli occhi! Ecco, li ha abbassati!'],
    ['I nostri nonni l’avrebbero già esiliato.','La legge delle Dodici Tavole. La nona, per l’esattezza.','Così si fa dai tempi di Romolo.','Lo dice Catone, e Catone non scherzava.','In nome del popolo, che sta qui fuori.','La Repubblica ha una regola, ed è questa.']],
  disturbi:['Siediti!','E tu chi rappresenti?','È ora di pranzo!','Bugie!','Più forte, da qui non si sente!','Parla dei tuoi debiti!','Voto! Voto!','La mia schiena!'],
  bene:['Un mormorio di approvazione, poi un applauso.','Perfino la terza fila smette di dormire.','Qualcuno prende appunti. È un buon segno.','Tre senatori annuiscono. Uno per davvero.'],discreto:['Annuiscono, con prudenza.','Buona frase. Si può fare di meglio.','Il settore si ammorbidisce.'],
  male:['Volevano sentire un altro tono.','Sbadigli in seconda fila.','Qualcuno chiede quanto manca.','Il tono sbagliato, davanti alle persone sbagliate.'],fuoriTempo:'Il tono era giusto, l’accento no.',muto:'Silenzio. Lungo. Molto lungo.',
  silenzio:{nome:'Silenzio!',ok:['Un gesto solo, e si risiede.','Lo zittisci. L’aula ridacchia, dalla tua parte.'],no:['L’interruzione resta lì, senza risposta.','Ridono. Non con te.']},
  inizio:'Guarda che tono vuole il settore illuminato, poi premi 1, 2 o 3 quando il segno passa sull’oro.',inizioDito:'Il settore illuminato mostra il tono che vuole: toccalo quando il segno passa sull’oro.',
  esito:{ok:'Il Senato approva',no:'Il Senato rinvia'},fondale:fondaleCuria,
  seggio(c,x,y,s,op,M,i,disturba,votato){const p=M.posti[i],v=p.v,pro=op>0,t=M.t,b=votato?(pro?1:0):disturba?.6+.4*Math.sin(t*11):op>.45?.12+.1*Math.sin(t*2+p.ph):0;togato(c,x,y+Math.sin(t*1.3+p.ph)*1.2,s,{pelle:PELLI[v%4],pelo:PELI[v%6],striscia:TINTA(op),braccio:b,umore:clamp(op*1.6,-1,1),toga:votato&&!pro?'#c9b8a0':undefined,alloro:v%11===0});if(votato&&pro){c.fillStyle='#ffd166';c.beginPath();c.arc(x+32*s,y-122*s,5*s,0,TAU);c.fill();}},
  oratore(c,x,y,s,M){const a=agent(),su=M.stato==='pausa'||M.stato==='voto';c.save();c.fillStyle='rgba(40,12,8,.35)';c.beginPath();c.ellipse(x,y,52*s,11*s,0,0,TAU);c.fill();c.restore();togato(c,x,y,s,{pelle:'#c98f68',pelo:{neri:'#2c1a14',castani:'#5e3a22',rossi:'#a5431f'}[a.look.capelli]||'#4d2f1f',striscia:'#8c2a1e',braccio:M.ft>0&&su?.65+.3*Math.sin(M.t*7):.15,volto:false,alloro:a.look.copricapo==='alloro'});}});
MISSIONI.senato=Senato;
HOW.senato={h:'La parola in Senato',sk:'segnali',p:'Dodici frasi per convincere quarantacinque senatori. Ogni settore vuole un tono diverso e lo mostra con un simbolo. Scegli il tono giusto quando il segno passa sulla parte dorata: servono 23 voti.',squadra:false,k:[['1','Prove: la tavoletta'],['2','Passione: la fiamma'],['3','Autorità: la corona'],['Spazio','Zittisce chi interrompe']]};
HOWT.senato=[['Prove','quando il settore mostra la tavoletta'],['Passione','quando mostra la fiamma'],['Autorità','quando mostra la corona'],['Silenzio!','zittisce chi interrompe']];
const amici=()=>(auspici.e('giove')?5:0)+(G.rep>=80?2:0);
Senato.lancia=()=>begin(Senato,{seed:newSeed(),lvl:level(),amici:amici()},async r=>{const c=C();c.ext.oratoDi=giorno();
  if(!r.ok){rep(-3);addTrace(8,'senato');await modal(`<h2>${r.end==='no'&&r.pro>=20?'Per un soffio':'Respinto'}</h2><p>${r.pro} voti su ${r.tot}, ne servivano 23. ${rpick(['Un senatore ti consola: anche il ponte sul Tevere l’hanno approvato al sesto tentativo.','La seduta passa al punto successivo: i piccioni.','Qualcuno ha votato contro per sbaglio, ma non vuole ammetterlo.'])}</p><p class="mute">Reputazione −3. La congiura prende nota.</p>`,avanti(),'tel bad');if(G.rep<=0)return dismissed();}
  else{rep(3);G.score+=60;const h=[18,12,8,6][Math.min(3,c.ext.rinvii||0)],v=await scegli(`<h2>Decreto approvato</h2><p>${r.pro} voti su ${r.tot}${r.perfette>=6?', e un applauso che ha svegliato le oche':''}. Lo scriba aspetta con lo stilo in mano: che cosa scrive?</p>`,[{t:'Rinvio della seduta',s:`La congiura perde ${h} ore.`,v:'rinvio'},{t:'Ronde nei quartieri',s:'Sorveglianza azzerata qui e tracce −30.',v:'ronde'},{t:'Fondi dall’erario',s:'350 sesterzi, firmati e controfirmati.',v:'erario'}],{annulla:false});
    if(v==='ronde'){c.heat[c.loc]=0;addTrace(-30,'senato');}else if(v==='erario')G.money+=350;else{c.ext.rinvii=(c.ext.rinvii||0)+1;for(const p of c.phases)if(!p.done)p.due+=h;if(c.flee)c.flee+=h;}
    addLog('caso',`Il Senato approva: ${{rinvio:`seduta rinviata, ${h} ore guadagnate`,ronde:'ronde raddoppiate',erario:'350 sesterzi dall’erario'}[v||'rinvio']}.`);sfx('stamp');}
  if(!await spend(ore('senato')))go('citta');});

/* ---- accusa finale: il Patrono si arresta davanti a tutti ---- */
const presoCore=arrested;
arrested=async function(i){const c=C();if(i===BOSS()&&!c.ext.accusa){c.ext.accusa=1;const p=person(c.members[i]);
    await modal(`<div style="display:flex;gap:24px"><img alt="Ritratto" src="${portraitURL(p,160)}" style="width:170px;height:204px"><div><h2>«Chiedo la parola»</h2><p>${p.n} entra in Curia di sua volontà, con quaranta clienti e un sorriso. I littori bloccano le porte. Ora tocca a te dire al Senato chi ha pagato tutto.</p></div></div>`,[{t:'Prendi la parola',c:'pri'}],'tel bad');
    const r=await new Promise(ok=>begin(Senato,{seed:newSeed(),lvl:clamp(level()+.6,1,5),amici:amici()+2,accusa:p.n},ok));
    if(r.ok){G.score+=200;G.money+=200;plebe.piu(10);await modal(`<h2>${r.pro} voti contro ${r.tot-r.pro}</h2><p>I clienti di ${p.n} scoprono di avere un impegno urgente, tutti e quaranta. L’erario ti riconosce 200 sesterzi e la prima fila ti stringe la mano.</p>`,avanti());}
    else await modal(`<h2>Il voto non basta</h2><p>L’aula rinvia a data da destinarsi. ${p.n} fa un inchino, esce dalla porta laterale e trova Fabia Sesta con sei littori e una scala idraulica. Finisce bene lo stesso, ma senza applausi.</p>`,avanti());}
  return presoCore(i);};

/* ==== IL CIRCO ==== */
const SQUADRE=[{n:'Acque',col:'#e9b63c'},{n:'Rossi',col:'#c8321f'},{n:'Verdi',col:'#3f8a4a'},{n:'Azzurri',col:'#2f77a8'},{n:'Bianchi',col:'#f2ead8'}];
let circoFondo=null;
function fondaleCirco(ctx,M,g){const chiave=`${W}x${H}`;if(!circoFondo||circoFondo.k!==chiave){const q=document.createElement('canvas');q.width=W;q.height=H;q.k=chiave;const c=q.getContext('2d'),k=g.k,r=new RNG(77),pista=(x,o=0)=>{x.beginPath();x.moveTo(g.cx-g.A,g.cy-g.re-o);x.lineTo(g.cx+g.A,g.cy-g.re-o);x.arc(g.cx+g.A,g.cy,g.re+o,-Math.PI/2,Math.PI/2);x.lineTo(g.cx-g.A,g.cy+g.re+o);x.arc(g.cx-g.A,g.cy,g.re+o,Math.PI/2,Math.PI*1.5);x.closePath();};
    c.fillStyle='#8d5236';c.fillRect(0,0,W,H);
    /* gradinate piene di folla */
    const T=['#f2e6cc','#d8623c','#e9b63c','#7a2a20','#c9a27a','#5f8a5a','#e6cfa4','#3f6f86'];for(let y=4;y<H;y+=11*k){c.fillStyle='rgba(60,20,12,.18)';c.fillRect(0,y+7*k,W,2*k);for(let x=r.range(0,9*k);x<W;x+=10.5*k){if(r.chance(.12))continue;c.fillStyle=r.pick(T);c.beginPath();c.arc(x,y+4*k,3.9*k,0,TAU);c.fill();c.fillStyle='#8a5a3c';c.beginPath();c.arc(x,y+1.6*k,2.3*k,0,TAU);c.fill();}}
    pista(c,34*k);c.fillStyle='#efdfc0';c.fill();pista(c,27*k);c.fillStyle='#9c2f22';c.fill();pista(c,17*k);c.fillStyle='#efdfc0';c.fill();pista(c,10*k);c.fillStyle='#6e2a1c';c.fill();
    pista(c,8*k);const s=c.createLinearGradient(0,g.cy-g.re,0,g.cy+g.re);s.addColorStop(0,'#d9ab6c');s.addColorStop(1,'#ecca90');c.fillStyle=s;c.fill();c.save();c.clip();for(let i=0;i<260;i++){c.fillStyle=r.pick(['rgba(160,100,50,.18)','rgba(255,240,200,.22)']);c.beginPath();c.ellipse(r.range(0,W),r.range(0,H),r.range(4,26)*k,r.range(1.5,4)*k,0,0,TAU);c.fill();}
    c.strokeStyle='rgba(150,90,44,.26)';c.lineWidth=2.4*k;for(const d of[.15,.33,.5,.68,.86]){const R=lerp(g.ri,g.re,d);c.beginPath();c.moveTo(g.cx-g.A,g.cy-R);c.lineTo(g.cx+g.A,g.cy-R);c.arc(g.cx+g.A,g.cy,R,-Math.PI/2,Math.PI/2);c.lineTo(g.cx-g.A,g.cy+R);c.arc(g.cx-g.A,g.cy,R,Math.PI/2,Math.PI*1.5);c.stroke();}
    /* traguardo a scacchi */
    for(let i=0;i<12;i++)for(let j=0;j<2;j++){c.fillStyle=(i+j)%2?'#f7eedd':'#8c2a1e';const h=(g.re-g.ri)/12;c.fillRect(g.cx+(j-1)*9*k,g.cy+g.ri+i*h,9*k,h);}c.restore();
    /* spina: marmo, obelisco, mete coniche, statue, vasca */
    const sr=g.ri-9*k;c.fillStyle='rgba(70,26,14,.35)';c.beginPath();c.roundRect(g.cx-g.A-sr+6*k,g.cy-sr+9*k,2*(g.A+sr),2*sr,sr);c.fill();c.fillStyle='#efdfc0';c.beginPath();c.roundRect(g.cx-g.A-sr,g.cy-sr,2*(g.A+sr),2*sr,sr);c.fill();c.strokeStyle='#9c2f22';c.lineWidth=5*k;c.stroke();c.fillStyle='#4f8ba0';c.beginPath();c.roundRect(g.cx-g.A*.72,g.cy-sr*.42,g.A*.5,sr*.84,10*k);c.fill();c.beginPath();c.roundRect(g.cx+g.A*.22,g.cy-sr*.42,g.A*.5,sr*.84,10*k);c.fill();c.strokeStyle='#d3b98e';c.lineWidth=4*k;c.stroke();
    for(const d of[-1,1])for(const o of[-.42,0,.42]){const x=g.cx+d*(g.A+sr*.3),y=g.cy+o*sr*1.2;c.fillStyle='#b08a3a';c.beginPath();c.arc(x,y,11*k,0,TAU);c.fill();c.fillStyle='#f0c860';c.beginPath();c.arc(x-2*k,y-2*k,6*k,0,TAU);c.fill();}
    c.fillStyle='rgba(70,26,14,.35)';poli(c,[g.cx-8*k,g.cy],[g.cx+8*k,g.cy+8*k],[g.cx+86*k,g.cy+48*k]);c.fillStyle='#c8553a';poli(c,[g.cx-13*k,g.cy+12*k],[g.cx+13*k,g.cy+12*k],[g.cx+7*k,g.cy-sr*.95],[g.cx-7*k,g.cy-sr*.95]);c.fillStyle='#e8b45c';poli(c,[g.cx-7*k,g.cy-sr*.95],[g.cx+7*k,g.cy-sr*.95],[g.cx,g.cy-sr*1.12]);
    circoFondo=q;}
  ctx.drawImage(circoFondo,0,0);
  /* sette uova contagiri: qui cinque, una per giro */
  const k=g.k;for(let i=0;i<M.giri;i++){const fatto=i<Math.floor(Math.max(0,M.io.u));ctx.fillStyle=fatto?'#b08a6a':'#fffaf0';ctx.strokeStyle='#8c2a1e';ctx.lineWidth=2*k;ctx.beginPath();ctx.ellipse(g.cx+(i-(M.giri-1)/2)*30*k,g.cy+66*k,8*k,11*k,0,0,TAU);ctx.fill();ctx.stroke();}
  if(Opt.fx)for(let i=0;i<14;i++){const f=Math.sin(M.t*7+i*2.4);if(f<.2)continue;ctx.fillStyle=SQUADRE[i%5].col;const x=(i*W/13.6+20)%W,y=i%2?H-14*k:14*k;ctx.fillRect(x,y-f*9*k,13*k,8*k);}}
const Circo=corsa({squadre:SQUADRE,nome:'Frusta',abbandono:'ritiro',fondale:fondaleCirco,
  mezzo(c,q,s,t){c.scale(.78,.78);carroDallAlto(c,{sp:q.v*2600},s.col,t+q.s.n.length,{n:4,frusta:q.fr>0?1:0});},
  testi:{inizio:'Verso il senso di corsa acceleri, contro freni, di lato cambi corsia. Spazio è la frusta. Anello rosso: rallenta.',inizioDito:'Leva verso il senso di corsa per accelerare, contro per frenare, di lato per cambiare corsia. Anello rosso: rallenta.',stanchi:'I cavalli non hanno più fiato. Ti guardano male.',naufragio:'Naufragio! Le ruote vanno da una parte, tu dall’altra.',altri:' fa naufragio alla curva.',ultimo:'Ultimo giro!',giro:(a,b)=>`Giro ${a} di ${b}`,fiato:'Fiato',carro:'Biga',ritiro:'Ritiro',posti:['Vittoria!','Secondo posto','Terzo posto','Quarto posto']}});
MISSIONI.corsa=Circo;
HOW.corsa={h:'Corsa ai ludi',sk:'volante',p:'Cinque giri attorno alla spina contro tre bighe. All’interno la strada è più corta, ma in curva a tutta velocità si finisce contro il muro. Vince soltanto chi arriva primo.',squadra:false,k:[['WASD','Direzione: avanti, freno, corsia'],['Spazio','Frusta, consuma fiato'],['Esc','Pausa']]};
HOWT.corsa=[['Leva a sinistra','spingi nella direzione in cui vuoi andare'],['Contro il senso','frena prima della curva'],['Frusta','uno scatto, consuma fiato']];
Circo.lancia=()=>begin(Circo,{seed:newSeed(),lvl:level()},async r=>{const l=ludi(),premio=[300,120,40,0][r.posto-1];l.dopo=C().t+ore('corsa')+30;G.money+=premio;plebe.piu([20,8,2,-4][r.posto-1]);if(r.ok){G.score+=60;rep(1);}else addTrace(4,'ludi');
  await modal(`<h2>${['Vittoria!','Secondo posto','Terzo posto','Quarto posto'][r.posto-1]}</h2><p>${r.ok?'Ti gettano fiori, monete e un sandalo. La plebe grida il nome delle Acque, che di solito grida per altri motivi.':r.end==='ritiro'?'Riporti la biga alle stalle a piedi. I cavalli, almeno, ringraziano.':r.posto===4?'Il pubblico è gentile: ti applaude per il coraggio, e qualcuno per la caduta.':'Un bel piazzamento. I tuoi scommettitori la pensano diversamente.'}</p><p class="mute">${premio?premio+' sesterzi. ':''}Favore della plebe ${Math.ceil(plebe.v())}.</p>`,avanti());if(!await spend(ore('corsa')))go('citta');});

/* ==== TOGA E FRUSTA ==== */
travestimento({id:'toga',durata:10,attrezzo:{n:'Toga presa in prestito',s:'Toga',c:140,max:3,inizio:1,tasto:'Digit5',d:'Per 10 secondi sembri un ospite, se non corri e non ti avvicini troppo. Tasto 5.'},suTi:'Toga addosso. Cammina come chi possiede la casa.',finito:'La toga si è disfatta. Come sempre.',corri:'Nessun senatore ha mai corso. Ti riconoscono!'});
scatto({nome:'Frusta',tasto:'KeyQ',dura:1.1,ricarica:5,spinta:1.34,sospetto:.06,suono:()=>sfx('frusta'),pronto:'Frusta pronta',attesa:'Riprendono fiato'});
HOW.pedina.k.push(['Q','Frusta: uno scatto']);HOWT.pedina.push(['Frusta','uno scatto, poi riprendono fiato']);HOW.infil.k.push(['5','Toga: per 10 secondi sembri un ospite']);HOWT.infil.push(['Toga','per 10 secondi sembri un ospite']);

/* ==== GUIDA ==== */
modifica('guida',L=>[...L,`<b>Senato:</b> ogni giorno siede in un quartiere diverso, segnato sulla pianta. Dodici frasi, 23 voti su 45: scegli il tono che il settore chiede quando il segno passa sull’oro. Un decreto regala ore, ronde o sesterzi. Alla fine servirà anche per accusare il Patrono.`,`<b>Auspici:</b> un segno del cielo dura circa un giorno e cambia una regola, nel bene o nel male. Lo leggi nella scheda del quartiere. Gli àuguri, pagati, lo rileggono.`,`<b>Plebe:</b> il favore scende piano. Sale con gli arresti, il pane e le vittorie al circo. Sopra 75 viaggi e informatori costano meno, sotto 30 costano di più, a zero scoppia un tumulto.`,`<b>Ludi:</b> cinque giri attorno alla spina. Quando l’anello attorno alla biga diventa rosso, rallenta prima della curva, resta all’interno e tieni la frusta per i rettilinei.`,`<b>Toga e frusta:</b> con la toga le guardie ti prendono per un ospite, finché cammini e stai a un passo di distanza. In biga la frusta dà uno scatto, ma chi segui può accorgersene.`]);
