# Registro bilanciamenti — economia e progressione

**Avviato il 29 dicembre 2026.** Registro di lavoro per le decisioni del giocatore/autore di Eclissi Stellare. Questo documento raccoglie costi, tempi, sblocchi, limiti e proposte; non modifica il gioco.

## Regola operativa

- **Confermato**: decisione approvata dall'autore, pronta per l'integrazione quando richiesta.
- **Proposto**: valore o regola in discussione; non applicare finché non confermato.
- **Da definire**: nessun valore deciso.
- **Integrazione**: mantenere separata dalla decisione. Aggiornare lo stato a «inserito» solo dopo modifica, verifica e pubblicazione richieste dall'autore.
- Non introdurre automaticamente costi, spese, blocchi o variazioni del catalogo mentre si discute il bilanciamento.

## 1. Capienza dei crediti normali — confermato

| Condizione | Capienza |
| --- | ---: |
| Inizio partita | 20.000 |
| Ogni boss degli elementi sconfitto per la prima volta | +5.000 |
| Dopo 10 boss | 70.000 (20.000 + 10 × 5.000) |

La capienza non deve obbligare il giocatore a salire di livello generale. L'aumento è legato alla progressione dei boss. Stato implementazione: da verificare/inserire su richiesta esplicita.

## 2. Shop Home, livelli e sblocchi — costi confermati il 1° gennaio 2027, NON applicare ancora

Criterio confermato dall'autore alle 22:17: costo di ciascun miglioramento pari al 60% della capienza massima disponibile al relativo traguardo della campagna (sei vittorie PvP standard). Sostituisce la vecchia proposta 20.000/25.000/30.000/35.000 del 29 dicembre.

| Livello | Condizione confermata | Costo in crediti normali |
| --- | --- | ---: |
| 1 | Ricostruzione obbligatoria all'inizio | 500 |
| 2 | Dopo il boss Fulmine | 15.000 |
| 3 | Dopo il boss Luce | 18.000 |
| 4 | Dopo il boss Metallo | 27.000 |
| 5 | Dopo il boss Fuoco | 36.000 |

Tempi dei miglioramenti, distribuzione definitiva delle rarità e contenuti del banco scambi ancora da definire; condizioni degli shop elementali separate. Nessuna implementazione senza espressa richiesta dell'autore.

## 3. Prezzi dei pacchetti — proposta, NON applicare ancora

| Tipo | Prezzo proposto |
| --- | ---: |
| Comune | 500 |
| Raro | 1.000 |
| Epico | 2.500 |
| Leggendario | 5.000 |

Da definire: prezzi dei misti, mazzi preconfezionati, carte singole, scambi, valuta e condizioni di sblocco degli shop elementali. Bilanciare i prezzi rispetto a guadagni reali in battaglia, quantità ottenute dai pacchetti, rarità e carte esclusive.

## 4. Decisioni e verifiche da completare

| Ambito | Stato |
| --- | --- |
| Guadagni dei crediti normali per vittoria, sconfitte, obiettivi e livelli | Da definire |
| Guadagni dei crediti elementali, capacità e produzione dei depositi | Da riesaminare rispetto alle regole di campagna già definite |
| Ricostruzione e miglioramento di tutti gli edifici, tempi, costi e prerequisiti | Da definire |
| Primo e secondo supporto: quando si incontrano/si ottengono e quando si equipaggiano | Proposta di progressione aggiornata nella sezione 7 |
| Hangar, miglioramenti e riparazioni di madri e supporti | Tempi e costi da bilanciare |
| Conversione Prismi-tempo e copertura crediti mancanti | Da definire |
| Prezzi e tempi evoluzione macchine per rarità, nei rispettivi elementi | Da definire |
| Sblocchi città, boss, arena e servizi | Registrare valori concordati e confrontarli con la campagna esistente |

Riferimento alla campagna già definita: [CAMPAGNA_2040_DECISIONI_2026-12-15.md](CAMPAGNA_2040_DECISIONI_2026-12-15.md) e [REGISTRO_PASSAGGI_CAMPAGNA_2040.md](REGISTRO_PASSAGGI_CAMPAGNA_2040.md). In caso di conflitto fanno fede le nuove decisioni esplicite dell'autore; mantenere distinta la situazione attuale dalla proposta.

## 5. Registro modifiche

- 29/12/2026: registrata la capienza confermata (20.000 + 5.000 per boss); salvata separatamente la proposta livelli shop e prezzi. Nessuna modifica al gioco.

## 6. Stato rilevato dei supporti — 29 dicembre (non è una decisione nuova)

- Il percorso a dieci guardiani registra l'accesso all'acquisto del supporto associato al boss: Fulmine → Velo Risanestro (Comune), Luce → Eclisse Sacrificale (Leggendaria, disponibilità subordinata alla rarità). Non è un premio automatico al giocatore; la nuova interfaccia shop va verificata/collegata per l'acquisto effettivo.
- Hangar livello 2: primo slot supporto; Hangar livello 3: secondo slot supporto.
- Incoerenza attuale: il calcolo dei supporti avversari usa ancora l'ordine storico a settori, mentre la mappa segue il nuovo ordine dei boss. Il primo sfidante Luce può già avere due supporti, prima della prevista progressione graduale. Da stabilire regola definitiva per i supporti avversari e il loro incontro, acquisto e uso da parte del giocatore.
- Il collaudo con dotazione preimpostata non prova da solo i tempi effettivi di acquisizione nella campagna normale.

Riferimenti tecnici: src/shipCampaignRewards.js, src/fleetNext/supportShop.js, src/fleetNext/supportCampaign.js, src/OfficialFleetBattle3D.jsx, src/overhaul/villageProgression.js. Solo verifica: nessun parametro modificato.


## 7. Sblocco dei supporti — proposta dell’autore, 29 dicembre (non ancora implementata)

| Momento | Nuova possibilità | Capienza crediti normali |
| --- | --- | ---: |
| Dopo la sconfitta del boss Luce (2°) | Primo supporto | 30.000 |
| Dopo la sconfitta del boss Ombra (4°) | Secondo supporto | 40.000 |

Calcolo secondo la capienza confermata: 20.000 iniziali + 5.000 per ogni boss effettivamente sconfitto. Da definire: costo e modalità di acquisizione del supporto, durata dei miglioramenti Hangar (costi confermati nella sezione 9), distribuzione progressiva di supporti avversari. I precedenti sblocchi a settore 20/60 sono da confrontare e sostituire solo quando l’autore autorizzerà i nuovi parametri. Nessuna modifica alle statistiche di battaglia.

## 8. Chiavi della condivisione — criterio confermato, 29 dicembre

Ogni baule delle sale della condivisione richiede 10 chiavi. Le chiavi sono una risorsa dell’inventario. Al lancio saranno guadagnate condividendo il link promozionale del gioco; quantità e verifica server da definire. Nel collaudo la disponibilità è illimitata, senza simulare condivisioni reali, ma vengono registrate le aperture una sola volta.

## 9. Hangar — sblocchi e costi confermati dall’autore, 29 dicembre

| Livello | Condizione | Capienza disponibile | Costo in crediti normali |
| --- | --- | ---: | ---: |
| 2 | Sconfitta del boss Luce (2°) | 30.000 | 24.000 (80%) |
| 3 | Sconfitta del boss Ombra (4°) | 40.000 | 32.000 (80%) |

Il livello 2 abilita il primo supporto; il livello 3 abilita il secondo. Tempi di costruzione e costi d’acquisto dei supporti da definire. Decisioni registrate soltanto: non applicare al gioco fino all’autorizzazione di integrazione.

## 10. Arena Home — piano precedente (superato in parte il 1° gennaio alle 22:37)

**Aggiornamento:** la progressione della modalità PvP legata ai boss è sostituita dal nuovo sistema di 10 leghe accessibile dal livello 1 (sezione 18). Le modalità precedenti sono sostituite dalle attività PvE della sezione 19. Alle 23:52 l'autore ha ribadito che i costi dell'Arena Home erano già decisi: mantenere 12.500, 17.500 e 30.000 crediti fissi per L2, L3 e L4; non riproporre nuovi prezzi. I prerequisiti dei nuovi livelli PvE vanno allineati alle decisioni di campagna, non limitano mai l'accesso al PvP.

| Livello | Modalità sbloccate | Momento | Capienza | Costo |
| --- | --- | --- | ---: | ---: |
| 1 | PvP normale | Inizio | 20.000 | 0 |
| 2 | Sfide a puntata | Dopo Fulmine | 25.000 | 12.500 |
| 3 | PvP Arene + Sfida del Giorno | Dopo Acqua | 35.000 | 17.500 |
| 4 | PvP Elite | Dopo Fuoco (8°), se tutte le meccaniche sono già state introdotte | 60.000 | 30.000 |

Proposta del 29 dicembre: alternare le modalità Arena ai nuovi supporti; i tempi sono da definire con l’autore. Il codice attuale contiene requisiti provvisori di livello giocatore 5, 10 e 18; non sono ora i requisiti definitivi. Nessun parametro applicato.

**Decisione confermata dall’autore:** tutti gli sblocchi Arena dipendono dalla campagna (boss sconfitti), non dal livello del giocatore. Il PvP normale del livello 1 è reale, disponibile dall'inizio e rappresenta una fonte di crediti normali. Integrazione multiplayer subordinata al futuro server; ricompense e costi da bilanciare. Le assegnazioni nella tabella sono confermate insieme al costo percentuale; mantenere il requisito di apprendimento per Elite.

