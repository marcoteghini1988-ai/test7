# R235 — Prova Mira Valli in 3D

Questa revisione riguarda esclusivamente Mira nel deposito dei crediti della Centrale Fulmine. Non sostituisce gli altri personaggi e non cambia i costi, le ricompense o i percorsi della centrale.

Il personaggio è una mesh personalizzata a partire dalla base anatomica CC0 di Blender Studio / community Human Base Meshes 1.2.0; rig, abiti, capelli, texture e otto azioni sono originali per il gioco. Fonte: https://download.blender.org/demo/asset-bundles/human-base-meshes/human-base-meshes-bundle-v1.2.0.zip . Il modello, rig e script Blender editabili sono conservati nel materiale sorgente del progetto. Il runtime WebGL usa i sei segmenti binari nello stage, ricomposti in un GLB, con riproduzione delle azioni tramite lo scheletro. Sono preservati la posizione del carrello, il contatto con le postazioni e le azioni di miglioramento; il ritratto corrisponde al nuovo modello. Nessun download del modello dall'esterno durante il gioco.

Stage esatto di questa prova: `3b89e6764f7514d4c55f1a8ebe15e119e73270f7` (cartella `dist-stage/fulmine/residenti/arte/cf234/`). I file principali sono `scene.js` e `mira-3d.js`. Le altre scene rimangono invariate.

Collaudo nativo via interfaccia del gioco, emulazioni Android 393×852 e Fold 720×920: carrello, camminata, contatto ai depositi, miglioramento sullo slot 1 e ritratto. Android: 296 campioni, nessun errore JavaScript; Fold: 342 campioni, nessun errore JavaScript. Le misure di contatto sono relative all'emulazione e non attestano FPS né qualità su un dispositivo fisico. La prova attende il giudizio visivo del giocatore prima dell'eventuale adozione come modello per gli altri personaggi.
