# Proposte di rinomina — revisione dello stile del 28 novembre 2026

L'autore ha chiesto di evitare la ricorrenza dei suoni **qua, que, qui** e di
preferire nomi più naturali da pronunciare. Le sei proposte linguistiche
precedenti sono superate; la loro ricerca rimane sotto come storico e non si
trasferisce automaticamente ai nuovi candidati. Nessuna delle sei famiglie
è stata rinominata nel gioco.

## Nuove bozze linguistiche — non approvate

| Nome attuale | Nuova bozza IT | Eventuale forma EN | Categoria |
| --- | --- | --- | --- |
| Tempesta Ionica | Tempesta Nemboradica | Nemboradica Storm | Terreno |
| Velo Aurora | Velo Rilavennio | Rilavennio Veil | Supporto |
| Marea Primordiale | Marea Ondalvessa | Ondalvessa Tide | Terreno Acqua equilibrato |
| Rosa di cristallo | Raggiera Trifiorente | Trifiorente Ray Array | Strategia |
| Convergenza astrale | Convergenza Bistellante | Bistellante Convergence | Strategia |
| Distesa Gelida | Banchisa Brinargentea | Brinargentea Icefield | Terreno |

Categorie, funzioni, ID, evoluzioni, valori e immagini sono quelli descritti nel
controllo precedente sotto. Questa è una revisione del nome, non una proposta di
nuova meccanica. Avelindria, valutato solo internamente come alternativa, è stato
scartato perché già usato come nome di un carattere tipografico.

## Controlli riusciti della nuova revisione

Il 28 novembre 2026 le ricerche web su nomi completi IT/EN, termini coniati e
radici non hanno restituito corrispondenze identiche per questi sei candidati.
Le ricerche su pagine indicizzate di Steam, itch.io, Google Play e App Store non
sono un censimento dei rispettivi cataloghi.

Radici cercate: `nemborad`, `rilavenn`, `ondalvess`, `trifiorent`, `bistellant`,
`brinargent`, senza filtri volontari di classe, stato o paese.

- UIBM, modalità contiene: per ognuna delle sei radici, messaggio «nessun
  risultato o risultati non pubblicabili»; conservare la riserva dell'ufficio.
- EUIPO eSearch, nome contiene: nessun risultato per ognuna delle sei radici.
- USPTO Combined mark: nessun risultato per la query OR sulle sei radici con
  suffisso `*`.
- Madrid Monitor Trademark (combined): nessun risultato per le sei radici con
  `*` in OR e per la successiva query ortografica approssimata:

```text
Nemboradica~2 OR Rilavennio~2 OR Ondalvessa~2 OR Trifiorente~2 OR Bistellante~2 OR Brinargentea~2
```

## Controllo ancora aperto — non trasformare un errore in un esito negativo

La prima interrogazione fonetica Madrid Monitor su Nemboradica ha restituito
un errore 403. Dopo un solo ricaricamento l'intera pagina ha risposto «Forbidden»
e ha negato l'accesso. La verifica è stata interrotta: non esiste un esito
fonetico valido per Nemboradica e le altre cinque non sono state interrogate in
quella modalità. Gli esiti testuali/ortografici precedenti erano già stati
letti e restano distinti dall'errore successivo.

Nessuna nuova interrogazione della WIPO Global Brand Database è inclusa nella
ricerca di questa revisione. Le verifiche della Global Brand Database riportate
sotto riguardano soltanto i vecchi candidati, non i sei nuovi. La copertura di
questa revisione è quindi diversa da quella precedente.

**Stato: bozze di stile con screening testuale preliminare riuscito e controllo
fonetico ancora da completare.** Non presentare questi candidati come nomi già
verificati integralmente, liberi, esclusivi o approvati. L'autore può valutarne
il suono; la scelta di stile non costituisce verifica giuridica. Le due Armi già
approvate, Cannone Quervaldissio e Turbina Svarquendica, restano invariate.

---

## Ricerca precedente — sei proposte superate per preferenza di stile