**Criterio Elite confermato dall’autore:** disponibile soltanto quando il giocatore ha appreso tutte le meccaniche. Proposta aggiornata: dopo Fuoco (8°), subordinata all'introduzione effettiva di supporti, rarità e fusioni nella campagna. Non fissare lo sblocco a un livello XP; il costo è il 50% della capienza al momento dello sblocco, come confermato alle 22:49.

**Costi Arena confermati:** 50% della capienza dei crediti al relativo traguardo della campagna (12.500, 17.500, 30.000). Non è il 50% del saldo effettivamente posseduto. Tempi da definire, nessuna modifica al gioco fino all’autorizzazione di integrazione.

## 11. Avvio della campagna — ricostruzione Hangar confermata

Al primo avvio, Hangar distrutto. Il giocatore deve ricostruirlo con 500 crediti normali e 10 secondi di lavoro; alla conclusione ottiene la prima macchina madre. Tutorial del tecnico per il primo utilizzo. Da definire: saldo iniziale (deve consentire la ricostruzione) e mazzo iniziale ufficiale, senza anticipare tutte le carte. Registrato il 29 dicembre alle 22:53, non ancora da implementare.

## 12. Primo avvio Home — tutorial guidato e obbligatorio (confermato)

Shop, Hangar, Arena e Monitor partono distrutti. Ordine stabilito: 1) ricostruzione Shop e scelta del primo mazzo, 2) ricostruzione Hangar per 500 crediti / 10 secondi e prima macchina madre, 3) ricostruzione Arena, allenamento guidato e primi crediti guadagnati, 4) ricostruzione Monitor e apprendimento obiettivi (collocazione dopo Arena proposta). Ogni prima azione è obbligatoria e guidata in scena. Restano da definire crediti iniziali, costi e tempi di Shop/Arena/Monitor, mazzi iniziali, prima battaglia e ricompense. Non introdurre i parametri nel gioco finché l'autore non richiede l'integrazione.

**Costi e tempi iniziali confermati:** tutti e quattro gli edifici (Shop, Hangar, Arena, Monitor) richiedono 500 crediti normali e 10 secondi ciascuno; totale 2.000 crediti e 40 secondi. Proposta non confermata: saldo iniziale 1.500 crediti per i primi tre edifici, primi 500 guadagnati nella battaglia guidata per ricostruire il Monitor. Da decidere saldo e ricompensa effettivi. Non ancora implementato.

## 13. Biblioteca e Cripta nella Home iniziale — proposta

Biblioteca già integra e accessibile, con guida dopo la scelta del primo mazzo per far scoprire la collezione e le carte mancanti. Cripta già edificata, antica e sigillata: custode esterna dice soltanto che servono tutte e dieci le gemme; nessun indizio sulla porta nascosta. Le due strutture non richiederebbero altra ricostruzione obbligatoria all'inizio. Questa è una proposta da confermare; resta confermato il criterio preesistente delle 10 gemme per l'accesso alla Cripta.


## 14. Criteri di ricostruzione e miglioramento — registro da utilizzare per l'integrazione

L'autore chiede di conservare, oltre ai costi, **tutti i prerequisiti** per ciascun edificio e livello. Per ogni riga annotare: città/edificio, livello a cui si accede, prerequisito di campagna, eventuale funzione/azione precedente, valuta e costo, durata, nuova funzione/ricompensa sbloccata e stato (confermato/proposto/da definire). Non trasformare una proposta in regola attiva prima della conferma. La ricostruzione e il successivo miglioramento sono due azioni diverse.

### Home

| Edificio / livello | Prerequisito | Costo / tempo | Sblocca | Stato |
| --- | --- | --- | --- | --- |
| Shop 1, ricostruzione | Primo avvio, prima azione obbligatoria guidata | 500 crediti / 10 s | Scelta del primo mazzo | Confermato |
| Hangar 1, ricostruzione | Completata la scelta del primo mazzo | 500 crediti / 10 s | Prima macchina madre, guida del tecnico | Confermato |
| Arena 1, ricostruzione | Completato Hangar 1 e prima macchina madre ottenuta | 500 crediti / 10 s | Allenamento iniziale e tutto il PvP a 10 leghe, classifica inclusa, quando il server è disponibile | Nuovo criterio confermato dall'autore, vedi sezione 18 |
| Monitor, ricostruzione | Dopo Arena e primo apprendimento del duello (ordine finale del Monitor da confermare) | 500 crediti / 10 s | Obiettivi e, quando le modalità PvP saranno sbloccate, relative classifiche | Costo confermato; posizione tutorial proposta |
| Hangar 2 | Boss Luce sconfitto, Hangar 1 ricostruito | 24.000 crediti / 1 giorno | Primo slot supporto | Confermato |
| Hangar 3 | Boss Ombra sconfitto, Hangar 2 completato | 32.000 crediti / 2 giorni | Secondo slot supporto | Confermato |
| Arena 2 | Arena 1 completata, altri prerequisiti da definire | 12.500 crediti / 1 giorno | Sala tattica (allenamento su mazzi e macchine contro IA configurabile) | Funzione e tempo confermati |
| Arena 3 | Arena 2 completata, altri prerequisiti da definire | 17.500 crediti / 2 giorni | Sfide giornaliere contro IA con obiettivi e ricompense variabili | Funzione e tempo confermati |
| Arena 4 | Arena 3 completata, altri prerequisiti da definire | 30.000 crediti / 4 giorni | Prove speciali settimanali contro IA, regole particolari e premi maggiori | Funzione e tempo confermati |
| Shop 2–5 | Boss specifici indicati nella sezione 2 e livello precedente completato | 15.000 / 18.000 / 27.000 / 36.000 crediti; 1 / 2 / 4 / 8 giorni | Banco scambi e rarità secondo sequenza da definire definitivamente | Costi e tempi confermati, non applicare |
| Biblioteca | Proposta: accessibile dopo scelta del primo mazzo, già integra; singoli album sbloccati inserendo le conoscenze donate dai collezionisti | Nessun prezzo per le conoscenze; costo edificio da confermare | Scoperta progressiva delle categorie di carte | Meccanica album confermata; accesso iniziale e collocazioni da definire |
| Cripta | Porta accessibile solo con 10 gemme; ordine 1–10 delle macchine determinato da indizi | Costi/tempi di eventuali interventi da definire | Porta nascosta dopo sequenza corretta | Requisito gemme e sequenza confermati |

### Città degli elementi

- Accesso ordinario agli edifici solo dopo ricostruzione completata; annullamento, risorse insufficienti senza conferma o lavori in corso non sbloccano l'ingresso. La sfida al boss è separata dall'ingresso ordinario nell'Arena in rovina; dopo la vittoria, ricostruire l'Arena per sbloccare le sfide locali.
- Città successiva: si sblocca dopo la sconfitta effettiva del boss precedente; non legare alla sola crescita del livello XP.
- Per gli shop elementali: registrare i prerequisiti di ogni rarità e miglioramento, valuta dell'elemento e detail strutturale aggiunto per ogni livello. Calendario, costi e tempi specifici ancora da definire.
- Per centrali e officine: prezzi, tempi, capienza, produzione, rarità/macchine ammesse e prerequisiti locali da definire singolarmente. Non introdurre automaticamente nuovi valori dalla discussione.
- Usare il criterio già stabilito dei miglioramenti sequenziali e dell'effetto visivo comune. Conservare il preventivo; se mancano risorse, la conversione in Prismi richiede conferma esplicita, senza spesa se annullata.

Questa tabella è una registrazione di design, non un'implementazione automatica. Aggiornare le righe man mano che l'autore decide nuovi criteri.

## 15. Guadagni dei crediti normali — criterio storico del 1° gennaio, NON applicare ancora

**Aggiornamento delle 22:37:** il guadagno PvP seguirà la lega del giocatore anziché i boss o la capienza del deposito (vedi sezione 18). La tabella del 10% è mantenuta solo come storico e non va implementata per il PvP. Rimane confermata la capienza determinata dalla campagna; da rivalutare il numero di vittorie necessario a riempirla nei diversi incroci tra lega e campagna.

**Obiettivo indicato dall'autore:** con un deposito iniziale di 20.000 crediti, dieci duelli vinti devono permettere di riempirlo partendo da zero. Anche a fine campagna, con capienza 70.000, mantenere il ritmo di 10–15 vittorie. Le sfide ai personaggi e ai boss danno il pieno guadagno una volta sola; il PvP diventa una fonte continuativa di crediti.

**Criterio proposto e discusso:** premio proporzionale alla capienza massima attuale (non al saldo posseduto o al livello XP). La vittoria PvP normale vale il 10% della capienza: 2.000 iniziali, +500 per ciascun primo boss sconfitto, fino a 7.000 dopo dieci boss. Sempre dieci vittorie per riempire il deposito da zero.

| Boss sconfitti | Capienza | Premio PvP normale proposto |
| ---: | ---: | ---: |
| 0 | 20.000 | 2.000 |
| 1 | 25.000 | 2.500 |
| 2 | 30.000 | 3.000 |
| 3 | 35.000 | 3.500 |
| 4 | 40.000 | 4.000 |
| 5 | 45.000 | 4.500 |
| 6 | 50.000 | 5.000 |
| 7 | 55.000 | 5.500 |
| 8 | 60.000 | 6.000 |
| 9 | 65.000 | 6.500 |
| 10 | 70.000 | 7.000 |

