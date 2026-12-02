# PROCEDURA OBBLIGATORIA — "crea la carta" (22 novembre 2026)

## Robot Attack dal 2 dicembre 2026

Per lavorare su un elemento, seguire la [guida alla sostituzione o creazione delle carte Robot Attack](SOSTITUZIONE_O_CREAZIONE_CARTE_ROBOT_ATTACK_DALLA_VECCHIA_CATEGORIA_CARTE_ARMA.md). La guida copre le dieci famiglie e le loro evoluzioni, l’approvazione del lotto e la rimozione delle vecchie immagini per le sole varianti sostituite.

La categoria si chiama **Robot Attack** su fronte, collezione, mazzo, guida di gioco e due slot della plancia. Il simbolo condiviso è il volto meccanico frontale con una sola lente luminosa al centro. Sulla carta occupa il medaglione di sinistra. Usare il simbolo di `public/assets/fleet-ui/robot-attack.svg` anche per le esportazioni. Il medaglione di destra identifica l’elemento. La maschera della finestra illustrata deve proteggere per intero entrambi i medaglioni, inclusi il fondo e il bordo inferiore. Strategia conserva la propria identità, anche quando il suo effetto usa carte Robot Attack.

1. Recuperare l’ID e tutte le rarità della famiglia nel [catalogo di conversione](ROBOT_ATTACK_CATALOGO.md). Leggere la carta giocabile, il profilo dei colpi e il suo effetto in battaglia. Annotare bersagli, numero di colpi, materiale, traiettoria, durata, condizioni, Energia ed eventuali sinergie.
2. Progettare un robot riconoscibile anche alla dimensione della carta sul telefono. La sagoma, il volto, gli appoggi e l’emettitore devono caratterizzare quella famiglia. Mostrare l’attacco reale nel momento in cui esce dal robot. Per esempio, il Mortaio Magmatico lancia una massa di magma in parabola, l’Obice espelle una capsula solida e il Condensatore concentra il fuoco in un colpo.
3. Per ogni rarità conservare l’identità del robot e aggiungere un dettaglio meccanico leggibile. Una corazza, una serpentina o uno scambiatore può distinguere l’evoluzione. Il numero di colpi e gli effetti corrispondono sempre a quelli previsti dal motore.
4. Comporre nelle quattro cornici HD originali, con pannello rosso, fonte e simboli del progetto. Tenere il testo separato dall’illustrazione. La carta si apre in inglese e usa la stessa base per l’italiano. Un nuovo nome di famiglia richiede una decisione dedicata e vale per tutte le evoluzioni.
5. Verificare fronte intero, posizione del colpo, leggibilità e progressione delle rarità. Mostrare all’autore le carte della famiglia prima di collegarne l’illustrazione al gioco. Per le varianti approvate registrare i fronti ed entrambe le impronte SHA-256 nel registro delle integrazioni, mantenendo identificatori, disponibilità in collezione ed effetto originario. Controllare i medaglioni esportati con `python scripts/check-robot-attack-icons.py` (Pillow). Verificare la carta in mano, nei due slot e durante l’attivazione.


## Cannone dei Frammenti: sagoma da cannone — correzione 30/11/2026

L'autore ha rifiutato le due illustrazioni con impugnatura da pistola.
Il Cannone dei Frammenti deve apparire come un cannone pesante da flotta:
canna lunga e spessa, culatta, sistema di rinculo e corpo meccanico continuo.
Niente impugnatura, grilletto o sagoma da pistola. Non aggiungere per questo
pareti o piedistalli. L'Epica conserva materiali d'argento, collettore
posteriore e singolo vortice arancione; la Leggendaria mantiene lo stesso
cannone e aggiunge le piastre articolate in cristallo prismatico.
Questa correzione riguarda solo le due illustrazioni del Cannone:
cornici, simboli, testi, valori e direzione del colpo restano invariati.
I quattro Lanciafiamme non sono stati modificati.
Le due immagini r3 con impugnatura sono respinte; stato e sorgenti
correnti nella revisione r4 documentata in
`docs/REVISIONE_GRAFICA_ARMI_COMPLETE_2026-11-30.md`.


## Armi complete — correzione prioritaria del 30/11/2026