Stato: **proposte, non approvate e non applicate alle carte**. Questo documento
registra una ricerca preliminare sui nomi; non certifica libertà d'uso o esclusività.
Il codice controllato è `e7421c3c964f5ca3f59cb8721e70b10545daa06d`.
Le due rinomine Arma già approvate e applicate restano Cannone Quervaldissio e
Turbina Svarquendica, come descritto in `RINOMINE_DUE_ARMI_APPROVATE_2026-11-28.md`.

## Proposte e funzione attuale

| Nome attuale | Proposta IT | Proposta EN | Categoria / riferimenti | Funzione verificata nel codice |
| --- | --- | --- | --- | --- |
| Tempesta Ionica | Tempesta Ilvarquessica | Ilvarquessica Storm | Terreno; `T03`, `terrain-ionic` | Due definizioni ambientali storiche: T03 aumenta il disturbo di 1; nel PvP storico il fuoco nativo aumenta dell'8% e l'intercettazione diminuisce del 20%. La rinomina non unifica o modifica questi effetti. |
| Velo Aurora | Velo Ulverquastendio | Ulverquastendio Veil | Supporto `N00`; etichetta derivata della fusione | Rigenera gradualmente gli HP della madre durante il turno avversario. |
| Marea Primordiale | Marea Istralquessica | Istralquessica Tide | Terreno Acqua equilibrato; `ET-REFRIGERANT-EQ-C/R/E/L` | Aumenta attacchi e difese Acqua per entrambi: 5/6/7/8% nelle quattro rarità. |
| Rosa di cristallo | Triraggio Zolquirvendico | Zolquirvendico Triple Beam | Strategia esclusiva `nx-c02-10` | Con Centralina e due supporti operativi, tre colpi leggeri su bersagli distinti raggiungibili; i colpi senza bersaglio sono persi. |
| Convergenza astrale | Convergenza Uldravessica | Uldravessica Convergence | Strategia esclusiva `nx-l04-10` | Con Centralina e due fusioni operative, un colpo pesante su ciascuna di due unità nemiche distinte; nessun bypass. |
| Distesa Gelida | Banchisa Nivardessica | Nivardessica Icefield | Terreno ambientale storico `T01` | Impedisce le schivate. |

Fonti interne: `src/fleetNext/terrains.js`, `src/pvpTerrainCards.js`,
`src/fleetNext/elementalTerrainCards.js`, `src/fleetNext/supportModelRegistry.js`,
`src/fleetNext/supportAbilities.js`, `src/fleetNext/simpleEffects.js`,
`src/fleetNext/prismaEngine.js`, `src/fleetNext/arkEngine.js`,
`docs/NUOVO_CATALOGO_ESCLUSIVE_120_2026-11-16.json`.

Il precedente registro di ricerca aveva individuato omonimie o somiglianze per
questi sei nomi. La scelta di differenziarli segue il criterio prudente dell'autore:
non equivale ad affermare che tutti i vecchi nomi siano vietati o coperti da un
marchio opponibile al gioco. Non sono nuove carte e non cambiano di categoria.

## Ricerche riuscite

Ricerche web con nomi completi IT/EN, termini coniati, radici e alcune grafie
alternative: nessuna corrispondenza identica individuata per le sei proposte.
Le interrogazioni con Steam, itch.io, Google Play e App Store sono ricerche di
pagine indicizzate; non sono un censimento dei cataloghi interni.

Le ricerche nei registri non hanno filtri volontari di classe, paese o stato.

| Termine coniato | UIBM, contiene radice | EUIPO eSearch, contiene radice | WIPO Global Brand Database, radice inclusa | WIPO, ortografia approssimata | WIPO, fonetica |
| --- | --- | --- | --- | --- | --- |
| Ilvarquessica | Nessun risultato o non pubblicabile | 0 | 0 | 0 | 0 |
| Ulverquastendio | Nessun risultato o non pubblicabile | 0 | 0 | 0 | 0 |
| Istralquessica | Nessun risultato o non pubblicabile | 0 | 0 | 0 | 0 |
| Zolquirvendico | Nessun risultato o non pubblicabile | 0 | 0 | 0 | 0 |
| Uldravessica | Nessun risultato o non pubblicabile | 0 | 0 | 0 | 2, letti entrambi |
| Nivardessica | Nessun risultato o non pubblicabile | 0 | 0 | 0 | 5, letti tutti |