Proposta separata, non confermata: premi normali delle sfide IA ripetibili facile 7%, media 8,5%, difficile 10% della capacità; 15, 12 e 10 vittorie circa. Da definire se e come queste percentuali si collegano ai crediti elementali nelle arene locali, ai premi campagna alla prima vittoria, alla ripetizione per stelle, agli importi del boss, alle sconfitte, alle altre modalità e alla prevenzione degli abusi nel PvP reale. Nessuna modifica runtime: attendere decisioni definitive e richiesta di integrazione.

**Aggiornamento dell'autore alle 22:16 del 1° gennaio:** approvato il criterio uniforme del premio base di vittoria (10% della capienza) per tutte le modalità PvP, comprese normale, classificate ed Elite. Le ricompense competitive specifiche e le classifiche sono separate; importi ulteriori da definire. Non applicare ancora il criterio al gioco.

## 16. Ulteriore bilanciamento Home — proposte, da confermare

- Saldo iniziale proposto: 1.500 crediti per tre ricostruzioni obbligatorie da 500 (Shop, Hangar, Arena); prima vittoria guidata 2.000 crediti; Monitor altre 500, restano 1.500. Non ancora confermato esplicitamente; verificare disponibilità della prima sfida IA prima di collegare il PvP reale.
- 1 gennaio ore 22:17: l'autore ha confermato il criterio per lo Shop, 60% della capienza al traguardo (sei vittorie), che sostituisce la vecchia proposta. Vedi sezione 2.

| Livello Shop Home | Dopo il boss | Capienza | Costo confermato (60%) |
| --- | --- | ---: | ---: |
| 2 | Fulmine | 25.000 | 15.000 |
| 3 | Luce | 30.000 | 18.000 |
| 4 | Metallo | 45.000 | 27.000 |
| 5 | Fuoco | 60.000 | 36.000 |

- L'autore vuole decidere i costi ora; i tempi dei miglioramenti verranno stabiliti in un secondo momento. Manteniamo i dieci secondi già confermati delle ricostruzioni iniziali.
- Biblioteca: proposta già integra e gratuita, accessibile appena completata la scelta del primo mazzo, senza miglioramenti. Cripta con accesso per le 10 gemme rimane separata.


## 17. Biblioteca — scoperta degli album attraverso i collezionisti (1° gennaio, 22:24)

**Criterio confermato dall'autore:** sostituire l'idea delle chiavi degli album con personaggi collezionisti incontrati durante la campagna. Ognuno condivide la conoscenza di una categoria di carte. Esempio di dialogo stabilito dall'autore: «Questa è la mia conoscenza delle carte Robot Attack. Inseriscila nella Biblioteca per conoscerle tutte.» La stessa meccanica vale per le altre categorie di album.

Il giocatore porta la conoscenza ricevuta in Biblioteca e la inserisce per aprire definitivamente il rispettivo album. Il catalogo permette di conoscere anche le carte non possedute, ma non le assegna al giocatore. La scoperta degli album è distinta dal possesso e dall'utilizzo delle carte, e dalle chiavi della condivisione dei bauli. Da definire: esatta distribuzione dei collezionisti fra le città e i traguardi, rappresentazione dell'oggetto/conoscenza e presentazione degli album prima dello sblocco. Non implementare ancora; registrazione di design per la futura integrazione.


## 18. Arena Home e PvP a leghe — nuova direzione dell'autore, 1° gennaio 2027, ore 22:37

- La ricostruzione dell'Arena al livello 1 sblocca tutto il PvP competitivo, compresa la classifica; non occorre salire di livello edificio o sconfiggere boss per parteciparvi.
- 10 leghe in totale, con progressione di classifica mediante sfide contro giocatori reali. I primi 10 del gruppo accedono alla lega successiva; la decima è la Lega Elite. I primi tre di Elite vincono anche Prismi.
- Il premio in crediti normali di una vittoria PvP dipende dalla lega raggiunta e non dal numero di boss sconfitti. La capienza normale resta 20.000 iniziali + 5.000 per boss; la nuova tabella dei premi per lega e la verifica dell'obiettivo di 10–15 vittorie sono da decidere.
- Periodicità giornaliera o settimanale e dimensione del gruppo da stabilire; proposta non ancora confermata: cicli settimanali con gruppi da 50 giocatori. Da definire punteggio, spareggi, retrocessioni, premi esatti in Prismi, matchmaking, disconnessioni/abusi. Funzioni dei livelli Arena 2–4 decise successivamente, vedi sezione 19. La promozione deve dipendere dal PvP, non dalla campagna.

Registrazione di design, non implementazione: attendere la definizione completa e l'autorizzazione dell'autore. La vecchia progressione PvP per boss/Elite al livello 4 e il guadagno base PvP del 10% di capienza sono superati per questa nuova direzione.


## 19. Arena Home: miglioramenti PvE e tempi degli edifici — confermati il 1° gennaio, ore 22:45

Il livello 1 dell'Arena consente subito l'intero PvP e le 10 leghe, dopo la ricostruzione iniziale. I miglioramenti non limitano la partecipazione alla classifica. L'autore approva:

| Livello Arena | Nuova funzione | Durata miglioramento |
| --- | --- | --- |
| 2 | Sala tattica: provare mazzi e macchine contro avversari IA configurabili, senza modificare la classifica PvP | 1 giorno |
| 3 | Sfide giornaliere contro IA con obiettivi e ricompense variabili | 2 giorni |
| 4 | Prove speciali settimanali contro IA con regole particolari e premi maggiori | 4 giorni |

**Tempi confermati per la Home:** criterio di raddoppio dei tempi dopo il livello 1, uguale per Arena, Hangar e Shop. Hangar L2 1 giorno e L3 2 giorni; Shop L2 1 giorno, L3 2 giorni, L4 4 giorni, L5 8 giorni (raddoppio). Arena L2 1 giorno, L3 2 giorni, L4 4 giorni. Le funzioni del livello 1 sono disponibili appena completata la ricostruzione iniziale già stabilita a 500 crediti / 10 secondi. I tempi brevi proposti in precedenza per le modalità PvP non si applicano.

Proposta da confermare: durante ogni miglioramento mantenere accessibili le funzioni già sbloccate. Da definire i dettagli e i premi delle nuove prove PvE, le condizioni di sblocco dei miglioramenti Arena dopo il cambio delle funzioni. L'autore alle 23:52 ribadisce il mantenimento dei costi Arena già decisi (12.500 / 17.500 / 30.000). I costi precedentemente confermati dello Shop e dell'Hangar restano invariati. Solo registro, nessuna implementazione.


## 20. Villaggi elementali — ricostruzione delle centrali (1° gennaio, 22:50)

**Confermato dall'autore:** la ricostruzione iniziale della centrale di ciascuna delle dieci città usa esclusivamente crediti normali, non crediti dell'elemento. La centrale avvia la produzione della valuta locale, distinta dai crediti normali. **Correzione dell'autore alle 22:53:** la prima centrale (Fulmine) costa 5.000 crediti normali e richiede 12 ore. Per ciascuna centrale successiva il costo segue la progressione, originariamente calcolato intorno a un quarto della capienza prevista. **Alle 23:04 l'autore richiede prezzi fissi per città:** utilizzare esclusivamente gli importi della sezione 22, senza ricalcolarli in base alla capienza effettiva del giocatore. Alle 22:54 l'autore ha confermato **12 ore per la ricostruzione di tutte e dieci le centrali**, indipendentemente dalla città e dal costo. Eventuali arrotondamenti dei costi da definire. Le precedenti proposte di 2.000 e di 20.000 uniformi sono superate. Prezzi, valuta e capienza dei miglioramenti interni dei depositi decisi successivamente nella sezione 21. Costi degli altri edifici e produzione dei depositi da decidere separatamente.

Non applicare ancora al gioco.


## 21. Centrali — depositi interni e miglioramenti (1° gennaio, 22:56–22:59)

**Confermato dall'autore:** aggiungere ciascuno dei depositi successivi richiede entrambe le valute: crediti normali e risorsa del proprio elemento. Il primo deposito ha capienza 100; ciascun nuovo deposito incrementa di 100 la capienza totale della rispettiva risorsa. **Precisazione dell'autore alle 23:01:** questo stesso schema di costi e tempi va applicato a entrambe le serie di depositi di ogni centrale, quella dei crediti elementali e quella dell'energia elementale. Per ciascuna serie si impiegano i crediti normali più la risorsa locale corrispondente al deposito (crediti elementali oppure energia elementale). Il costo elementale è pari al 25% della capienza precedente; i costi normali stabiliti per Fulmine sono 5.000, 10.000 e 15.000. **Precisazione alle 23:03:** applicare capienze, costi elementali, tempi e tecnico unico a tutte le centrali; i costi in crediti normali variano con la progressione. **Alle 23:04 l'autore conferma il criterio di progressione ma richiede importi fissi, non percentuali runtime.** La tabella completa dei prezzi fissi per città è nella sezione 22; i valori sotto sono il riferimento Fulmine.

| Deposito nuovo (ciascuna serie) | Capienza della rispettiva risorsa prima → dopo | Crediti normali (Fulmine) | Crediti o energia dell'elemento | Durata |
| --- | --- | ---: | ---: | --- |
| 2 | 100 → 200 | 5.000 | 25 | 1 giorno |
| 3 | 200 → 300 | 10.000 | 50 | 2 giorni |
| 4 | 300 → 400 | 15.000 | 75 | 4 giorni |