L'autore richiede armi complete e immediatamente riconoscibili, con corpo,
alimentazione e parte offensiva coerenti. Non ripetere una parete o un
piedistallo per ogni famiglia. Non compensare la rimozione dei sostegni
riducendo l'arma a un emettitore o a un pezzo di metallo isolato.
Le prime prove Ventaglio/Frammenti in entrambe le interpretazioni sono
respinte; rifare una prova dell'arma completa prima di ripetere tutte le
rarità. Effetti e statistiche già confermati restano invariati.


## Lingua e localizzazione — regola permanente del 26/11/2026

**Tutti i testi delle carte sono in inglese come lingua predefinita.**
Vale per nome, categoria, elemento, rarità, statistiche, unità, durata,
requisiti, costi, condizioni ed effetto completo: non soltanto le etichette.
La regola comprende carte illustrate e fronti costruiti dall'interfaccia,
ogni categoria e rarità, nuove carte e successive correzioni.

**La traduzione deve essere possibile senza rifare la carta.** Conservare
illustrazione e cornice come asset grafici indipendenti dal testo; gestire
le scritte come livello SVG/DOM o equivalente, alimentato da dizionari
di traduzione con chiavi stabili per carta e campo. Il locale predefinito
è `en`; cambiare locale sostituisce le stringhe e ricalcola gli ingombri
nel medesimo spazio, usando gli stessi asset di illustrazione, cornice e
simboli. Non rigenerare la grafica per tradurre. I valori numerici provengono
dal catalogo e dalla meccanica, non dalla traduzione; ID e abilità restano
collegati alla stessa carta in ogni lingua.

Un PNG completo può restare un'esportazione o una prova visiva, ma non
deve essere l'unico sorgente della carta con le scritte incorporate in
modo inseparabile. Prima dell'inserimento verificare inglese completo,
separazione dei livelli e una prova di cambio lingua, controllando
centratura e leggibilità senza modificare la grafica. Non dichiarare già
traducibili le vecchie carte con il solo testo rasterizzato. Questa regola
prevale sulla vecchia indicazione delle sole «etichette brevi in inglese».



## Regola obbligatoria — coordinazione visibile tra Energia ed effetto

Prima di progettare o integrare un effetto che usa Energie, leggere
la specifica in `REGOLE_PERMANENTI_EFFETTI_CARTE.md`: mostrare il
contributo delle vere Carte Energia nei loro slot, sincronizzato con
l'effetto, il suono e la vibrazione. Rappresentare consumo o permanenza
secondo il motore. La provenienza del colpo resta fuori schermo;
l'illustrazione macchina+colpo sulla carta resta la regola distinta.
Non inventare nuovi costi o consumi per giustificare l'animazione.


## Regola corrente — in battaglia compaiono i colpi; macchina nella carta

**Correzione esplicita dell'utente, 26 novembre 2026, confermata con «Sì».**
Nella battaglia non mostrare il dispositivo/arma completo, la sua bocca
o le sue parti mentre si aprono per sparare: il lancio iniziale proviene
da fuori dello schermo del telefono.
- Lato giocatore: ingresso da punti variabili lungo il bordo inferiore.
- Lato avversario: ingresso da punti variabili lungo il bordo superiore.
- Si animano proiettile, scarica, frusta, ganascia o altre parti realmente
  emesse, traiettoria, contatto e conseguenze previste dalla carta.
  Non aggiungere modelli o immagini delle macchine al campo.
- Restano i trasferimenti successivi già previsti dalle meccaniche
  approvate, come il colpo residuo del Perforatore dal bersaglio distrutto.
- Nell'illustrazione della **carta** restano insieme macchina e suo colpo,
  con cornici e simboli ufficiali. Il colpo illustrato deve corrispondere
  a quello in battaglia. La coerenza tridimensionale della macchina nella
  carta non richiede di crearne un modello o un'animazione in battaglia.
Questa correzione prevale sulle vecchie indicazioni di mostrare macchine,
bocche, diaframmi o armi montate durante il lancio. Non rimuovere asset o
modificare codice di gioco ora: la fase corrente resta documentazione.

