# Sei carte Fuoco Nucleo / Torretta — 30/11/2026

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

La prova dal vivo e il video della battaglia ufficiale StackBlitz sono in
corso. Non sono sostituiti da unit test o da uno studio grafico separato.
Codice e asset canonici: marcoteghini1988-ai/test7/main; StackBlitz è il monitor.
