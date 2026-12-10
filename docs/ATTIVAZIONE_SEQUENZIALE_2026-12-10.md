# Attivazione sequenziale delle carte — 10 dicembre 2026

**Base ufficiale verificata:** 8058dbd90dfbac7d05da5fd72dfa42a35f33265c. Implementazione nel ramo ufficiale main. La versione ufficiale è l’unica fonte di riferimento; gli ampliamenti già confermati ma non ancora integrati vanno recuperati e verificati nel medesimo ramo, senza nuove versioni parallele.

## Criterio
- Una carta valida si posa e risolve immediatamente se non richiede una scelta.
- Se esiste un solo bersaglio o una sola opzione equivalente, è automatica. Se le opzioni realmente differiscono, il gioco attende la scelta; scaduti i 30 secondi la carta non confermata non viene consumata.
- Nessun cambio turno o ripristino del cronometro per una singola giocata. Pesca reale, energia fisica, HP, scarti e slot aggiornati prima della prossima giocata. Le trappole coperte sono armate, non rivelate prima del trigger.
- Le passive di inizio/fine turno, la prenotazione del Generatore e le azioni realmente differite conservano il proprio trigger.
- Le 11 varianti delle famiglie Macigni Tettonici/Collettore Frammenti, Concentrazione Solare, Oscurità Gravitazionale/Tenebre Infinite si posano immediatamente; la risoluzione dipende dalla combinazione o dal conteggio definitivo del turno. Non richiedono una conferma generale aggiuntiva.
- Non reintrodurre carte archiviate né cambiare danni, grafiche o criteri di rarità. Le fusioni legacy restano non utilizzabili nella modalità Supporti indipendenti.

## Collaudo dell’implementazione
- 310 Robot Attack: ciascuna attraversa la transazione sequenziale su A/B oppure viene rifiutata per un prerequisito reale; quelle con effetto differito conservano il trigger, le altre non ripetono lo stesso colpo a fine turno.
- 48 Strategie numerate, 40 Energie, 120 Terreni, 28 Counter, 14 Personaggi non boss, 13 fusioni del catalogo main, 33 Strategie di sistema: test parametrici su A/B. I 12 Personaggi boss conservano l'attivazione fissa e le loro condizioni.
- Prova specifica Strategia 32: tutte le 310 Robot Attack rivelate vengono risolte senza cambio turno, senza virtuali residui; il colpo intercettato da Counter non viene duplicato.
- Prova browser su viewport 450×800 con sorgente candidata e risorse grafiche locali del checkpoint precedente: pescata, Energia, Robot Attack senza Esegui. Mano 7→8→7→6, cronometro 23→20→17→14 s, HP 1000→965, 0 eccezioni JS. Questa è una prova del flusso visivo, non un'accettazione delle risorse grafiche della V8.
- Regressione sorgenti: 264 test mirati alla compatibilità eseguiti a parità di asset locali; 253 passano sia sul riferimento, sia sulla candidata; gli 11 non passanti sono gli stessi. La suite più ampia con asset incompleti restituisce errori preesistenti e non costituisce collaudo finale di rilascio.

## Ancora aperto
- Recupero e integrazione nel ramo ufficiale delle restanti Strategie e delle fusioni secondo la regola definitiva, conservando le meccaniche già verificate. La revisione HD delle 28 Counter già presenti è stata trasferita e verificata, come da manifest.
- Verifica grafica, audio e interazione con gli asset esatti della versione destinata al rilascio. Il collaudo integrale del rilascio resta aperto.

## Integrazione delle Counter e Eredità dei Turni
- 138 Counter e 49 Strategie numerate nel flusso sequenziale del main; verifica su entrambi i lati e 80 interazioni di annullamento dei Terreni. I 146 test mirati sono passati. Bundle della plancia compilato.
- 110 nuove Counter con fronti e anteprime originali IT/EN; 28 Counter precedenti aggiornate con i fronti HD originali IT/EN, ricostruiti byte per byte da parti versionate senza ricodifica, e le 56 anteprime aggiornate. Tutte le 633 risorse corrispondono al manifest approvato. Il collaudo visivo/audio completo non è concluso.

- Prova tecnica browser 450×800: Sigillo dell’Energia attivato nel turno (mano 7→6, giocate 0/3→1/3, cronometro 25→22 s), nessuna eccezione JS o immagine mancante. Non è collaudo estetico/audiovisivo finale.
