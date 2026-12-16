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
- Nuvole e foschia scorrono su livelli indipendenti; le cascate e il torrente hanno riflessi e spruzzi in movimento.
- I fulmini hanno una scarica a dissolvenza, senza lampeggi a raffica. I temporali sono visibili dalla mappa mentre le strutture restano ferme.
- Aggiunte finiture distinte: ringhiere della torre, prese d’aria dell’hangar, cornici dello shop, tre contatti delle serrature, bordature dell’arena e sigillo del sesto edificio. Le spie dei restauri pulsano con discrezione.
- Il tasto “Audio no” attiva acqua, vento, tuoni e un suono breve diverso per ogni edificio. Il sito parte in silenzio. Rispetta l’impostazione di sistema per il moto ridotto.
- `QA_URL=file:///…/Citta-Fulmine-citta-viva.html node controllo-vita.cjs` controlla animazioni, audio effettivo, segnali degli edifici e moto ridotto.
