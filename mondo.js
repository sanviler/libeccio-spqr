/* ==== ROMA, ULTIMI ANNI DELLA REPUBBLICA. Persone, congiure e uffici inventati per questo gioco ====
   lon e lat qui sono pixel sulla pianta di marmo (1280 x 720): MX, MY e cityDist sono ridefiniti in d_fondali.js */
const CITIES={
 campo:{n:'Campo Marzio',a:'al Campo Marzio',lon:300,lat:178,sky:'campo',hue:80,d:'Di giorno ci si allena alla guerra. Di sera, alle elezioni.'},
 quirinale:{n:'Quirinale',a:'sul Quirinale',lon:610,lat:120,sky:'colle',hue:30,d:'Aria buona, vicini importanti, muri più alti dell’anno scorso.'},
 esquilino:{n:'Esquilino',a:'sull’Esquilino',lon:985,lat:200,sky:'colle',hue:22,d:'Giardini nuovi sopra un vecchio cimitero. Nessuno scava volentieri.'},
 suburra:{n:'Suburra',a:'nella Suburra',lon:795,lat:268,sky:'insule',hue:14,d:'Sei piani di inquilini e un solo pozzo. Qui le notizie scendono le scale da sole.'},
 campidoglio:{n:'Campidoglio',a:'sul Campidoglio',lon:415,lat:318,sky:'templi',hue:40,d:'Templi, archivi e oche. Le oche hanno la carriera più lunga.'},
 foro:{n:'Foro',a:'al Foro',lon:620,lat:352,sky:'templi',hue:36,d:'Tutti parlano, qualcuno ascolta, uno prende appunti.'},
 palatino:{n:'Palatino',a:'sul Palatino',lon:575,lat:486,sky:'colle',hue:28,d:'Le case migliori di Roma. Le porte di servizio sono sul retro.'},
 celio:{n:'Celio',a:'sul Celio',lon:890,lat:446,sky:'colle',hue:18,d:'Caserme, orti e vedove molto informate.'},
 circo:{n:'Circo Massimo',a:'al Circo Massimo',lon:735,lat:578,sky:'circo',hue:32,d:'Quando non corrono i carri, corrono le scommesse.'},
 aventino:{n:'Aventino',a:'sull’Aventino',lon:478,lat:622,sky:'colle',hue:350,d:'La plebe ci saliva per protestare. Ora ci sale per l’affitto.'},
 trastevere:{n:'Trastevere',a:'in Trastevere',lon:165,lat:432,sky:'insule',hue:200,d:'Di là dal fiume le leggi arrivano stanche.'},
 emporio:{n:'Emporio',a:'all’Emporio',lon:250,lat:628,sky:'fiume',hue:205,d:'Anfore da tutto il mondo e un monte intero di cocci.'},
 appia:{n:'Via Appia',a:'sulla via Appia',lon:1050,lat:620,sky:'strada',hue:48,d:'Pini, tombe e viaggiatori che giurano di essere soli.'}
};
/* le chiavi "come" riprendono gli effetti del core */
const ROLES={
 cassiere:{n:'Usuraio',ph:'Prestiti',d:'Mezza Roma gli deve dei soldi. L’altra metà gli deve dei favori.',e:'Compra il silenzio: gli informatori costano 100 in più.'},
 falsario:{n:'Falsario',ph:'Sigilli',d:'Rifà qualunque anello. Una volta ha rifiutato l’originale.',e:'Semina prove false: più indizi incerti mentono.'},
 corriere:{n:'Tabellario',ph:'Dispacci',d:'Porta lettere a piedi, di corsa, e le legge mentre riprende fiato.',e:'Avvisa in tempo: i suoi cambiano quartiere più spesso.'},
 cifrista:{n:'Copista',ph:'Scritture',d:'Scrive al contrario per abitudine, e per abitudine nega.',e:'Cifrari più duri: due lettere note in meno.'},
 armiere:{n:'Lanista',ph:'Gladiatori',d:'Affitta gladiatori a giornata. Il vitto è a parte.',e:'Rinforza i covi: una guardia in più.'},
 tecnico:{n:'Bestiario',ph:'Bestie',d:'Addestra oche, cani e, dicono, un senatore.',e:'Protegge i covi: più oche e più cani.'},
 autista:{n:'Auriga',ph:'Carri',d:'Quattro vittorie al circo, undici cause per danni.',e:'Insegna agli altri a guardarsi le spalle: ti notano prima nei pedinamenti.'},
 talpa:{n:'Senatore',ph:'Voti',d:'Siede in terza fila e vota sempre con chi parla per ultimo.',e:'Sa come lavoriamo: lasci tracce più in fretta.'},
 regista:{n:'Patrono',ph:'Regia',d:'Ogni mattina cento persone lo salutano. Nessuna sa dire che faccia abbia.'}
};
const TRAITS={
 capelli:{n:'Capelli',v:['neri','castani','biondi','rossi','grigi']},
 occhiali:{n:'Orecchini',v:['con orecchini','senza orecchini']},
 segno:{n:'Segno',v:['cicatrice','neo','naso rotto','nessun segno']},
 mano:{n:'Mano',v:['destra','sinistra']},
 vizio:{n:'Vizio',v:['garum','dadi','vino','fichi','oroscopi']},
 accento:{n:'Accento',v:['romano','greco','gallico','egizio','iberico']},
 copricapo:{n:'Capo',v:['alloro','cappuccio','testa scoperta']},
 passo:{n:'Passo',v:['svelto','lento','zoppicante']}
};
const TCLUE={
 capelli:v=>[`Un capello ${{neri:'nero',castani:'castano',biondi:'biondo',rossi:'rosso',grigi:'grigio'}[v]} su una toga lasciata in fretta alla lavanderia.`,`Il barbiere del vicolo ricorda bene i capelli ${v}.`],
 occhiali:v=>v[0]==='c'?['Un orafo riconosce il lavoro: un paio di cerchi, pagati in anticipo.','Una lucerna ha illuminato per un attimo due orecchini d’oro.']:['L’orafo della via Sacra non ha mai servito questa persona.','Un testimone è sicuro: orecchie nude, nessun gioiello.'],
 segno:v=>({cicatrice:['Un medico greco ricorda una sutura sulla guancia, pagata in olive.','Un testimone parla di una cicatrice sul volto.'],neo:['Un ritratto a encausto mostra un neo sotto l’occhio.','La nutrice, interrogata con garbo, nomina un neo.'],'naso rotto':['Un pugile delle terme si vanta di avergli rotto il naso.','Il profilo su un cammeo ha il naso visibilmente storto.'],'nessun segno':['Lo scultore si lamenta: un volto senza niente da scolpire.','Tre testimoni, stessa risposta: nessun segno particolare.']}[v]),
 mano:v=>[`I solchi sulla cera pendono da un lato: scrive con la ${v}.`,`Alle terme regge la coppa con la ${v}, sempre.`],
 vizio:v=>({garum:['Un’anforetta di garum, vuota. L’odore no.','Mette il garum anche sul dolce: i cuochi ne parlano ancora.'],dadi:['Due dadi d’osso, uno piombato male.','Debiti di gioco in quattro taverne: sempre ai dadi.'],vino:['Conto aperto da un vinaio, e il vinaio ha comprato casa.','Una coppa ancora tiepida, vino e miele.'],fichi:['Piccioli di fico ovunque, anche nel cassetto dei contratti.','Un fruttivendolo gli tiene da parte i fichi migliori.'],oroscopi:['Una tavoletta astrologica: oggi sconsigliava le visite.','Paga un astrologo fisso, che gli predice soprattutto altre parcelle.']}[v]),
 copricapo:v=>({alloro:['Foglie di alloro secche sul cuscino.','Porta una corona d’alloro anche dal macellaio.'],cappuccio:['Fili di lana grossa: un mantello col cappuccio.','Un portinaio descrive un cappuccio, mai abbassato.'],'testa scoperta':['Sotto il sole di mezzogiorno girava a testa scoperta.','Nessuna corona e nessun cappuccio, dicono in tre.']}[v]),
 passo:v=>[`Lo schiavo della porta riconosce i passi: passo ${v}.`,`Impronte di sandali nella polvere: passo ${v}.`],
 accento:v=>[`Ha ordinato da bere con accento ${v}, senza dubbi.`,`Il banditore, che di voci se ne intende, giura: accento ${v}.`]
};
const TALK={vino:{ok:'fretta',no:'prove',x:'Guarda la brocca ogni due respiri. Aspettare lo logora.'},fichi:{ok:'garbo',no:'fretta',x:'Si è sistemato le pieghe della toga prima di sedersi. Ci tiene a essere trattato bene.'},dadi:{ok:'prove',no:'garbo',x:'Studia le tue mani, non il tuo viso. Rispetta solo chi ha qualcosa da mostrare.'},garum:{ok:'garbo',no:'prove',x:'Chiede se è rimasto qualcosa da mangiare. Davanti ai documenti si paralizza.'},oroscopi:{ok:'prove',no:'fretta',x:'Sapeva dagli astri che oggi avrebbe avuto visite. Serve un argomento più solido di Saturno.'}};
const TALKS={fretta:{n:'Metti fretta',hit:['Guarda la clessidra, poi la porta. Qualcosa comincia a cedere.','Risponde prima che tu finisca la domanda.'],mid:['Sospira e guadagna tempo.','Dice una data, poi la corregge col calendario vecchio.'],bad:['Incrocia le braccia. Per lui la notte può durare quanto vuole.','Sorride: la tua fretta gli ha appena detto molto.']},
 prove:{n:'Mostra le tavolette',hit:['Legge la cera due volte. La seconda, sottovoce.','Riconosce il proprio sigillo e smette di negare.'],mid:['Rigira la tavoletta senza commentare.','Ammette solo quello che è già scritto.'],bad:['Fissa il sigillo e chiede un avvocato. Magari quello bravo, coi ceci.','Davanti alla cera ammutolisce.']},
 garbo:{n:'Offri da bere',hit:['Accetta la coppa, poi comincia dall’inizio. Dal nonno.','Per la prima volta ti chiama per nome.'],mid:['Ringrazia. Parla del raccolto, ma almeno parla.','Beve con calma e concede un dettaglio.'],bad:['Fa assaggiare il vino prima a te. Poi tace.','Prende la gentilezza per debolezza.']}};