**Effetti distinti per famiglia:** la medesima provenienza dal bordo e
il medesimo elemento non autorizzano lo stesso sparo con un colore diverso.
Ogni famiglia mantiene la forma, il movimento, il ritmo e il contatto
approvati, con audio e aptica coerenti. Le rarità seguono la progressione
specificamente concordata; non inventare colpi o nuove abilità.


## Regola obbligatoria — nell'illustrazione mostrare arma e colpo

**Richiesta generale dell'utente, 26 novembre 2026:** quando si creano
le immagini delle carte Arma, raffigurare **sia la macchina sia il tipo
di colpo che deve partire da quella macchina**. Vale per tutte le
famiglie, tutti gli elementi e tutte le rarità, non soltanto per quella
in discussione.

- Integrare arma e colpo nella stessa illustrazione centrale: mostrare
  chiaramente il dispositivo e il proiettile, la scarica o l'emissione
  prodotta. Il collegamento fra bocca/emettitore e colpo deve essere
  comprensibile, per esempio raffigurandone l'uscita o un istante di volo.
- Il colpo deve corrispondere alla rappresentazione prevista in battaglia:
  stessa forma riconoscibile, materiale/natura elementale, componenti,
  colori, scia e comportamento caratteristico. Non inventare per la
  carta un colpo diverso da quello che poi viene animato.
- La macchina deve restare leggibile e modellabile in 3D. Il colpo è
  altrettanto riconoscibile e riproducibile; non coprire l'arma con
  particelle o una luce indistinta.
- Applicare la coerenza dell'elemento: Fulmine elettrico, Metallo
  metallico, Fuoco di fuoco, Acqua d'acqua e così per tutti gli elementi.
  Uno stesso elemento non giustifica colpi identici per tutte le armi.
- Aggiornare coerentemente arma e colpo per ciascuna rarità. Se la scelta
  approvata mantiene la forma del colpo con differenze soltanto lievi,
  rispettarla; non aggiungere rimbalzi, impatti, status o bersagli.
- Quantità raffigurate e tracce di movimento non devono suggerire colpi
  o abilità assenti dalla carta. Gli archetti che formano una sola
  scarica e le due spirali attorno a un dardo sono parti visive dello
  stesso attacco, non attacchi aggiuntivi.
- Per un dispositivo senza proiettile convenzionale rappresentare la
  sua emissione o azione effettiva, senza inventargli un'arma da fuoco.
- Mantenere cornici PNG originali, simboli, nomi, statistiche e spazi
  approvati. Il colpo rimane nell'area dell'illustrazione e non richiede
  nuovi riquadri, icone o modifiche alla geometria del fronte.
- Prima di consegnare confrontare illustrazione e specifica dell'effetto,
  poi verificarne la corrispondenza con il colpo effettivo in gioco
  durante l'integrazione. Mostrare la carta completa per approvazione.

La regola va letta autonomamente nella procedura prima di creare o
rifare le immagini. Non certifica nuove immagini già prodotte e non
autorizza a sostituire automaticamente gli asset approvati esistenti.
Vedi anche le regole permanenti per grafica, suono e vibrazione.

> **Ordine corrente aggiornato del 26/11:** leggere catalogo, meccanica e
> specifiche; presentare nome e funzione, poi proporre l’effetto all’utente,
> che lo approva o corregge. Le immagini devono mostrare insieme arma e
> colpo come prescritto sopra. Salvare le scelte e produrre le carte
> complete con i riferimenti originali quando richiesto. L’approvazione
> di una proposta non equivale a immagini o animazioni già realizzate;
> implementazione e collaudo seguono l’ordine operativo dell’utente. Vedi le
> [regole permanenti](REGOLE_PERMANENTI_EFFETTI_CARTE.md).

> **Regole permanenti confermate il 25/11:** leggere anche
> [REGOLE_PERMANENTI_EFFETTI_CARTE.md](REGOLE_PERMANENTI_EFFETTI_CARTE.md).
> Le prossime carte devono avere origini A/B variabili, sequenze inventive
> per arma e rarità, raffiche coerenti col motore e **impatti evidenti sulle
> navi**, non il solo scossone: esplosioni o altri contatti specifici sullo
> scafo, con suoni e vibrazione sincronizzati. Progettare insieme il lancio,
> il volo, il contatto e la reazione. Il colpo deve essere
> coerente con l'illustrazione e con la prospettiva della partita.