Ogni miglioramento richiede il deposito precedente già completato. **Decisione dell'autore alle 23:02:** un solo personaggio/tecnico per centrale, condiviso fra depositi crediti e depositi energia. Un solo miglioramento in corso per centrale in totale: mentre il tecnico lavora su un deposito non si può avviarne un altro nell'altra serie. Centrali di città differenti indipendenti (criterio locale). I prezzi di entrambi i tipi di risorsa sono quelli indicati dall'autore; non confondere il costo normali 5.000/10.000/15.000 con il costo ricostruzione delle centrali (sezione 20). Produzione oraria, guadagni da duelli e ulteriori prerequisiti da verificare/definire. Non applicare ancora.


## 22. Centrali elementali — prezzi fissi per città (1° gennaio, 23:04)

L'autore chiede esplicitamente valori fissi, non percentuali ricalcolate in gioco. Gli importi della tabella sono stati approvati alle 23:05. Calcolati rispetto alla capienza prevista all'ingresso nella città lungo il percorso canonico; il giocatore può visitarne altre prima ma ciò non cambia il prezzo e non introduce blocchi sulla mappa. Per ogni città si applica ai depositi di crediti elementali e ai depositi di energia elementale la stessa riga.

| Città | Capienza di riferimento (solo riferimento di design) | Ricostruzione centrale (12 h) | Deposito 2 (1 g) | Deposito 3 (2 g) | Deposito 4 (4 g) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Fulmine | 20.000 | 5.000 | 5.000 | 10.000 | 15.000 |
| Luce | 25.000 | 6.250 | 6.250 | 12.500 | 18.750 |
| Acqua | 30.000 | 7.500 | 7.500 | 15.000 | 22.500 |
| Ombra | 35.000 | 8.750 | 8.750 | 17.500 | 26.250 |
| Metallo | 40.000 | 10.000 | 10.000 | 20.000 | 30.000 |
| Ghiaccio | 45.000 | 11.250 | 11.250 | 22.500 | 33.750 |
| Vento | 50.000 | 12.500 | 12.500 | 25.000 | 37.500 |
| Fuoco | 55.000 | 13.750 | 13.750 | 27.500 | 41.250 |
| Terra | 60.000 | 15.000 | 15.000 | 30.000 | 45.000 |
| Gravità | 65.000 | 16.250 | 16.250 | 32.500 | 48.750 |

Gli importi sono in crediti normali. La ricostruzione richiede soltanto crediti normali; ai depositi 2, 3 e 4 si aggiungono rispettivamente 25, 50, 75 della risorsa propria del deposito. Rimangono capienza +100 per deposito, entrambe le categorie, un tecnico e un solo miglioramento in corso per centrale. Tempi identici in tutte le città. Nessun parametro è stato applicato al gioco.


## 23. Edifici dei custodi — ricostruzione (1° gennaio, 23:07–23:09)

**Correzione dell'autore alle 23:10:** costo di ricostruzione composto da **25 crediti del proprio elemento + crediti normali fissi della città (colonna Deposito 2 della sezione 22)**, calcolati come riferimento di progettazione al 25% della capienza prevista, non percentuale dinamica. Quindi Fulmine 5.000, Luce 6.250, Acqua 7.500, Ombra 8.750, Metallo 10.000, Ghiaccio 11.250, Vento 12.500, Fuoco 13.750, Terra 15.000, Gravità 16.250, sempre più 25 crediti del rispettivo elemento. Tempo uniforme 1 giorno. Nessuna energia richiesta. La proposta precedente di soli crediti elementali è superata. È una tappa obbligatoria di campagna, pertanto l'autore vuole mantenere un tempo significativo ma non eccessivo. Il costo è un quarto della capacità del primo deposito dei crediti elementali. Accesso dopo completamento della ricostruzione; eventuali ulteriori criteri di campagna da definire. Non modificare ancora il gioco.


## 24. Shop dei villaggi elementali — livelli e prerequisiti (1° gennaio, 23:11–23:13)

**Progressione confermata dall'autore:** quattro livelli, sblocchi di rarità in base ai traguardi della campagna e al completamento del livello precedente; non serve migliorare preventivamente lo Shop Home. Le carte vendute appartengono all'elemento della città.

| Livello | Prerequisito | Rarità sbloccata | Costi confermati il 1° gennaio alle 23:14 |
| --- | --- | --- | --- |
| 1 | Ricostruzione dello Shop locale | Comune | 25 crediti elementali + importo fisso normale della ricostruzione/Deposito 2, tabella sezione 22 |
| 2 | L1 completato e boss Luce sconfitto | Rara | 50 crediti elementali + importo fisso normale Deposito 2 |
| 3 | L2 completato e boss Metallo sconfitto | Epica | 125 crediti elementali + importo fisso normale Deposito 3 |
| 4 | L3 completato, boss Fuoco e boss della città dello Shop sconfitti | Leggendaria | 250 crediti elementali + importo fisso normale Deposito 4 |

I costi confermati di L3 e L4 richiedono rispettivamente almeno 200 e 300 di capacità dei crediti elementali. Esempio Fulmine: costi normali 5.000 / 5.000 / 10.000 / 15.000, oltre ai crediti elementali sopra; per le altre città utilizzare l'importo fisso corrispondente della tabella precedente. Ogni miglioramento aggiunge un dettaglio strutturale visibile allo Shop. Durate, costi dei pacchetti e prezzi singole/mazzi da definire; non applicare al gioco.


## 25. Prerequisiti dei depositi — decisione confermata il 1° gennaio alle 23:17

L'autore respinge la proposta di subordinare i depositi alla sconfitta di custodi o boss. **Tutti i miglioramenti dei depositi sono disponibili fin dalla ricostruzione della centrale**, rispettando solo il completamento del deposito precedente della stessa serie, i costi e tempi fissi delle sezioni 21–22 e il limite di un solo tecnico/lavoro per centrale. Vale sia per crediti elementali sia per energia elementale, in tutte le dieci città. Nessun requisito di sconfitta degli sfidanti, del boss locale o di livello giocatore per i depositi; nessun blocco di navigazione mappa. Motivazione: permettere al giocatore di preparare la capienza e accumulare le risorse prima degli sblocchi di rarità dello Shop. Non applicare ancora al gioco.


## 26. Mazzi degli Shop elementali — valuta e prezzi confermati (1° gennaio, 23:18–23:19)

**Valuta confermata dall'autore:** i mazzi venduti nei villaggi si acquistano con crediti del rispettivo elemento, non crediti normali. Prezzi confermati alle 23:19: Comune 50, Raro 100, Epico 200, Leggendario 350 crediti elementali. La fascia leggendaria richiede almeno la capienza del quarto deposito (400). Proposta di design: mazzi giocabili e bilanciati per fascia di rarità, non 40 carte della stessa rarità; composizione, prezzi dei pacchetti e delle singole da definire. Non applicare ancora.


## 27. Pacchetti degli Shop elementali — vecchia proposta del 1° gennaio, 23:19 (superata)

La proposta di pacchetti separati per rarità (Comune 10, Raro 20, Epico 40, Leggendario 70) non è stata approvata ed è superata dal pacchetto unico progressivo della sezione 29. Pacchetti misti con prezzi intermedi secondo quantità e rarità garantite, composizione e prezzi esatti da definire. Gli esclusivi ottenuti durante l'esplorazione restano fuori dai pacchetti venduti negli Shop. Prezzi da confermare e validare in relazione al numero di carte effettivamente contenute; non applicare ancora.


## 28. Offerte di carte singole negli Shop — decisione del 1° gennaio, 23:22

L'autore decide di sostituire la vendita ordinaria delle singole con offerte di carte specifiche, acquistabili direttamente usando esclusivamente Prismi. Lo Shop Home offre elementi misti; gli Shop delle città offrono solo carte del rispettivo elemento. Le carte in offerta sono quelle normalmente ottenibili nei pacchetti: il giocatore può ottenere la carta con la normale apertura oppure pagarla in Prismi per averla immediatamente, vedendo la carta prima dell'acquisto. Le esclusive dell'esplorazione restano escluse. **Precisazione dell'autore alle 23:24:** 4 o 5 offerte per Shop, che si rinnovano settimanalmente e includono esclusivamente carte Epiche e Leggendarie. Proposta da confermare: 5 offerte (3 Epiche e 2 Leggendarie) visibili ma acquistabili solo a rarità sbloccata nello Shop. Prezzi in Prismi e distribuzione finale da definire. Non applicare ancora.


## 29. Pacchetto standard progressivo (1° gennaio, 23:28)

**Nuova decisione dell'autore:** il pacchetto standard contiene carte miste in base alla rarità massima già sbloccata nello Shop. Vanno mantenute cinque carte per pacchetto; quantità confermate per tutte e quattro le fasce:

| Rarità massima sbloccata | Comune | Rara | Epica | Leggendaria | Totale |
| --- | ---: | ---: | ---: | ---: | ---: |
| Comune | 5 | 0 | 0 | 0 | 5 |
| Rara | 3 | 2 | 0 | 0 | 5 |
| Epica | 1 | 2 | 2 | 0 | 5 |
| Leggendaria | 0 | 1 | 2 | 2 | 5 |

Alle 23:29 l'autore ha confermato esplicitamente l'ultima fascia da cinque carte: 1 rara, 2 epiche, 2 leggendarie. La precedente composizione a sei carte è scartata. Costi elementali stabiliti nella sezione 30; applicazione e prezzi Home da definire. Al pacchetto standard si affiancano i pacchetti mirati più costosi della sezione 30; non vendere le esclusive dell'esplorazione nei pacchetti. Nessuna modifica runtime.