const SCHEDA=t=>`capelli ${t.capelli}, ${t.occhiali}, ${t.segno}, mano ${t.mano}, ${t.vizio}, accento ${t.accento}, ${t.copricapo}, passo ${t.passo}`;
const NAMES={
 f:['Livilla','Drusia','Calvia','Plozia','Sabina','Marzia','Tullia','Ottavilla','Vibia','Norbana','Sestia','Fulvia','Aurelia','Petronia','Gavia','Servilla'],
 m:['Gneo','Aulo','Quinto','Sesto','Tiberio','Decimo','Spurio','Manio','Lucio','Servio','Tito','Vibio','Gavio','Marco','Numerio','Appio'],
 s:['Nasica','Murena','Strabone','Cicala','Lentezza','Papavero','Tubero','Cocuzza','Bestia','Orecchia','Pavone','Lattuga','Ceciola','Barbula','Cornice','Tegola','Volpicella','Dolabra','Labeone','Porcina','Macella','Trebbia','Sardella','Vespillo','Pansa','Capocchia','Gurgite','Fabula','Merula','Lamia','Buteone','Scipolla','Regolo','Asina','Calamita','Dentice','Gracula','Ortica','Musca','Pulcra']};

const CAMPAIGN=[
 {org:'Sodalizio delle Idi Corte',op:'Calendario Zoppo',n:5,brief:['Mancano tre giorni al calendario di quest’anno. Qualcuno li ha tolti di notte, uno alla volta, e i sacerdoti giurano che va bene così.','Il Sodalizio vuole cancellare il giorno delle elezioni, in modo che nessuno debba perderle.'],goal:'far sparire dal calendario il giorno del voto',end:'I tre giorni sono stati ritrovati in un armadio del tempio. Uno era già stato usato.'},
 {org:'Fratelli del Garum',op:'Salsa Nera',n:5,brief:['Al banchetto dei consoli serviranno quaranta portate, e trentanove sono sicure.','I Fratelli controllano le cucine, le anfore e l’assaggiatore. L’assaggiatore, soprattutto, ha chiesto ferie.'],goal:'servire ai due consoli l’ultima cena della loro carriera',end:'Il banchetto si è tenuto lo stesso. Nessuno ha osato toccare la salsa.'},
 {org:'Compagnia dei Tegolai',op:'Tetto Caldo',n:6,brief:['La Compagnia possiede l’unica squadra di pompieri di Roma. Arriva sempre per prima, a volte prima dell’incendio.','Mentre la casa brucia, offre di comprarla a metà prezzo. Ora ha messo gli occhi su un quartiere intero.'],goal:'incendiare la Suburra e ricomprarla per due soldi',end:'I secchi sono pieni, le torce spente e gli affitti, purtroppo, invariati.'},
 {org:'Collegio dei Dadi',op:'Urna Piena',n:6,brief:['Alle prossime elezioni hanno già votato in dodicimila. Le urne aprono fra otto giorni.','Il Collegio ha comprato le urne, i conteggi e perfino il banditore. Gli mancano soltanto due consoli da nominare.'],goal:'scegliere i prossimi consoli con un dado piombato',end:'Si vota di nuovo. I morti, questa volta, restano a casa.'},
 {org:'Amici di Nettuno',op:'Acqua Muta',n:7,brief:['Stanotte la fontana sotto il nostro ufficio ha smesso di parlare. È l’unica cosa a Roma che non aveva mai taciuto.','Gli Amici vogliono chiudere tutti gli acquedotti e vendere l’acqua a coppe. Questa volta giocano in casa nostra.'],goal:'assetare Roma e farsi pagare ogni sorso',end:'L’acqua corre di nuovo. Nella vasca hanno trovato un anello col sigillo del Patrono di tutti i Patroni.'},
 {org:'Gli Ottimi Amici',op:'Toga Rossa',n:8,brief:['Cinque congiure, cinque Patroni, un solo sigillo. Qualcuno le ha pagate tutte e adesso ha finito la pazienza.','Alla prossima seduta trecento senatori entreranno nella Curia. Gli Ottimi Amici contano di farne uscire molti meno.'],goal:'rovesciare il Senato durante una seduta',end:'La seduta si è svolta. È stata noiosissima, e nessuno ne è mai stato così felice.'}
];
const FREE_ORGS=['Sodalizio del Cinghiale','Collegio dei Fulloni','I Nottambuli del Velabro','Figli della Lupa Zoppa','Compagnia della Porpora','I Cugini di Catone'];
const FREE_OPS=[['Oca Bugiarda','far tacere le oche del Campidoglio per una notte'],['Pane Bianco','nascondere il grano di Roma e triplicarne il prezzo'],['Statua Muta','sostituire la testa a tutte le statue del Foro'],['Vento in Borsa','rubare la paga di due legioni'],['Colle Ottavo','vendere un colle che non esiste a trenta senatori'],['Fegato Storto','corrompere gli aruspici prima della guerra']];

