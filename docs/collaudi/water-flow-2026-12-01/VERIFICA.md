# Sei nuove varianti Acqua — collaudo del 1 dicembre 2026

Fronti approvati con «ok, gli effetti?». Effetti creati e tecnicamente collaudati; il nuovo risultato visivo attende il giudizio dell’autore. I cinque effetti Acqua R2 precedenti restano approvati. Nessuna modifica a danni, costi, durata, numero di colpi o copertura.

## Risultato osservato

Battaglia ufficiale StackBlitz, codice e immagini del commit `6aec5f28461328c54ea6d1dae3191cabbc15fcae`, 907 sorgenti. Sei varianti, 14 casi, 46 proiettili A/B, due intercettati da Difesa e 44 con danno positivo. Tutti gli eventi hanno `energySpent=0`, coerentemente con queste carte. Nessun errore applicativo durante la registrazione; esclusi i messaggi dell’estensione del browser.

Gemellata E/L: due fronti di acqua aerata, due contatti effettivi. Doppia Mandata R/E/L: un flusso avvolto per turno; il secondo giro è ottenuto continuando realmente A/B, non duplicando una ripresa. Diffusore: uno, due o tre lobi sui veri bersagli con zero, una o due Carte Energia fisiche. Una sola Energia Rara da due cariche produce soltanto due bersagli. Con Difesa il bersaglio protetto riceve zero danni; con un supporto a 1 HP la Gemellata lo distrugge e indirizza il secondo colpo al supporto vivo. Lo slot 2 è incluso.

Le reazioni degli scafi e gli spruzzi usano lo stesso contatto e si ripristinano. Il confronto visivo è stato effettuato sui fotogrammi della registrazione reale; questo è un collaudo tecnico, non una certificazione di realismo né l’approvazione dell’autore.

## Valori controllati

| Carta | Danno nominale applicato | Turni |
| --- | --- | --- |
| Twin Epic | 2 × 43 HP | 1 |
| Twin Legendary | 2 × 61 HP | 1 |
| Dual-Feed Rare | 21 HP per turno | 2 propri |
| Dual-Feed Epic | 49 HP per turno | 2 propri |
| Dual-Feed Legendary | 70 HP per turno | 2 propri |
| Tidal Fan Rare | 24 / 18 / 16 HP per bersaglio | 1 |

I valori storici `nominalDamage` grezzi della definizione possono precedere la scala strategica di rarità. `appliedPower` riporta il nominale effettivo; il danno HP reale può variare con affinità, Difese e HP residui. Nel caso Fan a tre bersagli la madre riceve 19 HP per l’affinità effettiva del motore, senza cambiare il valore stampato di 16.

## Validazione

115 nuovi test di integrazione Acqua e 578 regressioni superati. TypeScript, Vite e struttura riusciti. Cinque vecchi test hash esclusi perché il checkout parziale non contiene quei PNG invariati; tutti i dodici nuovi PNG 3072×4608 verificati per SHA-256 e Git blob. Il workflow `46600389443` ha materializzato i byte originali ed è riuscito. Il workflow nuove Armi `46601048654` è riuscito.

Il CI generale non è interamente verde: run `46601048732` fallisce nei due confronti statici già documentati in AGENTS.md relativi al vecchio mazzo e a `ownPartId`, mentre il build sul runner riesce. Il mobile run `46601048757` supera la nuova partita e la battaglia ma va in timeout sul vecchio selettore `.trophy-pedestal-container`; stesso errore nel run precedente `46592850382`, con zero errori JavaScript. Questi controlli preesistenti non sono stati disattivati né dichiarati superati.

EN/IT verificati nel dialogo del Diffusore: stesso PNG senza testo, 3072×4608, titolo dinamico corretto. La suite copre i dizionari delle sei varianti. La vibrazione fisica su telefono resta da verificare.

## Video

[Video con audio, 2:24](https://chatgpt.com/library?file_id=libfile_39a312c641a8819196495831d2791129&account_id=personal) · [Originale integrale](https://chatgpt.com/library?file_id=libfile_8126a906afb08191ab0a064faf13f7e4&account_id=personal).

MP4 H.264 900×1600 a 30 fps, audio AAC 48 kHz mono della scheda. Durata 144,400 s; volume medio −25,2 dB, non silenzioso. Velocità reale: rimossi soltanto i tempi di selezione e aggiunte didascalie fuori dalla plancia. Originale WebM VP9/Opus conservato. Hash, identità dei file e casi sono in `verifica.json` e `recording-cases.json`.
