# Città Fulmine · Campagna 2040

Anteprima isolata per il collaudo: non è il gioco ufficiale e non va unita al ramo principale. Nessuna modifica alla Home, ai salvataggi o all’economia.

`npm run dev` avvia la demo. Su schermi larghi la scena resta centrata senza cambiare la posizione degli edifici. Su telefono riempie lo schermo. Tocca un edificio per farlo emergere e far apparire le sue azioni in basso.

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
