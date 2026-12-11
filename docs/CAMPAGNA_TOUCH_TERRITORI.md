# Campagna touch — 10 elementi, 10 boss

Fonte unica: ramo `main`. Il gioco resta centrato sulle carte e sulle battaglie: niente personaggio da muovere, niente elenco di caselle. Ogni territorio ha una propria interazione ambientale. Il 10 dicembre 2026 è stata approvata la nuova direzione: dieci territori principali, uno per elemento, nove sfide pre-boss e un boss per ognuno. Le dodici Madri originali restano conservate; la destinazione futura delle tre riservate e la migrazione dei progressi esistenti non sono ancora definite; roster principale confermato nella sezione Raccordo. Non eliminare incontri, risorse o carte approvate prima di definire tale migrazione.

## Fulmine — Generatore centrale (concept approvato 10 dicembre 2026)

### Sequenza di gioco
1. Dalla pergamena, toccare il territorio Fulmine apre una scena verticale 9:16 con un generatore cilindrico tridimensionale al centro e nove sfidanti disposti fisicamente intorno, a raggiera. Non sono caselle di un menu.
2. Scorrendo orizzontalmente con il dito il generatore ruota sul proprio asse insieme alla disposizione circolare degli sfidanti. Il fronte mette in evidenza lo sfidante selezionabile; il gesto di rotazione non avvia la sfida. Toccare lo sfidante avvia la battaglia esistente.
3. Si affrontano i nove sfidanti in progressione usando le identità, i mazzi e le macchine pre-boss canonici. Una vittoria effettivamente registrata accende il condotto energetico corrispondente sul generatore; una sconfitta o una seconda vittoria sullo stesso incontro non alimenta altri condotti. Il salvataggio esistente resta fonte della progressione.
4. Dopo la nona vittoria, tutti i condotti convergono con fasci luminosi verso il centro. Il generatore si accende, la struttura si apre e una sequenza cinematografica continua rivela l'arena a tema del boss con la sua Macchina Madre. Il filmato non costituisce una vittoria automatica.
5. Toccare il boss/Madre nell'arena apre la battaglia ufficiale. Dopo la riapertura dell'area deve rimanere disponibile se già sbloccato: non si chiedono altre nove vittorie o di recuperare progressi perduti.

### Direzione visiva e interazione
- Modello 3D originale del generatore con nove punti/condotti distinguibili, basamento e parti mobili; niente sprite piatti presentati come 3D. Gli sfidanti sono presenze fisiche visibili attorno al nucleo, con risorse ufficiali, non pulsanti rettangolari.
- Rotazione fluida e controllabile con un dito, inerzia breve e arresto leggibile sullo sfidante. Separa tap e swipe; nessun avvio involontario della battaglia durante la rotazione. Usare l'arena boss e il motore di battaglia ufficiali, senza copiare il gioco.
- Fasci di luce progressivi coerenti con l'energia del territorio. La sequenza di apertura deve mostrare il movimento reale dei pezzi e la transizione all'arena, non un cambio di schermata improvviso. Audio e vibrazione da convalidare.
- Nessun nuovo costo, puzzle obbligatorio, potere, risorsa o modifica al bilanciamento introdotti da questa presentazione.

### Criteri di collaudo futuro
- A 0/9 il boss è chiuso; da 1 a 8/9 i punti riflettono unicamente le vittorie persistenti e distinte; a 9/9 si apre l'arena. Una sconfitta, il ritorno alla Home, refresh o riavvio non azzerano né incrementano impropriamente il progresso.
- Tutti i nove incontri canonici raggiungibili in successione; tap e swipe con touch su telefono, camera stabile e leggibilità; accesso al boss soltanto dopo il nono sfidante.
- Verificare transizione video/animazione, accesso alla battaglia reale, prestazioni e audio su mobile. Modelli e animazioni devono essere mostrati all'utente prima del collaudo definitivo.

**Stato:** concept approvato e documentato; implementazione runtime, modelli originali, sequenza di apertura, collegamento e collaudo non ancora completati. Nessun asset schematico del concept è considerato grafica definitiva.

## Acqua — Arcipelago a sentieri ramificati (concept approvato)

- La mappa mostra un arcipelago 3D con due sentieri iniziali tra cui scegliere, ciascuno conduce a un'isola diversa. Il giocatore tocca il sentiero e la telecamera segue il percorso, senza avatar da muovere.
- Distribuire i nove sfidanti canonici e i bauli di ricompense tra le isole, alternando incontri, biforcazioni e scoperte. Il giocatore può tornare agli incroci e percorrere le diramazioni non visitate, senza perdere i progressi. I bauli usano le ricompense già previste, senza nuovi costi o economia.
- L'arena del boss è completamente assente dalla mappa iniziale. Soltanto dopo aver sconfitto tutti e nove gli avversari distinti (non dopo l'apertura dei bauli), si accende un nuovo sentiero luminoso sull'acqua e compare l'arena, raggiungibile con un tap. Il percorso e l'arena restano sbloccati al ritorno.
- Nessuna ripetizione del carosello del Fulmine o meccanica di immersione. La caratteristica touch è la scelta del percorso geografico.
- Collaudo futuro: entrambe le diramazioni visitabili, nove avversari effettivi senza duplicare vittorie, bauli non obbligatori per il boss, arena invisibile a 0–8 vittorie e rivelata a 9/9, persistenza e accesso alla battaglia ufficiale.

**Stato:** concept approvato e documentato; topologia precisa delle isole, modelli, animazioni, collegamento e collaudo da realizzare. Quantità dei bauli e ricompense da definire.

## Fuoco — Vulcano esplorabile (concept approvato)

- Entrata cinematografica nel cratere di un vulcano, senza avatar. Percorsi touch ramificati all'interno: tunnel incandescenti, grotte, ponti sospesi sopra la lava; la camera attraversa fisicamente i passaggi scelti.
- Distribuire i nove sfidanti canonici e i bauli di ricompensa tra le diramazioni; ritorno agli incroci disponibile. Stesso criterio di progressione dell'Acqua, ambientazione e attraversamento distinti.
- Solo dopo nove vittorie uniche si apre una parete rocciosa nel cuore del vulcano, rivelando l'arena boss, prima invisibile. Il boss si sfida con un tap e lo sblocco persiste.
- Nessuna modifica alle regole battaglia, ricompense o economia approvate. Collaudo: tutti gli incontri raggiungibili, bauli non necessari allo sblocco, arena nascosta a 0–8 vittorie, passaggio disponibile a 9/9 e dopo il ritorno.

**Stato:** concept approvato; struttura 3D, percorsi, animazioni, collegamento e collaudo da realizzare.

## Ombra — Castello dei segreti (concept approvato)

- All'esterno del castello si trovano i due guardiani d'ingresso: entrambi devono essere sconfitti prima che il portone si apra. Sono due dei nove sfidanti canonici, non incontri aggiuntivi.
- All'interno si esplorano sette sfidanti tra stanze, saloni, sotterranei, porte e passaggi nascosti, scegliendo fisicamente i percorsi con tap; niente avatar. Il giocatore può tornare alle stanze precedenti e scoprire bauli e segreti. Nona vittoria distinta: si sblocca il percorso verso la sala del trono del boss, prima nascosta. Toccare il boss apre la battaglia ufficiale.
- I fasci di luce possono valorizzare la scoperta dei passaggi; meccanica precisa, planimetria, bauli, risorse grafiche e animazioni da definire e collaudare.

