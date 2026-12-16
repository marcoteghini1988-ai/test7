# Città Fulmine · Campagna 2040

Anteprima isolata per il collaudo: non è il gioco ufficiale e non va unita al ramo principale. Nessuna modifica alla Home, ai salvataggi o all’economia.

`npm run dev` avvia la demo. La città entra per intero senza riquadri o scorrimento. Sugli schermi larghi il paesaggio prosegue ai lati senza spostare gli edifici. Tocca un edificio per far emergere solo quello e vedere le azioni disponibili subito sotto. Il tasto ⛶ attiva lo schermo intero del browser, se supportato.

## Revisione del territorio
- La Torre d’osservazione è di nuovo sulla piazzola originale in alto a sinistra. Dalla finestra si vede il panorama della parte alta di Fulmine, senza inquadrare la Biblioteca o l’arena. Il binocolo ingrandisce lo stesso panorama, come il meccanismo della Biblioteca della Home.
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

## Abitanti del villaggio e sfidanti
- Due figure dipinte in scala con la città fanno manutenzione: sulla via alta un addetto lavora su un contatto di rame, all’imbocco del ponte un altro controlla la lanterna schermata. Le pose cambiano con piedi ancorati al terreno. Gli abitanti non hanno interazioni.
- I nove sfidanti conservano i modelli originali, in scala sui sentieri e sui piazzali. Le spade con il numero si possono toccare direttamente; dopo una vittoria appaiono una spunta e lo stato “Vinto” nell’elenco. Il pulsante “Sfidanti” apre il registro con ritratti, nomi e posizioni; scegli una riga per aprire lo stesso incontro.
- `node controllo-abitanti.cjs` controlla il tocco su figure e distintivi, il registro e tutti e nove gli incontri su telefono, Fold, desktop e in orizzontale.
