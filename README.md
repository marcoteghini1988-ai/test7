# Città Fulmine · Campagna 2040

Prototipo 3D autonomo per il collaudo. Il ramo contiene solo l’anteprima: **non va integrato né unito a `main`**. Non modifica gioco, Home, Biblioteca, Helios o salvataggi. Una sola città; niente pubblicazione come versione ufficiale.

## Aprire e provare

`npm ci`, `npm run dev`. `npm test` controlla restauro, incontri univoci e apertura dell’arena; `npm run build` produce la build.
Su StackBlitz viene avviato il comando `dev`; l’anteprima richiede un browser con WebGL 2 e supporto WebContainers.

1. Toccare **Arena**: l’ingresso è chiuso a 0/9.
2. Toccare **Torre → Entra → Usa il binocolo**. Si guarda lo stesso terreno 3D da due inquadrature. Tornare alla sala, quindi in città.
3. Toccare **Officina → Restaura · simulazione**. Confrontare con **Rivedi la rovina**: basamento, asse e ingresso coincidono; copertura e serranda cambiano davvero.
4. Toccare gli incontri numerati da 1 a 9 e scegliere **Simula vittoria** su ciascuno. Nessuna vittoria ripetuta o ricostruzione apre il cancello. A 9/9 selezionare **Arena → Entra nell’arena**. Il combattimento e i premi non sono implementati; nessun costo, attesa, collegamento ai salvataggi, livello di difficoltà o indizio è definito dalla prova.
5. Con **Azzera collaudo** si riparte dalla scena iniziale: tutto lo stato vive in memoria.

## Sorgenti e provenienza

- `assets/terrain.js`: terreno, sentieri, lotti, rocce, alberi e rilievi; **senza edifici impressi**.
- `assets/arena.js`, `assets/torre.js`, `assets/deposito.js`: geometria autonoma per ciascuna struttura, materiali comuni, fondamenta, contatto e ombre.
- `assets/officina.js`: due geometrie sullo stesso lotto, rovina e ricostruzione.
- `assets/personaggi.js`: identità e risorse ufficiali, associazioni e battute provvisorie del collaudo. Gli avatar GLB sono gli stessi oggetti Git del commit ufficiale `76290c2ad35a48b22748737414c32951e19f649b`, inclusi in `public/avatars/` per un collaudo senza dipendenze da CDN; non vengono sostituiti con figuranti quando un asset non si carica.
- `main.js`, `state.js`: composizione, selezione, camere e interazioni isolate.
- [Registro di partenza](https://github.com/marcoteghini1988-ai/test7/blob/main/docs/REGISTRO_PASSAGGI_CAMPAGNA_2040.md). La sagoma dell’arena è stata ricostruita osservando il settore Fulmine della mappa Helios: corpo basso, anello sottile interrotto, guglie centrali, piloni piccoli e ingresso frontale. Nessuna immagine della mappa o vecchia facciata riutilizzata nella scena. La grafica è una bozza 3D da valutare, non approvata o presentata come fotorealismo finito.