**Stato:** concept approvato, grafica 3D, percorso, runtime e collaudo da realizzare.

## Vento — Vallata dei vortici (concept approvato)

- Una vallata 3D contiene più tornado, ciascuno interattivo. Toccando un vortice, la camera attraversa le sue correnti e rivela ciò che custodisce: uno dei nove sfidanti canonici, un baule, un indizio o un passaggio segreto. Nessun avatar in volo, nessun arcipelago o carosello.
- I vortici già esplorati restano visitabili. Indizi e mappe nascoste confluiscono nel diario; le ricompense rispettano la progressione esistente.
- Dopo nove vittorie distinte emerge un grande tornado centrale che si apre, rivelando l'arena del boss prima nascosta. Il tap sul boss avvia la battaglia ufficiale; il progresso persiste.

**Stato:** concept approvato; scenografia, numero e collocazione dei vortici, animazioni, collegamento e collaudo da realizzare.

## Ghiaccio — Lago dei cristalli (concept approvato)

- Un lago ghiacciato 3D contiene enormi cristalli trasparenti. Toccandoli, il ghiaccio si incrina e rivela uno sfidante, un tesoro o un indizio. Conservare nove sfidanti canonici distinti.
- Dopo la nona vittoria il lago si apre e dal ghiaccio emerge l'arena boss, prima nascosta. Lo sblocco persiste e il tap apre la battaglia ufficiale. Segreti esplorabili tramite diario e mappe.

**Stato:** concept approvato; grafica, animazioni, collegamento e collaudo da realizzare.

## Terra — Miniera a strati (concept approvato)

- Miniera tridimensionale osservabile in sezione. Attraverso trascinamento o rottura di blocchi di roccia si rivelano gallerie, sfidanti, fossili, tesori e camere segrete. Nove sfidanti canonici distinti.
- Ogni vittoria libera una sezione della miniera; dopo tutte e nove si rivela un tempio sepolto con l'arena del boss, prima invisibile. Tap sul boss avvia la battaglia ufficiale; sblocco persistente.

**Stato:** concept approvato; grafica, controllo touch, animazioni, collegamento e collaudo da realizzare.

## Metallo — Fabbrica automatizzata (concept approvato)

- Enorme fabbrica 3D di macchine e ingranaggi; trascinare leve, azionare ingranaggi e spostare sezioni dei nastri trasportatori per rivelare nove sfidanti canonici, bauli e indizi. Interazioni brevi, non un puzzle obbligatorio.
- Dopo nove vittorie distinte, una gigantesca pressa solleva il pavimento e rivela l'arena del boss, prima nascosta. Tap per la battaglia ufficiale, progresso persistente.

**Stato:** concept approvato; grafica, animazioni, collegamento e collaudo da realizzare.

## Luce — Casa degli specchi (concept approvato)

- Casa tridimensionale di specchi e luci; ogni specchio corrisponde a una stanza. Toccandolo, il riflesso rivela un passaggio attraversabile verso uno dei nove sfidanti canonici, un baule, un indizio o un segreto. La camera attraversa lo specchio senza avatar.
- Dopo nove vittorie distinte gli specchi rivelano un passaggio luminoso verso l'arena boss, prima nascosta; tap per avviare la battaglia ufficiale, sblocco persistente.

**Stato:** concept approvato; grafica, stanze, animazioni, collegamento e collaudo da realizzare.

## Gravità — Città impossibile (concept approvato)

- Una città 3D dove edifici, strade e strutture esistono anche capovolti sulle pareti e sul soffitto. Ruotando con due dita la direzione della gravità, l'architettura cambia orientamento fisicamente e rivela uno dei nove sfidanti, indizi e luoghi segreti. Nessun avatar.
- Dopo nove vittorie distinte, le strutture si riallineano e formano l'arena prima invisibile del boss. Il tap avvia la battaglia ufficiale; lo sblocco persiste.
- Nuova Macchina Madre di Gravità: **Event Horizon** (nome di concept). Architettura meccanica originale, non animale: un nucleo gravitazionale sospeso tra tre anelli metallici, volumi solidi, parti meccaniche distinguibili e deformazione visiva dello spazio. Niente somiglianze intenzionali a IP esistenti. Rarità Leggendaria approvata; identità tecnica e valori candidati nel codice, attacchi e componenti usano il motore esistente. Bilanciamento definitivo, scheda abilità, fronti HD IT/EN, modello GLB e animazioni da completare e approvare secondo la procedura ufficiale di creazione carte, senza riutilizzare un vecchio modello bocciato. La Madre diventerà il boss dedicato alla Gravità; non attivare valori o asset provvisori.

**Stato:** concept della città e della Madre approvato; disegno originale, carta, modello, scena, runtime e collaudo ancora da realizzare.

## Segreti trasversali a tutti i territori (criterio approvato)
- In ogni ambientazione esistono luoghi segreti da scoprire tramite indizi nel diario illustrato oppure mappe nascoste da trovare durante l'esplorazione. Non mostrarli come caselle o icone già visibili all'inizio.
- Consentire di tornare successivamente nei territori e seguire gli indizi, anche con abilità delle Madri acquisite più avanti quando previsto dalle regole esistenti. Diario e mappe persistono; nessun azzeramento dei progressi.
- I segreti sono distinti dai nove incontri obbligatori del territorio e non aggiungono requisiti arbitrari al boss. Definire disposizione, indizi, ricompense e condizioni specifiche per ciascun territorio; non inventare un'economia parallela.
- Per i percorsi ramificati usare le vittorie distinte effettivamente persistite (prima stella di ogni incontro), non il massimo indice di livello o il numero di bauli, per sbloccare il boss. Nei territori con percorsi ramificati il giocatore sceglie liberamente tra gli sfidanti fisicamente accessibili, senza ordine globale obbligatorio; rispettare eventuali condizioni locali (es. due guardiani del castello) e la rotazione sequenziale prevista dal Fulmine. La funzione approvedTerritoryVictoryStatus nel roster ufficiale conta esclusivamente i nove ID di incontro vinti distinti e abilita la rivelazione del boss a 9/9; collegamento alla UI e ai salvataggi ancora da realizzare. Raccordare premi e soglie XP senza confondere vittoria non lineare con avanzamento del massimo indice. Punto 26: ogni vittoria ripetuta su un incontro già vinto assegna una ricompensa ridotta in crediti e XP rispetto alla prima; mai duplicare premi unici, chiavi, frammenti o sblocchi già riscattati. I nuovi traguardi (ad esempio tre stelle ottenute per la prima volta) restano premiabili. Punto 27: una sconfitta in campagna assegna solo una piccola quantità di XP, nessun credito o altro premio. Importi e soglie da bilanciare.

## Raccordo alla campagna a dieci territori

