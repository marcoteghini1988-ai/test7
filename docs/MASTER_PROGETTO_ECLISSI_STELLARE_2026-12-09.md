# ECLISSI STELLARE — documento master operativo e inventario del progetto

**Aggiornamento: 9 dicembre 2026.** Questo documento riunisce le decisioni dell'autore, la scaletta di lavoro corrente, i risultati recuperabili e le attività ancora aperte. È un documento di continuità: non equivale all'integrazione dei file descritti nel ramo ufficiale e non certifica i collaudi che non sono stati eseguiti.

## 0. Dove si trova il lavoro e quale versione è ufficiale

Repository unico: [marcoteghini1988-ai/test7](https://github.com/marcoteghini1988-ai/test7). Il ramo **main** è la versione ufficiale. Le copie di prova e gli archivi non la sostituiscono.

Verifica dei riferimenti Git prima di salvare questo documento:
- **main (aggiornato 9 dicembre):** `4198baf7743729b265315d96a059612360bc6740`, integrazione della visita completa Mondo 2475 recuperata. Il precedente riferimento del 4 dicembre `781e85429ac307138a892cfced6eb2cc005402d1` documentava le 14 carte equipaggio e le 12 ricompense Boss.
- **overhaul-integration-preview:** `bf05f607ce33cf2d8d778790807151be0399a96e`, 5 dicembre, integrazione materiali avatar e 24 immagini personalizzate arene Boss. Contiene 104 percorsi di sorgenti `src/overhaul/`/documenti territoriali, contro zero percorsi in quei namespace sul main controllato.
- **overhaul-review-light:** `46aaf4188aaaaeb37808d86a6f5c7f8891182687`, ramo di revisione separato.
- **V8 privata, successive revisioni 2475:** oltre al modulo Mondo 2475 di visita ora integrato, parti delle revisioni del 5–9 dicembre restano in copie di prova e archivi della Libreria ChatGPT, non nel main. Il pacchetto `core-2475-current-source-v8-light.tar.gz` contiene 768 percorsi sotto `src/overhaul/`, oltre ai progetti tecnici delle 13 aree. È un archivio sorgente leggero, non una build autonoma contenente tutte le risorse. La build V8-456 è suddivisa in dieci volumi; il relativo indice documenta 3.983 file di build/risorse e otto file di istruzioni/prove.
- Il ramo di revisione precedente non va scambiato con il candidato V8 più recente. Anche le prove e gli archivi cumulativi delle singole fasi non equivalgono a un commit ufficiale.
- Le 1.369 voci sotto le risorse Robot Attack e il registro corrispondono esattamente tra i due commit main/overhaul-integration-preview sopra; le 32 nuove carte approvate oggi sono state esportate con 96 risorse di gioco (fronte, base, miniatura), 32 illustrazioni e verifica ufficiale di 64 medaglioni. Il pacchetto è pronto; la pubblicazione sul main non è stata eseguita (richiede conferma specifica).

**Conseguenza:** il main contiene i sistemi e cataloghi precedenti e ora la visita V8 completa del mondo, isolata dal salvataggio reale. Non contiene ancora tutte le revisioni V8 dei sistemi di gioco, né la connessione definitiva della visita alla campagna. Occorre recuperare i sorgenti e le risorse degli archivi, confrontare le versioni, integrare in modo cumulativo e verificare prima di dichiarare chiuso il progetto. Non sovrascrivere i progressi con archivi anteriori.

Riferimenti ufficiali storici:
- [MASTER_DECISIONI_ECLISSI_STELLARE_2026-11-06.md](MASTER_DECISIONI_ECLISSI_STELLARE_2026-11-06.md)
- [RECUPERO_E_COMPLETAMENTO_SISTEMI_APERTI.md](RECUPERO_E_COMPLETAMENTO_SISTEMI_APERTI.md)
- [ROADMAP_DUELLO_TATTICO_SIMULTANEO_2026-11-07.md](ROADMAP_DUELLO_TATTICO_SIMULTANEO_2026-11-07.md)
- [AGENTS.md](../AGENTS.md): criteri permanenti, da consultare prima di ogni intervento.
- [PROCEDURA_OBBLIGATORIA_CREAZIONE_CARTE.md](PROCEDURA_OBBLIGATORIA_CREAZIONE_CARTE.md)
- [SOSTITUZIONE_O_CREAZIONE_CARTE_ROBOT_ATTACK_DALLA_VECCHIA_CATEGORIA_CARTE_ARMA.md](SOSTITUZIONE_O_CREAZIONE_CARTE_ROBOT_ATTACK_DALLA_VECCHIA_CATEGORIA_CARTE_ARMA.md)

La master storica conserva la numerazione di 53 punti e le decisioni del novembre; il suo stesso audit avverte che non sono disponibili tutti i 53 testi integrali originali. Non inventare le voci mancanti. Le regole storiche (matematica/Poker, 17 vecchie navicelle, quattro vitali, duello simultaneo, mazzi numerici) non vanno ripristinate automaticamente quando superate dalla nuova produzione di carte e battaglia. Questo documento conserva una **scaletta operativa di 17 blocchi**, senza cancellare quella storica.

## 1. Principi non negoziabili della produzione

- Gioco originale di carte collezionabili ambientato nel 2475, macchine, esplorazione e combattimenti. Rilascio previsto su Android/Play Store quando completo; nessuna pubblicazione commerciale anticipata.
- Grafica creata appositamente per il gioco: immagini originali, personalizzate e riconoscibili; asset grafici tridimensionali nella plancia e nel mondo, non sagome, sfere generiche o adesivi piatti. Il codice muove e coordina asset; non deve sostituire indiscriminatamente la loro creazione artistica.
- Diversificare le silhouette e l'inventiva: non trasformare ogni entità in un animale robotizzato; conservare le identità più riuscite e modificare soltanto quelle ripetitive. Nessun riferimento riconoscibile a personaggi o marchi di terzi.
- Cornici HD autentiche, pannello specifico per categoria, rarità Comune/Rara/Epica/Leggendaria. L'illustrazione riempie la finestra e resta dietro la cornice. Simboli originali, alto sinistra categoria, alto destra elemento soltanto se previsto. Robot Attack: volto robotico con una lente. Madri: simbolo proprio; Supporti: tre esagoni. Strategie e Counter non hanno elemento.
- Inglese predefinito, italiano disponibile; testo come livello indipendente da illustrazione e cornice. Nessuna riscrittura di valori o abilità durante un restyling grafico. Verifica diritti e originalità.
- Effetti in battaglia specifici per famiglia, elemento e rarità: forma, volume, provenienza, movimento, contatto, conseguenze e suono. Non basta cambiare colore. I colpi Robot Attack entrano dai bordi della plancia secondo le regole vigenti; gli attacchi delle Madri partono visivamente dalla macchina stessa. Rappresentazioni di gioco esclusivamente fittizie.
- Presentare prove progressive, non dichiarare chiuso un punto contando soltanto file o test. Distinguere approvazione artistica, integrazione logica, collaudo visivo/audiovisivo e verifica reale su smartphone. Le prove statiche non dimostrano un'animazione o la percezione tridimensionale in movimento.
- Lavorare per punti, conservare versioni e decisioni, non rifare cose approvate senza motivo. In questo periodo preparare con Dot; Work/Codex solo per la verifica o le attività che richiedono effettivamente quel tipo di ambiente, secondo disponibilità autorizzata. Nessuna spesa non concordata.

## 2. Scaletta operativa corrente (17 punti)

Legenda: **approvato** = decisione o grafica accettata; **candidato** = prodotto in una copia/archivio non ufficiale; **aperto** = lavoro o collaudo mancante. Non usare “concluso” in modo indistinto.

### 1 — Macchine Madri e Supporti
- Dodici Madri dei Guardiani: identità, carte, evoluzioni, disegni fronte/retro e modelli del gioco. Tre componenti attivi: Centralina (protezione Supporti), Arsenale (riduzione della capacità di attacco se danneggiato), Generatore (gestione dell'Energia, prenotazione e recupero). Valori finali da bilanciare, non cambiarli arbitrariamente.
- Due attacchi per Madre principale: rapido e potenziato, con Energia e raffreddamento previsti dal regolamento. Attacchi e impatti devono essere distinti e coerenti con l'identità. Sono state riportate 24 sequenze e 48 prove A/B nel candidato V8, ma il controllo artistico è riaperto perché alcune rappresentazioni sono procedurali. Non considerare dimostrato il volume o il suono da immagini fisse.
- Supporti: due slot, abilità passive proprie, non attaccano autonomamente. Crescita per rarità, riconoscibilità, HP e funzioni differenti. Non alterare le abilità già concordate.
- Macchina iniziale del giocatore: distinta da Madri dei Boss e macchine pre-boss; comune, progetto Trailforge. Immagine 2D giudicata/approvata come riferimento; prove 3D procedurali non accettate. Restano il modello coerente con la carta e la prova in battaglia, attacchi e bilanciamento. La scelta iniziale di macchina/mazzo è da riconciliare con la più recente decisione di una Madre comune dedicata.
- Audit visivo del 7 dicembre: confronto di 11 Madri leggendarie con i render effettivi conservato; il dodicesimo modello aveva percorso distinto. Proposta del 9 dicembre: ridisegnare Vespa di Vetro, Falco Binario e Arca Astrale per varietà, mantenendo rispettive identità, funzioni e corrispondenza con il mondo. L'autore ha approvato il ridisegno delle tre; sono state realizzate e mostrate otto anteprime 2D nelle cornici originali. Il 10 dicembre 2026 l'autore ha approvato definitivamente le otto carte: Vespa di Vetro C02 (4 rarità), Falco Binario R01 (3 rarità), Arca Astrale L04 (1 rarità). Le 16 viste fronte/retro sono riferimenti artistici, non modelli 3D. Pacchetto di integrazione verificato e archiviato: `Madri_8_approvate_pacchetto_integrazione.zip` (8 basi nei percorsi ufficiali, 16 riferimenti, testi separati e manifest SHA-256). **Aperto:** realizzare gli 8 modelli 3D coerenti con le carte, verificare le due prospettive, gli attacchi rapido/potenziato, impatti, audio, collaudo visivo in battaglia e sostituzione ufficiale dei modelli/effetti; fronti delle carte già sostituiti. Valori e regole invariati. Il 10 dicembre 2026, su richiesta esplicita dell'autore, sono state sostituite sul main tutte e otto le basi artistiche delle carte (4 Vespa, 3 Falco, 1 Arca), nei percorsi già usati dal gioco. Verifica SHA-256 da GitHub: 8/8 identiche al pacchetto approvato; commit finale `1cf823fa838961704d153e0a72ee2d6e1de2b563`. Le viste/modelli della battaglia, i relativi effetti e il collaudo in gioco restano aperti. Per il Titano Ossidiana esiste una correzione 3D precedente, da recuperare e verificare anziché rifarla.
- **Stato:** grafica principale precedente approvata; revisione selettiva e collaudo visivo finale aperti.

### 2 — Fusione Supporti
- Fusione esclusivamente tra macchine di supporto leggendarie compatibili. Una sola carta Strategia Fusione leggendaria universale, non tredici strategie duplicate.
- Tredici Supporti di partenza generano 91 coppie non ordinate includendo le 13 coppie dello stesso modello. Le carte di fusione A+B sono collezionabili, separate dalla Strategia Fusione. Il giocatore prepara la scelta nel mazzo: A in campo, A+B e Strategia Fusione in mano. Giocando Strategia si sostituisce A con A+B senza consumare il tempo del turno in una lunga lista; l'altro Supporto resta. Le due abilità vengono conservate e combinate; gli HP non sono la semplice somma. Bilanciamento dei casi speciali da chiudere. Non fondere carte non sbloccate.
- Le 91 nuove illustrazioni sono state realizzate come combinazioni selettive dei dettagli delle due macchine, non sovrapponendo i due corpi interi. Cornici e simboli ufficiali rettificati. Archivio di immagini e fronti disponibile. La vecchia versione con scelta del donatore da elenco è stata superata dalla regola della carta A+B nel mazzo.
- **Stato:** 91/91 anteprime artistiche realizzate; meccanica definitiva, integrazione, 3D, audio/effetti e collaudo aperti.

### 3 — Macchine pre-boss e incontri
- Originariamente 108 sfidanti, 9 per territorio, e 108 identità di macchina. Selezionare circa 30 macchine (tre per i dieci elementi: Comune, Rara, Epica), riutilizzabili senza ridurre gli incontri; anzi aumentarli con criterio. I boss mantengono identità e macchine proprie. Le macchine pre-boss non evolvono, possono avere un singolo attacco, minore potenza e gestione proporzionata dei componenti.
- Rarità e supporti adeguati al livello del giocatore e al boss della fase. Niente pre-boss leggendari. La possibilità di attaccare senza Energia o con Energia variabile è decisione di design da verificare per il catalogo.
- Carte collezionabili al di fuori dei normali pacchetti; modalità di acquisizione ancora da definire. La Madre iniziale del giocatore è separata da queste 30.
- I 108 incontri restano; personaggi e relativi mazzi devono essere diversificati per ambientazione, anche con macchine ripetute. Non scambiare il catalogo dei 14 non boss per 108 personaggi personalizzati.
- **Stato:** selezione e fronti preparati in V8 privata; modulo di acquisizione, corrispondenza con sfidanti, prova audiovisiva e bilanciamento aperti. Prima implementazione di 30 modelli non certifica una campagna completa.

### 4 — Robot Attack
- **Pulizia del 10 dicembre:** approvata la rimozione dei 60 vecchi PNG Arma Fuoco (30 fronti e 30 basi), tutti conservati nel ramo `archive-before-cleanup-20261210`. I 30 ID delle undici famiglie Fuoco restano invariati; i 60 WebP Robot Attack attivi sono verificati per SHA-256 e 3072×4608. Avvio e controlli grafici passano al registro attivo; le fonti storiche restano recuperabili e non si ricreano più automaticamente i vecchi PNG. Nessuna modifica alle meccaniche o agli effetti.
- **Pulizia procedure:** archiviate quattro automazioni GitHub obsolete (`materialize-abyss-twin`, `materialize-core-targeting`, `materialize-fan-fragment`, `recolor-card-categories`) che potevano ricreare i PNG Arma Fuoco ritirati. Sorgenti e ricette storiche conservate, build attiva inalterata. Commit `48bfdb04bef851c1b6618423fbe844d61aba8ca0` verificato: quattro sole rimozioni.
- **Archivio sorgenti obsoleti Fuoco:** 128 parti (245.946.214 byte) dei dieci vecchi PNG di Mortaio Magmatico/Inceneritore Rotante, manifest e `scripts/restore-judgment-fire-fronts.mjs` rimossi da main e conservati in `archive-before-cleanup-20261210`. Le cinque edizioni e dieci WebP attivi sono invariati. Commit `1babaa73ddc64e4668d07996a11108fdf352d4ce`, 130 sole rimozioni verificate.
- **Audit complessivo e lotto approvato:** scansione dei 6.350 percorsi al commit `0d87777979733cedf5cb30dee149dbfa42bab3c0`, verifica dei 310 ID e 620 WebP ufficiali presenti. Archiviati 164 file (131 frammenti Binario/Accoppiatore/Obice, 24 frammenti Ventaglio/Frammenti, due manifest, due strumenti di ripristino, quattro documenti R12/Matematica e alias `RisanestroCard.jsx`). Circa 410.458.499 byte di PNG storici rimossi dal checkout; backup di tutti i 164 identico e verificato. Il manifest della revisione Binario mantiene nove immagini originali e prove (21 parti). Commit `07ead0225f410bb5ea0cac8747b03432e13b1196`: 164 rimozioni e un indice aggiornato; nessuna immagine di gioco né meccanica modificata. Restano da migrare Home e modalità storiche prima di un'ulteriore pulizia; il controllo completo su dispositivo è aperto.
- 101 famiglie, 310 edizioni ufficialmente censite; dieci elementi: Fuoco, Acqua, Ghiaccio, Fulmine, Terra, Vento, Luce, Ombra, Metallo, Gravità. Le evoluzioni mantengono l'identità, distinguendo dettaglio fisico e rarità.
- Le vecchie carte Arma sono sostituite, non duplicate, nella categoria Robot Attack. I valori e la meccanica di ogni carta sono preservati. I colpi devono corrispondere all'illustrazione della carta e variare per famiglia, numero di colpi e rarità. Distinguere asset originali e animazione da codice.
- Revisione approvata il 9 dicembre: 10 famiglie, 32 edizioni: Flint Cluster Launcher (4), Frozen Mist Ballista (4), Kinetic Wake Converter, Boreal Airspike Launcher, White Flash Cannon, Pressurized Crucible Howitzer, Cryogenic Pulse Compression Cannon, Mineral Fragment Collector, Abyssal Hydraulic Ram, Photon Weave Lance (3 ciascuna). Sono state realizzate e approvate tutte le immagini. Le altre famiglie non vanno modificate senza ragione.
- Le basi e i fronti 3072×4608 partono dai file ufficiali, con nuova illustrazione, fonti separate e testo localizzabile. Le illustrazioni native hanno risoluzione inferiore e sono adattate al contenitore HD. Impaginazione Kinetic leggendaria: sovrapposizione preesistente corretta nella revisione.
- **Stato:** tutte le 32 illustrazioni approvate sostituite direttamente nel main il 10 dicembre. 64 WebP HD 3072×4608, 32 anteprime e 32 sorgenti artistici verificati tramite hash, registrazione aggiornata per i soli 32 ID. Conservati i percorsi WebP e i riferimenti di archivio delle vecchie risorse. [Manifest dei 128 file](ROBOT_ATTACK_32_REVISIONE_APPROVATA_2026-12-09.json). Restano audit di effetti/impatti originali e collaudo effettivo in gioco.

### 5 — Strategie
- **Pulizia del 10 dicembre:** rimosse dal ramo ufficiale le 10 vecchie immagini `public/assets/strategy-review/strategy-01.jpg`–`strategy-10.jpg` (sei duplicati identici, quattro anteprime con dicitura Weapon). Le 10 carte attuali `public/assets/strategy-cards/`, le basi di testo, le meccaniche e il codice restano invariati. Backup `archive-before-cleanup-20261210`; commit `313e3a5606e903e1fb6cc6ac1f03618a26ed96af` verificato con dieci sole rimozioni.
- Carte strategiche prive di elemento, riconoscibili visivamente per funzione. Pesca, scarti, cambi slot, interazioni con carte e componenti devono mostrare gli oggetti reali del gioco, non semplici righe o cerchi.
- Catalogo di 101 edizioni secondo il conteggio V8 precedente; correzione fusioni successive: tredici strategie specifiche sostituite dalla strategia unica. Verificare l'inventario effettivo aggiornato, non sommare vecchi e nuovi conteggi.
- **Stato:** 49 Strategie numerate, inclusa Eredità dei Turni recuperata, nel flusso sequenziale ufficiale. Restano verifica degli asset di tutte le Strategie di sistema e fusione da allineare alla regola definitiva; effetti personalizzati e collaudo audiovisivo riaperti.

### 6 — Counter
- Categoria unica di difese scoperte/trappole coperte, due slot totali; nessun elemento della carta. Almeno 25 funzioni differenti per ciascun tipo, evitando variazioni ridondanti. Effetti coerenti: muri reali, barriere leggibili, deviazioni, annullamenti, sigilli Energia, resurrezioni, contraccolpi e scambi secondo motore.
- 138 edizioni attive nel motore ufficiale. Le animazioni devono mostrare attivazione, bersaglio, conseguenza e durata; reazione effettiva anche dal lato avversario.
- **Stato:** integrazione sequenziale nel main delle 110 Counter mancanti (440 fronti/anteprime IT/EN originali e 65 risorse artistiche; 16 asset VFX già identici al manifest). Anche la revisione delle 28 Counter precedenti è integrata: 56 fronti HD originali IT/EN sono ricostruiti da parti versionate in main e verificati byte per byte; 56 anteprime aggiornate direttamente. Manifest complessivo delle 633 risorse esatte: [file verificati](COUNTER_138_ASSET_SHA256_2026-12-10.json). 146 test mirati superati; collaudo artistico, audio e bilanciamento ancora aperti. Le 549 edizioni complessive precedentemente riportate (310 Robot Attack + 101 Strategie + 138 Counter) corrispondono a 1.098 combinazioni A/B nella matrice V8: non sono prova che tutte le animazioni siano originali o definitivamente approvate.

### 7 — Energia
- Slot Energia unico; le carte Energia sono oggetti reali in plancia. La presenza, non necessariamente il consumo, determina gli effetti previsti dal singolo caso. Non inventare costi per giustificare un effetto.
- Rarità e contributi coerenti: Epica 2, Leggendaria 4 nei casi approvati; sacrificio durante i 30 secondi quando il giocatore lo decide, non a fine turno. Verificare regole per ogni famiglia.
- **Stato:** meccaniche e grafica parzialmente pronte; catalogo e collaudo complessivi da riconciliare.

### 8 — Terreni
- Categoria separata, un terreno condiviso per lo scontro; regole ed effetto elementale leggibile sul campo, interazioni con affinità e annullamenti. Non assegnare elementi a Strategie/Counter per somiglianza.
- Animazioni, qualità, copertura e durata vanno controllate nei due lati senza compromettere la leggibilità dell'arena.
- **Stato:** esistono integrazione e asset nel candidato; verifica sistematica e bilanciamento aperti.

### 9 — Plancia e regolamento
- **Decisione del 10 dicembre — risoluzione sequenziale:** una carta giocata con prerequisiti e bersaglio determinati risolve subito, senza conferma generale. Se serve una scelta autentica (bersaglio, carta da pescare/scartare, sacrificio o turno segreto), chiedere soltanto quella; se esiste una sola opzione valida, procedere automaticamente. Counter coperti: posa immediata, effetto automatico al trigger; difese scoperte: posa/effetto immediati, reazioni al momento previsto. Energie e Terreni immediati; Personaggi e Supporti separano attivazione, passive e tick da scelte volontarie. Nessuna modifica ai costi, ai limiti per categoria, alla durata, alle combo o alla quota di tre giocate (eccetto deroghe già approvate). La prenotazione Generatore 2/4 resta invariata finché non si decide esplicitamente se sostituire il rilascio a fine turno: caricare Energia non obbliga ad attaccare. Implementazione sequenziale verificata per il catalogo attualmente attivo del ramo ufficiale: 62 test mirati superati, prova browser con cronometro invariato, registro delle condizioni e risultati in [Attivazione sequenziale](ATTIVAZIONE_SEQUENZIALE_2026-12-10.md). Il collaudo completo e l’integrazione degli ampliamenti confermati restano aperti; il main è l’unica versione da modificare.
- **Audit tecnico:** censite 625 definizioni nel main (comprese compatibilità e progressione) e recuperata la matrice V8 di 549 carte (310 Robot Attack, 101 Strategie, 138 Counter); ricongiunti ID, 26 Personaggi, 40 Energie, 120 Terreni, 32 edizioni Madri, 34 Supporti, le 30 macchine pre-boss, le 91 coppie Fusione e Trailforge. L'inventario distingue i 120 ID esclusivi ritirati, vecchi pre-boss e starter, vecchie fusioni e i cataloghi candidati non ancora nel main. La fusione unica definitiva usa la coppia già preparata come deciso, non una lista da scorrere durante i 30 secondi. Motore attuale: `resolvePreparedFleetTurn`/`resolveFleetNextTurn` chiudono il turno; non richiamarli per ciascuna carta. Separare risoluzione di una giocata da `finishTurn`, conservare un solo avanzamento di ply/pescata/passive a fine turno, protezioni e reazioni, timer, IA e registro. Usare id univoco dell’istanza della carta, non solo ID modello. Audit statico concluso; implementazione della nuova sequenza e prove di regressione/visive ancora aperte.
- Verticale 9:16, vera arena metallica 3D, interfaccia da gioco (non sito web). Una Madre centrale più due Supporti, componenti visibili e distruttibili, slot carte ben dimensionati e barre per lato. Carta attivata visibile anche all'avversario.
- Tempo di scelta 30 secondi; pulsante Passa quando non si gioca la terza carta. Regole di mano/mazzo e interazioni da confermare con motore corrente: riferimento di progetto 40 carte generiche + 10 uniche della Madre; il pacchetto delle 120 esclusive è stato disattivato e non va riattivato senza decisione. Non reintrodurre il vecchio sistema numerico.
- Durata desiderata: prime sfide circa due minuti per insegnare; PvP medio 5–6 minuti, Boss circa 8–10 minuti. Sono obiettivi, non misurazioni.
- **Stato:** plancia candidata funzionante per prove specifiche; stabilizzazione del regolamento, partita completa e collaudo mobile aperti.

### 10 — Boss: arene, mazzi e ricompense
- Dodici Guardiani, identità e arena legate alla Madre, all'elemento e alla storia del territorio; percorso verso arena fuori dalla piazza del villaggio. Mazzo e stile di sfida unici.
- 12 carte Boss + 14 non boss come catalogo confermato; primi sei fronti Personaggio creati in una fase precedente, uno da rifinire. I personaggi rappresentano abilità/gestione: non attaccano autonomamente. Sbloccare carte Boss con vittorie autentiche e rendere i mazzi acquistabili soltanto dopo lo sblocco.
- Esistono 24 immagini personalizzate di arene nel ramo candidato del 5 dicembre. Le arene, gli NPC, l'IA, i premi e le prove end-to-end non vanno considerati chiusi da soli rendering.
- **Stato:** materiali, logica e prove candidati; bilanciamento e percorso completo aperti.

### 11 — Audiovisivo e animazioni
- Verifica per ogni categoria, Madre, Supporto, fusione, impatto, componente, suono e vibrazione. L'effetto deve avere volume percepibile in movimento e corrispondere alla carta; niente effetti identici ricolorati o semplici adesivi circolari.
- Distinguere disegni e modelli originali da geometrie/particelle create proceduralmente. Il codice è ammesso per movimento, sincronizzazione e logica. Se la rappresentazione non è adeguata, creare asset originali e animarli.
- Niente certificazione di audio percepito, aptica o fluidità sul telefono prima della verifica reale.
- **Stato:** numerose prove tecniche V8 e archivi effetti; riaperto per revisione artistica e video un per uno.

### 12 — Album, mazzi, Shop, Hangar e Arena
- Album vero libro da sfogliare, carte numerate, possedute/mancanti, non una griglia anonima. Selezione mazzo con scorrimento delle carte, interfaccia diegetica.
- Tre sezioni Shop: pacchetti, carte singole sbloccabili con traguardi e costo proporzionato, mazzi dei Boss dopo la vittoria. Pacchetti illustrati; doppioni possibili e definizione delle probabilità.
- Hangar visitabile con Madre e Supporti; lavori e riparazioni visibili in 3D, tempo e costo. Sblocco slot Supporti e fino a quattro mazzi predisposti. Avanzamento Arena dall'allenamento a PvP Elite, sfide e classifiche.
- **Stato:** prototipi/scene e moduli candidati; test di interni, UI, progressione e salvataggi completi aperti.

### 13 — Progressione, XP, crediti e premi
- Avanzamento XP per sbloccare rarità pacchetti, sentieri, Boss e livello Arena. Crediti per upgrade, slot, mazzi, evoluzioni. Bilanciamento premi/costi alla fine su dati di partite.
- Integrità iniziale indicativa quattro; esaurimento comporta riparazione della Madre, con tempi propri e possibilità di crescita via XP. Lavori visibili nell'Hangar. Non bloccare il nuovo giocatore in attese inutili.
- Tre obiettivi giornalieri, classifica e premi; PvP prima simulato contro IA, poi multiplayer effettivo distinto e verificato. Le proposte di puntata in Arena usano risorse di gioco e restano da decidere; nessuna puntata in denaro reale.
- Battaglie della campagna: tre stelle (vittoria, componenti integri, Madre almeno al 50% HP); stelle e ricompense coerenti con il livello, forzieri con animazione e premi. Controllare regole aggiornate e persistenza.
- **Stato:** sistemi e prototipi nel candidato; valori finali, salvataggi e integrità dell'economia da collaudare.

### 14 — Bilanciamento, collaudo e integrazione ufficiale
- Bilanciare dopo aver definito tutte le meccaniche e gli asset, usando prime battaglie brevi, curva difficoltà progressiva, Boss impegnativi ma equi, casi di fusioni e supporti, IA e premi. Il fatto che la prima sfida di prova fosse interminabile è un problema segnalato dall'autore.
- Verifiche automatiche più test manuali: partite complete, errori, caricamenti, asset mancanti, salvataggio/ripristino, EN/IT, schermate 9:16, telefono reale, suono, vibrazione, prestazioni, originalità/copyright.
- Integrare tutte le patch e le risorse del candidato dopo confronto con il main; preservare salvataggi e non perdere lavoro. Preparare build Android solo dopo approvazione finale; pubblicazione Play Store successiva.
- **Stato:** aperto.

### 15 — Villaggio centrale, dodici territori e sentieri
- **Decisione del 10 dicembre 2026 (prevale sulla progettazione storica seguente):** niente esplorazione a piedi nella distribuzione finale. Home Helios 3D fissa, edifici selezionabili e pergamena interattiva con dodici luoghi; il tredicesimo completamente invisibile fino alla conclusione del dodicesimo. Il mondo V8 completo rimane su GitHub in archivio e in sviluppo, ma è escluso dal profilo di distribuzione `npm run build:release`. Si conservano soltanto gli asset Helios ammessi e le risorse effettivamente necessarie al gioco. [Profilo release](PROFILO_RELEASE_SENZA_ESPLORAZIONE_2026-12-10.md).
- **Pulizia del 10 dicembre:** rimosse da main esclusivamente le vecchie compilazioni `public/world2475/static/` e `public/world2475/static-cpu1/` (96 file, 94 identici alla build più recente), recuperabili dal ramo `archive-before-cleanup-20261210`. Il runtime completo `static-cpu2/` (48 file), le risorse, i sorgenti e le pagine Helios restano invariati. Diff verificato: commit `756b6d8a5a5b478b2dda815eeec5a93c30edb8c4`, 96 rimozioni. La migrazione dell'ingresso dalla precedente Home 2D alla nuova Home Helios funzionale, inclusi salvataggi e ritorno dalle battaglie, resta un punto da completare prima della distribuzione finale.
- Villaggio futuristico centrale esplorabile, accessi ad Arena, Shop, Hangar, Album, stato/progresso e Museo/Crypta. Dodici sentieri fisici verso i territori, senza portali; il tredicesimo villaggio è segreto, non visibile come tredicesima strada.
- Mappa articolata e percorribile: strade curve/ramificate, quartieri e collegamenti sensati, dimensioni proporzionate, niente corridoi artificiali o teletrasporti/flash. Sentieri secondari, grotte, ostacoli coerenti, esplorazione e backtracking. Il primo mondo è accessibile senza Madre; successivi mediante abilità già ottenute.
- Camera ancorata alla prospettiva frontale, niente rotazione libera a 360° o oscillazioni verticali. Movimento naturale e più veloce; due personaggi giocabili (maschio/femmina), niente camminata zoppa o salti su barriere. Accesso automatico ai sentieri, niente Enter a ogni passaggio.
- Edifici 3D originali, solidi, proporzionati, radicati al terreno; porta scorrevole; interni visitabili, personaggio non visibile da fuori se dentro. Non usare edifici/vegetazione come adesivi. Visite e prove interno/esterno in ogni territorio.
- È recuperabile il sistema 2475, con progetti tecnici per 13 regioni, collegamenti, mappe, registro moduli, controlli dei percorsi e prototipi della navigazione. La manifestazione grafica di 72 edifici personalizzati (sei per territorio) è verificabile nel manifest; esistono archivi raw/baked/compact e prove. Questo non dimostra che tutti gli interni o tutti i sentieri siano giocabili senza errori.
- **Stato (9 dicembre):** runtime di visita completo in `public/world2475/`, 1.499 asset originali verificati (702 GLB), un asset Arena già ufficiale aggiunto come fallback; sorgente isolato in `world2475-source/`; accesso Home **Mondo 2475 · visita completa** e percorso `/world2475/`. Il main è stato aggiornato senza sovrascrivere le meccaniche precedenti. Build Vite, TypeScript e 52 test recuperati di navigazione e azioni superati. La verifica visiva 3D sul telefono e il collegamento al salvataggio reale/campagna restano aperti. Dettagli: `docs/world2475/README.md`.

### 16 — Campagna narrativa, personaggi, esplorazione e segreti
- Ogni territorio ha una storia locale, abitanti, quartieri e Boss con motivazione; personaggi sfidabili coerenti con ambiente e carte. I 108 incontri non vanno ridotti, riutilizzare macchine con mazzi/stili distinti.
- NPC che danno indizi, frasi misteriose; segreti/forzieri nascosti, carte esplorazione, mappa di indizi nel diario, elementi che richiedono abilità ottenute in altri luoghi. Non offrire tutti gli indizi in chiaro o sbloccare il segreto prima del suo requisito.
- I tesori devono essere raggiungibili con azione visibile della Madre; masso da spostare solo quando attivato, grotta davvero buia con cono di luce, ponti rotti realistici, acqua, ghiaccio, fuoco, correnti e ostacoli coerenti. Non simulare l'azione con un semplice cambio di schermata.
- **Stato:** storie bilingui e catalogo dodici ambientazioni identificati negli archivi; NPC, mappe, percorso narrativo, segreti e ricompense in parte prodotti, da integrare e provare.

### 17 — Crypta, dodici abilità, villaggio nascosto e finali
- Museo/Crypta circolare con dodici stanze tematiche, pedana e macchine; immagini delle carte/evoluzioni e leggenda di ognuna. Cortile centrale con masso apribile con Madre Terra; tunnel buio con Madre Luce; catena di enigmi che richiede tutte le dodici abilità, non soltanto due.
- Hangar, album e Crypta mostrano scheda abilità esplorazione, icona originale, nome, descrizione ed esempio. Le abilità esplorative sono separate dagli effetti di battaglia.
- Villaggio segreto come tredicesima area: non portale o strada rivelata prima del tempo. Esistono candidati paesaggio, architettura, interni e collegamento alla Crypta. La parte finale deve essere raggiungibile solo dopo i dodici Guardiani e le dodici azioni, con prova continua.
- Finale: scelta fra restituire le macchine ai Guardiani o diventare il Custode. Entrambi i finali conservano collezione, XP, abilità, ricompense e diario; niente reset del gioco.
- Tre carte leggendarie speciali finali con combinazioni di tre Madri, una inizialmente scelta e le altre ottenibili con prove successive; quarta carta mistica/leggendaria combinata, da definire e collaudare in maniera coerente con l'effettivo numero di Madri/elementi. Non è una fusione dei Supporti, non si perde permanentemente la collezione. Prova dell'Umiltà: solo comuni e rare, difficoltà autentica, ripetibile dopo entrambi i finali.
- **Stato:** design, sorgenti/prove della Crypta e del villaggio 13 conservati; sequenza completa, condizioni, effetti finali, prove e integrazione aperti.

## 3. I dodici territori: nomi, storia, quartieri e poteri

Fonte recuperata: `territory-story-elemental-source.zip`, `src/overhaul/territoryStories.js`; regole esplorative da `core-2475-current-source-v8-light.tar.gz`, `src/overhaul/explorationCampaign.js`. Gli ID interni storici sono planetId, non numeri dei sentieri visibili. Il codice candidato usa questi dodici nomi; eventuali denominazioni diverse delle bozze non modificano l'identità senza decisione.

| N. / ID | Villaggio | Madre e potere candidato | Storia e quartieri |
|---|---|---|---|
| 1 / 1 | Bastione Verde | Voltillery — Riaccensione | Fari spenti, circuiti, foreste; Soreno custodisce la scintilla. Piazza delle lanterne, Officina dei circuiti, Bosco dei fari, Centrale del Guardiano. |
| 2 / 2 | Forgia Rossa | Lince Solare — Calore solare | Fornaci spente, fabbri e calore perduto. Mercato dei fabbri, Terrazze della forgia, Gola delle braci, Fornace del Guardiano. |
| 3 / 3 | Giardini Tossici (denominato Giardini di Vetro nelle chat di lavoro) | Vespa di Vetro — Immersione | Canali allagati, serre isolate, acqua pura e semi. Vivai della piazza, Serre chiuse, Canali di depurazione, Sorgente della Matriarca. |
| 4 / 6 | Osservatorio degli Anelli | Corvo a Impulsi — Passaggio d'ombra | Ombre e meridiane, astronomi e riflessi di Tavren. Piazza delle meridiane, Officina degli orologi, Giardino delle orbite, Osservatorio di Tavren. |
| 5 / 7 | Cittadella Ionica | Falco Binario — Richiamo magnetico | Passerelle magnetiche disallineate, tecnici e fonderia. Piazza delle leghe, Officine magnetiche, Ponti d'acciaio, Fonderia della Sentinella. |
| 6 / 8 | Trincea Abissale | Manta Ionica — Corrente profonda | Strade sommerse e cupole, Narevo. Banchina delle cupole, Case sommerse, Giardino delle conchiglie, Camera di Narevo. |
| 7 / 9 | Necropoli della Penombra | Squalo del Vuoto — Memoria della pietra | Rocce frantumate e iscrizioni, Talviro. Cortile delle lanterne, Archivio delle memorie, Sentiero degli obelischi, Santuario di Talviro. |
| 8 / 11 | Labirinto Criogenico | Nefelarca — Ponte di brina | Ghiaccio, famiglie isolate e primo disgelo. Rifugio dei cristalli, Officine del gelo, Ghiacciaio spezzato, Caverna dell'Idra. |
| 9 / 14 | Reattore Crepuscolare | Vortiluce — Volo | Ponti sospesi spezzati, correnti e vele, Averin. Piazza delle vele, Officine del vento, Ponti sospesi, Faro di Averin. |
| 10 / 17 | Cimitero Orbitale | Eclisse Reale — Luce guida | Relitti, riflessi e canyon, Vamor. Mercato dei recuperatori, Officine dei frammenti, Canyon degli scafi, Deposito di Vamor. |
| 11 / 19 | Caldera Incandescente | Titano Ossidiana — Fondamenta | Frane, terremoti, terrazzamenti, Odelio. Piazza delle rocce, Case sulle terrazze, Passaggi di magma, Cuore di Odelio. |
| 12 / 20 | Cripta dei Quattro Sigilli | Arca Astrale — Concordanza | Testimonianze degli undici villaggi, sigilli e Irelvo. Piazza delle testimonianze, Archivio dei sigilli, Giardino delle reliquie, Santuario di Irelvo. |

**Regola di percorso:** il candidato prevede primo territorio libero, ciascun territorio ordinario successivo legato alla precedente reliquia e ultimo territorio subordinato alle precedenti undici. Il villaggio segreto richiede dodici reliquie. Questa è una condizione logica candidata: il requisito dell'autore è più forte, ossia la sequenza fisica e visibile delle dodici abilità nella Crypta e nel mondo. Verificare che la condizione del software non permetta di bypassare le azioni. Le affinità di battaglia non sono necessariamente identiche alla funzione esplorativa; in particolare Arca Astrale può avere affinità Acqua/Luce, con funzione Concordanza. Non cambiare i dati assumendo dodici elementi distinti.

### Architettura 3D dei territori

Manifest verificato: 12 gruppi, sei edifici ognuno, **72 riferimenti GLB compact**. Ogni territorio ha oggetti e architettura propri. I sei edifici del Bastione Verde, ad esempio: Casa dei circuiti, Piazza delle lanterne, Officina dei circuiti, Residenza dei fari, Torre dei fari e Centrale del Guardiano. I manifest e le immagini/modelli delle altre regioni vanno recuperati dagli archivi elencati sotto, non ricreati da zero.

## 4. Inventario di sorgenti, archivi e prove da recuperare

I seguenti nomi sono stati reperiti nella Libreria del proprietario e/o negli archivi di lavoro. I file pesanti non risiedono automaticamente su Github; i loro riferimenti sono registrati qui per recupero autorizzato, senza pubblicare collegamenti privati. Alcuni archivi sono delta: vanno applicati alla versione-base corretta e non considerati autonomi.

| Area | File / posizione di recupero |
|---|---|
| GitHub ufficiale | `main`, cataloghi `src/fleetNext/`, risorse `public/assets/`, registro `src/fleetNext/approvedWeaponIntegration.json`, documenti `docs/`. |
| Prima integrazione di mondo, UI e arene | Ramo [overhaul-integration-preview](https://github.com/marcoteghini1988-ai/test7/tree/overhaul-integration-preview), `src/overhaul/`, `public/assets/world-overhaul/`, `public/assets/village-warm/`. |
| Mondo 2475, sorgenti leggeri | `core-2475-current-source-v8-light.tar.gz` (sorgenti, test, blueprint, documenti tecnici `docs/villages2475/technical/01–13`). |
| Collegamento dei territori | Nel core: `src/overhaul/Region2475AssemblyPilot.jsx`, `region2475AssemblyRegistry.js`, `region2475Interconnect*.js`, `finalTerritoryTopology.js`; script di audit/navigazione `scripts/overhaul/region2475-*`. |
| Storie dei territori | `territory-story-elemental-source.zip` e `territory-story-design-source.zip`; storie bilingui, quartieri, collegamenti alle reliquie. |
| Architettura personalizzata | `territory-architecture-manifest-complete.zip`, `territory-architecture-compact01-04.zip`, `compact05-08.zip`, `compact09-11.zip`, `compact12.zip` (tutti coi prefissi `territory-architecture-`); archivi baked/raw, viste posteriori e proof corrispondenti. |
| Revisioni delle aree | `territory-review-layout-v1.zip`, `territory-review-layout-v2.zip`, `territory-review-final-source-v9.zip`, `territory-review-final-map-proof.zip`, `territory-review-final-dialogue-proof.zip`, `territory-review-secret-proof.zip`. |
| Personaggi e NPC | `npc-cumulative-source-v8.zip`, `territory-architecture-female-proof.zip`, materiali avatar del ramo candidato; recuperare anche camminate e interazioni. |
| Mondo finale, Crypta e stanza segreta | `crypt2475-v8-source.tar.gz`, `crypt2475-v8-court-story-proof.tar.gz`, `crypt2475-v8-court-review-proof.tar.gz`, `v8-final-village48-proof.tar.gz`; `villaggio13-consegna.zip`, `villaggio13-candidato-paesaggio.zip`, `villaggio13-delta-architettura.zip`, `villaggio13-interni-audit-e-candidato.zip`, `villaggio13-adapter-citta-cripta-verificato.zip`. |
| Plancia V8 punti 4–6 | `V8-456-indice.md`; `V8-456.tar.gz.001`–`.010`; `V8-456-prove-patch.tar.gz`. L'indice contiene gli hash e la modalità di ricostruzione. |
| 549 carte/effetti, prove | `V8-549-integrazione-privata.zip`, `V8-549-matrice-1098.json`, `V8-549-Madri-impatti-cumulativo.zip`, `Robot-Attack-V8-giocabile.zip`, `Robot-Attack-V8-contatti-finali.zip`, `strategie-v8-finale-patch-cumulativa.tar.gz`, `Counter-V8-integrazione-finale.tar.gz`. |
| Madri | `V8-Madri-delta-privato.zip`, `V8-Madri-48-prove.zip`, `Madri-impatti-prove-finali.zip`, `mother-silhouette-audit-20261207.tar.gz`; confronto fronte/retro e modello effettivo. |
| Pre-boss e fronti ufficiali | `V8-30-preboss-privata.zip`, `V8-30-fronti-ufficiali.zip`. |
| Fusioni | `V8-Fusione-universale-delta.zip` (precedente regola della lista, da non confondere con la regola finale); archivio delle 91 fusioni artistiche e precedenti 91 modelli da recuperare. |
| Robot Attack revisione 9 dicembre | `Robot_Attack_32_Revisione_Grafica.zip`: 32 immagini originali e 32 fronti, dieci famiglie, manifest con hash. Pacchetto successivo verificato: Robot_Attack_32_HD_Overlay_64_medaglioni_OK.zip. Integrato nel main il 10 dicembre; manifest ufficiale in docs. |
| Hangar, Shop, Album e progressione | `hangar-prototype-source.zip`, `shop-scene-qa-v8.tar.gz`, `album-mazzi-V8-audit.tar.gz`, moduli `src/overhaul/progression*.js` e scene del candidato. |
| Quattro carte finali | `Decisioni-quattro-Madri-Leggendarie.md`, `Decisioni-quattro-Madri-source.tar.gz` e immagini di prova. |

### Checkpoint recupero del mondo aggiornato (9 dicembre)

- Il sito [Villaggio dei Dodici Sentieri, visita libera](https://dodici-sentieri-visita-libera.blushroadrunner2.chatgpt.site) è una pubblicazione precedente, aggiornata il 7 dicembre alle 14:35 UTC. La sottopagina /first-world/ contiene la prima prova della città 2475 e /secret-first/ le prime due abilità. Non è la build più recente chiesta dall'autore.
- Dopo quell'ora sono state lavorate le tredici aree, i percorsi con anello esterno e raccordi interni, il passaggio fisico fra città e Crypta e la sequenza delle dodici abilità. I rapporti della sera del 7 dicembre descrivono 189 tracciati tecnici verificati nelle 13 aree, una prova continua delle dodici abilità, 24 indizi nelle 12 sale e due finali con ritorno fisico e conservazione dei progressi; sono risultati riportati dai collaudi di allora, da ricontrollare nella build recuperata.
- L'ordine dei livelli di recupero è documentato in `game2475-ordered-recovery-manifest-v3.json` (versione 3, 7 dicembre, staging). Il core V8-light è successivo a quel manifest; applicare l'ultima versione sorgente preservando le risorse e gli aggiornamenti regionali più recenti come indicato. Altri riferimenti: `shell-2475-campaign-complete-proof-2025.tar.gz` (incontro e rientro), `common-campaign-models-2475-2020.tar.gz`, `root-2475-late-sources.tar.gz`, `crypt2475-v9-source.tar.gz`. La versione più recente non risulta pubblicata; non inviare il vecchio sito presentandolo come nuovo.
- Nuove immagini Madri (9 dicembre): `Madri_8_anteprime_revisionate.zip` contiene 8 illustrazioni, basi e fronti di anteprima con dati originali C02/R01/L04. Non contiene nuovi modelli 3D. Le viste fronte/retro e il collaudo sono aperti.

## 5. Piano di recupero e chiusura

1. Ricostruire la versione candidata cumulativa, acquisendo tutti i sorgenti, archivi e risorse autentiche necessari. Ogni delta va inventariato con base, data, file modificati e dipendenze. I file già disponibili vanno recuperati, non rigenerati.
2. Confrontare il main con il candidato V8 e con gli archivi successivi, individuando nuovi file, modifiche, conflitti, materiale duplicato e risorse mancanti. Tenere il lavoro grafico approvato, i riferimenti di ID e la localizzazione.
3. Completare le revisioni concordate delle 32 Robot Attack, la regola delle 91 Fusioni, la Madre iniziale e le macchine pre-boss. Eventuali ridisegni delle Madri attendono conferma.
4. Consolidare in una versione verificabile le 12 regioni, i collegamenti, i 72 edifici, gli interni, NPC, arene, Crypta e villaggio nascosto. Correggere le incompatibilità, non ridurre il mondo.
5. Chiudere i punti 7–13 con meccanica e grafica coerenti, poi audit di effetti e partite intere, bilanciamento, traduzioni e prestazioni.
6. Integrare nel ramo ufficiale solo componenti verificati; usare commit circoscritti e conservare cronologia e asset originali fino al collaudo. Non dichiarare che il main è aggiornato se si dispone soltanto di un archivio o di un URL di prova.
7. Collaudo finale completo del gioco e su smartphone; solo dopo preparazione pubblicazione Play Store.

**Regola di manutenzione di questo documento:** aggiornare lo stato di ciascun blocco alla conclusione verificata della fase, con commit o riferimento all'archivio e prova concreta; distinguere approvato, prodotto, integrato, collaudato. Non cancellare la precedente scaletta né alterare i requisiti senza esplicita decisione dell'autore.