const AGENTS=[
 {id:'nives',n:'Livilla Nerva',g:'f',d:'Riparava tetti di notte. Quasi sempre su richiesta.',sk:{ombra:3,volante:1,segnali:2,cifra:1},look:{capelli:'neri',occhiali:'con orecchini',segno:'neo',copricapo:'testa scoperta'}},
 {id:'tancredi',n:'Gavio Rustico',g:'m',d:'Ex auriga dei Verdi. Frena soltanto per le vestali.',sk:{ombra:1,volante:3,segnali:1,cifra:2},look:{capelli:'castani',occhiali:'senza orecchini',segno:'naso rotto',copricapo:'testa scoperta'}},
 {id:'dalila',n:'Eudora di Rodi',g:'f',d:'Insegnava retorica ai figli dei consoli. Conosce tutti i loro alibi.',sk:{ombra:1,volante:1,segnali:3,cifra:2},look:{capelli:'rossi',occhiali:'con orecchini',segno:'nessun segno',copricapo:'alloro'}}
];
const SKILLS={ombra:{n:'Ombra',d:'Sandali più silenziosi, scassi più rapidi, aghi in più'},volante:{n:'Redini',d:'Biga più agile, meno riconoscibile, più forte al circo'},segnali:{n:'Retorica',d:'Ascolti meglio alle terme, convinci meglio in Senato'},cifra:{n:'Cifra',d:'Più lettere già note nei messaggi'}};
const GEAR={dardi:{n:'Aghi al papavero',s:'Aghi',c:60,max:12,d:'Una cerbottana, un sonno. Click sinistro.'},fumo:{n:'Fumo egizio',s:'Fumo',c:120,max:4,inizio:1,d:'Nuvola d’incenso che blocca la vista. Tasto 1.'},esca:{n:'Assi sonanti',s:'Assi',c:90,max:4,inizio:2,d:'Una moneta che rotola attira qualunque guardia. Tasto 2.'},emp:{n:'Otri di Libeccio',s:'Otre',c:180,max:3,inizio:1,d:'Vento in un otre: spegne le lucerne e zittisce oche e cani per 12 secondi. Tasto 3.'},benda:{n:'Unguento greco',s:'Cura',c:100,max:3,inizio:1,d:'Recupera 40 punti salute. Brucia, quindi funziona. Tasto 4.'}};
const DIFF=[
 {n:'Brezza',d:'Tempi larghi, guardie distratte.',iv:48,guard:-1,see:.75,dmg:.6,sig:1.3,keys:7,rep:.7,auto:true},
 {n:'Maestrale',d:'L’esperienza consigliata.',iv:38,guard:0,see:1,dmg:1,sig:1,keys:5,rep:1,auto:true},
 {n:'Burrasca',d:'Meno ore, occhi più attenti. I sospetti li escludi tu.',iv:31,guard:1,see:1.2,dmg:1.25,sig:.85,keys:3,rep:1.2,auto:false},
 {n:'Fortunale',d:'Per chi ha già attraversato qualche Rubicone.',iv:26,guard:2,see:1.4,dmg:1.6,sig:.72,keys:2,rep:1.4,auto:false}];
