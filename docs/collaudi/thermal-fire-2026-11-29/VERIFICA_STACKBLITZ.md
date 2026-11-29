# Collaudo effettivo — Batteria e Condensatore — 29/11/2026

Sorgente registrato: `45d8523331a33528766a2ac74fb2dce4eb1b6ecd`, ramo di revisione
`codex/thermal-fire-cards-20261129` nello stesso repository test7. Alla data della
registrazione main non era ancora modificato; dopo il collaudo l’autore ha
confermato il passaggio del lotto a main con «confermo».
Monitor esistente: https://stackblitz.com/edit/github-edu2s6xy?file=README.md .
849 sorgenti verificati e sincronizzati in `/tmp/eclissi-preview`; immagini fissate
allo stesso SHA. Launcher persistente conservato: il suo riferimento canonico resta main.
Nessun nuovo progetto StackBlitz o fork. Pagina generata dal comando
`node scripts/review-maglio.mjs`, componente reale `OfficialFleetBattle3D`.

## Prove osservate

| Caso | Esito osservato |
| --- | --- |
| Batteria Rara, slot 1, supporti | Tre lobi separati, tiro dal basso e risposta dall'alto; supporto 96→65 HP |
| Batteria Epica, slot 2, senza supporti | Scie elicoidali, bersaglio madre; slot 1 già occupato dall'arma del fixture |
| Batteria Leggendaria, slot 1, supporti | Intrecci prismatici; supporto 174→71 HP su entrambi i lati |
| Condensatore Raro, Energia Rara | Un colpo per arma, 2→0 cariche; Energia esaurita negli scarti |
| Condensatore Epico, Energia Epica, slot 2, supporti | 3→1 cariche su entrambi i lati; supporto 125→50 HP |
| Condensatore Leggendario, Energia Leggendaria | 4→2 cariche su entrambi i lati; madre 820→686 HP |
| Condensatore Raro contro Difesa | Madre avversaria 451/451 HP; due cariche consumate, niente danno inventato |
| Fuoco giocatore disabilitato | Madre avversaria 451/451 HP, riserva giocatore ancora a due cariche; la risposta avversaria resta attiva |
| Nessuna Energia | Colpo base gratuito, madre avversaria 451→434 HP |
| Una Energia Comune | Una carica consumata, madre avversaria 451→422 HP |
| Lettura carta | Fronte Leggendario inglese nitido e centrato sopra la plancia reale |

I valori HP sono quelli effettivi del fixture, dopo i modificatori del motore;
non sostituiscono i danni nominali stampati. Le definizioni del combattimento
non sono state modificate. Le prove con un'arma nel secondo slot includono
anche l'arma già presente nel primo slot del fixture.

Durante il controllo del fuoco disabilitato, il pulsante Riprova slot 1
riattivava il fuoco per progetto: quella prima ripresa era quindi normale.
La prova disabilitata è stata ripetuta correttamente selezionando lo scenario
come ultimo passo, senza premere Riprova. La schermata dedicata documenta
il controllo riuscito; non è inclusa nel filmato principale già fermato.
I casi gratuiti e medi sono stati controllati dopo la registrazione principale.

## Registrazione reale

[Fire_Official_Battle_20261129.mp4](https://chatgpt.com/library?file_id=libfile_8be5164928c08191a4ac0d7cbf76b178&account_id=personal)

Acquisizione nativa della scheda con audio tramite il registratore della
pagina: VP9/Opus 900×1600, poi esportazione H.264/AAC, durata 187,168 s,
12.031.497 byte. Velocità originale. Il filmato contiene le sei varianti e
la prova della Difesa; non è il precedente video dello studio separato.
Audio del file verificato: media −31,1 dB, picco −1,4 dB.

[Schermata fronte nella plancia](https://chatgpt.com/library?file_id=libfile_d41f2226aa108191a2a2e7b79eb77b54&account_id=personal)

[Schermata fuoco disabilitato](https://chatgpt.com/library?file_id=libfile_0e05bf5d8ec88191ba83ca98741c4959&account_id=personal)

89 test mirati passati (nuovo lotto, Condensatore, vincoli renderer, stile
cinematografico, precedente lotto Fuoco e pila Energia). TypeScript,
Vite app e Vite pagina di battaglia completati. Restano gli avvisi preesistenti
sulle dimensioni del bundle; non è stata eseguita l'intera suite del repository.
Vibrazione fisica su Android ancora pendente. Successiva conferma dell’autore
per l’inserimento del lotto ricevuta e registrata nei manifesti.

Il controllo automatico ha rifiutato la scrittura diretta a main per
un'autorizzazione giudicata non abbastanza esplicita. Successivamente l’autore ha confermato l’inserimento nella proposta: https://github.com/marcoteghini1988-ai/test7/pull/3 .
