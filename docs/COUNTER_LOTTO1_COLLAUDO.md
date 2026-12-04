# Counter — Lotto 1, collaudo in anteprima

Non distribuire su main o rendere acquistabili le carte prima dell'approvazione dell'autore.
Fonte: main al commit a6dffab185718d7b6fb1984f85489ffdf37636d3, più le modifiche isolate del ramo counter-preview.

## Contenuto

- D06–D15: 10 famiglie di Counter scoperte, 13 carte (Fuoco C/R/E/L, nove altre famiglie).
- ID stabili, descrizioni EN/IT, icona Counter proposta condivisa, cornici ufficiali e pannello ciano. 13 illustrazioni originali senza testo, 26 fronti HD 3072×4608 e 26 texture di anteprima 512×768. Fonte e SHA-256: asset-sources/counter/lotto-elementale/manifest.json.
- Due slot Counter intercambiabili nel motore e nella plancia; la modalità covered/open resta un attributo tecnico, non una categoria di collezione aggiuntiva. Niente esposizione di identità di una trappola nascosta.
- Le nuove carte sono ancora marcate previewOnly; nessun prezzo, acquisto o rimozione dei vecchi set. I nomi EN sono provvisori. Un controllo preliminare delle frasi descrittive ha individuato alcune somiglianze generiche con terminologia già usata altrove; non equivale a verifica legale dei marchi. Decidere i nomi distintivi prima della distribuzione.

## Riproduzione del collaudo

- `node --test src/counterSharedSlots.test.js src/fleetNextTrapUi.test.js src/counterCardPresentation.test.js src/counterElementalEffects.test.js src/counterBattleVisuals.test.js src/fleetNextFusionDenialTrap.test.js src/fleetNextOfficialGeneratorCombat.test.js`: 55 test passati, 0 falliti.
- `tsc -b`: superato.
- `vite build` (build diretta): superato, 452 moduli; avviso preesistente di bundle grande. Il collaudo completo su main dopo il merge resta obbligatorio.
- Anteprima browser: `vite --config vite.counter-review.config.mjs`, entry counter-review.html; scenario usa il motore e la vera plancia 3D mobile. `scripts/capture-counter-review.py` registra effettive giocate e reazioni del motore, non una simulazione grafica separata. Richiede Chromium/Playwright/ffmpeg e gli asset ufficiali nel checkout.

## Collaudo visivo 9:16

13/13 casi verificati nel browser sulla plancia ufficiale; tutte le reazioni osservate, 0 errori JavaScript, 0 immagini mancanti/non caricate nei casi filmati. Video montato da 18 sequenze effettive, 40,88 secondi, inclusi tick Fuoco e immersione/riemersione Acqua. Il video e il PDF delle carte sono stati consegnati all’autore per approvazione.

## Regole di bilanciamento ancora aperte

Fulmine: rarità L proposta. Terra: 500 HP e overflow nominale residuo (modificatori ordinari sul bersaglio dopo rottura), valore provvisorio. Vento: soglia 50 HP proposta, confronto per impatto reale. Luce: durata 2 turni in prova. Metallo: durata 2 turni avversari, Comune, bersaglio fissato alla posa, riduzione del 5% arrotondata all'HP più vicino. Fuoco: tick all'inizio dei prossimi turni dell'avversario; rinnovo senza accumulo. Ombra: ogni turno selezione segreta tra Supporti vivi, evento pubblico solo dopo intercettazione.

## Limiti e regressioni da chiudere prima della pubblicazione

- Le vecchie animazioni di salve con proiettili puramente decorativi non creano impatti aggiuntivi: contano contatti/danni effettivi definiti dal motore. Controllare tutte le Robot Attack speciali, combinazioni e modificatori prima del rilascio.
- Le nuove difese agiscono sulle vie ufficiali di danno diretto testate (inclusi alcuni effetti di supporto); le vecchie vie di reazione archiviate e i casi di perforazione/concatenazione non sono tutte garantite dal collaudo mirato. Gli effetti periodici e gli autocosti non sono trattati come colpi.
- L'integrazione con acquisti/evoluzioni della nuova categoria e il ritiro delle vecchie carte richiedono il successivo passaggio su main con l'approvazione del lotto. I test storici basati su esclusive archiviate possono già fallire nella baseline; non ripristinarle per farli passare.
- Verificare che i futuri dati multiplayer pubblici continuino a non esporre il bersaglio segreto di Ombra o altre informazioni private.

Stato: anteprima pronta per la revisione dell'autore, **nessuna pubblicazione giocabile su main**.