const RANKS=['Idraulico','Cliente','Questore','Edile','Pretore','Console'];
/* chiavi del core: magazzino = horreum, villa = domus, ufficio = archivio, nave = tempio */
const HIDE={magazzino:['Granaio','Deposito','Fullonica'],villa:['Domus','Casa','Dimora'],ufficio:['Archivio','Scuola','Bottega'],nave:['Tempio','Sacello','Santuario']};
const HIDE2={magazzino:['delle Anfore','del Sale','dei Due Topi','della Lana Bagnata','del Mugnaio Cieco'],villa:['del Fauno Triste','dei Pavoni','della Fontana Secca','delle Tre Vedove','del Mosaico Storto'],ufficio:['dei Contratti','del Retore Muto','delle Mappe','del Notaio Lesto','delle Cere'],nave:['di Mercurio Distratto','della Fortuna Voltata','di Giano Guercio','delle Ninfe Offese','di Vulcano Tiepido']};

const MSGT={capelli:v=>`HA SEMPRE I CAPELLI ${v}`,occhiali:v=>v[0]==='c'?'NON SI SEPARA DAGLI ORECCHINI':'NON PORTA MAI ORECCHINI',segno:v=>v==='nessun segno'?'NON HA NESSUN SEGNO SUL VOLTO':v==='cicatrice'?'SI RICONOSCE DALLA CICATRICE':v==='neo'?'SI RICONOSCE DAL SUO NEO':'SI RICONOSCE DAL NASO ROTTO',mano:v=>`SIGILLA TUTTO CON LA MANO ${v}`,vizio:v=>`NON RINUNCIA MAI ${{garum:'AL SUO GARUM',dadi:'A UN TIRO DI DADI',vino:'A UNA COPPA DI VINO',fichi:'AI SUOI FICHI',oroscopi:'AL SUO OROSCOPO'}[v]}`,accento:v=>`PARLA CON ACCENTO ${v}`,copricapo:v=>v==='testa scoperta'?'GIRA SEMPRE A TESTA SCOPERTA':`PORTA SEMPRE ${v==='alloro'?'LA CORONA DI ALLORO':'IL CAPPUCCIO'}`,passo:v=>`HA IL PASSO ${v}`};
const MSG_INIZIO=['SALUTE A TE','LEGGI E CANCELLA LA CERA','AI SOLI AMICI','DA BRUCIARE SUBITO'];
const MSG_FINE=['NESSUNO PARLI PRIMA DELLE IDI','ATTENDERE IL TERZO CANTO DEL GALLO','LA CENA RESTA CONFERMATA','CI VEDIAMO DIETRO IL TEMPIO'];
