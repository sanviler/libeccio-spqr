# Libeccio - SPQR

Gioco originale di congiure e indagini nella Roma degli ultimi anni della Repubblica, con orazioni in Senato, corse al circo e oche da guardia.

**Gioca:** https://sanviler.github.io/libeccio-spqr/ (si può aggiungere alla schermata Home e funziona senza rete)  
**Senza internet:** scaricare [SPQR.html](https://sanviler.github.io/libeccio-spqr/SPQR.html) e aprirlo con un browser su PC.

## Sorgenti
| Percorso | Contenuto |
|---|---|
| `gioco.json`, `testi.js`, `mondo.js` | nomi, testi, quartieri, campagna |
| `a_*.js` | parti riusabili, regolate da parametri: `a_segni` (auspici), `a_arringa` (orazione), `a_corsa` (corsa su ovale), `a_travestimento` (toga), `a_scatto` (frusta) |
| `b_` ... `h_*.js` | tinte e mattoni grafici, ritratti, città e mappa, incursione, biga, terme, mercato |
| `i_musica.js` | musica e suoni |
| `m_senato.js` | regole proprie: Senato, auspici, plebe, ludi |
| `font/` | Cinzel |
| `stile.css`, `icone/` | aspetto |
| `prove/` | prove automatiche del gioco (Node e Playwright) |
| `motore/` | copia numerata di Libeccio Engine. Non si modifica qui: `python3 motore/build.py` avvisa se è stata cambiata |
| `docs/` | il sito, prodotto dalla costruzione |

Costruire: `python3 motore/build.py` (basta Python 3). Istruzioni complete in `motore/GUIDA.md`.

## Materiali di altri
Font Bodoni Moda e Barlow, licenza SIL OFL (`motore/fonts/`). Font Cinzel, licenza SIL OFL (`font/`).
