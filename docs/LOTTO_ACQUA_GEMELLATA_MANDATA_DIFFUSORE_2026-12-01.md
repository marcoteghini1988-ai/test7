> Stato corrente: sei fronti approvati con «ok, gli effetti?», registro a 94. Effetti e audio implementati e collaudati nella battaglia ufficiale StackBlitz; il giudizio visivo dell’autore sui nuovi effetti resta da ricevere. Stato: `src/fleetNext/waterFlowIntegrationReview.json`.

# Sei carte Acqua e relativi effetti — 1 dicembre 2026

I cinque effetti Acqua R2 precedenti sono stati approvati con «ok procedi». I sei nuovi fronti sono stati approvati con «ok, gli effetti?» e sono ora attivi nel registro di 94 fronti. Meccaniche, costi e danni restano quelli del catalogo.

| Carta | Rarità | Nominale effettivo | Sequenza del motore |
| --- | --- | --- | --- |
| Twin Hydroballistic Battery | Epic | 43 HP per colpo, 86 totali | Due colpi indipendenti in un turno proprio |
| Twin Hydroballistic Battery | Legendary | 61 HP per colpo, 122 totali | Due colpi indipendenti in un turno proprio |
| Dual-Feed Water Cannon | Rare | 21 HP per turno, 42 su due turni | Un colpo in ciascuno di due turni propri consecutivi |
| Dual-Feed Water Cannon | Epic | 49 HP per turno, 98 su due turni | Stessa funzione |
| Dual-Feed Water Cannon | Legendary | 70 HP per turno, 140 su due turni | Stessa funzione |
| Tidal Fan Diffuser | Rare | 24/18/16 HP per bersaglio con 0/1/2 Carte Energia Acqua | Fino a 1/2/3 bersagli distinti, un turno proprio |

Il Diffusore conta **Carte Energia fisiche presenti**, non la somma delle cariche, secondo `resolveDesignedWeaponShots`. Non consuma Energie. Quando la madre è tra i bersagli, il suo colpo ignora la copertura; le Difese restano valide. Le altre due famiglie rispettano copertura e Difese normali e non hanno un costo Energia. Non trasferire al Diffusore il consumo del Condensatore Fuoco.

## Grafica

Gemellata E aggiunge pompa e manicotti in argento alla Rara; L conserva questi e aggiunge la struttura prismatica articolata. L’Idrocannone ha due serbatoi orizzontali, una sola canna e un flusso avvolto; E aggiunge pompa e manicotto in argento, L supporti prismatici. Il Diffusore ha una bocca larga a settori e una pompa centrifuga. Sono armi complete; non copie dello stesso cannone con cornici diverse.

Cornici Arma rosse originali 3072×4608, simboli originali e font originale. Undici riferimenti verificati per hash. Le sei illustrazioni AI selezionate sono conservate con hash e genealogia; le loro risoluzioni native sono dichiarate in `verification.json`, senza confonderle con il formato dei fronti. Basi senza testo, SVG e dizionari EN/IT separati. Dodici impaginazioni verificate senza overflow, carattere minimo 57. Nessun asset approvato sovrascritto.

## Effetti implementati e collaudati, in attesa del giudizio visivo

- Gemellata E/L: sviluppano i due fronti di acqua R2 approvati, con pieghe aerate e schiuma più articolata, mantenendo due soli contatti reali.
- Idrocannone: flusso elicoidale cavo e mobile, con spruzzo torsionale al contatto; un’attivazione per turno, ripetuta soltanto dal vero secondo turno del motore. Diverso dal getto Abissale e dalle due onde Gemellate.
- Diffusore: lamina Acqua a ventaglio divisa sui soli 1/2/3 bersagli effettivi. Le Carte Energia reali alimentano visivamente il flusso senza essere scartate. Difesa, HP zero e fuoco impedito restano distinti.

Origini variabili ai bordi A/B, impatti sul vero scafo, reazione con ripristino e audio liquido originale seguono gli eventi effettivi. Le tre famiglie hanno forma, moto, contatto e suono diversi; le rarità evolvono la stessa identità. L’aptica è coordinata nel codice, ma la vibrazione fisica non è attestata.

## Prova nella battaglia ufficiale

Collaudo StackBlitz sul commit `6aec5f28461328c54ea6d1dae3191cabbc15fcae`, 907 sorgenti: 14 casi e 46 proiettili A/B. Comprese le sei varianti, i due turni reali delle tre Idrocannone, Diffusore con 0/1/2 Carte Energia, una sola Energia Rara con due cariche, Difesa e cambio bersaglio dopo distruzione nello slot 2. Zero errori applicativi durante la registrazione.

[Video con audio, 2:24](https://chatgpt.com/library?file_id=libfile_39a312c641a8819196495831d2791129&account_id=personal) · [Registrazione originale integrale](https://chatgpt.com/library?file_id=libfile_8126a906afb08191ab0a064faf13f7e4&account_id=personal).

115 nuovi test e 578 regressioni superati; cinque vecchi controlli hash non ripetuti nel checkout parziale, tutti i dodici nuovi PNG verificati. TypeScript, Vite e struttura riusciti. I controlli generali GitHub conservano i due errori statici già noti e il timeout sul vecchio selettore della home mobile: vedi `docs/collaudi/water-flow-2026-12-01/VERIFICA.md`.

## Consegna e ricostruzione

[Confronto delle sei carte](https://chatgpt.com/library?file_id=libfile_201f6647967c8191bd3c3b1f49155ccc&account_id=personal) · [Sei PNG HD](https://chatgpt.com/library?file_id=libfile_41943fdbeb6881919108b93775658ec3&account_id=personal). Ogni PNG individuale è elencato nel manifesto JSON.

Ricetta: `asset-sources/card-reviews/water-twin-dualfeed-fan-20261201/`. Contiene compositore, testi, originali delle illustrazioni, riferimenti e verifiche. La preparazione verificata è `scripts/restore-water-flow-fronts.mjs`; tutti i dodici PNG originali sono già presenti su GitHub e ne sono stati controllati gli hash. I nomi inglesi delle due nuove famiglie sono descrittivi: il controllo web preliminare non ha rilevato identità esatte, senza garanzia di esclusività o certificazione marchi. L’approvazione dei fronti e il collaudo tecnico non equivalgono al giudizio dell’autore sui nuovi effetti.