## 30. Pacchetti mirati per rarità — Shop elementali (1° gennaio alle 23:32)

**Confermato dall'autore:** oltre al pacchetto standard progressivo, gli Shop dei villaggi possono vendere pacchetti mirati più costosi da cinque carte, tutte della medesima rarità. Contengono soltanto carte normalmente disponibili, appartenenti all'elemento dello Shop, senza esclusive dell'esplorazione.

| Rarità delle 5 carte | Prezzo confermato in crediti elementali |
| --- | ---: |
| Comune | 50 |
| Rara | 100 |
| Epica | 200 |
| Leggendaria | 300 |

Proposta: mostrare il mirato Comune solo dopo lo sblocco delle rare, poiché prima il pacchetto standard contiene già cinque comuni. Gli altri mirati disponibili al corrispondente traguardo di rarità. **Decisione alle 23:33:** il pacchetto progressivo costa la metà del mirato della rarità massima sbloccata, tranne la fascia Comune che rimane 50. Prezzi fissi confermati in crediti elementali: Comune 50 (5 C), Rara 50 (3 C + 2 R), Epica 100 (1 C + 2 R + 2 E), Leggendaria 150 (1 R + 2 E + 2 L). Prezzi e applicazione Home ancora da definire. Non applicare ancora.


## 31. Shop Home — carte di elementi misti (1° gennaio, 23:34–23:35)

**Confermato dall'autore:** lo Shop Home vende carte di elementi misti (non vincolate all'elemento di una città), utilizzando crediti normali per pacchetti e mazzi. Negli Shop dei villaggi si usano crediti elementali per carte dell'elemento locale. Le offerte di singole Epiche/Leggendarie si acquistano in Prismi in entrambi i tipi di Shop. Lo sblocco delle rarità resta legato al livello corrispondente; escludere sempre le carte esclusive dell'esplorazione.

Applicare la stessa composizione progressiva da cinque carte della sezione 29 e affiancare pacchetti mirati per rarità, entrambi con elementi misti. **Criterio dell'autore alle 23:39:** con la capienza finale di 70.000 crediti, il giocatore deve poter acquistare due pacchetti mirati Leggendari e uno Comune. I prezzi precedenti (500–5.000) risultano troppo convenienti e sono superati. Importi fissi confermati dall'autore alle 23:40:

| Rarità massima o mirata | Progressivo (crediti normali) | Mirato (crediti normali) |
| --- | ---: | ---: |
| Comune | 10.000 | 10.000 |
| Rara | 10.000 | 20.000 |
| Epica | 12.500 | 25.000 |
| Leggendaria | 15.000 | 30.000 |

Verifica del criterio: 30.000 + 30.000 + 10.000 = 70.000. Prezzi dei mazzi Home ancora da decidere; un primo mazzo è ottenuto nella guida iniziale. Nessuna modifica runtime.


## 32. Restanti edifici dei villaggi — confermati il 1° gennaio, 23:42

**Confermato dall'autore alle 23:42:** applicare costi e tempi della tabella a tutte e dieci le città. Costi elementali e normali distinti, importi normali fissi per città dalla tabella sezione 22 (colonne Deposito 2 e Deposito 3 secondo edificio), senza variazioni runtime:

| Edificio | Crediti normali (riferimento) | Risorsa locale | Tempo |
| --- | --- | --- | --- |
| Quattro serrature | Colonna Deposito 2 (Fulmine 5.000) | 25 crediti elementali | 1 giorno |
| Bauli e frammento | Colonna Deposito 2 (Fulmine 5.000) | 25 crediti elementali | 1 giorno |
| Officina delle macchine | Colonna Deposito 2 (Fulmine 5.000) | 25 energia elementale | 1 giorno |
| Arena locale, ricostruzione dopo il boss | Colonna Deposito 3 (Fulmine 10.000) | 50 crediti elementali | 1 giorno |

Shop locali: tempi 12 ore alla ricostruzione L1 e 1/2/4 giorni per L2/L3/L4, confermati insieme agli altri tempi alle 23:42; costi e prerequisiti Shop già approvati nella sezione 24. Non applicare ancora al gioco.


## 33. Guadagni PvP e campagna — decisioni del 1° gennaio alle 23:52

L'autore conferma che i costi dell'Arena Home e la produzione delle centrali sono già decisi e non devono essere riaperti. Recuperare e verificare i parametri produttivi precedentemente convenuti (riferimento precedente: riempimento del deposito da vuoto in quattro giorni), senza adottare nuovi valori arbitrari. Prismi e macchine saranno bilanciati separatamente in un secondo momento.

### PvP — dieci leghe
Premio base di una vittoria indipendente dai boss: Lega 1 pari al 10% della capacità iniziale (2.000); Lega 10 Elite pari al 10% della capacità finale (7.000). L'autore richiede proporzioni fra questi estremi, calcolo lineare su nove intervalli e arrotondamento alle centinaia come proposta di importi fissi:

| Lega | Crediti normali per vittoria |
| --- | ---: |
| 1 | 2.000 |
| 2 | 2.600 |
| 3 | 3.100 |
| 4 | 3.700 |
| 5 | 4.200 |
| 6 | 4.800 |
| 7 | 5.300 |
| 8 | 5.900 |
| 9 | 6.400 |
| 10 Elite | 7.000 |

Non ricalcolare i premi sulla capienza attuale del giocatore. La lega e la campagna sono progressioni separate. Rimangono da fissare gli importi per sconfitte, premi di classifica/Elite, cadenza e dimensione dei gruppi.

### Prime vittorie della campagna
Criterio dell'autore: premio fisso per ogni sfidante pre-boss e custode corrispondente al 10% della capacità prevista della città, non percentuale runtime. Boss: metà della capacità evoluta al momento previsto dopo la prima sconfitta. Tabella calcolata sui traguardi canonici:

| Città | Ogni sfidante/custode (crediti normali) | Boss (crediti normali) |
| --- | ---: | ---: |
| Fulmine | 2.000 | 12.500 |
| Luce | 2.500 | 15.000 |
| Acqua | 3.000 | 17.500 |
| Ombra | 3.500 | 20.000 |
| Metallo | 4.000 | 22.500 |
| Ghiaccio | 4.500 | 25.000 |
| Vento | 5.000 | 27.500 |
| Fuoco | 5.500 | 30.000 |
| Terra | 6.000 | 32.500 |
| Gravità | 6.500 | 35.000 |

Prima del premio boss aumentare la capienza di 5.000 (una sola volta). Oltre ai crediti il boss conferisce la macchina madre Comune associata, un pacchetto misto e Prismi. Composizione del pacchetto e quantità di Prismi da definire; non assegnare la madre alla rarità dell'avversario. Pieno premio campagna per la prima vittoria, meccanica delle eventuali ripetizioni da decidere; PvP resta fonte continuativa di crediti normali. Da definire gestione dell'eccedenza dei premi rispetto al deposito disponibile, soprattutto se la città viene affrontata fuori ordine.

### Crediti dell'elemento nelle sfide campagna — proposta da confermare
Dare 10 crediti elementali alla prima vittoria contro uno sfidante o custode locale e 50 alla prima vittoria contro il boss. Consentire accumulo anche prima della centrale ricostruita, fino a 100 (capienza del primo deposito), ma nessuna spesa elementale finché la centrale della città non è operativa. Non perdere o duplicare il premio al completamento della centrale; i crediti elementali sono distinti dall'energia. Guadagni delle sfide IA ripetibili nelle arene locali e gestione eventuale eccedenza da definire.

Solo registro: nessuna implementazione senza autorizzazione.


## 34. Valutazione delle vittorie — decisione aggiornata il 2 gennaio alle 00:30

L'autore aveva temporaneamente accantonato le tre stelle alle 23:54, ma alle 00:30 ha deciso il nuovo criterio: {0 stelle = sconfitta; 1 stella = qualsiasi vittoria con vita residua della madre inferiore al 25%; 2 stelle = vittoria con madre almeno al 25% e inferiore al 50%; 3 stelle = vittoria con madre almeno al 50%}. Usare la percentuale di HP residui della sola macchina madre rispetto ai propri HP massimi. La prima vittoria valida il completamento e assegna il premio completo definito nella sezione 33, senza requisito di raggiungere 2 o 3 stelle. Non introdurre nuovi premi, ripetizioni o blocchi basati sulle stelle senza decidere ulteriori criteri con l'autore. Non rimuovere o alterare adesso salvataggi o codice: decisione da integrare insieme alle altre quando autorizzato.


## 35. Limite dei cantieri per città — decisione del 1° gennaio alle 23:56

**Confermato dall'autore:** un solo edificio in miglioramento contemporaneamente per ciascuna città; città differenti hanno lavori indipendenti. Proposta di applicazione coerente da confermare: il medesimo slot di cantiere comprende ricostruzioni, miglioramenti e aggiunte dei depositi interni della centrale, così da impedire lavori edilizi paralleli nella stessa città. Anche Home dispone di uno slot separato. Non estendere il limite alle evoluzioni/miglioramenti delle macchine nell'officina prima di stabilire il relativo sistema. Non applicare ancora.


## 36. Simulazione dei costi e dei tempi complessivi — 1° gennaio, 23:58

