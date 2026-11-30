# Collaudo delle sei Carte Arma — 30 novembre 2026

Inseriti Cannone Abissale C/R/E/L, Batteria Gemellata R e Torretta Piroclastica L.
88 fronti e 31 famiglie; dodici PNG originali 3072×4608 e livelli EN/IT separati.
Nessuna nuova meccanica, variazione di costo/danno o attivazione dell'Artificiere.

Cannone: cilindro di acqua compressa trasparente, cavitazione, pieghe e gocce,
contatto a corona idraulica; le rarità sviluppano la stessa identità.
Batteria: due creste liquide ripiegate indipendenti, lanciate a 430 ms,
con contatti a lamina sui veri bersagli. La seconda segue il nuovo bersaglio
solo quando il primo è distrutto. Torretta L: due riccioli di combustione e
cenere sviluppano la cresta r2. Suoni originali e pattern aptici seguono
i medesimi eventi; un colpo bloccato reagisce sulla Difesa, senza ferita allo scafo.

## Prova nella partita ufficiale

Copia StackBlitz esistente, scena `OfficialFleetBattle3D`.
Sorgenti/immagini: `f820c35424ef7dfc1125cd16cb6245d58be98c89`, 898 file verificati.
Bootstrap salvato e ricaricato su `main`, dodici script conservati.
Otto casi, sei varianti e 22 proiettili A/B; entrambi i bordi e gli slot,
0/1/2 supporti, madre, Difesa e cambio bersaglio dopo distruzione verificati.
La Difesa ferma soltanto la prima delle due onde. Al termine le pose tornano normali.

Durante la prova precedente sono emersi due richiami al setter Smontaggio
rimosso con l'archiviazione della Strategia. Eliminati da esecuzione e riavvio:
la Strategia resta accantonata. La registrazione definitiva usa la correzione;
nessun errore applicativo durante gli otto casi. I log della scheda precedente
al suo avvio sono distinti dalla nuova finestra di verifica.

## Filmati e controlli

[Video principale con audio, 1:23](https://chatgpt.com/library?file_id=libfile_6e59748ca4b08191baf986c90583b130&account_id=personal).

[Registrazione originale completa](https://chatgpt.com/library?file_id=libfile_fd9666b660d88191aead94a6d1fac20d&account_id=personal).

Il principale seleziona gli otto casi completi, rimuovendo preparazione e attese.
Velocità e audio della partita conservati, nessun suono aggiunto.
900×1600, H.264/AAC, 48 kHz, 83,390 s. L'integrale include anche prove preparatorie.
La fluidità del browser cloud è variabile: nessuna attestazione di frame rate costante.

590 test mirati e di regressione passati, TypeScript, build Vite e struttura riusciti.
82 test ripetuti dopo la correzione UI. Materializzazione GitHub riuscita con
confronto SHA-256 dei dodici PNG: stessi byte delle anteprime. EN/IT usa la stessa base.
Audio originale non silenzioso nel campione controllato: media -25,9 dB, picco -2 dB.

I pattern aptici sono implementati e controllati via software; la vibrazione fisica
richiede ancora un telefono compatibile. Artificiere proposto e non giocabile.
I nuovi effetti aspettano il giudizio visivo dell'autore; creazione e collaudo
non equivalgono alla loro approvazione.

Dati: [verifica.json](verifica.json), [casi registrati](recording-cases.json).
