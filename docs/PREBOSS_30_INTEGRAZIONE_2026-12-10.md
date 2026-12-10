# 30 macchine pre-boss — integrazione nel main ufficiale

## Catalogo e campagna
- La selezione di 30 identità originali proviene dall'archivio confermato V8-30-preboss-privata: una Comune, una Rara e una Epica per ciascuno dei dieci elementi. Sono distinte dalle dodici Madri dei boss e dalla futura Madre iniziale Trailforge.
- I **108 incontri reali** (9 per territorio) rimangono; le 108 identità di incontro sono separate dagli ID delle 30 macchine. L'entrata ufficiale App → MathDuelBattle → OfficialFleetBattle3D usa la nuova assegnazione, non una pagina di prova.
- La distribuzione tecnica conserva 88 incontri del tema elementale regionale e assegna 20 ospiti di pari rarità per rappresentare tutte le 30 carte, incluso Gravità. Le dodici regioni, i loro boss, la progressione delle rarità e le statistiche già registrate di ogni incontro (HP, attacco, difesa, tempi dei componenti e livelli di sblocco supporti) non vengono ribilanciate. La distribuzione esatta rimane modificabile durante il futuro bilanciamento.
- Le macchine hanno una sola azione rapida del Generatore. Il motore conserva le due carte Energia fisiche e la prenotazione del Generatore secondo le regole vigenti; il bilanciamento e il criterio Energia definitivo non sono ancora chiusi. Il singolo attacco usa l'elemento della macchina. I personaggi non-boss e i mazzi restano distinti dagli ID macchina; nessun boss è sostituito.

## Risorse e collezione
- 60 fronti IT/EN originali, 60 viste originali e 30 GLB originali, tutti confrontati con gli SHA-256 dell'archivio. I fronti nativi recuperati sono 768×1152: non sono stati ingranditi artificialmente né dichiarati 3072×4608. Il manifest operativo contiene esclusivamente 30 modelli; il manifest storico da 108 non viene usato.
- Il renderer WebGL carica soltanto i veri GLB e usa le viste originali come fallback; nessun modello procedurale sostitutivo. Le ancore visive sono quelle calibrate sulla geometria dell'originale esatto.
- L'album delle 30 macchine è accessibile dall'Hangar/collezione ufficiale; recuperate le due grafiche originali del libro della precedente revisione. Cinque pagine da sei slot, animazione del foglio, numeri, copie e ispezione IT/EN. Il catalogo non inserisce le macchine nei normali pacchetti o mazzi di carte, non regala copie, non permette evoluzioni; l'acquisizione resta da definire. Le copie già salvate non vengono eliminate.

## Prove
- 169 test tecnici mirati superati, compresi flusso sequenziale già integrato, compatibilità Counter, 108 inizializzazioni di battaglia (mazzo da 40 e personaggio reale), 60 risoluzioni rapide di motore (A/B), catalogo e salvataggi.
- Verifica WebGL tecnica su entrambi i lati dei 30 GLB: 60 caricamenti riusciti, mesh e ancore proiettate presenti, nessuna eccezione JavaScript ([risultati dei 60 caricamenti](PREBOSS_30_QA_MODELLI_2026-12-10.json)). Prova dell'ingresso ufficiale al settore 1: NPC-01-01 carica proprio NPC-01-04.glb (Rover di Brughiera), non un'altra Madre. Prova Gravità da PB-03-06: azione del Generatore e ancoraggio visivo misurato sulla geometria; verifica dell'album e fronte originale. 
- Bundle JSX compilato. Non è un'approvazione artistica globale né una prova di audio/vibrazione fisica su smartphone. Tutti i danni, tempi e qualità finale restano da riesaminare nel bilanciamento/collaudo richiesto.

Manifest: [PREBOSS_30_ASSET_SHA256_2026-12-10.json](PREBOSS_30_ASSET_SHA256_2026-12-10.json).
