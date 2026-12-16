# Città Fulmine · Campagna 2040

Anteprima isolata per il collaudo: non è il gioco ufficiale e non va unita al ramo principale. Nessuna modifica alla Home, ai salvataggi o all’economia.

`npm run dev` avvia la demo. La città entra per intero senza riquadri o scorrimento. Sugli schermi larghi il paesaggio prosegue ai lati senza spostare gli edifici. Tocca un edificio per far emergere solo quello e vedere le azioni disponibili subito sotto. Il tasto ⛶ attiva lo schermo intero del browser, se supportato.

## Revisione del territorio
- La Torre d’osservazione è una struttura alta e slanciata sulla piazzola originale in alto a sinistra. Dalla finestra si vede il panorama della parte alta di Fulmine, senza inquadrare la Biblioteca o l’arena. Il binocolo ingrandisce lo stesso panorama, come il meccanismo della Biblioteca della Home.
- L’orizzonte e la veduta condividono colonne di basalto, foschia di tempesta e parafulmini in rame sulle creste.
- I sei restauri attivano elementi diversi di Fulmine: parafulmine della torre, alimentazione dell’officina, insegna al plasma dello shop, tre contatti delle serrature, anello e archi dell’arena, sigillo conduttivo del sesto edificio.

## Percorso di prova
Nove incontri distinti → arena → simula la sconfitta del boss → restaura i sei edifici con i crediti Fulmine di prova. Ogni edificio ha un solo restauro. Le tre chiavi di prova aprono tre botole indipendenti. Premi “Azzera prova” per tornare allo stato iniziale.

Shop e officina mantengono le funzioni previste per carte e macchine di Fuoco, ma non hanno ancora acquisti o potenziamenti reali. Costi e crediti sono solo di prova. Non si anticipano i premi delle botole né il contenuto del sesto edificio.

- `npm test`: regole della demo.
- `QA_URL=http://127.0.0.1:4173/ node controllo-browser.cjs`: percorso in Chromium con Playwright installato (facoltativi `PLAYWRIGHT`, `CHROMIUM` e `QA_DIR`).
- `node standalone.cjs`: genera una copia HTML offline senza dipendenze esterne.

## Città viva: livelli separati
- Il torrente e le cascate mantengono la stessa corrente e lo stesso movimento della schiuma della versione precedente. Nessuna modifica al percorso o alla velocità dell’acqua.
- Alberi, rametti e fiori sono ritagli nitidi su livelli a parte, con punti fermi alla base e oscillazioni proprie. Non si deforma più la fotografia della vegetazione.
- Le nuvole sono masse distinte che si spostano sul fondo, dietro le scariche, senza ondulare tutto il cielo. Fulmini e pioggia sono su un altro livello: gocce più fitte a distanza e un livello di pioggia vicina che attraversa anche i tetti senza coprire i comandi; scariche ramificate più luminose e persistenti, senza raffiche.
- I sei edifici e le azioni restano ancorati alla mappa. Audio su richiesta e moto ridotto di sistema sono invariati.
- `QA_URL=file:///…/Citta-Fulmine-animazione-a-livelli.html node controllo-strati.cjs` controlla livelli separati, telefono/desktop e moto ridotto. `OLD_WATER` (facoltativo) indica il file del motore della versione precedente per confrontare la corrente. Richiede Playwright e pngjs.

## Schermi pieghevoli e verifica
- Telefono, Fold aperto e tablet touch usano la stessa inquadratura e gli stessi sei lotti. Lo spazio laterale è una sfumatura della stessa immagine, non altro territorio. Solo sul desktop con puntatore fine la scenografia continua ai lati.
- `node controllo-fold.cjs` controlla il tocco, la stessa posizione dei lotti, il menu sotto l’edificio e il passaggio a telefono, Fold, tablet e orizzontale.
- `node controllo-meteo.cjs` controlla pioggia e lampi negli stessi istanti su telefono e desktop. Con `OLD_WEATHER` confronta il vecchio effetto con il nuovo.

## Abitanti e sfidanti in 3D
- Le nove sfide usano i GLB e le texture originali del gioco, con animazioni di riposo e scala a distanza. Toccando il personaggio o lo stemma si apre la scheda: usa il cursore per ruotare il modello e “Primo piano” per avvicinarti.
- I due abitanti, distinti dagli sfidanti, lavorano sulla conduttura in rame e sulla lanterna al ponte. Senza WebGL si usano le immagini 2D di riserva; con movimento ridotto i modelli restano fermi.
- I modelli GLB sono locali e non richiedono servizi esterni. `npm run build:personaggi` (dopo l’installazione delle dipendenze) rigenera il bundle da `src3d/`.
- `node controllo-personaggi3d.cjs` verifica i nove modelli, gli abitanti, i tocchi sui distintivi e sui corpi e la rotazione in scheda. Richiede Chromium WebGL2 e Playwright.

## Effetti sulle scariche
- Durante la scarica, brevi riflessi freddi seguono tetti, pietre bagnate e anello dell’arena. Le scintille restano vicine al parafulmine colpito. La cadenza dei lampi, la pioggia e la corrente del torrente non cambiano.