> **Regola esplicita del 25/11 — effetti reali, suoni e vibrazione:** prima
> di creare l'effetto di QUALSIASI carta leggere la definizione e soprattutto
> la risoluzione reale nel codice, incluse condizioni, combo, durata e bersagli.
> Studiare quindi la sequenza più leggibile di immagini/movimento, suoni e
> vibrazione, sincronizzata agli eventi del motore. Per le Ganasce e il
> Collassatore devono vedersi aggancio, catene in tensione e le vere navi
> che si scontrano. Non basta uno sparo generico. Il collaudo della vibrazione
> richiede un dispositivo compatibile e deve rispettare le preferenze del
> giocatore. Il dettaglio e lo stato effettivo della coppia sono in
> [REGOLA_EFFETTI_VISIVI_CARTE_2026-11-24.md](REGOLA_EFFETTI_VISIVI_CARTE_2026-11-24.md).

> **Effetto visivo in battaglia, 24/11/2026:** per ogni nuova Carta Arma
> abbinare al fronte un profilo di colpo coerente con la macchina illustrata.
> Direzione, bersagli, rarità e numero effettivo degli impatti seguono
> [REGOLA_EFFETTI_VISIVI_CARTE_2026-11-24.md](REGOLA_EFFETTI_VISIVI_CARTE_2026-11-24.md).

> **Aggiornamento 23/11/2026:** per le finiture di rarità e le basi vuote Attacco approvate vale [CRITERI_GRAFICI_RARITA_PER_CATEGORIA_2026-11-23.md](CRITERI_GRAFICI_RARITA_PER_CATEGORIA_2026-11-23.md). Le indicazioni precedenti Comune argento / Rara blu / Epica viola sono superate. I PNG originali del 21/11 restano conservati e intatti; nessuna icona ufficiale può essere ridisegnata.

> **Correzione 24/11/2026 — cornice per rarità, categoria variabile:** usare i quattro PNG HD trasparenti in [BASI_UFFICIALI_RARITA_2026-11-24.md](BASI_UFFICIALI_RARITA_2026-11-24.md) come riferimento della rarità. Strategia è la categoria dell'esempio arancione (prima del 26/11 era Arma); lo stesso modello di cornice può ospitare Difesa o altra categoria, cambiando colore interno, scritta e simbolo appropriati. La Leggendaria approvata è cristallo prismatico. Le vecchie anteprime Arma WebP sono ritirate. Le [16 prove di simboli](SIMBOLI_ADESIVI_2026-11-24.md) sono ricreate dai soggetti del 21/11 senza rombi/esagoni esterni, dimensionate per gli slot circolari e salvate con mappatura semantica; non inserirle negli asset giocabili prima della revisione grafica.

## Regola aggiuntiva del 24 novembre 2026 — colore del pannello e scheda completa

Quando viene chiesto «crea questa carta», ricostruire la scheda completa dai dati verificati del catalogo: **illustrazione centrale propria → cornice PNG HD della rarità → adesivo della categoria e, se previsto, dell'elemento → nome → categoria → caratteristiche/effetto → scritta della rarità**. La cornice si sceglie tra le quattro basi del 24/11; i simboli si cercano nell'indice `docs/SIMBOLI_ADESIVI_2026-11-24.md` e nel manifest delle 16 prove, recuperando il soggetto e l'ID corretto. La posizione degli adesivi è definita, ma il loro aspetto resta da approvare visivamente prima di inserirli nel gioco. Non inventare un'altra cornice, un simbolo o valori della carta.

**Il fondo del pannello sotto le scritte delle caratteristiche/effetto assume il colore della categoria della carta**, insieme agli altri accenti interni. La finitura esterna, gli alloggiamenti e lo stile cromatico delle scritte continuano a dipendere dalla rarità. Mappa confermata: Arma **rosso**, Strategia **arancione**, Difesa **azzurro**, Personaggio **magenta**, Terreno **verde**, Trappola **viola**. Per esempio una carta Difesa usa un pannello delle caratteristiche azzurro su ciascuna delle quattro rarità. Modificare soltanto l'area cromatica interna prevista, conservando i PNG originali come sorgenti intatte; verificare contrasto e leggibilità della scritta su ogni colore. La tonalità precisa delle nuove varianti di categoria va controllata nelle anteprime, non inventata come valore esadecimale approvato.

