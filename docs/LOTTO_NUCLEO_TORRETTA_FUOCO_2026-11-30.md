# Sei carte Fuoco Nucleo / Torretta — 30/11/2026

> **Revisione effetti 1 respinta dall’autore il 30/11/2026.** Il video e
> il collaudo qui sotto documentano quella versione, non l’approvazione degli
> effetti. I fronti restano approvati. Rifacimento autorizzato: revisione 2
> con massa di fiamme turbolente e cresta piroclastica; confronto delle 29
> famiglie nel [catalogo](CATALOGO_IDENTITA_EFFETTI_ARMI.json). Il nuovo
> collaudo e video sono nel [rapporto revisione 2](collaudi/core-targeting-r2-2026-11-30/VERIFICA.md).

Approvazione dell'autore dopo i sei fronti singoli: «ok, gli effetti?».
Incandescent Core Cannon C/R/E/L e Pyroclastic Targeting Turret R/E
sono inseriti nel registro: 82 fronti, conservando i 76 record precedenti.
I sei fronti inglesi e le sei basi senza scritte sono gli esatti PNG
approvati 3072×4608, verificati per hash prima della pubblicazione.
Testi SVG/dizionari EN/IT e font restano separati dalla grafica.

## Effetti nella battaglia ufficiale

Il Cannone emette una sfera piena di fuoco incandescente: nucleo volumetrico,
fessure superficiali, corona e coda breve. Le rarità sviluppano strutture,
ritmo delle pressioni al contatto, dettaglio e suono; resta un solo colpo.
La Torretta emette un dardo di fuoco allungato con due filamenti congiunti,
più rapido, e un contatto concentrato, distinto dall'esplosione del Cannone.
Entrambi entrano da punti variabili oltre il corretto bordo A/B; nessun
modello dell'arma appare sul campo. Contatto e reazione seguono lo scafo reale.

I renderer, i suoni originali sintetizzati e i pattern aptici condividono
carica, lancio e contatto. Difesa completa: contatto sullo scudo e sulla
carta coinvolta, zero ferite/scossone. Colpo emesso a zero HP: piccolo contatto
sulla corazza e suono ridotto; fuoco impedito: nessun lancio o falso impatto.
Cleanup di suoni, temporizzazioni, pose e attributi; preferenze audio/aptiche,
visibilità e riduzione del movimento rispettate.

Le azioni indipendenti terminano prima dell'attivazione successiva; si
mantiene l'ordine degli eventi del motore. Danni, bersagli, coperture,
Terreni, Difese, costi e durate restano quelli esistenti. Nel motore sono
aggiunti soltanto metadati di emissione e del bonus Personaggio.

La sinergia Torretta +35% resta condizionata all'Artificiere effettivamente
attivo. Non viene creata o attivata una nuova carta Personaggio: la scheda
associata è ancora proposta e non giocabile. Il renderer è predisposto a
illuminare la vera carta Personaggio quando il motore emette quel bonus.
Torretta Legendary fuori dal lotto, senza nuova grafica o registrazione FX.

## Validazione

453 test mirati passati: 104 nuovi e 349 di regressione, incluse le 17
verifiche delle Carte Strategia già integrate. Entrambi i lati, entrambi
gli slot, madre/supporti, Difesa, fuoco impedito, azioni miste, colpi duplicati,
zero HP reali, sequenze del renderer, PCM non silenzioso, aptica, EN/IT e hash.
TypeScript, build Vite e controllo struttura passati. La vibrazione fisica
sul telefono è distinta dalle richieste software e resta da verificare.

## Prova reale StackBlitz conclusa

Sorgente: `bbed585b7aa818b042c573de7fcd432d049e25fc`. Il package salvato del monitor
è stato ricaricato: terminale osservato con 878 sorgenti, Vite avviato e
sei nuove opzioni presenti. Plancia, selezione della carta, slot ed ESEGUI
sono quelli ufficiali, attraverso `/.maglio-review.html` con asset fissati
allo stesso commit GitHub.

[Video con audio, 59,85 secondi](https://chatgpt.com/library?file_id=libfile_b7e0395630548191b3431a35c0aeb25e&account_id=personal) ·
[Registrazione originale](https://chatgpt.com/library?file_id=libfile_b10a8454c6248191ab0132d60c09bf30&account_id=personal).
MP4 900×1600, 30 fps, H.264/AAC 48 kHz mono, 5.915.763 byte.
Audio reale della scheda: media −25,2 dB, picco −0,7 dB.
Tagliate soltanto le attese fra le prove; velocità originale e nessun audio
sostitutivo. L'originale WebM conserva l'intera seconda registrazione.

| Carta | Slot | Supporti per lato | Danno reale A / B |
| --- | --- | --- | --- |
| Core Common | 1 | 2 | 12 / 12 |
| Core Rare | 2 | 2 | 32 / 32 |
| Core Epic | 1 | 1 | 76 / 76 |
| Core Legendary | 2 | 0 | 137 / 128 |
| Targeting Turret Rare | 1 | 2 | 22 / 22 |
| Targeting Turret Epic | 2 | 2 | 53 / 53 |

Ogni prova registra un colpo per lato: dodici in tutto. Il danno reale
include i modificatori esistenti del bersaglio; non sostituisce i valori
nominali stampati 17/43/102/144 e 30/71. Con zero supporti sono colpiti i
componenti della madre. Origini DOM osservate `player-launch-band` e
`opponent-launch-band`; energia spesa sempre zero.

Fuori dal video sono stati verificati la Difesa completa sulla Torretta
Epica (fase `shield-contact`, zero danni), il fuoco impedito (nessun colpo
e sei barre HP intatte) e il cambio EN→IT→EN nella lettura della stessa
carta con la medesima base nativa 3072×4608. Non è stata attivata una nuova
carta Artificiere. La distruzione reale è coperta dai test mirati, senza
presentare questo video come prova di quella condizione.

Dati osservati e ritagli del video: [verifica-stackblitz.json](collaudi/core-targeting-2026-11-30/verifica-stackblitz.json),
[casi registrati](collaudi/core-targeting-2026-11-30/recording-cases.json) e
[controlli aggiuntivi](collaudi/core-targeting-2026-11-30/extra-checks.json).

## Limiti dei controlli generali

La CI generale non è tutta verde. Il run 46432470541 compila correttamente,
ma il preflight si ferma sulle due asserzioni testuali storiche relative
alle esclusive/Personaggi del Bazar/Hangar e al dispatcher delle regole.
Sono gli stessi due errori già documentati prima di questo lotto.
Il run mobile 46432470561 supera la prima battaglia ufficiale senza errori
JavaScript, poi va in timeout cercando il vecchio selettore
`.trophy-pedestal-container` durante la navigazione Hangar/Bazar.
Questi controlli generali non vengono dichiarati passati né rimossi per
chiudere il lotto. Vibrazione fisica sul telefono ancora da verificare.

Codice e asset canonici: marcoteghini1988-ai/test7/main; StackBlitz è il monitor.