Stima teorica di progettazione, non promessa sulla durata effettiva. Se lo slot di cantiere per città include ricostruzioni e depositi, la sequenza edilizia completa di una città richiede 27 giorni (centrale 0,5 + depositi crediti e energia 14 + Shop 7,5 + cinque edifici 5). Home 25 giorni più 40 secondi delle quattro ricostruzioni iniziali. Con città indipendenti e avvio di una nuova città ogni tre giorni il limite temporale illustrativo è 54 giorni (27 + 9×3), prima di considerare i tempi di approvvigionamento e gli sblocchi; non sommare automaticamente giorni di lavoro e giorni di gioco perché possono sovrapporsi.

| Voce | Crediti normali |
| --- | ---: |
| Home: 4 ricostruzioni, Shop, Hangar, Arena | 214.000 |
| Dieci città: edifici, depositi e Shop completi | 2.762.500 |
| Totale | 2.976.500 |
| Premi campagna ipotizzati (9 sfidanti unici + 1 boss per ciascuna città, importi sezione 33) | 620.000 |
| Residuo da finanziare prima di altri premi/saldi/spese | 2.356.500 |

Il costo normale per città equivale a 26 volte l'importo del Deposito 2 nella tabella fissa (Fulmine 130.000, Gravità 422.500). Fabbisogno totale per ogni città: 725 crediti elementali e 175 energie elementali. Soltanto come scenario, con ricompensa media di 4.500 crediti per vittoria PvP occorrono 524 vittorie per il residuo normale (53 giorni a 10 vittorie/giorno); a 2.000 o 7.000 per vittoria sono rispettivamente 1.179 o 337 vittorie. Le entrate da bauli e altri premi, le perdite PvP, la produzione, le spese per carte, macchine, evoluzioni e Cripta, il saldo iniziale e le tempistiche delle leghe si devono conteggiare successivamente. I numeri non introducono nuove regole di gioco.


### Stima temporale combinata del 2 gennaio, 00:00

Scenario illustrativo con una promozione ogni sette giorni, ricompense delle leghe della sezione 33, ritmi di vittorie costanti, nessuna ulteriore spesa o eccedenza perduta. Le entrate PvP crescono per lega; i cantieri si sovrappongono fra città. Calcolo esatto dei soli giorni per finanziare il residuo edilizio di 2.356.500: 92,33 giorni a 5 vittorie/giorno (arrotondato 93), 58,26 a 10 (59), 44,70 a 15 (45). Ipotesi illustrativa di affrontare/avviare una nuova città circa ogni 3–4 giorni mantenendo lavori sulle precedenti; intervalli di pianificazione (non simulazione di ogni singola ricostruzione e non durata garantita): circa 100–110 giorni con 5 vittorie/giorno, 65–80 con 10, 60–70 con 15. Il completamento degli edifici di un giocatore attivo potrebbe ricadere intorno a 2–3 mesi; da verificare poi con una simulazione reale che includa budget, sblocchi, consumi, produzione, sconfitte, promozioni non garantite, premio/capienza, macchine e collezione di carte. Non applicare come parametro del gioco.


## 37. Miglioramento delle macchine — costi e tempi confermati, 2 gennaio alle 00:06

Confermato dall'autore alle 00:06: evoluzioni sequenziali della macchina madre o del supporto presso l'officina del proprio elemento, costi in crediti normali fissi più energia elementale. Madre più costosa del supporto. Esempio Fulmine:

| Evoluzione | Madre: crediti normali + energia | Tempo Madre | Supporto: crediti normali + energia | Tempo Supporto |
| --- | --- | --- | --- | --- |
| Comune → Rara | 5.000 + 50 | 1 giorno | 2.500 + 25 | 12 ore |
| Rara → Epica | 10.000 + 150 | 2 giorni | 5.000 + 75 | 1 giorno |
| Epica → Leggendaria | 15.000 + 350 | 4 giorni | 7.500 + 175 | 2 giorni |

Per i crediti normali delle altre città usare importi fissi delle colonne Deposito 2/3/4 (sezione 22) per la madre, dimezzarli per il supporto. Energia e tempi uniformi; ultimo miglioramento madre richiederebbe la quarta capienza energia. Mantenere la macchina utilizzabile nella rarità precedente durante il lavoro. **Prerequisiti confermati dall'autore alle 00:07:** Rara dopo il boss Luce, Epica dopo il boss Metallo, Leggendaria dopo il boss Fuoco e il boss dell'elemento della macchina, sempre con rarità immediatamente precedente posseduta e officina ricostruita. Criterio di un lavoro per officina, possesso/acquisizione e compatibilità con il cantiere edilizio da decidere. Non applicare ancora.


## 38. Prismi — accelerazione e conversione (2 gennaio alle 00:19)

Criterio dell'autore per la riduzione del tempo residuo di lavori: 20 Prismi per ora; equivalente un Prisma ogni 3 minuti. Esempi: 12 ore 240, 1 giorno 480, 2 giorni 960, 4 giorni 1.920, 8 giorni 3.840. Metodo di arrotondamento al Prisma intero sul tempo residuo da confermare.

Conversione in discussione: 1 Prisma ogni 100 crediti normali mancanti. **Correzione confermata dall'autore alle 00:24:** 3 Prismi per unità mancante di credito elementale o energia elementale; le proposte precedenti di 10 e 2 sono superate. Usare soltanto per coprire la parte mancante dell'acquisto/lavoro, mostrare preventivo e richiedere conferma esplicita, senza spese in caso di annullamento; non aggirare prerequisiti di sblocco o limiti del cantiere. Guadagni Prismi, offerte singole, premi boss/Elite e prezzi definitivi di conversione da decidere. In collaudo disponibilità Prismi illimitata resta distinta da risorse normali ed elementali reali. Non applicare ancora.


Esempio storico richiesto alle 00:21, con il tasso elementale precedente di 10 (superato): Shop Fulmine L3→L4, risorse entrambe a zero. 15.000 crediti normali = 150 Prismi; 250 crediti Fulmine = 2.500 Prismi; tempo di 4 giorni = 1.920 Prismi. Totale solo risorse 2.650, totale con completamento immediato 4.570 Prismi. L1→L4 già ricostruito, coprendo tutte le risorse mancanti a ogni miglioramento e accelerando l'intero tempo, costo ipotetico 7.910 Prismi (300 per crediti normali, 4.250 per crediti Fulmine, 3.360 per 7 giorni di lavori). Esempi di verifica, non decisione definitiva dei tassi.


Esempio aggiornato alle 00:24 con la correzione a 3 Prismi per unità locale: Shop Fulmine L3→L4, tutti i crediti normali e Fulmine mancanti: 150 + 750 = 900 Prismi di risorse; 1.920 per saltare 4 giorni; totale 2.820. L1→L4 già ricostruito: 300 + 1.275 + 3.360 = 4.935 Prismi. L'eventuale monetizzazione in euro resta una discussione futura, non un'attivazione.

## 39. Pacchetti Prismi in euro — listino futuro approvato da conservare (2 gennaio alle 00:25)

| Quantità Prismi | Prezzo futuro indicativo EUR |
| ---: | ---: |
| 100 | 0,99 € |
| 550 | 4,99 € |
| 1.200 | 9,99 € |
| 2.600 | 19,99 € |
| 7.000 | 49,99 € |

**Approvato dall'autore come listino futuro da conservare alle 00:25, non da implementare ora.** Nessun acquisto in denaro reale al lancio: i Prismi si guadagnano gratuitamente giocando. Convenienza crescente per quantità acquistate quando e se l'autore richiederà la monetizzazione. Verificare in futuro tutti i criteri economici, regole store, prezzi e ricompense prima dell'eventuale implementazione commerciale.


## 40. Bauli con crediti normali — confermato il 2 gennaio alle 00:27

Premio fisso una tantum per ciascun baule esplicitamente destinato ai crediti normali, confermato pari al premio di prima vittoria di uno sfidante della città (sezione 33): Fulmine 2.000, Luce 2.500, Acqua 3.000, Ombra 3.500, Metallo 4.000, Ghiaccio 4.500, Vento 5.000, Fuoco 5.500, Terra 6.000, Gravità 6.500. Non sostituire i bauli a lettere, frammenti, pacchetti o Prismi già decisi; nessuna duplicazione del premio al ritorno nel luogo. Importi confermati; quantità/posizioni dei bauli da verificare prima dell'integrazione. Non applicare ancora.


## 41. Verifica del collegamento storico fra stelle e premi, 2 gennaio alle 00:31

Verifica in sola lettura dei sorgenti del repository (non collaudo fisico):
- `src/officialBossMotherShips.js` calcola attualmente tre obiettivi indipendenti in caso di vittoria: vittoria, tre componenti della madre integri/non scaduti e HP madre almeno 50%. Salva il miglior risultato di un singolo scontro; qualsiasi vittoria da 1–3 stelle conta fra le nove necessarie al boss.
- `src/shipCampaignRewards.js`, `src/overhaul/campaignEncounterMothers.js` e `src/shipRarityShop.js`: vittoria pre-boss a tre stelle sblocca l'acquisto singolo della macchina pre-boss (non la dona); 1–2 stelle non lo sbloccano. Il vecchio criterio `approvedSpecialChestKeys` associa le tre stelle di specifici sfidanti alle chiavi di bauli speciali; non confondere questi vecchi oggetti con le nuove chiavi della condivisione.
- `src/overhaul/villageProgression.js` e `src/overhaul/progressionBalance.js`: i crediti normali e XP della campagna dipendono da prima vittoria/ripetizione, non dal numero di stelle; il primo premio perfetto del boss conferisce valuta speciale (Prismi nel collaudo) 1/2/3 secondo l'ordine della città, totale 18 per i 10 boss, una tantum. La ricompensa base e macchina madre sono separate.
- `src/overhaul/progressionBalance.js` contiene una regola provvisoria di PvP normale con 1 stella crediti, 2 anche materiali, 3 anche minerali; non è il nuovo sistema PvP per leghe e non presume importi di base. Il vecchio percorso di valutazione non-campagna in `src/OfficialFleetBattle3D.jsx` usa inoltre salute combinata delle macchine e soglie 65%/90%, non il nuovo 25%/50% della sola madre.