Riprodurre **lo stile delle scritte approvato** qui sotto: nome nella testata, categoria nel nastro, caratteristiche/effetto nel pannello basso, rarità nella targhetta inferiore. Restano i materiali di testo per Comune, Rara, Epica e Leggendaria e i limiti di centratura già documentati; il blocco delle caratteristiche è più marcato. Applicare la regola «Lingua e localizzazione»: tutti i testi della carta, compresi nome ed effetto, sono inglesi per impostazione predefinita e gestiti su livelli separati da cornice e illustrazione. Le traduzioni usano gli stessi livelli e asset, ricalcolando il solo testo nella lingua scelta.

**Esempio specifico, non valore universale:** sul fronte di `Cannone Condensatore della Tempesta Stellare`, `ENERGY / ATTACK` sta sopra il gruppo `[simbolo energia] 1 LIGHTNING`; la linea centrale e i centri visivi dei due gruppi devono corrispondere. Il costo è **1 Energia Fulmine per ogni attacco**: senza energia la navicella non attacca; **3 turni** è la durata della carta. Le altre statistiche si leggono dai dati reali della carta; non trasferire numeri o simboli di questo esempio ad altre carte.

Mostrare la **carta completa** per controllo visivo prima dell'inserimento nei fronti giocabili. Questa conferma della procedura e del colore del pannello non approva automaticamente i singoli adesivi o le varianti finali di categoria.

**Decisione esplicita dell'utente; valida per OGNI richiesta successiva di creare, rifare, evolvere, illustrare, mostrare o inserire una carta di Eclissi Stellare.** Anche se la richiesta è solo "crea la carta", la procedura completa si esegue PRIMA di generare qualsiasi immagine. Applicare sul repository ufficiale `marcoteghini1988-ai/test7`, ramo `main`.

## Ordine vincolante: CATALOGO → BASE → SIMBOLI → ANTEPRIMA → APPROVAZIONE

**Varietà richiesta il 25/11/2026, per le prossime Armi:** non rendere tutte
le macchine cannoni o apparati su basi a quattro piedi. Scegliere sagome e
montaggi diversi in funzione della meccanica: per esempio anelli, ganasce,
moduli agganciati lateralmente, bobine o strutture articolate. Restano
obbligatori volumi e collegamenti modellabili, progressione fisica delle
rarità e coerenza del colpo; nessuna nuova abilità nasce dall'illustrazione.
Le sei carte Slitta/Recuperatore già mostrate sono approvate e non vanno
rifatte per applicare questa regola alle successive.

