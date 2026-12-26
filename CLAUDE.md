# Regole per lavorare su questo gioco
- `motore/` non si modifica qui. Difetti e agganci mancanti si correggono nel repository del motore, poi si riporta la copia nuova.
- Ogni aggiunta o modifica si chiude con il riporto nel motore di ciò che è riusabile: vedi "Ogni modifica a un gioco torna al motore" in `motore/GUIDA.md`.
- Un commit su `main` che cambia `docs/` pubblica il gioco: prima costruire, provare su PC e a dito in verticale e orizzontale, aumentare `versione` in `gioco.json`.
- `salvataggi` e `cache` in `gioco.json` non si cambiano: si perderebbero le partite.
- Opera originale. Testi in italiano.
