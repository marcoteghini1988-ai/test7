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

## Città viva
- Il torrente e le cascate muovono la texture dell’acqua dentro le sponde, non tratti o simboli sovrapposti. La schiuma segue la corrente, con accelerazioni nei salti.
- La vegetazione risponde al vento: chiome, rami con foglie e ciuffi di fiori oscillano a ritmi diversi; tronchi, sponde e strutture restano fermi.
- Le nuvole della scena scorrono e cambiano forma. Pioggia e lampi ramificati sono separati dal fondale: non ci sono fulmini permanenti dipinti nel cielo.
- Il tasto “Audio no” attiva acqua, fronde, vento, pioggia, tuoni e i segnali degli edifici. L’audio parte solo al tocco. Aspetto e interazioni dei sei edifici restano indipendenti dal meteo.
- Il sito rispetta il moto ridotto e sospende l’animazione quando non visibile.
- `QA_URL=file:///…/Citta-Fulmine-tempesta-naturale.html node controllo-natura.cjs` controlla il movimento dei pixel nei materiali, le parti ferme, l’audio e il moto ridotto. Richiede Playwright e pngjs.