1. **CATALOGO:** trovare l'ID esatto e il modello tramite `src/fleetNext/rules.js`, `src/fleetNext/weaponRarityEvolutions.js` e la sorgente reale della famiglia; leggere nome, tipo/categoria, elemento, rarità esistenti, durate, condizioni ed effetto. Per le Armi leggere `WEAPON_NEAR_FINAL_BY_ID` e il controllo `docs/VALORI_QUASI_DEFINITIVI_235_ARMI_2026-11-22.md`; mai ricalcolare arbitrariamente il danno dalle statistiche di partenza. Se manca il valore, dirlo e verificare il codice, non inventarlo.
2. **BASE:** selezionare la cornice PNG della **rarità** in `docs/riferimenti-carte/basi-rarita-ufficiali-2026-11-24/`; i campioni hanno accenti arancioni dell'esempio Arma. Per le altre categorie cambiare soltanto gli accenti e i contenuti interni necessari, sottoponendo la variante alla verifica visiva; mantenere forma e finitura esterna della rarità. Resta conservata `docs/riferimenti-carte/BASE_UFFICIALE_CARTE_2026-11-21.png` (PNG originale 1024×1536, Git blob SHA `cb142462bbfbe1388e1ad640e1ccc3f0eb815cae`). Non fare "una carta simile".
3. **SIMBOLI:** APRIRE la tavola sorgente `docs/riferimenti-carte/SIMBOLI_CATEGORIE_ELEMENTI_2026-11-21.png` (PNG originale 1774×886, Git blob SHA `c7e35d0656a4198a90ba2e7cbf90661c61f0f182`). Usare l'[indice dei 16 adesivi in revisione](SIMBOLI_ADESIVI_2026-11-24.md) per individuare il candidato del tipo esatto: categoria nel foro sinistro ed eventuale elemento nel destro. La mappatura degli elementi usa gli ID reali di `FLEET_ELEMENTS`. I candidati riprendono i soggetti riconoscibili senza il vecchio rombo/esagono. Finché non approvati graficamente, non diventano icone ufficiali delle carte. Non riprodurre i simboli degli ambienti barrati.
4. **COMPOSIZIONE VINCOLATA:** generare l'**illustrazione centrale** quando serve; mantenere cornice e geometria approvate. Comporre la scheda con il PNG autentico della rarità, adattando il colore interno alla categoria, e aggiungere testi e simboli approvati dal catalogo. Se un PNG originale necessario non è accessibile come immagine binaria, FERMARE la produzione finale e dichiararlo: non sostituirlo con fantasia. Si può usare una copia byte-identica fornita dall'utente, dopo verifica dell'hash, come sorgente esatta.
5. **EVOLUZIONI VISIVAMENTE DISTINTE:** quando la **stessa carta** esiste in più rarità/evoluzioni, non basta cambiare colore della cornice e numeri: **ogni evoluzione deve avere almeno un dettaglio nuovo e riconoscibile nell'illustrazione centrale**, che mostri il potenziamento. Esempi da adattare al soggetto: una nuova piastra corazzata, un modulo aggiuntivo, condotti energetici più elaborati o una trasformazione visibile dell'arma. L'evoluzione deve essere progressiva (Comune → Rara → Epica → Leggendaria) e coerente: **stessa arma/personaggio/soggetto identificabile e stessa scena di base**, ma un dettaglio fisico diverso e significativo per ciascuno stadio; evitare quattro immagini identiche con sola cornice ricolorata. Le differenze sono **solo estetiche**, non aggiungono effetti, elementi, colpi o abilità non previsti dal catalogo. Non cambiare arbitrariamente la categoria, l'elemento, gli alloggiamenti, il testo esterno o la geometria del modello di carta; le icone ridisegnate attendono approvazione.
   **Regola aggiuntiva vincolante per ogni Arma (24/11/2026):** la Comune definisce la struttura base; ogni rarità successiva **mantiene i componenti precedenti e aggiunge un componente fisico nuovo e ben riconoscibile**, non soltanto particelle luminose, colore o un diverso angolo di ripresa. **Su ciascuna variante almeno una caratteristica dell'arma stessa riprende il materiale/colore della rarità:** grafite nella Comune, bronzo nella Rara, argento nell'Epica, cristallo diamantato con riflessi prismatici nella Leggendaria. La progressione deve potersi riconoscere anche coprendo la cornice. Queste finiture non cambiano valori o abilità: la meccanica si legge esclusivamente dal catalogo.
**REGOLA OBBLIGATORIA SPECIFICA PER LE CARTE ARMA — PROGETTAZIONE 3D:** l'illustrazione centrale deve rappresentare un **dispositivo offensivo fantascientifico plausibile come oggetto tridimensionale**, con volumi, materiali e componenti fisici leggibili nell'illustrazione della carta. Devono essere visibili quando pertinenti struttura fisica e parti funzionali (scocca, sostegni/punti di aggancio, canne o emettitori, moduli meccanici, nucleo, condotti e aperture di fuoco/impatto); prospettiva, volumi, materiali e collegamenti devono risultare coerenti e modellabili. **VIETATI utensili o armi fantasy generiche, martelli a mano, icone astratte/2D e oggetti senza un montaggio credibile**. I nomi evocativi NON autorizzano a disegnare letteralmente utensili: per esempio **«Maglio Ferrogravitazionale» deve essere un'arma pesante gravitazionale da flotta/navicella, con un sistema d'impatto tecnologico e innesto meccanico, NON un martello tradizionale fluttuante nello spazio**. Ogni sua evoluzione aggiunge dettagli tecnici visibili dello STESSO apparecchio 3D, senza cambiare gli effetti del codice. **Controllo obbligatorio prima della consegna:** chiedersi se dalla figura si potrebbe realmente costruire un modello 3D con parti riconoscibili, articolazioni e attacchi; se no, rifare soltanto l'illustrazione centrale, mantenendo base, simboli, geometria e valori originali.

