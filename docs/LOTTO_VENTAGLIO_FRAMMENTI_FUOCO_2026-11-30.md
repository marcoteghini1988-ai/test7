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

## Verifica e collaudo conclusi

**332 test mirati passati**: 94 del nuovo lotto e 238 di regressione su
copertura, colpi, salve, traiettorie e registrazione dei renderer. TypeScript,
build Vite e controllo della struttura passati. Compresi il primo bersaglio
con danno zero e la coda mista cortina/attacco combinato precedente.

La copia StackBlitz esistente `github-edu2s6xy` è stata sincronizzata al
sorgente `5203f4e3d8a80c467afbb2e53586a1bea8819753`: 862 sorgenti verificati,
avvio salvato e controllato dopo il reload. Il video è registrato direttamente
dalla sua scheda di anteprima, usando `OfficialFleetBattle3D` e il motore reale.

- [Video della battaglia con audio, 1:02](https://chatgpt.com/library?file_id=libfile_df379de5d35881919612d7e495c9b05c&account_id=personal), H.264/AAC, 900×1600, 6,9 MB.
- [Registrazione originale WebM](https://chatgpt.com/library?file_id=libfile_d353e7c94bc88191a499e25fb57ebccd&account_id=personal), VP9/Opus, 900×1600, 40,1 MB.
- [Rapporto verificabile](collaudi/fan-fragment-2026-11-30/verifica-stackblitz.json).
- [Contatti e danni letti dalla partita](collaudi/fan-fragment-2026-11-30/registrazione-stackblitz.json).

Il video breve rimuove soltanto i primi 23 secondi di preparazione. Conserva
velocità e audio della scheda; non aggiunge suoni o danni al montaggio.
Tutte le sei varianti compaiono da entrambi i lati: 28 contatti reali
(24 del Lanciafiamme e 4 del Cannone). Slot 1 e 2 alternati; Cannone Epic
con due Strategie ed Energia Fuoco Comune negli scarti, Legendary con otto
Strategie ed Energia Fuoco Legendary. Controllati inoltre due contatti
bloccati dalla Difesa a danno zero e arma disattivata con zero proiettili.
Anteprima nativa 3072×4608 e cambio EN→IT→EN verificati.

| Variante | Inizio indicativo nel video |
| --- | --- |
| Lanciafiamme Common | 0:00 |
| Lanciafiamme Rare | 0:09 |
| Lanciafiamme Epic | 0:18 |
| Lanciafiamme Legendary | 0:33 |
| Cannone Epic | 0:42 |
| Cannone Legendary | 0:52 |

Il preflight generale resta fermo agli stessi due controlli testuali già
falliti sul commit di partenza `4e06810c02f83777e8017d5ce32d5dd726991909`:
Bazar/Hangar ed esecuzione delle regole esplicite. Confrontati i run
46391276622 e 46399726632; le build di produzione passano. Non è quindi
certificata l'intera suite generale. Il recorder CI temporaneo, che scadeva
nell'osservazione della breve fase animata, è stato rimosso dopo il collaudo
reale su StackBlitz; nessun suo video è presentato come prova StackBlitz.

La fluidità della registrazione varia con il browser remoto. Le richieste
aptiche e la loro cancellazione sono collaudate nel codice; la vibrazione
fisica su un telefono resta da verificare. StackBlitz resta il monitor;
sorgenti e asset ufficiali sono su `test7/main`.
