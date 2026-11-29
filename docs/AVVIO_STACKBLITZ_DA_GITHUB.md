# GitHub e anteprima StackBlitz

Decisione confermata dall'autore il 29 novembre 2026: codice, immagini e
altre risorse del gioco si salvano nel repository `marcoteghini1988-ai/test7`,
ramo `main`. StackBlitz serve a eseguire e collaudare quella versione.

## Collegamento della copia esistente

Copia da usare: https://stackblitz.com/edit/github-edu2s6xy . Non creare un
altro progetto. L'avvio può essere generato dalla radice del repository:

```sh
node scripts/stackblitz-saved-package.mjs
```

Il risultato è la configurazione iniziale `package.json` dell'anteprima.
Mantiene le dipendenze e le impostazioni del package canonico, sostituendo
`predev` con il collegamento a GitHub e puntando `dev` alla cartella temporanea
del gioco. Per
configurarla nell'editor, fermare il terminale automatico, applicare questa
configurazione e verificarne il caricamento. Il pulsante Save conserva
soltanto la configurazione dell'anteprima; il progetto è su GitHub.

La copia salvata deve restare leggera. Il 29/11 il servizio rifiutava il
salvataggio dell'intero albero con HTTP 413. A terminale fermo sono state
tolte tramite i comandi dell'albero dell'editor le copie `src`, `scripts`,
`docs` e `public`, tutte recuperabili dal repository canonico. Le sole
rinomine dal terminale non modificavano il contenuto della copia salvata.
Sono stati conservati package completo, lockfile, configurazione locale
e altri file iniziali. Dopo aver salvato il launcher, il reload scarica
e verifica nuovamente i sorgenti di `main` in `/tmp/eclissi-preview`, fuori
dall'albero che StackBlitz prova a salvare nell'editor. Le immagini si
leggono da GitHub. Il vecchio avvio scriveva oltre 800 sorgenti dentro la
copia dell'editor e poteva mostrare l'avviso rosso «Unexpected error occurred.
Try to save the project later or download it to not lose the changes» anche
quando la partita si caricava. Il nuovo avvio evita quella causa di errore;
su Android il supporto ai WebContainer resta parziale.

A ogni avvio il collegamento:

1. Legge il commit corrente di `test7/main` da GitHub.
2. Scarica il sincronizzatore di quello stesso commit.
3. Verifica dimensioni e hash Git dei sorgenti prima di applicarli.
4. Imposta `VITE_ASSET_ROOT` con lo stesso commit immutabile, conservando
   le altre variabili locali.
5. Collega le dipendenze installate alla cartella temporanea e prepara la
   pagina di collaudo che usa `OfficialFleetBattle3D`.

I PNG HD restano su GitHub: non si copia l'archivio binario nel WebContainer.
Un errore nel riferimento o nei download ferma l'avvio. Il file temporaneo
`/tmp/eclissi-preview/.stackblitz-sync.json` riporta il commit realmente caricato e il conteggio
dei sorgenti; il solo funzionamento della pagina non prova che sia recente.

Per ripetere la verifica di una versione storica rimane disponibile:

```sh
node scripts/stackblitz-saved-package.mjs --ref=SHA_COMPLETO_VERIFICATO
```

## Verifiche automatiche

```sh
node --test scripts/stackblitz-saved-package.test.mjs scripts/sync-stackblitz.test.mjs
```

Sette test passati: due avvii con commit diversi di `main`, concordanza di
sorgenti e immagini, conservazione della configurazione, riferimento fisso,
rifiuto di riferimenti invalidi e sorgenti corrotti, arresto per errore del
servizio e backup della copia precedente. I test verificano che i sorgenti
non vengano aggiunti alla copia salvata. Questi controlli non sostituiscono
il collaudo visivo della partita su StackBlitz.

Il [rapporto del 29/11](collaudi/avvio-github-2026-11-29/VERIFICA.md)
registra il reload effettivo, il riferimento caricato, le immagini native
e una prova di turno sulla plancia ufficiale.
