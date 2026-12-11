# Censimento del ramo ufficiale — 10 dicembre 2026

Fonte unica: `marcoteghini1988-ai/test7`, ramo `main`. Distinguiamo l'integrazione delle regole, l'esistenza di risorse approvate e il collaudo artistico/dispositivo. Non si riattivano vecchie carte ritirate, modelli bocciati o nuove economie provvisorie.

| Categoria | Stato verificato nel main | Ancora aperto |
|---|---|---|
| Robot Attack | 310 ID con fronte collegato, 32 fronti revisionati sostituiti e verificati | Verifica artistica individuale di tutti gli effetti |
| Robot Attack Combo (11 dicembre) | 40 ID aggiuntivi, 20 combinazioni, motore e catalogo attivi; 91/91 test mirati, entrambi i lati | Fronti, modelli/animazioni originali, acquisizione, bilanciamento finale, collaudo touch sul dispositivo |
| Counter | 138, 110 facce dirette + 28 ricostruite byte-per-byte (IT/EN) | Collaudo audiovisivo |
| Strategie numerate | 49 facce collegate, attivazione immediata | Revisione personalizzata VFX |
| Strategie dei sistemi | 33 regole attive, 8 facce Centralina | 25 fronti candidati procedurali a convalidare; non pubblicati come definitivi |
| Energia | 40 regole attive, una pila, 1/2/3/4 cariche e Generatore a carte fisiche intere | 40 fronti definitivi, simboli, collaudo visivo |
| Terreni | 120 regole attive, condivisi | 120 fronti e 30 scene candidate a convalidare |
| Personaggi | 26 (14 generici, 12 Boss), 78 risorse e facce collegate | Collaudo animazioni e organizzazione incontri, non nuove identità |
| Madri | 12 identità, 32 facce; 24 edizioni 3D canoniche collegate, 8 facce ridisegnate sostituite | 8 nuovi modelli corrispondenti, attacchi/impatti e audio da validare |
| Supporti | 13 famiglie, 34 edizioni, 102 risorse 2D e 34 GLB verificati e collegati | Verifica artistica passive ed effetti |
| Pre-boss | 30 macchine, 60 fronti, 30 GLB; tutti i 108 incontri mantenuti | Acquisizione e bilanciamento |
| Trailforge | 3 originali 2D approvati registrati | 3D non approvato, valori e collaudo |
| Fusioni | 91 coppie, una Strategia, preparazione prima del turno, 338 casi motore | 91 nuovi 3D, acquisizione, bilanciamento e collaudo |
| Guardiani | 3 leggendarie, 1 Mitica isolata fino a bilanciamento Gravità | Acquisizione e collaudo |
| Home | Pergamena di 12 arene collegata a Home e test apertura/chiusura | Home 3D fissa completa, collegamenti individuali, 13° luogo nascosto e progressione |

## Modelli recuperati

24 Madri non sostituite dal nuovo disegno e 34 Supporti: GLB originali nel percorso canonico `public/world2475/assets/`, nessun nuovo asset procedurale. Le 5 geometrie leggendarie C03, E01, E02, L01, L03 sono riallineate alla versione V8-549-Madri-impatti successiva, con SHA-256 identica all'archivio e alle calibrazioni. Le altre edizioni Madri corrispondono alle rispettive calibrazioni originali (Voltillery Leggendaria usa il modello e gli anchor specifici già verificati). I 34 Supporti corrispondono al manifest runtime. Il renderer usa i file per ogni rarità effettiva, con fallback 2D esplicito solo in caso di mancato caricamento. Non si attivano i vecchi 8 modelli delle Madri ridisegnate, né quelli delle Fusioni da rifare. La release mantiene solo le dipendenze canoniche dei modelli e Helios, non il mondo esplorabile; l'archivio resta conservato.

[Verifica tecnica WebGL](QA_MODELLI_UFFICIALI_2026-12-10.json): 58/58 file, 116 viste A/B renderizzate con triangoli reali; 48 viste Madri con punti di emissione proiettati. Nessun errore JS o richieste HTTP mancanti nel banco tecnico. Non è una certificazione di prestazioni, qualità artistica o audio sul telefono. Non si dichiara la grafica procedurale originale al posto di risorse artistiche. Le 8 carte Madri aggiornate richiedono i nuovi modelli, e le due evocazioni Guardian C02/R01 conservano temporaneamente la geometria preesistente dell'animazione approvata, non il modello finale ridisegnato.

La prova tecnica nella vera `OfficialFleetBattle3D` (viewport 450×800) ha caricato C01 e N00 più i due Supporti C02/E03, ha eseguito l'attacco rapido prenotato e rilevato il punto di emissione effettivamente proiettato da C01. Nessuna eccezione JS o risorsa mancante. [Rapporto](QA_BATTAGLIA_MODELLI_2026-12-10.json). Le otto carte ridisegnate esistevano già nel main: confrontate le otto impronte esatte e archiviate le 16 viste approvate per la futura modellazione in `docs/riferimenti-carte/madri-2026-12-10/`, senza duplicare le basi delle carte.
