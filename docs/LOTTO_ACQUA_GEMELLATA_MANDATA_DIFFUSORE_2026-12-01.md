> Aggiornamento: i sei fronti sono approvati con «ok, gli effetti?». Inserimento a 94 fronti, nuove animazioni/audio implementati e in attesa di collaudo live e giudizio sugli effetti. Stato corrente: `src/fleetNext/waterFlowIntegrationReview.json`. La preparazione sotto è storica.

# Sei anteprime Acqua — 1 dicembre 2026

I cinque effetti Acqua R2 precedenti sono stati approvati con «ok procedi». Queste sono **sei nuove anteprime di fronte**, da mostrare prima di attivarle: il registro definitivo resta a 88. Le meccaniche e gli ID esistono già nel catalogo; non sono stati modificati.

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

## Effetti proposti, da realizzare dopo il giudizio sui fronti

- Gemellata E/L: sviluppano i due fronti di acqua R2 approvati, con pieghe aerate e schiuma più articolata, mantenendo due soli contatti reali.
- Idrocannone: flusso elicoidale cavo e mobile, con spruzzo torsionale al contatto; un’attivazione per turno, ripetuta soltanto dal vero secondo turno del motore. Diverso dal getto Abissale e dalle due onde Gemellate.
- Diffusore: lamina Acqua a ventaglio divisa sui soli 1/2/3 bersagli effettivi. Le Carte Energia reali alimentano visivamente il flusso senza essere scartate. Difesa, HP zero e fuoco impedito restano distinti.

Origini variabili ai bordi A/B, impatti sul vero scafo, reazione ripristinata, audio liquido originale e aptica sincronizzati dovranno seguire le regole permanenti. **Non sono ancora nuove animazioni implementate né un collaudo StackBlitz.** La vibrazione fisica non è attestata.

## Consegna e ricostruzione

[Confronto delle sei carte](https://chatgpt.com/library?file_id=libfile_201f6647967c8191bd3c3b1f49155ccc&account_id=personal) · [Sei PNG HD](https://chatgpt.com/library?file_id=libfile_41943fdbeb6881919108b93775658ec3&account_id=personal). Ogni PNG individuale è elencato nel manifesto JSON.

Ricetta: `asset-sources/card-reviews/water-twin-dualfeed-fan-20261201/`. Contiene compositore, testi, originali delle illustrazioni, riferimenti e verifiche. Eseguire prepare e compose per ricostruire i fronti. I nomi inglesi delle due nuove famiglie sono proposte descrittive: controllo web preliminare senza identità esatta osservata, nessuna garanzia di esclusività o certificazione marchi. Attendere l’approvazione dei fronti per l’inserimento e il successivo collaudo visivo ufficiale.
