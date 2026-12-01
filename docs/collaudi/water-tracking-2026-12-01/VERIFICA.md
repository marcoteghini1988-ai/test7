# Collaudo Acqua — Diffusore, Torretta, Ariete — 1 dicembre 2026

I sei fronti approvati con «ok, gli effetti?» sono attivi in test7. I nuovi effetti sono implementati, verificati dal vivo e approvati dall’autore con «ok» dopo il video MP4 compatibile. I precedenti undici effetti Acqua approvati conservano il loro stato.

[Video MP4 compatibile approvato](https://chatgpt.com/library?file_id=libfile_2cfc4c7ce3388191960c3450225b70cf&account_id=personal) — stessa registrazione e stesso audio, ricodificati H.264 Baseline/AAC per la riproduzione.

## Prova reale

StackBlitz ha caricato 915 sorgenti dal commit `ed3eb56de6f7d7bad80109aa310674ea825ca4a9`, con immagini della medesima versione. Registrazione della plancia ufficiale con audio della scheda, dai due bordi e a velocità originale. Video finale 900×1600 H.264/AAC, 30 fps, durata 187,321 secondi. Sono state rimosse solo le pause tra casi; nessun effetto è simulato in montaggio.

[Video dei 17 casi](https://chatgpt.com/library?file_id=libfile_1422184556b48191b85d9b768c9c5f54&account_id=personal) · [Registrazione originale integrale](https://chatgpt.com/library?file_id=libfile_f1b028fc7db081919dbd6574b2f0d402&account_id=personal)

17 casi, 57 proiettili visivi (28 A, 29 B), entrambe le posizioni Arma. Quattro proiettili assorbiti infliggono zero danni. Nessuna Energia è consumata e nessun errore applicativo è stato rilevato durante la registrazione.

| Caso | Colpi A | Colpi B |
| --- | --- | --- |
| Diffusore Epico · 0 carte Energia | 58 | 58 |
| Diffusore Epico · 1 carta Energia | 43, 43 | 43, 43 |
| Diffusore Epico · 2 carte Energia | 37, 37, 44 | 37, 37, 25 |
| Diffusore Leggendario · 2 carte Energia | 54, 54, 64 | 54, 54, 36 |
| Torretta Rara · senza Personaggio | 22 | 22 |
| Torretta Rara · Personaggio attivo | 22, 14 | 22, 14 |
| Torretta Epica · Personaggio attivo | 53, 34 | 53, 34 |
| Torretta Leggendaria · Personaggio attivo | 74, 46 | 74, 46 |
| Ariete Raro · 0 carte Energia | 22 | 22 |
| Ariete Raro · 1 carta Energia | 36 | 36 |
| Ariete Raro · 2 carte Energia | 48 | 48 |
| Diffusore Leggendario · 1 Energia Rara vale 1 carta | 61, 61 | 61, 61 |
| Torretta Leggendaria · Personaggio scaduto | 74 | 74 |
| Torretta Leggendaria · nessun secondo bersaglio | 87 | 49, 31 |
| Torretta Leggendaria · Difesa e bonus sulla madre | 0, 54 | 0, 30 |
| Ariete Raro · 2 carte Energia contro Difesa | 0 | 0 |
| Torretta Leggendaria · supporto distrutto e secondo bersaglio | 1, 46 | 1, 46 |

I danni della tabella sono applicati realmente e possono differire dai valori nominali stampati per elemento del bersaglio, componente o HP residui. Nel caso senza supporti A ha un unico bersaglio disponibile e non emette il bonus; B conserva due bersagli validi nello stato risultante e ne emette due. Il segnaposto Slitta nello slot 1 ha potenza zero e serve soltanto a provare lo slot 2: non spara.

## Identità visiva e condizioni

- Diffusore E/L: sviluppo del ventaglio R approvato; aerazione e pieghe aperte, stessi uno/due/tre lobi sui bersagli reali. Una singola Energia Rara da due cariche resta una sola carta fisica.
- Torretta R/E/L: getto liquido curvo con coda mobile; il secondo segue soltanto il bonus di un vero Personaggio attivo verso un altro bersaglio. Personaggio scaduto e assenza di altro bersaglio non aggiungono colpi.
- Ariete R: singolo impulso idraulico corto e deformabile, con potenza 22/36/48 HP nominali ai reali livelli zero/una/due carte Energia.
- Contatti e reazioni degli scafi osservati dal vivo per tutte e tre le famiglie; fase DOM di contatto, motivi e spostamenti non nulli salvati in `live-checks.json`. Audio originale del gioco nei medesimi eventi.

Le immagini dei sei fronti e le basi traducibili sono gli stessi dodici PNG approvati 3072×4608, verificati per SHA-256 e Git blob. Non sono state rigenerate. Nessuna prova fisica della vibrazione sul telefono.

## Verifiche software e limiti

177 nuovi test di integrazione e 680 regressioni passati; TypeScript, build Vite e struttura riusciti. Nel checkout parziale sono esclusi sette controlli di asset invariati e un vecchio controllo Maglio che presume obsoletamente tutte le altre Armi prive di profilo. Queste esclusioni sono dichiarate, non conteggiate come test passati.

Il CI generale conserva due controlli statici già falliti in `check-official-3d.mjs`; il vecchio workflow mobile usa ancora il selettore della home `trophy-pedestal-container`. Non si dichiara verde l’intero repository. Torretta Fuoco Leggendaria, Voltillery e Smontaggio restano fuori da questo lotto.

File: `verifica.json`, `recording-cases.json`, `live-checks.json`, `edited-timeline.json`.
