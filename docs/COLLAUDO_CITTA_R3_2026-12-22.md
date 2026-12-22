# Collaudo territori — revisione dopo prova 22 dicembre 2026

Solo collaudo; la Home ufficiale e il ramo di produzione non ricevono modifiche funzionali. La pubblicazione è subordinata al confronto byte per byte della Home compilata con quella già pubblica.

## Richieste del giocatore

1. Metallo: forma delle costruzioni coerente con le piazzole industriali già approvate, proporzioni, appoggi e profondità. La gru da sola non è un edificio. Arena identica a quella raffigurata nella mappa.
2. Vento: profondità, proporzioni, collegamenti reali dei vialetti agli ingressi; non strutture sparse nell'erba. Arena corrispondente alla mappa.
3. Ghiaccio: rimettere in scala sentieri, strutture e prospettiva, soprattutto Rimessa delle Turbine; evitare che il terreno tagli l'edificio.
4. Acqua — Rimessa: i tre bauli dell'aiuto tra amici non devono sovrapporsi ai pali del pontile.
5. Acqua — Camera della Conchiglia: riferimento integrale Camera dei Quattro Riflessi (oggetti, animazione, risorse, interazione carta, sigillo/estrazione/apertura pacchetto). Acqua conserva la propria identità visiva e le proprie risorse.

## Implementazione

- Metallo mantiene il terreno e le piazzole quadrate; dimensioni e punti di contatto delle sette strutture rivisti. Nuovo Terminale Merci della Darsena (rovina e restaurato) con due baie di carico e carroponte interno, cabina di controllo e stessa funzione visitabile. L'arena riutilizza le sagome originali con le vele turchesi della mappa V, separate in componenti, e un ambiente interno aperto coerente con le ali d'acciaio, mantenendo la rotazione e i tre ingressi.
- Vento: nuova tavola terreno illustrata, sentieri ramificati e sette terrazze collegate alla via principale. I sette edifici rimangono indipendenti, dimensionati su ciascun appoggio. Arena ripristinata dal disegno originale della mappa VII con le alte vele e il portale in legno; interni con arcate, luce del cielo e proiezione delle vele. Niente rotazione dell'edificio nella mappa, solo rilievo su selezione.
- Ghiaccio: nuovo terreno, sette terrazze e percorso più stretto, nuova rimessa con architettura coerente e immagini distinte in rovina e restaurata; parti architettoniche indipendenti con ancoraggi e panorama largo Fold. Arena canonica conservata.
- Acqua: spostati tutti e tre i bauli cooperativi sul pavimento di legno all'interno della Rimessa; nessun baulo sopra un palo. Lettere e attraversamento in barca conservati.
- Conchiglia: visuali native delle ricompense della Camera Luce, moduli illustrati specifici di Acqua. Carta singola, pacchetto e bauli hanno interazioni differenti; quarta stanza bloccata dalla centrale non ricostruita. Pacchetto 3 comuni, 2 rare, 1 epica, 1 slot leggendario riservato: **la Robot Attack Acqua solo leggendaria deve ancora essere scelta**. Le anteprime delle carte non modificano la collezione; ricompense in valuta rispettano capienza e ricevuta idempotente.

## Collaudo e limiti

- Rendering da sorgenti reali del gioco in browser Android 393×852 e Fold 690×829 emulati, con controllo visuale. Entrata Home → mappa e caricamento dei sette edifici; selezione e deselezione. Gli stati restaurati dei territori sono controllati tramite fixture, non transazioni reali.
- Meccanica nativa arene Metallo/Vento verificata con stato ricostruito simulato: rotazione e tre difficoltà 15/30/45, senza completare duelli reali. Nessuna modifica al regolamento di battaglia.
- Rimessa: ingresso nativo nel territorio e apertura dei tre bauli in entrambi i formati, con aiuti simulati. Verifica del movimento della barca e ritorno dall'isola. Nessun premio sociale reale.
- Conchiglia: ricompense, apertura, ingrandimento, risorse e ricevute testati nel collaudo in entrambi i formati. Non è stato svolto un test fisico su telefono del giocatore.

File di staging: `scripts/staging/citta-r3-22/`, `scripts/staging/ghiaccio-r3/`, `scripts/staging/rimessa-acqua/`, `scripts/staging/conchiglia-acqua/`. Atlante binario raggruppato con controllo SHA256; estrazione esclusivamente nel build di staging.
