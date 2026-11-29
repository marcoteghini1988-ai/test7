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
Mantiene tutti gli script, le dipendenze e le impostazioni del package
canonico, sostituendo solo `predev` con il collegamento a GitHub. Per
configurarla nell'editor, fermare il terminale automatico, applicare questa
configurazione e verificarne il caricamento. Il pulsante Save conserva
soltanto la configurazione dell'anteprima; il progetto è su GitHub.

A ogni avvio il collegamento:

1. Legge il commit corrente di `test7/main` da GitHub.
2. Scarica il sincronizzatore di quello stesso commit.
3. Verifica dimensioni e hash Git dei sorgenti prima di applicarli.
4. Imposta `VITE_ASSET_ROOT` con lo stesso commit immutabile, conservando
   le altre variabili locali.
5. Ripristina il package iniziale per l'avvio successivo e prepara la
   pagina di collaudo che usa `OfficialFleetBattle3D`.

I PNG HD restano su GitHub: non si copia l'archivio binario nel WebContainer.
Un errore nel riferimento o nei download ferma l'avvio. Il file locale
`.stackblitz-sync.json` riporta il commit realmente caricato e il conteggio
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
servizio e backup della copia precedente. Questi controlli non sostituiscono
il collaudo visivo della partita su StackBlitz.
