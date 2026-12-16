# Campagna 2040 · esplorazione
Anteprima isolata, non modifica la Home originale, il ramo main o i salvataggi del gioco. Nell’artefatto web, la Home ufficiale si avvia all’ingresso; **Mappe** rende accessibili le dieci destinazioni del collaudo. Le città sono montate separatamente e non perdono la sessione rientrando nella mappa. La progressione verificata del gioco non è coinvolta.

## Asset e risorse
- Fulmine mantiene la sua scena e il binocolo. Le altre nove città hanno fondali e architetture originali con propri punti interattivi. Il panorama largo, dove presente, mostra solo contesto scenico; luoghi e sfidanti sono gli stessi.
- Le basi della produzione sono comuni, i bilanci no: ciascun elemento ha i propri crediti e la propria energia. Le officine e i negozi operano sull’elemento locale.
- I tre livelli della produzione aumentano velocità e capienza. I prezzi, le quantità e il consumo di prova sono dimostrativi.
- Gli incontri accessibili sono simulati; nessuna modifica alle carte reali, nessun acquisto e nessuna integrazione con salvataggi o battaglie reali. Le città non condividono progressi di collaudo.
- Non sono stati stabiliti il consumo definitivo delle future carte e Madri, le ricompense delle botole, né un collegamento visivo con la Cripta.

## Verifica
Nel workspace, eseguire `bash campagna-integrata/prepara.sh` (non pubblica), poi `qa-mappa.cjs` attraverso l’ingresso con Home e `qa-economia-reale.cjs`. Un manifest o un fondale mancante blocca la release: non servire città segnaposto.
