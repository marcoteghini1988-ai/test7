# Lanciafiamme a Ventaglio / Cannone dei Frammenti — 30/11/2026

L'autore ha risposto «ok» dopo aver visto i Cannoni Epic/Legendary corretti
come artiglieria pesante. Il lotto comprende Fan-Shaped Flamethrower C/R/E/L
e Fragment-Fed Cannon E/L. Fronti approvati e inserimento autorizzato;
il registro passa da 70 a 76, conservando i 70 record precedenti.

## Grafica e localizzazione

I dodici PNG (sei fronti inglesi, sei basi senza testo) mantengono i byte
originali approvati e il formato 3072×4608. Le due carte Cannone usano la
revisione r4 senza impugnatura da pistola; i quattro Lanciafiamme restano r3.
Originali centrali in `asset-sources/card-art/fan-fragment-20261130`.
Le parti binarie e il manifest verificabile sono in
`asset-sources/weapon-fronts/fan-fragment-2026-11-30`.

Gli asset sono materializzati in `public/assets/fleet-weapon-fronts` senza
ricompressione. Dizionari EN/IT, font e livelli SVG restano separati.
Le caratteristiche della Comune usano il materiale grafite chiaro previsto.

## Effetti collegati alla battaglia ufficiale

`OfficialFleetBattle3D` usa il renderer cinematografico esistente.
Il Lanciafiamme produce una sola cortina continua che si apre fino ai
bersagli effettivi. Le navi colpite mantengono i contatti distinti del motore;
non viene creata una pallina o un secondo colpo per rappresentare la cortina.

Il Cannone mostra il conteggio delle proprie Strategie e dell'Energia Fuoco
negli scarti, senza consumarle. Segue un vortice arancione singolo, cavo,
con filamenti intrecciati e contrazione al contatto. Due armi contribuenti
mantengono l'unico attacco combinato prodotto dal motore.

I due renderer hanno suoni, aptica richiesta e reazione dello scafo specifici.
Partenza variabile oltre il bordo inferiore/superiore, entrambi i lati e slot;
nessun modello dell'arma intera compare sul campo.
La riduzione del movimento e la cancellazione di suoni, animazioni e aptica
seguono la scena esistente.

Nel motore sono aggiunti soltanto metadati per attribuire carica, macchina,
slot e contatto bloccato del Cannone. Se una Difesa impedisce il danno,
il renderer mostra lo scudo e non una ferita. Danni, condizioni, copertura,
scarti, costi, durata e regole dell'attacco non sono stati cambiati.

## Verifica e stato del collaudo

330 test mirati passati: 92 del nuovo lotto e 238 di regressione su copertura,
colpi, salve, traiettorie e registrazione dei renderer. TypeScript, build Vite
e controllo della struttura passati.

La verifica visiva dal vivo e il video della battaglia ufficiale sono ancora
in esecuzione. `scripts/capture-fan-fragment.mjs` guida l'interfaccia reale,
registra la pagina e cattura l'audio effettivo del browser; non simula danni.
Il rapporto e le acquisizioni, quando prodotti, saranno in
`docs/collaudi/fan-fragment-2026-11-30`.

StackBlitz resta il monitor della copia esistente Test7, da sincronizzare
con il commit verificato. Non presentare una registrazione locale/CI come
registrazione effettuata su StackBlitz. La vibrazione fisica sul telefono
non è provata dalle richieste aptiche del browser.
