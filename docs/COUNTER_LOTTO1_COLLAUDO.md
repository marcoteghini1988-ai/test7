# Counter — Lotto 1, collaudo approvato

Approvato dall’autore il 4 dicembre 2026 dopo il collaudo bilaterale. Le 13 carte sono acquistabili con i prezzi provvisori standard per rarità e utilizzabili nel mazzo; Fuoco segue il percorso di evoluzione a tre copie.
Fonte: main al commit a6dffab185718d7b6fb1984f85489ffdf37636d3, più le modifiche isolate del ramo counter-preview.

## Quarta revisione — entrambe le prospettive

13/13 pose e reazioni dall’avversario verificate indipendentemente nel motore, con fronte reale e nessun errore di pagina o asset. Cinque video comparativi consegnati e approvati. Le prove di integrazione preservano Lama di vento al proprio inizio turno e la sospensione/guardia Centralina.

## Terza revisione - carta attivata sempre visibile

L’autore ha approvato la direzione realistica degli effetti, ma ha richiesto di mostrare chiaramente ogni carta giocata/attivata. La sequenza pubblica mostra il fronte autentico della Counter per 1,5 secondi prima dell’effetto; quando il motore fornisce un ID pubblico di Robot Attack avversaria, il suo fronte reale è affiancato a quello Counter. Le coperte non si rivelano prima del trigger pubblico. Le pose e tutte le reazioni sono registrate nuovamente nella vera battaglia senza modificare i VFX approvati o le regole. I test browser verificano il caricamento delle carte reali e il canvas dipinto. Risultato: 13/13 pose e 13/13 reazioni con fronte reale caricato, sei reazioni accompagnate anche dal fronte della Robot Attack avversaria, 0 errori JavaScript o immagini mancanti. Tre video di revisione con 31 sequenze reali complessive: Fuoco (48,54 s), Ghiaccio–Terra (36,81 s), Vento–Ombra (41,21 s).

## Seconda revisione visuale - 4 dicembre 2026

La prima versione sintetica delle animazioni è stata respinta dall’autore perché troppo schematica. Questa revisione sostituisce tutti e dieci gli effetti con compositing raster a particelle, materiali originali, texture di movimento, geometria ancorata alle sagome/slot reali, riflessi, luce di contatto e profondità. Fuoco: bruciatura volumetrica limitata sotto l’HUD; Ghiaccio: cristalli e brina sullo slot; Acqua: immersione della vera sagoma del Supporto; Fulmine: filamenti ramificati e luce sulla Centralina; Terra: barriera di basalto realistica con HP; Vento: turbolenza e deviazione del proiettile; Luce: scansione e vera carta rivelata; Gravità: lente e pressione sullo slot; Metallo: piastre in titanio renderizzate in 3D; Ombra: foschia e copia della vera sagoma che si dissolve al contatto. Le regole già confermate non cambiano. Il motore SFX usa il bus audio esistente e rispetta il mute.

La nuova registrazione ad alta risoluzione usa sempre viewport e video 720×1352, con verifica del canvas effettivamente dipinto. Non presentare le vecchie animazioni come approvate.

## Contenuto

- D06–D15: 10 famiglie di Counter scoperte, 13 carte (Fuoco C/R/E/L, nove altre famiglie).
- ID stabili, descrizioni EN/IT, icona Counter proposta condivisa, cornici ufficiali e pannello ciano. 13 illustrazioni originali senza testo, 26 fronti HD 3072×4608 e 26 texture di anteprima 512×768. Fonte e SHA-256: asset-sources/counter/lotto-elementale/manifest.json.
- Due slot Counter intercambiabili nel motore e nella plancia; la modalità covered/open resta un attributo tecnico, non una categoria di collezione aggiuntiva. Niente esposizione di identità di una trappola nascosta.
- Le nuove carte sono ancora marcate previewOnly; nessun prezzo, acquisto o rimozione dei vecchi set. I nomi EN sono provvisori. Un controllo preliminare delle frasi descrittive ha individuato alcune somiglianze generiche con terminologia già usata altrove; non equivale a verifica legale dei marchi. Decidere i nomi distintivi prima della distribuzione.

## Riproduzione del collaudo

- `node --test src/counterSharedSlots.test.js src/fleetNextTrapUi.test.js src/counterCardPresentation.test.js src/counterElementalEffects.test.js src/counterBattleVisuals.test.js src/counterVfxAudio.test.js src/fleetNextFusionDenialTrap.test.js src/fleetNextOfficialGeneratorCombat.test.js`: 58 test mirati passati, 0 falliti (aggiunti test sequenzialità VFX e Foley).
- `tsc -b`: superato.
- `vite build` (build diretta): superato, 452 moduli; avviso preesistente di bundle grande. Il collaudo completo su main dopo il merge resta obbligatorio.
- Anteprima browser: `vite --config vite.counter-review.config.mjs`, entry counter-review.html; scenario usa il motore e la vera plancia 3D mobile. `scripts/capture-counter-review.py` registra effettive giocate e reazioni del motore, non una simulazione grafica separata. Richiede Chromium/Playwright/ffmpeg e gli asset ufficiali nel checkout.

## Collaudo visivo 9:16

Seconda revisione: 13/13 casi verificati nel browser sulla plancia ufficiale, tutte le reazioni osservate e canvas effettivamente dipinto, 0 errori JavaScript e 0 immagini mancanti/non caricate. Video di 18 sequenze reali (49,91 secondi), 720×1418 a 30 fps con intestazione esterna alla plancia. Include i quattro tick Fuoco e immersione/riemersione Acqua. La registrazione è stata ripetuta con viewport/video coincidenti per eliminare problemi tecnici del primo tentativo ad alta risoluzione. Video consegnato all’autore per nuova approvazione; PDF dei fronti invariato.

## Regole di bilanciamento ancora aperte

Fulmine: rarità L proposta. Terra: 500 HP e overflow nominale residuo (modificatori ordinari sul bersaglio dopo rottura), valore provvisorio. Vento: soglia 50 HP proposta, confronto per impatto reale. Luce: durata 2 turni in prova. Metallo: durata 2 turni avversari, Comune, bersaglio fissato alla posa, riduzione del 5% arrotondata all'HP più vicino. Fuoco: tick all'inizio dei prossimi turni dell'avversario; rinnovo senza accumulo. Ombra: ogni turno selezione segreta tra Supporti vivi, evento pubblico solo dopo intercettazione.

## Limiti e regressioni da chiudere prima della pubblicazione

- Le vecchie animazioni di salve con proiettili puramente decorativi non creano impatti aggiuntivi: contano contatti/danni effettivi definiti dal motore. Controllare tutte le Robot Attack speciali, combinazioni e modificatori prima del rilascio.
- Le nuove difese agiscono sulle vie ufficiali di danno diretto testate (inclusi alcuni effetti di supporto); le vecchie vie di reazione archiviate e i casi di perforazione/concatenazione non sono tutte garantite dal collaudo mirato. Gli effetti periodici e gli autocosti non sono trattati come colpi.
- L'integrazione con acquisti/evoluzioni della nuova categoria e il ritiro delle vecchie carte richiedono il successivo passaggio su main con l'approvazione del lotto. I test storici basati su esclusive archiviate possono già fallire nella baseline; non ripristinarle per farli passare.
- Verificare che i futuri dati multiplayer pubblici continuino a non esporre il bersaglio segreto di Ombra o altre informazioni private.

Stato: anteprima pronta per la revisione dell'autore, **nessuna pubblicazione giocabile su main**.