6. **POSIZIONI:** in alto a sinistra SOLO simbolo categoria, in alto al centro nome, in alto a destra simbolo elemento (se esiste); illustrazione al centro; categoria nel nastro fra immagine ed effetto; effetto verificato in basso; rarità nella targhetta al centro del bordo inferiore. Niente logo Eclissi Stellare sul fronte.
7. **COLORI:** colore interno/di categoria separato dalla rarità: **Arma rosso, Strategia arancione, Difesa azzurro, Personaggio magenta, Terreno verde, Trappola viola**. Le quattro cornici del 24/11 rappresentano **Comune grafite, Rara bronzo, Epica argento, Leggendaria cristallo prismatico**; l'arancione interno dei PNG è solo l'esempio Arma. Per Attacco restano i campioni del 23/11 finché le varianti ulteriori non saranno verificate. Il soggetto ARMA resta un cannone futuristico riconoscibile; le prove autorizzate possono ripensare la sua composizione, non trasformarlo in un cannone storico su ruote o in un logo generico. Nessuna scritta o icona è già incorporata nelle quattro cornici HD.

**SCRITTE — CRITERIO APPROVATO IL 24/11/2026:** tutte le scritte riprendono la rarità, non il colore interno della categoria: Comune grafite chiara `#bfccd6`; Rara bronzo chiaro `#f3c393`; Epica argento metallico neutro, con ombre grafite e riflessi bianchi della cornice; Leggendaria diamante/cristallo prevalentemente bianco con riflessi ciano, rosa e violetto della cornice. Epica e Leggendaria devono restare distinguibili anche su telefono. Nelle cornici HD 3072×4608 i riquadri del testo sono nome `(690,365)–(2380,545)`, categoria `(1100,2870)–(1972,2980)`, caratteristiche `(450,3160)–(2620,4050)`, rarità `(1120,4195)–(1952,4305)`: centrare il perimetro visibile dei glifi, contorno compreso, in orizzontale e verticale nel rispettivo spazio; conservare margini, riducendo carattere o adattando le righe senza uscire dai limiti. Le caratteristiche formano un unico blocco centrato, con testo più marcato e sottile contorno scuro per il contrasto sul pannello. Nome, categoria, effetto, durata e rarità sono stringhe localizzabili su livelli separati dalle basi PNG; ricalcolare gli ingombri quando cambiano lingua o scala, senza toccare cornici e simboli. L'approvazione riguarda colori e disposizione del testo, non approva automaticamente le anteprime complete come fronti giocabili.

**IMPAGINAZIONE STANDARD DELLE CARATTERISTICHE — prova Condensatore confermata:** mantenere per ogni carta la stessa griglia del pannello inferiore, indipendentemente dalla rarità o dalla funzione: **prima fascia due campi affiancati** (etichetta circa `y=3202`, valore/icona `y=3355`), **seconda fascia due campi affiancati** (etichetta `y=3547`, valore/icona `y=3700`), **terza fascia bersaglio e colpo affiancati** (centro `y=3933`). I centri delle colonne sono circa `x=1045` e `x=2056`; le due linee sottili di divisione restano a `y=3482` e `y=3817` sul formato 3072×4608. Etichetta, icona, numero e unità di uno stesso campo si allineano tra loro e restano nel proprio settore. Il modello visivo è la prova allineata del *Cannone Condensatore della Tempesta Stellare*: non cambiare numero, altezza o ordine delle fasce da una carta all'altra. **Cambiano solo etichette, simboli e valori previsti dal catalogo.** Una carta senza costo Energia non riceve un costo inventato: il campo può mostrare un'altra sua caratteristica verificata (per il Maglio, Metallo). Se non esiste un'informazione pertinente, lasciare vuoto quel settore senza spostare gli altri. Per il Maglio: prima fascia **Metallo | 1 turno**, seconda **danno nominale | Difese e Terreni applicabili**, terza **1 bersaglio | 1 colpo**. Le quattro rarità del Maglio condividono esattamente questa impaginazione; cambia il solo valore di danno.