**Decisione dell'autore alle 00:35:** eliminare il precedente legame fra numero di stelle e ricompense/sblocchi, mantenendo il nuovo conteggio (vittoria, almeno 25% HP madre, almeno 50%) come valutazione. Non ricollegare i premi normali, le chiavi dei bauli, l'acquisto pre-boss o i Prismi del boss al vecchio requisito delle tre stelle; stabilire separatamente eventuali nuove condizioni o funzioni delle stelle. La prima vittoria di campagna assegna il premio completo e il PvP paga in base alla lega. Non rimuovere o modificare adesso codice, salvataggi o sblocchi già ottenuti.


## 42. Stelle come bonus giornaliero — decisione del 2 gennaio, 00:38

**Confermato dall'autore:** una vittoria consegna la ricompensa massima prevista e la chiave, quando lo sfidante è il detentore designato (consegna permanente una sola volta per chiave), indipendentemente dal numero di stelle. Le stelle (nuove soglie della sezione 34) si sommano invece in un obiettivo giornaliero separato; raggiunte 10 stelle nel giorno, il giocatore ottiene un premio extra una sola volta. Il Monitor Home visualizza avanzamento 0/10, stato del bonus e ricompensa; obiettivo rinnovato ogni giorno. Premio extra (pacchetto oppure crediti), orario di azzeramento e modalità di duello valide per il conteggio (evitare abuso di ripetizioni semplici o sfide simulate) da decidere. Il premio base PvP rimane indipendente dalle stelle e legato alla lega. Non applicare ancora.


## 43. Stima indicativa dei Prismi per completamento — 2 gennaio 2027, ore 10:15

Calcolo richiesto dall'autore prima di fissare i Prismi dei bauli. **È una simulazione di design, non un nuovo prezzo, premio, drop rate o autorizzazione di implementazione.** Assunzioni: zero risorse iniziali, nessuna entrata gratuita sottratta, tutte le attese edilizie e tutte le evoluzioni saltate, 1 Prisma per 100 crediti normali mancanti (ancora in discussione), 3 Prismi per ogni unità locale mancante e 20 Prismi/ora. Arrotondamento per singola transazione all'intero superiore, solo ipotesi di calcolo. Gli sblocchi della campagna non sono acquistabili con Prismi.

| Voce | Prismi |
| --- | ---: |
| Tutti gli edifici Home + 10 città e depositi: 29.795 conversione crediti normali + 27.000 locali + 141.604 tempi | 198.399 |
| Dieci Madri da Comune a Leggendaria, inclusi tempi e risorse | 56.480 |
| Dieci Supporti da Comune a Leggendaria, inclusi tempi e risorse (scenario prudenziale; rarità iniziali/acquisto da decidere) | 28.247 |
| Dieci postazioni Cripta, 200 crediti elementali ciascuna, solo risorse | 6.000 |
| Totale strutture, evoluzioni e risorse Cripta | 289.126 |
| Un esemplare di ogni configurazione distinta di pacchetto in tutti gli undici Shop (non è collezione completa) | 29.725 |
| Un mazzo per rarità in ciascuno dei dieci Shop elementali (40 mazzi, scenario iniziale) | 21.000 |
| Totale del primo esempio | 339.851 |

### Verifica dell'album e simulazione con tutti i mazzi effettivi

Esecuzione locale in sola lettura dei moduli ufficiali `src/overhaul/progressionCatalog.js`, `src/fleetNext/rules.js`, `src/fleetNext/nextDeckLoadout.js` al commit main `94aa6b40a373bb804f3088a2f6527b77a5b1f969`: 1.321 carte di catalogo, **1.229 disponibili nei pacchetti ordinari** (227 C, 328 R, 372 E, 302 L); 92 altre carte con acquisizione dedicata o in attesa, non acquistabili tutte tramite i pacchetti. Il catalogo è uno snapshot, non la variante sperimentale 966. `approvedShopDecks` restituisce attualmente 12 mazzi per città (3 stili per ciascuna delle 4 fasce), cioè 120 nei dieci Shop; se il nuovo design manterrà tutti questi mazzi, il prezzo pieno cumulativo è 63.000 Prismi usando 50/100/200/350 crediti elementali per ciascun mazzo. La composizione corrente dei 120 mazzi copre 530 carte distinte, con copie mancanti aggiunte fino al fabbisogno del singolo mazzo.

500 simulazioni Monte Carlo con il pool reale e cap di possesso attuali (Robot Attack massimo 12 copie, altre categorie 2–5 secondo carta), una copia di ciascuna carta come obiettivo, acquisti dei 120 mazzi già conteggiati, pacchetti Home mirati per Comuni e, finché conveniente, progressivo Leggendario (1R+2E+2L) più mirati per completare fasce mancanti. Estrazione uniforme nel pool sotto il cap, nuovi prezzi del registro, senza premi gratuiti, scambi, evoluzioni carte o offerte di singole; le regole finali potrebbero cambiare. Mediana 1.166 pacchetti, media 1.173,5; costo pacchetti mediano 181.450 Prismi (10°–90° percentile 158.950–207.250).

**Stima di scenario completa per opere, evoluzioni e una copia di ogni carta da pacchetto, inclusi tutti i 120 mazzi:** 289.126 + 63.000 + 181.450 = **533.576 Prismi mediani** (circa 511.000–559.000 nel 10°–90° percentile). Non sommare anche i pacchetti dell'esempio precedente, già assorbiti in questa stima. Esclusi acquisto iniziale supporti, eventuali altre macchine, fusioni/riparazioni, tempo Cripta, mazzi Home ancora senza prezzo, carte esclusive e modalità non riscattabili con Prismi. I premi gratuiti e risorse accumulate ridurranno il fabbisogno effettivo. Non è un prezzo massimo garantito a causa dei doppioni e delle decisioni pendenti; nessun costo in euro introdotto, lancio gratuito come deciso. Quantità Prismi dei bauli da concordare separatamente.

## 44. Prismi gratuiti, obiettivi e condivisione — discussione del 2 gennaio (da definire)

L'autore intende distribuire i Prismi anche tramite obiettivi permanenti di gioco e un percorso di scoperta, non soltanto mediante bauli. Esempi indicati alle 10:32: ricostruire una centrale; completare la collezione delle carte comuni; raccogliere tutte le chiavi delle stanze con lucchetto; sconfiggere tutti i dieci boss. Ha proposto come riferimento un premio di **1.000 Prismi per la sconfitta dei dieci boss**, da inserire nella tabella definitiva degli obiettivi. Gli obiettivi semplici devono attribuire ricompense più contenute; quelli complessi più consistenti. Nessuna tabella di importi approvata per ora.

Condivisione: l'autore alle 10:50 ha proposto un obiettivo giornaliero di passaparola tramite link (esempio 10 Prismi e 10 chiavi), e un bonus di benvenuto a chi installa il gioco da quel link (esempio 15 chiavi oppure Prismi). Sono esempi, non importi definitivi. L'intento è evitare attese per l'arrivo di nuovi giocatori e rendere semplice e non insistente l'invito. Prima di scegliere la meccanica, verificare regole delle piattaforme social e dello store, possibilità effettiva di attribuzione/vincita univoca, e separare un eventuale bonus gratuito giornaliero da azioni di condivisione opzionali. Non affermare che l'apertura del menu di condivisione provi la pubblicazione. Quantità chiavi per baule da riesaminare; il precedente criterio di 10 chiavi resta lo storico di sezione 8. Tema rinviato dall'autore; non implementare.

### Scaletta per completare il bilanciamento

1. Obiettivi permanenti, Prismi gratuiti di bauli e boss; fissare i valori.
2. Premio giornaliero delle 10 stelle (pacchetto o crediti), orario di azzeramento e duelli validi.
3. Chiavi, bonus giornalieri e benvenuto; eventuale meccanica di inviti conforme.
4. Prezzi in Prismi di carte singole (epiche/leggendarie a rotazione) e conferma del tasso normale 1 Prisma/100 crediti, ancora proposto.
5. Regole competitive delle 10 leghe: punti, dimensione gruppi, durata ciclo, promozione/retrocessione, premi classifica/Elite e sconfitte.
6. Dettagli residui: acquisizione supporti e costi di riparazione/fusione, eventuali limiti dei lavori macchina, importi di crediti elementali delle sfide, premi ripetibili, pacchetti misti e Prismi boss, mazzi Home, saldo iniziale. Verificare anche la produzione delle centrali già concordata e l'ordine esatto degli sblocchi, senza riaprire valori già approvati.

Registro di design soltanto. Nessuna variazione al gioco.

## 45. Nuova progressione delle chiavi dei bauli — proposta del 2 gennaio, ore 15:13

