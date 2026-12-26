# Guida del Libeccio Engine

Il motore contiene regole, missioni, interfaccia, comandi a tocco, audio, strumenti e prove. Un gioco "Libeccio - qualcosa" aggiunge mondo, testi, aspetto e meccaniche proprie nel suo repository, e tiene in `motore/` una copia esatta e numerata del motore.

## Fare un gioco nuovo
1. `python3 strumenti/nuovo.py ../libeccio-nome id-del-gioco "Libeccio - Nome"`. La cartella che nasce si gioca subito.
2. Cambiare i file qui sotto, poi `python3 motore/build.py` dal gioco. Il risultato è in `docs/`: il sito e il file unico da scaricare.
3. Creare il repository `libeccio-nome` e scegliere `main` e `/docs` nelle impostazioni Pages.
4. Fare il commit di `registro.json` nel motore: riserva i prefissi del gioco. Tutti i giochi stanno sullo stesso dominio e il browser dà loro una memoria sola.

| File | Obbligatorio | Cosa contiene |
|---|---|---|
| `gioco.json` | sì | `id`, nome, titolo, versione, `salvataggi` e `cache` (uguali a `registro.json`), `nomi`, `colori` del canvas, `moduli`, `usa` |
| `testi.js` | sì | `Object.assign(TESTI,{...})`: qualunque chiave di `motore/core/006_testi.js`, più quelle proprie |
| `mondo.js` | sì | città, ruoli, tratti e frasi, campagna, agenti, attrezzi, difficoltà, gradi, covi, frasi cifrate |
| altri `*.js` | no | meccaniche e disegni, in ordine alfabetico **dopo** il core e i moduli facoltativi |
| `stile.css`, `font/` | no | CSS in coda a quello del core, font propri con la loro licenza |
| `icone/icon-180/192/512.png` | no | se mancano usa quelle del motore |

Ordine: util, ganci, testi del core, `testi.js`, audio, `mondo.js`, core, moduli facoltativi, altri file del gioco, avvio. I testi si cambiano solo in `testi.js`: più tardi alcune tabelle li hanno già letti.

- In `testi.js`: `{0} {1}` sono valori; `{capo} {rivale} {agenzia} {ufficio} {direzione}` vengono da `nomi`. Le frasi del core li trattano al maschile ("il {rivale}"): se il genere cambia, riscrivere quelle frasi.
- La chiave `regista` di `ROLES` è fissa (chi dirige), il nome mostrato è libero. Gli altri ruoli possono avere chiavi nuove: `come:'talpa'` eredita l'effetto di quel ruolo. `f:1` se il nome è femminile. Servono almeno tanti ruoli quanti `n` nei casi e almeno 6 città.
- Tratti con chiavi diverse da quelle attuali richiedono anche `portrait()`, `SCHEDA`, `TCLUE`, `MSGT` e la missione Appostamento; cambiare solo i valori richiede `portrait()`.

## Moduli facoltativi
Si chiedono con `"usa":["risorsa","cimici"]` in `gioco.json`. Chi non li chiede non li riceve, quindi aggiungerne uno al motore non cambia i giochi esistenti. Istruzioni in testa a ogni file di `moduli/`, esempio completo in `modello/moduli.js`.

| Modulo | A che serve | Nato in |
|---|---|---|
| `finestre` | scelte grandi comode a dito, notizie rimandate | Covert Operation, Arrrrr!! |
| `note` | righe proprie in città, diario e mappa | Covert Operation |
| `casi` | città del giorno, spostare un membro | Covert Operation |
| `risorsa` | valore 0-100 con soglie, crisi, indicatore anche in missione | Oiccebil (Lucidità), Arrrrr!! (Morale) |
| `coperture` | identità che aiuta un'attività e ne ostacola un'altra | Covert Operation |
| `cimici` | congegno che passa indizi nel tempo | Covert Operation |
| `pezzi` | oggetto da comporre che apre qualcosa in una città | Arrrrr!! (mappe del tesoro) |

