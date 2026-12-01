# Riproduzione delle due anteprime Ariete Acqua

Lotto in revisione: non inserire i nuovi PNG nei fronti giocabili prima dell’approvazione. Vedi `../../../docs/LOTTO_ACQUA_ARIETE_EVOLUZIONI_2026-12-01.md`.

Da questa directory, in un checkout del repository ufficiale test7 con le sue dipendenze disponibili, eseguire `npm install` e `npm run build`. `prepare.mjs` recupera i tredici originali dai percorsi e dal commit di `reference-sources.json` e controlla ogni hash. `create-batch.mjs` legge i valori esistenti dal catalogo e verifica i sedici scenari. `compose.mjs` usa gli originali AI in `art/`, gli stessi PNG e la griglia del fronte Raro già approvato. `verify.mjs` controlla font, ingombri, regioni del testo e immutabilità dei pixel della cornice.

Originali AI: 1448×1086, generati con image_gen per modifica progressiva della Rara; prompt finali in `prompts.json`. L’Epica conserva la Rara e aggiunge i componenti d’argento; la Leggendaria conserva entrambi e aggiunge le piastre articolate prismatiche. Le grafie inglesi e italiane rimangono in strati SVG e JSON separati. PNG finali: 3072×4608; anteprime leggere: 900×1350. Gli effetti E/L non sono stati implementati o registrati nella battaglia.
