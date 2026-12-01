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

La prova usa `OfficialFleetBattle3D` e `resolvePreparedFleetTurn`, con i valori
del catalogo e i bersagli/HP reali; la pagina `water-review.html` è solo una
fixture di revisione. Il video di GitHub Actions registra le selezioni e i
colpi reali; la traccia AAC è composta dai medesimi PCM delle cue Acqua del
gioco, sincronizzata con le durate del renderer. Non sostituisce la verifica
aptica sul dispositivo Android.

Verifiche locali iniziali: `tsc -b` e build principale riusciti; build della
pagina di revisione riuscita; sei test mirati sulle 13 varianti, timer della
Centralina, combo Bassa/Alta e inseguimento Isobarico riusciti. I test ora
controllano anche che il danno effettivo della partita corrisponda ai fronti:
Bassa/Alta Marea e l'Ariete evoluto usavano valori provvisori inferiori;
il ramo di revisione è stato corretto. Due test
legacy che leggono PNG approvati non erano eseguibili nel checkout parziale
locale perché quegli asset non erano materializzati; gli altri 294 casi della
selezione Acqua risultavano superati. Il job `water-complete-review.yml`
materializza i 13 PNG HD, controlla bordi e aree testo, poi registra la
battaglia. Il rapporto finale va aggiornato con l'esito effettivo del job.

Per l'integrazione successiva all'approvazione: copiare i fronti EN e le basi
senza testo nel percorso ufficiale; iscrivere le 13 varianti nel registro
`approvedWeaponIntegration.json`; abilitare i testi in
`officialWeaponArt.js`/`cardTextAssets.js`; verificare collezione, Shop,
Hangar, realizzazione in arena A/B e build sul nuovo `main` senza sovrascrivere
il lavoro parallelo sugli altri elementi.