## Moduli accesi di serie
In `gioco.json`, `"moduli":{"rivale":false}`. Tutti accesi se non detto; si possono cambiare anche durante il gioco (`MODULI.appostamento=false`).
`dubbi`, `tracce`, `rivale`, `sorveglianza`, `interrogatorio`, `appostamento`, `vedetta`, `quadro`, `codice`, `testimoni`. `rivaleDalCaso`: primo caso della campagna col rivale, da 0. Spegnendo un modulo, ritoccare i testi della guida che lo citano.

## Agganci
**Eventi**, `quando(nome, dati=>{...})`:

| Nome | Dati | Quando |
|---|---|---|
| `carriera`, `caso` | `{}`, `{r}` (generatore casuale) | carriera nuova, caso creato |
| `migra` | `{da}` | partita caricata: completare ciò che manca |
| `tempo` | `{ore,da,tel}` | dopo ogni avanzamento; `tel` è l'elenco delle notizie |
| `messaggio` | `{msg,indizi}` | messaggio decifrato; si può aggiungere a `indizi` |
| `arresto`, `accordo`, `interrogatorio` | `{i}`, `{i,indizi}`, `{i,punti,indizi}` | `i` è l'indice del membro |
| `imboscata`, `trappola` | `{ok,per}`, `{ok}` | `per`: tracce, rivale, blocco |
| `missione` | `{tipo,opt,ok,esito}` o `{tipo,squadra:true,ok,indizi}` | fine di una missione |
| `cattura`, `riposo`, `fineCaso` | `{}`, `{}`, `{esito}` | |
| `inizio`, `passo`, `disegno` | `{tipo,M,opt}`, `{tipo,M,dt}`, `{tipo,M,ctx}` | in ogni missione: avvio, ogni passo, sopra l'immagine (barra compresa) |
| `interazioni` | `{M,aggiungi}` | infiltrazione: `aggiungi(oggetto,x,y,etichetta,secondi,azione)` |
| `scena` | `{M,ctx,vede}` | infiltrazione: disegno nel mondo, sotto al giocatore |
| `prova`, `attrezzo`, `dardo` | `{k,o,M}`, `{k,M}`, `{M,g}` | `dardo`: rispondere `true` per annullare il sonno |
| `cifraPronta` | `{msg}` | sala cifra disegnata: collegare qui i pulsanti aggiunti |

**Eventi attesi**: la funzione può essere `async` e aprire finestre; se risponde `true` il core si ferma e il Gioco decide la schermata seguente. `primaFascicolo`, `arrivo` `{citta}`, `dopo` `{ore}` (dopo ogni azione che consuma tempo).

