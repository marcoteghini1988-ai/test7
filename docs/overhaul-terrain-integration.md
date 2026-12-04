# Terreni — integrazione visuale 3D delle 30 famiglie elementali

## Ambito

Nessuna modifica al motore o al catalogo degli effetti. Il catalogo ufficiale
`src/fleetNext/elementalTerrainCards.js` resta fonte unica dei 120 ID, rarità,
attacco e difesa. Il terreno è condiviso, unico e permanente fino alla
sostituzione/annullamento, identico alle regole in produzione. Restano validi
i terreni storici T01–T10 e gli ambienti dei Boss.

Sono create 30 scene originali Three.js, ciascuna con geometrie/materiali/
animazioni diversi, su 10 elementi × attacco/difesa/equilibrato. Le superfici
hanno texture procedurali originali, non immagini esterne. Al centro le
geometrie restano basse e le luci non modificano posizione, HP o leggibilità
delle macchine. Gli elementi si distinguono anche con volumi: eruzioni e
crateri, onde deformabili, ghiacci e cristalli, archi ionici, rocce/fortezza,
vortici conici, fari e cupole, nebbia volumetrica/eclisse, meccanismi metallici,
massi in levitazione. Le immagini delle carte sono render dei veri ambienti 3D.

## API di integrazione

1. In `OfficialFleetBattle3D.jsx`, importare
   `Terrain3D` da `./overhaul/Terrain3D.jsx`. Lasciare il componente sempre
   montato sotto le macchine e gli effetti:

   ```jsx
   <Terrain3D terrainId={battle.terrain?.id ?? null}/>
   ```

   Conservare il vecchio overlay per ID non elementali riconosciuti dalla
   definizione originale, ma non sovrapporlo ai 30 nuovi ambienti. Il wrapper
   non riceve input; z-index 0, pointer-events none. Su rimozione o sostituzione
   usa fade-out/in; su WebGL non disponibile usa il render della scena come
   fallback. Il fallback non viene presentato come 3D attivo.

2. In `rules.js`, importare da `../overhaul/terrainOverhaul.js`
   `terrainOverhaulFacePath`. Per gli ID riconosciuti restituire
   `terrainOverhaulFacePath(id,getCardTextLocale(),false)` nel face path e
   `terrainOverhaulFacePath(id,getCardTextLocale(),true)` nel preview path.
   Se si usano i layer separati, `terrainOverhaulBasePath(id)` restituisce
   frame + artwork senza testo; `public/assets/terrain-overhaul/text/<id>.json`
   contiene i campi stampati EN/IT in coordinate 1536×2304.

3. In `cardTextPresentation.js`, importare `terrainOverhaulText`. Per
   definizioni che hanno ID (o `code`) elementale, restituire
   `terrainOverhaulText(id,locale)` (nome, descrizione, categoria e rarità,
   oltre ai valori esatti del catalogo).

4. Audio: `playTerrainCueOnBus(ctx,destination,id,phase,options)`, da
   `terrainCues.js`; fase `enter` o `exit`, opzioni `volume,pitch,pan,timeScale`.
   Il bus deve rispettare le preferenze e il mute dell'app; l'helper non crea
   un nuovo AudioContext. `terrainCueSpec(id,phase).vibration` è la sequenza
   aptica relativa. Il componente ha audio/aptica disabilitati per default,
   in modo da non duplicare il dispatcher esistente. Per una preview autonoma
   si possono attivare esplicitamente le relative prop.

5. `Terrain3D` non modifica l'engine. Per anteprima standalone:
   `scripts/overhaul/terrain-runtime.html` (tramite Vite) monta il componente
   effettivo e simula solo l'HUD; `scripts/overhaul/terrain-preview.html`
   rende la scena diretta attraverso WebGL.

## Collaudo

- `node --test src/overhaul/terrainOverhaul.test.js src/overhaul/terrainAssets.test.js`.
- `scripts/overhaul/terrain-capture.py`: 30 render artwork e 30 render arena
  attraverso il vero WebGL, hash e conteggi in `docs/overhaul-terrain-capture.json`.
- `scripts/overhaul/terrain-runtime-test.py`: il componente React reale
  passa da fuoco ad acqua a gravità e arena neutra; verifica canvas e fade,
  nessun errore browser. Gli overlay finti sono soltanto fixture di contrasto,
  quindi il test integrato nell'arena ufficiale resta in carico al coordinatore.
- `scripts/overhaul/terrain-compose.py`: compone 120 carte (1536×2304),
  240 fronti EN/IT, 240 preview 384×576, 120 basi senza testo e JSON.
  Cornici, font e badge provengono dai riferimenti ufficiali del progetto.
  Il font non ha un carattere percentuale affidabile: i testi stampano
  PERCENT/PER CENTO per rendere i valori leggibili.
- `docs/overhaul-terrain-arena-gallery.jpg` e
  `docs/overhaul-terrain-card-gallery.jpg`: panoramiche acquisite realmente.
- Le scene sono ricostruzioni procedurali stilizzate; non sono illustrazioni
  fotorealistiche generate. Richiedono approvazione visiva dell'autore prima
  della distribuzione su main.