L'autore vuole che la prima città faccia comprendere i contenuti dei bauli (pacchetto/carta leggendaria, frammento, gemme e Prismi secondo il baule), mentre il costo delle aperture aumenta nelle nove successive. Ha indicato tre bauli per città, **5 chiavi ciascuno a Fulmine** e **30 ciascuno a Gravità**. Ha menzionato inizialmente 5 chiavi per condivisione, poi 3 per azione giornaliera per social, esplicitando 15 chiavi in 5 giorni con una sola azione al giorno: per questa simulazione uso l'ultimo valore, 3. Gli esempi non autorizzano ancora l'implementazione.

Proposta lineare con arrotondamento all'intero più vicino fra 5 e 30. L'ordine è quello canonico delle dieci città; i costi per apertura sono fissi, le chiavi si accumulano e non scadono. I giorni sono tempi minimi di accumulo cumulativi partendo da zero (non includono ritardi di sblocco campagna, giorni saltati o altri eventuali utilizzi delle chiavi).

| Città | Chiavi per baule | Chiavi per 3 bauli | Cumulato | Giorni con 1 azione/dì | Giorni con 2 azioni/dì | Giorni con 3 azioni/dì |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Fulmine | 5 | 15 | 15 | 5 | 3 | 2 |
| Luce | 8 | 24 | 39 | 13 | 7 | 5 |
| Acqua | 11 | 33 | 72 | 24 | 12 | 8 |
| Ombra | 13 | 39 | 111 | 37 | 19 | 13 |
| Metallo | 16 | 48 | 159 | 53 | 27 | 18 |
| Ghiaccio | 19 | 57 | 216 | 72 | 36 | 24 |
| Vento | 22 | 66 | 282 | 94 | 47 | 32 |
| Fuoco | 24 | 72 | 354 | 118 | 59 | 40 |
| Terra | 27 | 81 | 435 | 145 | 73 | 49 |
| Gravità | 30 | 90 | 525 | 175 | 88 | 59 |

Totale: 525 chiavi per 30 bauli, equivalenti a 175 azioni premiate da 3 chiavi. Il ritmo di 2–3 azioni al giorno dà 59–88 giorni, coerente in linea di massima con la stima di progressione attiva in 2–3 mesi. L'ultima città, da sola, richiede 90 chiavi (=30 azioni).

**Da confermare**: tabella costi, numero di azioni valide giornaliere, bonus iniziali, modalità per chi non usa social, limite per piattaforma, premio di benvenuto ed eventuali bonus aggiuntivi. Non collegare automaticamente alla condivisione un'assegnazione definitiva. La documentazione Meta aggiornata consente incentivazioni soltanto entro condizioni sulla qualità e impatto della condivisione ([App Development Guidelines](https://developers.facebook.com/docs/development/terms-and-policies/app-dev-guidelines/)); esistono inoltre esempi espliciti di divieto di premio per pubblicazione ([Platform Policy 3.2](https://developers.facebook.com/docs/apps/examples-platform-policy-4.4/)). Android Sharesheet comunica l'app selezionata, non prova una pubblicazione effettiva ([Android Developers](https://developer.android.com/develop/ui/compose/sharing/send?hl=en)). Proposta alternativa: almeno 3 chiavi al giorno ottenibili giocando, con accelerazioni da condivisioni/inviti solo quando consentiti e verificabili. Nessun obbligo di post personale e nessuna attesa per l'installazione di terzi per la progressione base. Verificare regole al momento di implementazione. Nessuna modifica runtime.

**Precisazione dell'autore alle 15:18:** le chiavi della condivisione sono finalizzate a premiare chi pubblicizza il gioco. Chi non condivide resta libero di giocare tutta la campagna e concludere il gioco; rinuncia invece ai premi facoltativi dei bauli, incluse le leggendarie esclusive dei pacchetti da sette carte, i Prismi e altri premi collezionabili. Non subordinare l'accesso, la vittoria, il completamento della storia o le risorse indispensabili (gemme, frammenti, indizi necessari) a una condivisione. I premi esclusivi restano distinti dai premi obbligatori di progresso. Il link promozionale al Play Store deve essere condivisibile volontariamente; l'autore non vuole che la ricompensa base debba attendere un'installazione di terzi. Bonus per nuovi giocatori separato. Valori intermedi e meccanismi effettivamente consentiti e verificabili sui singoli social restano da confermare; nessuna implementazione.

**Conferma esplicita dell'autore alle 15:23 del 2 gennaio 2027:** approva la progressione della tabella sopra (5/8/11/13/16/19/22/24/27/30 chiavi per ciascuno dei tre bauli nelle rispettive città, 525 chiavi totali, 3 chiavi per azione nella simulazione). Il precedente prezzo uniforme di 10 chiavi della sezione 8 è superato per questa categoria di bauli. Social ammessi, verifica delle azioni e loro limiti giornalieri verranno studiati successivamente; non fissarli ora. Ricompense esclusive facoltative e campagna libera come precisato. L'autore richiederà l'integrazione complessiva di tutti i bilanciamenti insieme: non modificare runtime o disponibilità chiavi per collaudo.

## 46. Offerte settimanali carte singole in Prismi — discussione del 2 gennaio, ore 15:31

L'autore conferma il criterio di rotazione settimanale delle carte esposte e propone di variare rarità e funzione, includendo anche rare, epiche, leggendarie e possibili coppie combo. Le carte in offerta devono essere normalmente ottenibili nei pacchetti tramite il gioco; il vantaggio è ottenerle direttamente senza attendere la pesca. Home con elementi misti, shop locali legati al proprio elemento. Il criterio precedente di esporre solo epiche/leggendarie è da rivedere con questa nuova proposta.

Esempio indicato dall'autore: 500 Prismi equivalgono a 5,99 €; questa è una comparazione ipotetica e **non sostituisce automaticamente** il listino futuro della sezione 39. Base proposta dall'autore: rara 125, epica 250, leggendaria 500 Prismi; una carta di efficacia particolare, per esempio Robot Attack con combo eccezionale o cinque colpi, può arrivare a 1.500 Prismi. L'autore propone anche coppie combo a 1.000 Prismi. Da valutare il valore per funzione/categoria e non solo per rarità, sulla base di impatto effettivo, danno totale, energia, condizioni e sinergie; il numero dei colpi da solo non determina la forza. Proposta assistente non ancora confermata: leggendaria speciale 750–1.000, combo eccezionale fino a 1.500; cinque offerte settimanali (2 rare, 1 epica, 1 leggendaria, 1 slot variabile anche combo), massimo 2 acquisti di leggendarie globali a settimana attraverso gli shop (anche coppia combo se contiene due leggendarie), per evitare di moltiplicare il limite per 11 shop.

**Obiettivo di bilanciamento:** la spesa può accelerare la collezione, non aggirare gli sblocchi di rarità, le regole del mazzo o assicurare la vittoria. Non attribuire carte introvabili dai giocatori gratuiti per tramite di questi acquisti; le vere esclusive di campagna/condivisione rimangono separate. Nessuna attivazione di acquisti reali al lancio. Esempio aritmetico al tasso ipotetico: 2 leggendarie base/settimana = 1.000 Prismi ≈11,98 €; 40 carte generiche tutte a 500 Prismi richiederebbero 20 settimane/20.000 Prismi/239,60 € al ritmo indicato (non include le dieci carte uniche della madre, né garantisce un mazzo valido). 

**Mazzi e pacchetti:** l'autore vuole pesche casuali che possano assegnare doppioni, anche ripetuti in pack successivi; non garantire una carta sempre nuova. Lasciare composizione delle rarità già approvata, estrarre dal pool ufficiale, da decidere pesi e probabilità, gestione del limite copie e possibili scambi/compensazioni eccedenti. Proposta assistente di mazzi tematici con sinergie valide, prezzo 15–20% inferiore alla somma delle singole (da stabilire in base a contenuto e rarità già sbloccate), senza introdurre immediatamente mazzi tutto leggendario; importi e limiti ancora da confermare. Nessuna implementazione, nessun prezzo in euro attivato. 

## 47. Aggiornamento futuro arene — presidi difensivi asincroni (2 gennaio 2027, ore 15:41)

**Decisione di progettazione per un aggiornamento successivo al lancio. Non introdurre nella versione iniziale.** L'autore vuole un miglioramento disponibile in tutte le arene (Home e arene delle dieci città). Il giocatore assegna una macchina e un mazzo a ciascun presidio, che non possono essere utilizzati altrove mantenendo l'assegnazione. Le singole copie delle carte sono riservate, non tutte le copie della stessa carta: ciò valorizza doppioni, macchine e mazzi alternativi.

Altri giocatori reali sfidano la difesa predisposta dal proprietario, mentre il computer/IA esegue il mazzo e le strategie di quest'ultimo; il difensore non deve essere online. Ogni difesa effettivamente vinta contro un avversario reale fa ottenere crediti al proprietario. Non è semplice produzione temporale senza duelli. Le arene offrono questo nuovo tipo di sfida, distinto dal PvP sincrono. Nome di lavoro proposto: **Presidio dell'Arena**.

Da progettare in futuro: livello e costo del miglioramento, requisiti macchina/mazzo per elemento, regole di assegnazione/ritiro e disponibilità di copie sufficienti, configurazione strategia IA, matchmaking, ricompense attaccante/difensore, valuta e capienza, registro nel Monitor. Proposte prudenziali: nessuna perdita di crediti o oggetti a una sconfitta in difesa; limiti premi per giornata e avversario, verifica autorevole lato server di avversari e duelli per impedire accordi/farming; l'IA non deve guadagnare per duelli non realmente disputati. Non implementare adesso, non modificare costi o progressione del lancio.