Tutti i dieci concept ambientali sono ora definiti. Le precedenti ripetizioni Acqua/Terra/Luce non rappresentano altri territori principali. Roster dei dieci boss confermato l'11 dicembre: Fulmine Voltillery (N00), Fuoco Lince Solare (C01), Acqua Vespa di Vetro (C02), Ombra Corvo a Impulsi (C03), Metallo Falco Binario (R01), Ghiaccio Nefelarca (E01), Vento Vortiluce (E02), Luce Eclisse Reale (L01), Terra Titano Ossidiana (L03), Gravità Event Horizon (rarità base Leggendaria, ID L-GRAVITY; profilo tecnico candidato collegato ai moduli battaglia e Generatore; non ancora rilasciata). Conservare Manta Ionica (R02), Squalo del Vuoto (R04) e Arca Astrale (L04) per contenuti futuri, senza eliminarne asset, regole o carte. In questo modo le tre Leggendarie Guardiani esistenti preservano le nove identità originali. Event Horizon completa il decimo elemento e sostituirà successivamente l'eco Gravità provvisorio della Mitica. Ordine definitivo confermato: Fulmine → Fuoco → Acqua → Ombra → Metallo → Ghiaccio → Vento → Luce → Terra → Gravità. Le tre Madri riservate non saranno visibili nell'Album di lancio: compariranno quando diventeranno ottenibili. Nessuna carta, asset o dato di proprietà già esistente viene eliminato. Il roster approvato è registrato anche in [officialBossMotherShips.js](../src/officialBossMotherShips.js); l'ingresso alle battaglie accetta gli ID TEN con `approvedEncounterId`; in `OfficialFleetBattle3D.jsx` usa i trenta modelli nativi, il salvataggio verificato delle tre stelle e i premi dei dieci Guardiani. L'Album delle macchine e lo Shop della campagna approvata sono collegati ai dati. Resta collegare nuova Home/mappa, creare gli asset originali mancanti e attivare la migrazione senza alterare i salvataggi precedenti. Non cancellare asset, personaggi, macchine, carte, salvataggi o i 108 incontri esistenti fino a definire la migrazione e la destinazione dei contenuti. Adeguare in seguito la mappa, la Cripta, le abilità e i requisiti del villaggio segreto al nuovo criterio di dieci boss; le modalità esatte di accesso sono ancora da riconciliare. Il villaggio segreto rimane nascosto fino al completamento della campagna principale.

### Difficoltà dei 90 sfidanti

Approvata progressione mista graduale: Comuni all'inizio, poi Rare, infine Epiche; nessuna Macchina Madre pre-boss Leggendaria; nei mazzi degli sfidanti avanzati possono tuttavia esserci alcune singole carte Leggendarie, non mazzi interamente Leggendari. Quantità e soglie da bilanciare. Distribuzione provvisoria per i dieci territori (Comune/Rara/Epica): 7/1/1, 6/2/1, 5/3/1, 4/4/1, 3/5/1, 2/5/2, 1/5/3, 1/4/4, 1/3/5, 1/1/7. Ogni territorio usa esclusivamente i suoi tre modelli per elemento, tutti affrontabili almeno una volta; il piano dati dei 90 incontri è registrato e verificato in officialBossMotherShips.js. Nove incontri per territorio, 90 totali, usando i 30 modelli già approvati. I valori numerici si collaudano nel bilanciamento; la nuova mappa runtime non è ancora attiva.

### Ricompensa e conversione delle Madri (approvato)

Il boss sconfitto assegna la sua Madre nella rarità base nativa prevista dal catalogo. Niente pacchetti di Madri e niente necessità di raccogliere copie uguali. Una volta posseduta, il giocatore acquista la conversione alla rarità immediatamente successiva nello Shop, dopo aver sbloccato il relativo livello. Non si può saltare un grado. La conversione si paga con minerale universale (punto 29); quantità ed eventuali offerte giornaliere scontate si definiranno durante il bilanciamento. La conversione sostituisce la rarità della stessa istanza, non crea una seconda Madre: la rarità precedente resta registrata come scoperta nell'Album. I progressi e l'assetto non si azzerano. L'acquisizione automatica da vittoria boss e l'entitlement del Supporto sono implementati come settlement persistente `claimApprovedGuardianVictory` / `approvedGuardianUnlockedSupportModels` in `src/shipCampaignRewards.js`, con ID TEN-BOSS distinto e controllo dei nove incontri; ancora da chiamare dal nuovo flusso della campagna. Il [pianificatore della conversione](../src/shipCollection.js) è registrato nel codice; pagamento atomico in minerale e UI Shop per la campagna approvata collegati nei file esistenti; le vecchie API restano solo durante la migrazione, la nuova Home deve richiedere la modalità approvata. Per le altre carte resta la regola di acquisizione diretta delle rarità, senza crafting a copie.

### Supporti e acquisizione (approvato)

Vincere contro il boss assegna la Madre base, e sblocca l'acquisto del Supporto dello stesso elemento nello Shop. Il Supporto non è regalato; si acquista singolarmente con crediti alla sua rarità base nativa. La conversione segue lo stesso criterio delle Madri: una rarità alla volta, pagamento in minerale universale, senza copie identiche; l'istanza rimane e l'Album conserva la rarità scoperta. Dieci Supporti nella campagna principale: Fulmine Velo Risanestro (N00), Fuoco Baluardo Eliovetro (C01), Acqua Prisma Silente (C02), Ombra Corvo Cartasonda (C03), Metallo Armeria Binaria (R01), Ghiaccio Scudo Nebuloso (E01), Vento Falce Spezzaterreni (C04), Luce Eclisse Sacrificale (L01), Terra Titano della Tempesta (L03), Gravità Spina Gravitazionale (L02). Riservare Relè Ionico (R02), Fenice Energetica (E03), Arca Condensatrice (L04) a contenuti futuri senza eliminarli. Associazione e pianificatore conversione registrati nel codice; applicare lo sblocco Shop, pagamento e visibilità Album nel passaggio runtime principale. Non concedere automaticamente copie extra o modificare vecchi salvataggi.

### Acquisizione delle trenta macchine pre-boss (approvato)

Ogni macchina pre-boss, una volta sconfitta con tutte e tre le stelle in un singolo incontro, si sblocca per acquisto singolo nello Shop. Una vittoria da una o due stelle consente di progredire ma non sblocca l'acquisto; il giocatore può ripetere la sfida per migliorare il risultato. Non viene regalata automaticamente, non appare nei pacchetti e non può evolvere. Se lo stesso modello compare più volte, una sola vittoria da tre stelle ne sblocca l'identità, senza duplicare sblocchi. Il prezzo e le condizioni di vendita sono da bilanciare. Il criterio è registrato nella funzione unlockedPrebossShopCards di campaignEncounterMothers.js; `recordApprovedPrebossVictory` registra e persiste il miglior risultato di un singolo incontro con identità modello esatta, `approvedPrebossShopEntitlements` restituisce gli sblocchi. Collegamento allo Shop e migrazione dei 90 nuovi incontri ancora da fare. Tutte le 30 macchine sono affrontabili nella campagna, ciascuna nel proprio territorio elementale; il nuovo piano include 90 ID di incontro indipendenti dal modello collezionabile.

## Cripta delle dieci Madri e rivelazione del territorio segreto (concept approvato)