8. **CONTROLLO VISIVO OBBLIGATORIO:** affiancare i risultati alla base PNG della rarità scelta e alla tavola dei simboli originali. Verificare anche che ogni evoluzione abbia un dettaglio fisico diverso chiaramente visibile pur mantenendo la stessa identità. Controllare corrispondenza materiale degli stessi simboli nelle quattro rarità, nessuno scambio ARMA/ATTACCO, elemento esatto, testo e valori, formato verticale 2:3, geometria della base realmente invariata. In caso di errore, correggere solo l'area difettosa, senza ridisegnare l'intero fronte.
9. **MOSTRA PRIMA DI INSERIRE:** mostrare le immagini definitive IN CHAT per approvazione. **Non sovrascrivere assets giocabili o inserire i nuovi fronti nell'app finché l'utente non approva**. Dopo approvazione, inserire direttamente nel solo `test7/main`, verificare immagini, motore e collaudo.

## Esempio vincolante: Maglio Ferrogravitazionale (4 rarità)

- Famiglia di origine `weapon-confirmed-metallic-maglio`, `effectSpec.damageMode = base-shot`, elemento `metallic` → **METALLO**.
- Tipo **ARMA** → soggetto dalla **prima icona del gruppo CATEGORIE** nella tavola (cannone futuristico arancione con scafo/armatura). Non confonderlo col tipo **ATTACCO** (salva di proiettili rossa). Le prove tolgono il contorno poligonale che non entra bene nello slot tondo.
- Elemento **METALLO** → soggetto dalla quarta icona della fila inferiore sinistra (lingotti); la prova elimina l'esagono esterno per la sede tonda destra.
- Danni nominali in `WEAPON_NEAR_FINAL_BY_ID`: **Comune 18 HP, Rara 46 HP, Epica 109 HP, Leggendaria 154 HP**, ognuna durata **1 turno proprio**.
- **Evoluzione illustrativa obbligatoria:** il Maglio è un **dispositivo gravitazionale offensivo montabile e modellabile in 3D su una navicella, NON un martello a mano**. Stessa identità e stessa impostazione della scena: Comune = attuatore e testa segmentata in grafite; Rara = aggiunge stabilizzatori giroscopici e collare in bronzo; Epica = conserva i precedenti e aggiunge anelli di compressione e piastre in argento; Leggendaria = conserva i precedenti e aggiunge una gabbia articolata in cristallo prismatico attorno alla testa. Ogni stadio mostra un particolare dell'arma nel materiale della propria rarità, non solo una diversa cornice. Questi componenti non alterano la meccanica. Danni nominali: 18/46/109/154 HP.
- Presentare i nuovi simboli adattati agli alloggiamenti rotondi come **prove** prima di sostituire quelli ufficiali.

## Fonti ufficiali e precedenza

- [Riferimenti grafici approvati il 21 novembre](CARTE_RIFERIMENTI_GRAFICI_UFFICIALI_2026-11-21.md)
- [Base ufficiale PNG](riferimenti-carte/BASE_UFFICIALE_CARTE_2026-11-21.png)
- [Quattro cornici di rarità HD approvate il 24 novembre](BASI_UFFICIALI_RARITA_2026-11-24.md)
- [Mappa e anteprime dei 16 simboli adesivi](SIMBOLI_ADESIVI_2026-11-24.md)
- [Tavola simboli ufficiale PNG](riferimenti-carte/SIMBOLI_CATEGORIE_ELEMENTI_2026-11-21.png)
- [Valori delle 235 Carte Arma](VALORI_QUASI_DEFINITIVI_235_ARMI_2026-11-22.md)

**Questa procedura è la prima cosa da leggere per qualsiasi nuova carta. Prevale su mockup AI, stampe di vecchie chat, testi in README obsoleti e vecchie specifiche grafiche.** I PNG originali non si modificano e non si sostituiscono.
