# Dieci famiglie Acqua — revisione prima dell'integrazione

Stato: **13 fronti ed effetti in revisione; 17 fronti approvati già nel gioco.**
Questo ramo è separato da `main`: le 13 nuove illustrazioni e i relativi effetti
non sono collegati alla versione ufficiale. Alcuni profili provvisori erano già
presenti nel catalogo giocabile, in attesa di questo completamento. La procedura
`PROCEDURA_OBBLIGATORIA_CREAZIONE_CARTE.md` richiede la valutazione visiva
dell'autore prima dell'integrazione giocabile.

| Famiglia | Evoluzioni già approvate | Nuove evoluzioni da valutare | Firma Acqua |
| --- | --- | --- | --- |
| Cannone a Compressione Abissale | C, R, E, L | — | getto compresso turbolento |
| Batteria Idrobalistica Gemellata | R, E, L | — | due creste liquide separate |
| Idrocannone a Doppia Mandata | R, E, L | — | doppio flusso elicoidale |
| Diffusore di Marea a Ventaglio | R, E, L | — | ventaglio di acqua |
| Torretta Crioguidata | R, E, L | — | fluido che corregge la traiettoria |
| Ariete delle Fosse Abissali | R | E, L | singolo urto idraulico più denso |
| Cannone di Bassa Marea | — | R, E, L | lamina che si ritira, carica la combo |
| Cannone di Alta Marea | — | E, L | cresta di piena, combo dopo Bassa |
| Condotto di Marea Laterale | — | R, E, L | getto che curva dal lato |
| Disgregatore di Pressione Isobarica | — | R, E, L | impulsi di pressione in acqua |

Totale: **10 famiglie, 30 fronti per le rarità previste**. La Leggendaria
non evolve ulteriormente. Le carte nuove usano cornici e simboli originali
confrontati per hash con il riferimento ufficiale; immagine senza scritte,
livelli testo EN/IT separati. Le rarità superiori aggiungono parti fisiche
alla stessa arma. In battaglia compare il fronte attivato e il colpo liquido
entra dal bordo inferiore per A o superiore per B, senza proiettili metallici.

## Replay verificato il 1° dicembre 2026

Le 13 varianti si attivano nella plancia `OfficialFleetBattle3D`. Il collaudo usa
il bundle di produzione del ramo di revisione in Chromium e situazioni preparate
con `resolvePreparedFleetTurn`. Il secondo turno dell’Isobarico riprende dalla
risoluzione del primo turno e dal successivo passaggio dell’avversario.
L’Ariete Leggendario conclude il filmato con due turni consecutivi della stessa
partita, prima dal bordo del giocatore e poi da quello dell’avversario.

Durante il collaudo il danno e il suono di Bassa Marea si attivavano anche
con il canvas vuoto. Il registro delle animazioni ora legge le sequenze delle
rarità direttamente dai profili Acqua. Il Condotto e il Disgregatore inviano
al renderer anche i veri impatti `next-weapon-shot`. L’Isobarico conserva
bersagli e HP del motore e illumina il Personaggio quando assegna il secondo
bersaglio. Un test ripercorre il passaggio dagli eventi di combattimento alla
presentazione sui lati A e B.

I 393 test delle suite Acqua e delle animazioni sono passati, insieme a
TypeScript e alle build Vite della partita e della pagina di revisione. Nel
replay sono stati controllati il fronte attivato, i pixel del getto durante
il volo e l’impatto, la reazione dello scafo e i danni effettivi. La Rara
Isobarica colpisce i due supporti per 30 HP ciascuno al primo turno e per
60 HP ciascuno al secondo. L’Ariete Leggendario ha colpito da entrambi i lati.
La registrazione esporta i fotogrammi della plancia a intervalli di 1/24 di
secondo. L’audio riproduce i campioni avviati dalla partita con gli stessi
tempi, volumi, altezze e posizioni stereo. La vibrazione fisica richiede
una prova sul dispositivo.

Il filmato `Acqua_13_Evoluzioni_Battaglia.mp4` dura 79 secondi, ha 1.896
fotogrammi a 720 × 1280, video H.264 Main, audio AAC stereo e 15 capitoli.
Il PDF di revisione mostra un fronte per pagina nell’ordine della tabella
di riproduzione qui sotto. I 13 PNG inglesi originali da 3072 × 4608 sono
in `asset-sources/card-reviews/water-complete-20261201/cards-en/`.

| Inizio | Famiglia | Varianti mostrate |
| --- | --- | --- |
| 0:00 | Cannone di Bassa Marea | Rara, Epica, Leggendaria |
| 0:16 | Cannone di Alta Marea | Epica, Leggendaria |
| 0:27 | Condotto di Marea Laterale | Rara, Epica, Leggendaria |
| 0:42 | Disgregatore di Pressione Isobarica | Rara ai turni 1 e 2, Epica, Leggendaria |
| 1:03 | Ariete delle Fosse Abissali | Epica, Leggendaria e risposta dell’avversario |

Il controllo visivo dell’autore è aperto per le 13 varianti.

Per l'integrazione successiva all'approvazione: copiare i fronti EN e le basi
senza testo nel percorso ufficiale; iscrivere le 13 varianti nel registro
`approvedWeaponIntegration.json`; abilitare i testi in
`officialWeaponArt.js`/`cardTextAssets.js`; verificare collezione, Shop,
Hangar, realizzazione in arena A/B e build sul nuovo `main` senza sovrascrivere
il lavoro parallelo sugli altri elementi.