**Valori**, `modifica(nome,(valore,info)=>nuovo)`: `tracce` `{per}` (foto, radio, pedina, infil, squadra, rivale, copertura, riposo, accordo, mandato), `bugie`, `ore` `{azione}` (chiavi di `ORE`; si aggiorna anche l'etichetta), `prezzo` `{cosa}` (attrezzo o `voci`), `viaggio` `{da,a}`, `opzioni` `{tipo}` (opzioni della missione: `lvl`, `guardie` ±n, `buio`, `tech`, `arm`, `covo`), `guida` (elenco dei riquadri di Come si gioca).

**Interfaccia**, `aggiungi(nome,()=>...)`: `barra` e `cifra` `{msg}` restituiscono HTML; `citta` un elenco `{id,nome,costo,testo,off,fai}`; `negozio` un elenco `{nome,testo,etichetta,off,fai}`.

**Altro**
- Stato proprio: `G.ext` (carriera) e `C().ext` (caso). Si salvano da soli.
- Attrezzo nuovo: `GEAR.x={n,s,c,max,inizio,d,tasto:'Digit5',usa(M,punto){}}`. Compare in negozio, barra e pulsanti a dito.
- Missione nuova: oggetto con `start(opt,cb)`, `update(dt)`, `draw(ctx)`, `finish(esito)`; per il tocco `tasti:[['Space','Tira','a1']]`, `leva:true`, `trascina:true`; `abbandono` è l'esito se si abbandona. Registrarla in `MISSIONI`, spiegarla in `HOW` (e `HOWT` per il tocco), avviarla con `preMission('nome')` e un metodo `lancia(k,h)`.
- `chiudiCarriera(html)` chiude la partita con una schermata propria.
- Qualunque funzione o tabella del core si sostituisce o si avvolge: `const base=newMsg;newMsg=(...a)=>{const m=base(...a);return m;};`. Vale per `drawTitle`, `drawCity`, `drawDesk`, `buildMap`, `portrait`, `PAL`, `MARE`, `Audio_`. Usarlo quando non c'è un aggancio: è più fragile se il core cambia.
- Trappola: una variabile locale chiamata come una funzione del core (`tx`, `mod`, `slot`, `ore`...) la nasconde. `strumenti/ombre.js` la trova.

## Ogni modifica a un gioco torna al motore
Regola del progetto: un gioco nuovo o una novità in un gioco esistente si chiudono solo quando il motore è stato aggiornato.

**Dove va ogni cosa**

| Che cosa è cambiato | Dove va |
|---|---|
| Difetto o miglioria del core, colore o testo fisso, aggancio mancante | `core/` del motore. Mai correggere `motore/` dentro un gioco |
| Meccanica o strumento che un altro gioco potrebbe usare | `moduli/`, con nomi, numeri e testi passati dal gioco, più un esempio in `modello/moduli.js` e una prova in `modello/prove/moduli.js` |
| Prova o strumento di sviluppo | `test/` o `strumenti/` |
| Città, storia, testi, disegni, taratura | resta nel gioco |

**Lista di chiusura per chi lavora su un gioco**
1. Modifica pronta e provata nel gioco, commit.
2. Scegliere la riga della tabella qui sopra. Se qualcosa è riusabile, aggiungerlo a `RIPORTI.md` del motore.
3. Portarlo nel motore, provarlo col modello, segnare la riga come fatta. Se è troppo grande per farlo subito, la riga resta "da portare".
4. Se è cambiato `core/`, aumentare `core/VERSIONE`.
5. `python3 strumenti/controlla.py --esaminato ../libeccio-<gioco>`, poi commit del motore.

`python3 strumenti/controlla.py ../libeccio-*` elenca i commit dei giochi non ancora esaminati, le copie di `motore/` ritoccate a mano e chi ha un core vecchio.

## Aggiornare un gioco quando cambia il motore
1. `python3 strumenti/aggiorna.py ../libeccio-<gioco>`: sostituisce `motore/` e ricostruisce `docs/`. Si ferma se `motore/` era stato ritoccato a mano.
2. `node motore/test/confronto.js vecchio.html` confronta 75 schermate con la build precedente. Poi le prove del gioco.
3. Aumentare `versione` in `gioco.json`, ricostruire, commit. Il commit su `main` pubblica.

I giochi si aggiornano uno alla volta, quando conviene: finché non si fa, restano sulla copia che hanno.

## Prove
Una volta sola: `npm install --no-save playwright` e `npx playwright install chromium`. Dal gioco: `node motore/test/<file>.js`. Dal motore: `GIOCO=../libeccio-<gioco> node test/<file>.js`; senza `GIOCO` usa il modello.

| File | Cosa prova |
|---|---|
| `camp.js 0..3` | campagna intera cliccata da sola, per difficoltà |
| `bots.js '[1]' touch` | piloti automatici delle missioni |
| `guida.js`, `mob.js p` o `l`, `safari.py`, `pwa.js` | tocco, schermi piccoli, motore di Safari, uso senza rete |
| `s2.js`, `v13.js` | salvataggi e interfaccia; moduli della 1.3 (dà per accesi tutti i moduli) |
| `durata.js file.html difficoltà quante` | durata simulata dei casi, per confrontare due versioni |
| `modello/prove/modello.js`, `modello/prove/moduli.js` | solo nel motore: agganci e moduli facoltativi |
| `confronto.js vecchio.html [nuovo.html]` | 75 schermate confrontate fra due versioni dello stesso Gioco |

Da sistemare: da Covert Operation 1.4 dopo il fascicolo compare la scelta della copertura, e `mob.js`, `shots.js`, `s2.js`, `safari.py` si fermano lì. Toccare il primo `.colista .act` se c'è, oppure impostare `CO.x().cop={k:'perito',bruciata:false}` dopo `newCareer`.