Radici usate: `ilvarquess`, `ulverquastend`, `istralquess`, `zolquirvend`,
`uldravess`, `nivardess`. Il risultato UIBM conserva la riserva dell'ufficio sui
risultati non pubblicabili e non viene trasformato in una certezza di assenza.

USPTO, Combined mark, ricerca completata senza risultati:

```text
CM:ilvarquess* OR CM:ulverquastend* OR CM:istralquess* OR CM:zolquirvend* OR CM:uldravess* OR CM:nivardess*
```

Madrid Monitor, Trademark (combined), ricerca completata senza risultati:

```text
ilvarquess* OR ulverquastend* OR istralquess* OR zolquirvend* OR uldravess* OR nivardess*
```

Le sette corrispondenze fonetiche sono state lette nelle schede visibili, con
stato e classi quando presenti. Per Uldravessica i due risultati riguardano
LE LABORATORIO ELETTROFISICO, USA e Madrid, classi 9 e 42. Per Nivardessica
riguardano navrotskiy, RIFDAAN NOVARAZKA & PRABOWO e tre registrazioni/domande
relative alle denominazioni d'acqua NOVOHRADSKÁ / NOVÉ HRADY. Non sono nomi
identici alle proposte. Lo screening non ha individuato un conflitto evidente
col nome completo; questa è una valutazione preliminare, non un parere legale
sulla somiglianza dei marchi o sui prodotti/servizi tutelati.

## Proposte scartate durante il controllo

- Zervaldica e Zalvrenica: ritirate dopo risultati web su denominazioni esistenti.
- Vesquarico: ritirata dopo il risultato USPTO VESQUAROMITH, domanda pendente
  n. 50190965, classe 28, con prodotti di gioco.
- Arquelvico: ritirata dopo la corrispondenza ortografica WIPO ARQUEVITO.
- Osvendrica: non proposta dopo un risultato ortografico WIPO conteggiato ma
  privo di una scheda leggibile, anche dopo un ricaricamento; non è un esito
  negativo valido e non viene dichiarata libera.
- Eltroquendico, Erquandressio e Vantrelquessio: non proposti dopo ricerche
  fonetiche ampie, rispettivamente 47, 129 e 121 risultati. Le liste non sono
  state esaminate integralmente e non se ne deduce un conflitto giuridico.

## Copertura e limiti

Fonte delle interrogazioni internazionali: **WIPO Global Brand Database**.
WIPO non garantisce accuratezza o completezza dei dati; gli aggiornamenti delle
collezioni nazionali possono arrivare in ritardo. Le query riuscite non coprono
ogni registro mondiale, ogni uso non registrato o domande non ancora pubblicate.
TMview non è incluso fra i controlli riusciti: nella verifica precedente era
rimasto al caricamento. EUIPO eSearch è stato consultato direttamente.

Esito: **screening preliminare favorevole nelle fonti e nelle query indicate**.
Non usare formule come «unico al mondo», «99% sicuro», «senza copyright» o
«garantito libero». Prima dell'applicazione l'autore deve scegliere i nomi.

Fonti ufficiali:
[UIBM](https://www.uibm.gov.it/bancadati/Advanced_search/type_url?type=tm),
[EUIPO eSearch](https://euipo.europa.eu/eSearch/#advanced/trademarks),
[USPTO](https://tmsearch.uspto.gov/search/search-results),
[Madrid Monitor](https://www3.wipo.int/madrid/monitor/en/),
[WIPO Global Brand Database](https://branddb.wipo.int/en/),
[FAQ e copertura WIPO](https://www.wipo.int/en/web/global-brand-database/faqs_branddb).

## Ambito di questa modifica

Solo questo promemoria di ricerca. Nessuna rinomina delle sei famiglie è stata
applicata a cataloghi, traduzioni, immagini, effetti o statistiche. Le due
precedenti rinomine approvate compaiono nel gioco tramite il livello testo
separato. I PNG e ZIP archiviati prima di quelle rinomine non sono stati riesportati.