- Cripta circolare 3D con dieci postazioni espositive, una per ogni Madre della campagna principale. Swipe orizzontale per ruotare la vista e passare fisicamente da una postazione all’altra. Se la Madre non è stata conquistata, la sua postazione è vuota; altrimenti è esposta in 3D. Sulle pareti iscrizioni, storie e indizi illustrati collegati al territorio. Le tre Madri originali non assegnate ai boss non occupano queste dieci postazioni.
- La Cripta esiste già nella sua forma completa al primo accesso ma le dieci postazioni devono essere restaurate singolarmente. Ha dieci miglioramenti, uno per postazione (non ulteriori ampliamenti dell'edificio). Dopo la vittoria su ciascun boss, riparare la sua postazione e collocare la Madre conquistata per sbloccare il territorio successivo. Restauro finanziato con risorse raccolte giocando, non con un materiale garantito dal boss (confermato 11 dicembre, punto 9). Restauro con tempo di lavorazione obbligatorio (punto 10); la postazione si considera restaurata soltanto al termine dei lavori. Quantità, tipi di risorsa e durata dei lavori da definire nel bilanciamento; la progressione non deve azzerare le vittorie già registrate. La regola di avanzamento sequenziale e rivelazione finale è definita in `approvedCryptProgress` in `src/officialBossMotherShips.js`: vittoria verificata, restauro e collocazione per ogni elemento. L’esposizione non consuma la Madre posseduta. Pagamento, timer persistente, salvataggi e interfaccia devono ancora essere collegati.
- Solo dopo aver sconfitto tutti i dieci boss, restaurato tutte e dieci le postazioni e collocato le dieci Madri, al ritorno al villaggio base compare un fascio di luce che scende nel centro della Cripta, per la prima volta. Il giocatore tocca la Cripta ed entra: una sequenza cinematografica mostra le postazioni centrali ruotare autonomamente fino ad allinearsi e fermarsi. Dal centro appare il portale; toccandolo si accede al territorio segreto (storicamente chiamato tredicesimo villaggio, ora undicesima area dopo la riduzione a dieci boss).
- Prima del completamento dei dieci boss e del restauro/occupazione di tutte e dieci le postazioni non mostrare il fascio, il portale o un'undicesima destinazione sulla mappa. Evitare anticipazioni esplicite nel diario. Sblocco persistente, niente ripetizione obbligatoria dei boss o perdita dei progressi. La rivelazione sostituisce il vecchio ingresso via masso/tunnel; eventuali nuove prove oltre il portale, ruolo delle abilità e storia finale saranno definiti separatamente.

**Stato:** approvato il concept di Cripta e rivelazione; grafica originale, animazione, logica di progressione e collaudo da realizzare.

## Undicesimo territorio segreto — Escalation (criteri approvati)

- Il territorio segreto non prevede esplorazione o altri luoghi: presenta soltanto tre edifici, Escalation 1, Escalation 2 ed Escalation 3. Punto 15: i tre edifici sono tutti accessibili non appena si sblocca il territorio segreto, senza ordine obbligatorio o requisiti di completamento delle altre serie.
- Ogni edificio contiene esattamente sette battaglie consecutive da vincere, dalla più semplice alla più difficile (21 incontri complessivi, conferma punto 12 dell'11 dicembre). Le tre serie sono equivalenti come rilevanza e rarità del premio; la difficoltà cresce all'interno di ciascuna, non per numero di incontri tra le tre serie. Avversari, mazzi e bilanciamento delle sequenze da definire. Il premio al completamento di ciascuna escalation è una delle tre carte Guardiani leggendarie già definite, non la carta Mitica.
- Regola definitiva (punto 11, 11 dicembre): il giocatore entra con tre Madri distinte e disponibili, una schierata per volta. Punto 14: prima di ogni battaglia è possibile scegliere liberamente qualunque delle tre Madri ancora disponibile, anche dopo una vittoria. Punto 17: i Supporti si ripristinano a ogni nuovo incontro, anche se distrutti nel precedente; il vincolo di esclusione permanente nel tentativo vale soltanto per le Madri. Una vittoria mantiene la Madre utilizzabile; una sconfitta la esclude dal resto del tentativo e permette di riprovare l'incontro con un'altra delle tre. Nessuna unità di riparazione, attesa di recupero o sostituzione dall'esterno durante la sequenza. Punto 16: pausa consentita tra battaglie; alla ripresa restaurare esattamente il progresso dell'incontro, le Madri superstiti/distrutte e i tre mazzi registrati all'ingresso. Nessuna rigenerazione o sostituzione grazie al tempo trascorso fuori dalla prova. Distrutte tutte e tre, la singola Escalation riparte dall'inizio. Restano le altre Escalation già completate e le carte conquistate. Questa regola sostituisce il precedente limite di quattro punti Integrità. Il controllo puro della disponibilità delle tre Madri è in `approvedEscalationAttemptStatus` in `src/officialBossMotherShips.js`; collegamento al combattimento e salvataggio del tentativo ancora da realizzare.
- Prima di iniziare ogni Escalation, mostrare in anticipo gli elementi degli avversari della sequenza, così da permettere al giocatore di preparare i tre mazzi e le tre Madri nell'Assetto. Punto 13 confermato: i tre mazzi precompilati non sono assegnati a specifiche Madri. Prima di ogni incontro il giocatore sceglie liberamente uno dei tre mazzi portati, può mantenerlo o cambiarlo con un altro dei tre; durante il tentativo non modifica le carte dei mazzi né ne importa altri dall'esterno. Le tre carte leggendarie ottenute dalle Escalation non possono essere utilizzate negli altri percorsi Escalation, ma rimangono nella collezione.
- Scala di difficoltà precisa, composizione dei 21 avversari e bilanciamento da definire con il giocatore; numero degli incontri e cambio dei mazzi già confermati. La carta Mitica ha una modalità di ottenimento separata, definita nella sezione successiva.

**Stato:** criteri di modalità finale in progettazione; implementazione, interfaccia, bilanciamento e collaudo non ancora effettuati.

## Carta Mitica — mistero del codice (concept approvato)

- Nell'album appare una carta oscurata con punto interrogativo e scritta MITICA; toccandola compare un campo di riscatto del codice, senza spiegare come ottenerlo. Non è una ricompensa delle tre Escalation.
- Al lancio, indizi disseminati nei luoghi permettono di ricostruire il codice, senza scrivere direttamente le lettere della soluzione. Indizi e mappe possono collegarsi al diario e ai segreti già approvati. Difficoltà, collocazioni e soluzione da decidere; non pubblicare il codice in asset o sorgenti accessibili al client. Validazione lato servizio, riscatto idempotente per account e protezione da tentativi abusivi da implementare e collaudare.
- Resta aperta la possibilità futura, se il gioco diventa noto, di una caccia al tesoro nel mondo reale: codici riscattabili scoperti durante eventi o in luoghi sicuri e autorizzati, senza eliminare il percorso di ottenimento nel gioco. Nessun evento o luogo reale è ancora deciso.
- La Mitica mantiene il concept di evocazione delle dieci Madri elementali; profilo e animazioni effettive di Event Horizon da completare prima del bilanciamento.

**Stato:** modalità segreta di ottenimento approvata; indizi, grafica oscurata, riscatto e collaudo da realizzare.

## Mazzi strategici e acquisizione delle rarità (criteri approvati)

- 43 mazzi di riferimento: 30 archetipi strategici (3 per elemento), 10 mazzi boss acquistabili dopo la vittoria, 3 iniziali (bilanciato, offensivo, difensivo). Configurazioni degli avversari derivate dai mazzi di riferimento, non necessariamente tutte acquistabili. Composizione e bilanciamento da definire.
- Eliminare l'evoluzione permanente delle carte mediante tre copie uguali più risorse. Le edizioni di rarità superiore si ottengono nei pacchetti o mediante acquisto, e le carte riservate potranno avere modalità speciali dedicate. Mantenere ID, rarità e carte esistenti; migrazione e collaudo dei flussi di acquisto da realizzare. La Strategia Ascending Imprint (#9) ha un effetto temporaneo per una sola battaglia: la sua sorte va confermata separatamente, senza confonderla con l'evoluzione permanente.
- Selezione approvata di 80 carte escluse dai mazzi preconfezionati: alcune nei pacchetti, altre in vendita singola, altre tramite eventi futuri e alcune come premi esclusivi dei bauli speciali (punto 21). Assegnazione puntuale dei canali, costi e frequenze da definire; non applicare la distribuzione prima di deciderli.
  - 17 Strategie: #6, #10, #12, #24, #25, #26, #28, #31, #32, #33, #34/35/36/37/38 solo L, #40 e Eredità dei Turni.
  - 48 Counter: D01 L; D02 L per tutti e dieci gli elementi; D07/D09/D10/D11/D13/D15/D17/D18/D21/D23 L; D16/D19/D22/D24/D25 E; T01/T02/T03/T05/T09/T14/T15/T16/T19/T20/T22/T23/T25/T26 L; T04/T24 E; T21 L per tutte le sei categorie.
  - 15 Robot Attack (solo L): Cannone Binario a Sovraccarico, Cannone Accoppiatore Termofagico, Cannone di Bassa Marea, Cannone di Alta Marea, Perforatore dell’Inverno Nero, Cannone Quervaldissio, Generatore di Tempeste Silicee, Generatore di Vortici Ciclonici, Turbina a Spinta Eolica, Replicatore Olografico, Proiettore Olografico, Lanciatore a Eclissi Quantistica, Disgregatore a Inversione Vitale, Frantumatore a Induzione, Implosore a Singolarità.
  - Le tre Guardiani leggendarie e la Mitica sono ulteriori, con acquisizione dedicata già definita. Energia e Terreni rimangono nei circuiti normali. Il resto delle rarità resta normalmente ottenibile salvo decisioni successive.

## Villaggio base — Arena ed Eventi

- Nel villaggio base un cartellone fisico interattivo ospita le tre missioni giornaliere: toccandolo si vedono i rispettivi obiettivi e ricompense individuali (minerali o altre risorse da definire). La classifica della Sfida del Giorno si trova invece nell'Arena e non va confusa con queste tre missioni. Le missioni non sono attività dell'Arena. Il cartellone potrà essere la sede naturale degli eventi futuri, incluse eventuali carte riservate; regole dei singoli eventi da definire.
- Arena: esattamente quattro livelli totali (decisione 11 dicembre, sostituisce le precedenti ipotesi di sblocco). La campagna accessibile dalla pergamena è separata.
  1. PvP normale (sostituisce l'allenamento): sfide dirette contro giocatori di livello comparabile, senza classifica competitiva. Punto 38: il matchmaking si basa sul livello del giocatore, non sulla forza/rarità del mazzo o della Madre; la costruzione strategica dell'assetto deve fare la differenza. Ampiezza delle fasce di livello da bilanciare. Punto 39: una sconfitta nel PvP normale avvia il timer di riparazione individuale della Madre utilizzata, come in campagna; si può attendere, cambiare assetto o spendere volontariamente una unità di riparazione. In caso di vittoria ricompense semplici (Crediti e/o pacchetti coerenti col livello); quantità e criteri da definire. Prima dell'accesso al vero multiplayer, eventuale IA di prova va dichiarata chiaramente, non presentata come giocatore reale.
  2. Sfide a puntata esclusivamente con risorse virtuali del gioco: Crediti, Integrità/riparazioni e carte possedute. Nessuno sblocco separato per rarità; la disponibilità delle carte nella collezione è già un limite naturale. In caso di vittoria rientra la puntata più una ricompensa equivalente: es. 4 Integrità → 8 complessive; una o due carte → altrettante carte differenti della stessa rarità e categoria (ad es. Robot Attack Leggendaria), oltre al recupero delle carte puntate. In caso di sconfitta si perde la puntata. Limiti, disponibilità delle carte premio, tutela delle carte esclusive da definire; le Escalation non usano unità di riparazione. Niente denaro reale, cash-out o ricompense convertibili in valore esterno.
  3. Leghe delle Arene (PvP Arene) e Sfida del Giorno. Ogni settimana il giocatore prepara una formazione difensiva (una Madre, due Supporti, un mazzo); durante gli attacchi degli altri, l'IA combatte usando questa configurazione, anche quando il proprietario è offline. L'attaccante gioca personalmente contro un'Arena assegnata casualmente dal sistema, non contro il giocatore in diretta. Due classifiche settimanali distinte, offensiva e difensiva, con ricompense a soglie percentuali di vittorie. Minimo incontri validi, regole di matchmaking e protezione da abusi da definire. Distinguere chiaramente le partite PvP in diretta dalle sfide contro la formazione gestita dall'IA.
  - Sfida del Giorno (livello 3): competizione asincrona contro IA; tutti ricevono lo stesso mazzo e lo stesso avversario/sfida preimpostata. Finestra di 24 ore con chiusura e rinnovo della classifica a mezzanotte; criteri di classifica definiti per prova (tempo, componenti integri, HP o altri obiettivi), ricompense ai primi tre in una valuta speciale da nominare e bilanciare. Fuso orario, numero di tentativi e gestione dei pareggi da definire.
  4. PvP Elite con classifica settimanale; punto 40: 30 attacchi totali a settimana, tutti effettuabili nello stesso giorno, senza quote giornaliere. Punto 41: ogni incontro valido consuma un attacco settimanale, anche in caso di sconfitta, senza avviare il timer di riparazione della Madre né consumare unità di riparazione. Non azzera però eventuali riparazioni ordinarie già in corso. Punto 42: classifica Elite basata su trofei/coppe guadagnati secondo la qualità della vittoria, soprattutto il numero di componenti superstiti. Mostrare coppe e percentuali di vittoria del giocatore. Valori esatti, eventuali altre condizioni, divisioni e reset settimanale da definire.
- Cartellone delle missioni giornaliere fisicamente presente nel villaggio e accessibile con un tap; tre obiettivi individuali e ricompense non competitive. Gli eventi speciali restano separati dalla classifica competitiva giornaliera nell'Arena. Non creare ulteriori sistemi quotidiani duplicati.

## Robot Attack Combo — 40 carte (progetto da convalidare)

Criterio approvato: 10 coppie sinergiche (giocabili singolarmente) e 10 simbiotiche (attivabili solo insieme), 40 Robot Attack di rarità Epica o Leggendaria: 20 carte per rarità. Nomi inglesi provvisori, originalità e grafica da verificare prima dei fronti ufficiali. Qui sono definite le due carte e la proposta di effetto, non valori di HP, durata o costi finali. Nessuna delle nuove carte è ancora attiva nel runtime.

### Sinergiche — 10 coppie, 20 carte

Ogni carta infligge il proprio attacco indipendente. L'abbinamento nella stessa azione/turno può aggiungere l'effetto indicato; dettagli di attivazione e durata da convalidare. Non riprodurre due volte l'attacco già risolto.

| # | Rarità | Carta A / elemento / effetto singolo | Carta B / elemento / effetto singolo | Effetto combinato proposto |
|---|---|---|---|---|
| S01 | Epica | Tidal Jet / Acqua / getto su un bersaglio | Arc Spark / Fulmine / scarica singola | Mare Elettrico: energia si propaga dall'acqua alla flotta avversaria |
| S02 | Epica | Ember Spiral / Fuoco / colpo con bruciatura | Gale Spiral / Vento / raffica singola | Vortice Infernale: tornado di fiamme, bruciatura amplificata |
| S03 | Epica | Aqua Resin / Acqua / colpo liquido singolo | Frost Lattice / Ghiaccio / colpo di cristalli | Prigione Cristallina: congelamento temporaneo di uno slot Robot Attack |
| S04 | Epica | Basalt Pulse / Terra / impatto roccioso | Alloy Bastion / Metallo / colpo metallico | Scudo Tellurico: impatto combinato e protezione temporanea alla propria macchina più vulnerabile |
| S05 | Epica | Crystal Volley / Ghiaccio / raffica di cristalli | White Gale / Vento / raffica d'aria | Bufera Artica: più impatti di cristalli sulla flotta nemica |
| S06 | Leggendaria | Phantom Veil / Ombra / impulso d'ombra | Alloy Swarm / Metallo / sciame singolo | Sciame Fantasma: lo sciame attraversa il velo e aggira la copertura dei Supporti |
| S07 | Leggendaria | Cinder Bloom / Fuoco / colpo ardente | Bedrock Surge / Terra / colpo tellurico | Risveglio Magmatico: magma fittizio a più bersagli con danni persistenti; non sostituisce lo slot Terreno |
| S08 | Leggendaria | Prism Flash / Luce / raggio singolo | Mirror Tide / Acqua / onda singola | Rifrazione Abissale: il raggio si divide fra bersagli validi in impatti distinti |
| S09 | Leggendaria | Orbit Pull / Gravità / impulso singolo | Cyclone Lance / Vento / colpo d'aria | Vortice Orbitale: concentra gli impatti sul bersaglio scelto |
| S10 | Leggendaria | Dusk Bolt / Fulmine / scarica singola | Night Pulse / Ombra / impulso singolo | Tempesta Crepuscolare: danno combinato e sospensione temporanea di un effetto avversario idoneo; bersagli da definire |

### Simbiotiche — 10 coppie, 20 carte

Entrambe le carte devono essere disponibili per la combinazione; nessun attacco autonomo. Ogni metà ha una funzione distinta nell'animazione. Se manca una metà, non consumare carte o giocate. Proposta da convalidare: conferma unica che impegna due giocate legali e risolve subito l'attacco senza aspettare la fine del turno.

| # | Rarità | Carta A / elemento / ruolo | Carta B / elemento / ruolo | Effetto combinato proposto |
|---|---|---|---|---|
| B01 | Epica | Ferric Halo / Metallo / genera lo sciame metallico | Ion Halo / Fulmine / energizza lo sciame | Tempesta Magnetica: impatti distribuiti tra nemici validi |
| B02 | Epica | Lithic Crown / Terra / evoca rocce | Gravity Crown / Gravità / le raccoglie | Collasso Tettonico: unico impatto concentrato sul bersaglio |
| B03 | Epica | Ember Rift / Fuoco / evoca un'onda ardente | Cryo Rift / Ghiaccio / evoca l'onda opposta | Shock Termico: attacco combinato, indebolisce una difesa attiva |
| B04 | Epica | Solar Thread / Luce / genera scia luminosa | Gale Thread / Vento / la suddivide | Lama Aurora: scia luminosa si apre in impatti multipli |
| B05 | Epica | Mineral Flood / Terra / genera cristalli | Tidal Flow / Acqua / forma l'onda | Marea Minerale: colpisce i Supporti avversari operativi |
| B06 | Leggendaria | Radiant Eclipse / Luce / impulso luminoso | Umbral Eclipse / Ombra / impulso oscuro | Eclissi Assoluta: attacco e neutralizzazione temporanea di una difesa attiva |
| B07 | Leggendaria | Luminous Orbit / Luce / fasci luminosi | Curved Orbit / Gravità / li converge | Prisma Orbitale: singolo colpo concentrato su un bersaglio scelto |
| B08 | Leggendaria | Frost Casket / Ghiaccio / matrice cristallina | Ferric Casket / Metallo / struttura attorno alla matrice | Sarcofago Cristallino: immobilizza temporaneamente un Supporto e sospende la sua passiva |
| B09 | Leggendaria | Flare Core / Fuoco / evoca nucleo luminoso | Thunder Core / Fulmine / lo carica | Nucleo Solare: impulso combinato diretto alla Madre avversaria, nel rispetto delle condizioni di bersaglio da definire |
| B10 | Leggendaria | Void Aperture / Ombra / evoca il varco oscuro | Singularity Aperture / Gravità / concentra l'energia | Singolarità Oscura: sottrae Energia avversaria secondo una regola da definire e produce un solo impatto |

### Regole comuni da convalidare

- Due ID fisici distinti per coppia. Nessun nuovo tipo di carta, sono Robot Attack. Uguale rarità per le due metà.
- Rispettare attivazione immediata delle carte normali e il limite di giocate/slot. Se entrambe le metà sono selezionate, risolvere la combo nel turno corrente; niente doppio danno non dichiarato. Per le sinergiche va definita la scelta facoltativa della coppia oppure il bonus sulla seconda giocata.
- Counter Interferenza combinata (D25): blocca la sinergia aggiuntiva senza cancellare gli attacchi indipendenti. Per le simbiotiche, che non hanno attacco autonomo, definire esplicitamente il comportamento prima dell'attivazione.
- Grafica originale: 40 fronti distinti secondo procedimento ufficiale, simboli e cornici esistenti; 20 animazioni combinate e gli attacchi individuali delle sinergiche. Non spacciare prototipi procedurali per asset finiti. Valori numerici, effetti precisi, durata, acquisizione, compatibilità con affinità, difese, slot e collaudo da approvare.
- Nessuna modifica alle carte Robot Attack già approvate; non creare evoluzione permanente o nuove carte al di fuori delle due rarità.

**Stato (11 dicembre):** il giocatore ha autorizzato la creazione e integrazione delle 40 carte senza aspettare la grafica. Registro codice [robotComboCards.js](../src/fleetNext/robotComboCards.js) collegato alla risoluzione degli ID nel catalogo ufficiale, con i valori numerici provvisori, i 20 effetti dettagliati e il pianificatore della combinazione; [test del registro](../src/robotComboCards.test.js). Motore HP, risoluzione immediata delle coppie, scelta touch, IA, collezione e validazione mazzi integrati. Le 40 carte sono ora `playable:true`; possono essere incluse nel mazzo se possedute, ma non ancora acquistate o assegnate automaticamente. Test mirati sul main, commit `a075f0ba`: [91/91 superati](https://github.com/marcoteghini1988-ai/test7/actions/runs/48752770109), incluse tutte e venti le coppie su entrambi i lati, ordine inverso, D25, bruciatura, congelamento, scudo, sospensione, Energia fisica, IA, timeout e validazione del mazzo. L'elemento della combo è fisso (elemento amplificatore della seconda metà nella tabella, non l'ordine in cui viene giocata), gli attacchi singoli conservano il proprio. Build del codice riuscita sul commit `e9fc998`; i controlli generali preflight precedenti restano da riallineare. Collaudo visivo touch su dispositivo e animazioni non effettuato. Fronti, modelli e animazioni originali rinviati al ripristino dei limiti.

## Villaggio base — Shop e Hangar (criteri approvati)

- Shop: tre categorie (mazzi pronti, carte singole, pacchetti). Quattro livelli: 1 Comune; 2 aggiunge Rara; 3 aggiunge Epica; 4 aggiunge Leggendaria. Il livello XP prestabilito abilita il potenziamento, che il giocatore esegue; soglie e costi da definire. I mazzi boss diventano acquistabili solo dopo il rispettivo boss sconfitto, rispettando le disponibilità per rarità; preservare i canali speciali delle 80 carte.
- Hangar: tre livelli totali. 1: una postazione Macchina Madre; 2: sblocca la prima postazione Macchina di Supporto; 3: sblocca la seconda postazione di Supporto. Formazione massima: una Madre e due Supporti. Mostrare fisicamente le postazioni e i potenziamenti, compatibili con riparazioni e gestione flotta. Criteri XP, costi e tempi da definire.

**Stato:** struttura approvata; implementazione e collaudo da realizzare.

## Villaggio base — Assetto personale e mazzi salvati

- HUD del villaggio: livello del giocatore in alto a sinistra, icona Assetto (ex Zaino) in alto a destra. Aprendola il giocatore sceglie la Macchina Madre, i Supporti disponibili secondo le postazioni Hangar, consulta le proprie carte, costruisce e seleziona i mazzi. L'Hangar resta dedicato alle postazioni fisiche, ai potenziamenti e alle riparazioni; l'Album alla collezione. Nessun edificio Zaino separato.
- Tre livelli: livello 1 un solo slot mazzo; livello 2 due slot; livello 3 tre slot. Gli slot aggiuntivi consentono di salvare configurazioni precompilate e cambiare mazzo prima dello scontro. Soglie XP, costo, modalità di potenziamento e criteri di selezione da definire. Non aggiungere quarto slot (sostituisce proposta precedente).

**Stato:** concept approvato; interfaccia, persistenza, collegamento e collaudo da realizzare.

## Assetto e riparazioni delle Madri (nuova regola 11 dicembre)

- Nell'Assetto il giocatore può portare fino a tre Madri; ne schiera soltanto una per battaglia. Gli slot Madre trasportabili si sbloccano progressivamente; criteri e livelli precisi da definire. Le Madri restano nella collezione, visualizzate in Hangar o Cripta, non sono consumate.
- Vittoria: la Madre torna a HP pieni per la battaglia successiva. Sconfitta: la Madre utilizzata entra in riparazione e non può essere riscelta finché non recupera gli HP; durata specifica della singola Madre (punto 35 rettificato dall'utente l'11 dicembre). Non applicare tempi standard uguali a tutte le Madri per rarità; assegnare i tempi individuali durante il bilanciamento. Punto 37 rettificato e confermato: per ogni modello di Madre, la durata diminuisce a ogni conversione alla rarità successiva, per premiare una tecnologia più efficiente; riduzioni moderate da bilanciare. I tempi restano specifici del modello. Regola registrata in `APPROVED_MOTHER_REPAIR_POLICY` di `src/fleetNext/shipRarity.js`; collegamento al timer persistente individuale ancora da realizzare, senza alterare le riparazioni già in corso.
- Sostituire il vecchio concetto di Integrità consumata automaticamente: quattro unità di riparazione a ricarica naturale (nome definitivo da scegliere), più una riserva bonus separata per le unità guadagnate come premio (punto 34). Il limite di quattro vale soltanto per la rigenerazione naturale; i premi eccedenti non si perdono. Punto 33: ricarica naturale progressiva, una singola unità ogni 60 minuti (punto 36) fino al limite di quattro; la riserva bonus non si ricarica automaticamente. `approvedNaturalRepairUnitRecharge` calcola il saldo e il prossimo intervallo in `src/fleetNext/shipRarity.js`; collegamento a salvataggi e clock attendibile da realizzare. Il tempo trascorre anche a gioco chiuso. Il giocatore può attendere la riparazione naturale, usare una Madre di riserva già disponibile o spendere volontariamente un'unità per ripristinare subito a pieno la Madre scelta. Non servono unità quando si vince o si attende.
- Le puntate precedentemente dette in Integrità usano le unità di riparazione; i premi in eccesso rispetto alle quattro ricaricabili vanno nella riserva bonus. Limiti per singola sfida, saldo riserva e ordine di consumo da bilanciare. Le Escalation utilizzano tre Madri e nessuna riparazione; esaurite le tre Madri, il tentativo termina. Non consentire ai tempi di attesa di ripristinare una Madre durante la prova.
- Il nuovo meccanismo sostituisce le precedenti proposte di tre-sei punti Integrità generici. Non modificare valori o salvataggi prima di definire migrazione e collaudo.

**Stato:** regola approvata; nome, tempi, costi, disponibilità iniziale e interazione con modalità competitive da rifinire.

## Economia — risorse (criteri approvati)

- Punto 28: un solo minerale universale, comune a tutti e dieci gli elementi, utilizzabile per restauri della Cripta e potenziamenti delle macchine. Non introdurre dieci minerali elementali. Nome, iconografia, modalità e quantità di acquisizione e costi da definire.
- Punto 29: risorse separate. Crediti per acquistare carte, macchine acquistabili, mazzi e pacchetti; minerale universale per restauri delle postazioni, potenziamenti e conversioni sequenziali di rarità di Madri e Supporti. Nessun doppio costo crediti più minerale per questi miglioramenti. Importi e implementazione dei flussi da definire.
- Punto 30: minerale ottenibile da bauli, missioni giornaliere e prima vittoria di ogni incontro della campagna; le vittorie già registrate non duplicano il premio minerale di prima vittoria. Garantire disponibilità sufficiente per il restauro e la progressione anche se il giocatore ha speso il minerale in conversioni facoltative, senza obbligare ad attendere la classifica o eventi speciali.
- Punto 31: la valuta speciale guadagnabile nel gioco può essere spesa per premi esclusivi e per accelerare tempi di restauro, miglioramento e riparazione ordinaria. Nessuna accelerazione può ripristinare le Madri distrutte in un tentativo Escalation. Nessun acquisto con denaro reale al lancio. Punto 32: ottenibile tramite classifiche, traguardi importanti della campagna ed eventi, con quantità contenute per i traguardi e senza obbligo di competizione online. Nome, importi, elenco preciso dei traguardi e catalogo dei premi da definire.

## Villaggio base — Archivio Mappe (concept approvato)

- La voce Mappa diventa una sezione Mappe, archivio di pergamene. La prima, Mappa della Campagna, è disponibile dall'inizio e mostra esclusivamente i dieci territori principali; il tap apre la destinazione se sbloccata. L'undicesima area non deve essere anticipata.
- Mappa della Mitica: pergamena da ricostruire con frammenti. Quando completa indica i luoghi da investigare, non le lettere del codice; eventuali mini-indizi da definire. Il giocatore deve dedurre cosa cercare. Non esporre la soluzione nel client.
- Mappa dei Tesori: pergamena da ricostruire con frammenti; completata indica i forzieri nascosti.
- Mappa delle Chiavi: quarta pergamena, da ricostruire con frammenti prestabiliti. Indica gli specifici avversari da sconfiggere con tre stelle in un unico incontro per ottenere ciascuna chiave unica. Punto 20: bauli normali apribili subito e bauli speciali apribili solo con la rispettiva chiave. Vittorie da una o due stelle non assegnano la chiave; si può tornare e ripetere la sfida. Punto 22: la Mappa delle Chiavi è un aiuto, non un requisito di acquisizione; una vittoria da tre stelle contro l'avversario designato assegna la chiave anche con pergamena incompleta. Punto 25: tutti i bauli sono apribili una sola volta; registrare in modo persistente ogni apertura per identità del baule, senza rigenerazione periodica o doppia assegnazione dei premi. Punto 21: bauli normali con premi variabili come crediti, minerali e pacchetti; bauli speciali con premi unici e prestabiliti, comprese alcune delle 80 carte riservate. Punto 23: dieci bauli speciali, uno per territorio, dieci chiavi distinte e dieci carte esclusive tra le 80 riservate; restano 70 carte da assegnare agli altri canali. Una volta assegnato un premio esclusivo a un baule speciale, non inserirlo in canali ordinari. Identità pianificate registrate in `APPROVED_SPECIAL_CAMPAIGN_CHESTS`; punto 24: ogni chiave è custodita da un avversario in un territorio diverso da quello del rispettivo baule; avversari custodi, carte e posizione esatta ancora da assegnare, nessun premio attivo finché non sono configurati. `approvedSpecialChestKeys` valida le tre stelle nello specifico incontro e il diverso territorio, senza richiedere la mappa; collegamento a salvataggi e ricompense da fare. Per chiavi e sblocchi delle macchine pre-boss salvare il miglior risultato di una singola vittoria (`approvedBestSingleMatchStars`), non le tre stelle aggregate con OR dal vecchio `App.tsx`: due vittorie con obiettivi diversi non equivalgono a una vittoria perfetta. Non attribuire automaticamente tre stelle singole dai salvataggi legacy privi di telemetria. Individuare in seguito gli abbinamenti chiave/forziere, i premi e le collocazioni. Le altre tipologie di mappa potranno essere introdotte in futuro.
- Punto 18 confermato l'11 dicembre: distribuire i frammenti delle mappe della Mitica e dei Tesori in modo misto, fra ricompense degli sfidanti sconfitti, bauli e luoghi nascosti. Punto 19 confermato: ogni frammento ha una fonte prestabilita, non casuale, ogni giocatore può ottenerlo soddisfacendo il relativo criterio. Le esatte collocazioni sono da definire. Visualizzare i pezzi come un puzzle, persistendo ciascun frammento in modo distinto. Solo al completamento si rivela la pergamena intera e la relativa informazione. Quantità dei pezzi, ricompense, ordine e collocazioni da definire; garantire percorsi di acquisizione senza perdite irreversibili, evitando dipendenze circolari come frammenti o chiavi rinchiusi nel baule che essi stessi permettono di aprire.

**Stato:** concept approvato; grafica, frammenti, interfaccia e logica da realizzare.

## Scaletta ufficiale di realizzazione — aggiornata 11 dicembre 2026

Le decisioni sopra sono approvate e documentate su main, non dichiarate già implementate. Il [censimento tecnico](CENSIMENTO_INTEGRAZIONE_2026-12-10.md) descrive il materiale precedentemente integrato. Ordine di lavoro: **punto 1 verificato nella parte tecnica disponibile; grafica e attivazione finale rinviate in scaletta su richiesta di Marco, senza programmazione automatica. Punto 2 è il lavoro corrente.**

- [ ] 1. Roster 10 Guardiani/10 Supporti e 90 pre-boss (30 modelli nativi) collegati al motore e ai salvataggi; Event Horizon e Trailforge (Comune Metallo, un attacco rapido) hanno profilo tecnico candidato integrato e sono bloccate dall'acquisizione finché i modelli originali non sono pronti. Acquisti/conversioni in Shop, Album e sblocchi per tre stelle collegati alla nuova modalità; prezzi/valori candidati. Rimangono modelli/effetti originali, nuova Home/mappa e attivazione del roster/nuova iniziale. Conservare contenuti e salvataggi storici. Non dichiarare il punto chiuso prima del collaudo visivo e runtime.
- [ ] 2. **IN LAVORAZIONE.** 40 Robot Attack Combo: regole e motore integrati (91/91 test); completare grafica, animazioni, acquisizione, bilanciamento e collaudo su telefono; fronti e modelli ancora mancanti nel censimento tecnico. Evoluzione permanente per tre copie rimossa dal motore e dall'interfaccia delle carte generiche; preservate rarità e inventari esistenti. Distribuzione delle 40 Combo (inizio gioco, pacchetti, vendite, eventi; singole/coppie) rinviata esplicitamente, nessuna assegnazione automatica. Validare distribuzione delle 80 carte riservate; comporre 43 mazzi di riferimento.
- [ ] 3. Implementare Home 3D touch, archivio Mappe con pergamena della campagna e puzzle di frammenti, Arena a 4 livelli, Shop a 4, Hangar a 3, Assetto personale a 3 slot mazzo, Album e cartellone delle 3 missioni quotidiane. Collegamenti ai servizi di PvP, PvP Arene, Sfida del Giorno, Elite e sfide a puntata virtuale.
- [ ] 4. Realizzare i 10 territori touch, scene, animazioni e 90 incontri più 10 boss; persistenza delle vittorie distinte, segreti, diario, frammenti delle mappe Mitica/Tesori/Chiavi e bauli normali/speciali; collegamento alla battaglia esistente.
- [ ] 5. Realizzare Cripta circolare con 10 postazioni da restaurare, gating del territorio successivo, esposizione delle Madri e cinematic del portale segreto dopo completamento.
- [ ] 6. Realizzare l'undicesimo territorio segreto e tre Escalation, ricompense Guardiani; definire indizi e riscatto della Mitica nell'Album.
- [ ] 7. Definire e bilanciare XP, Crediti, valuta speciale, minerale universale, quattro unità di riparazione ricaricabili più riserva bonus e tempi delle Madri, costi/tempi di potenziamento, distribuzione premi e pacchetti, quote e regole di classifica, difficoltà e carte. Conservare le carte e salvataggi esistenti.
- [ ] 8. Collaudo completo del main: controlli automatici, regole e flussi, prove visuali originali, audio, touch e prestazioni su mobile, multiplayer e pubblicazione. Non dichiarare il gioco finito prima del collaudo.

## Lista lavori rinviati — grafica e collaudo

Nessuna data o automazione: riprendere manualmente quando Marco lo decide. Non confondere con funzionalità già pubblicate.

- [ ] Event Horizon: illustrazione originale e fronte HD Leggendaria IT/EN, modello GLB fedele, due effetti originali e collaudo in plancia.
- [ ] Trailforge: modello GLB originale coerente con i riferimenti approvati, unico attacco e collaudo; non usare il vecchio modello rifiutato.
- [ ] Madri ridisegnate e Supporti: verificare modelli e effetti originali ancora mancanti nel censimento; attivare roster a dieci, nuova iniziale, Shop/Album e nuova mappa senza perdere dati.
- [ ] 40 Robot Attack Combo: illustrazioni, cornici, effetti unici e verifica visiva; primo lotto Tidal Jet / Arc Spark. Definire in seguito anche i canali e il momento di ottenimento (singole o coppie), su decisione di Marco.
- [ ] Fronti Energia, Terreni, Strategie e altri asset mancanti registrati nel censimento ufficiale; riparare le verifiche preflight sugli asset legacy senza sostituire l'originale con segnaposto.
