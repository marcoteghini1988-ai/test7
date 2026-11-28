# Sei carte Fuoco approvate e integrate — 28 novembre 2026

## Approvazione e integrazione

Il successivo «ok» dell'autore approva i sei fronti EN e gli effetti della revisione 2. Sono stati promossi i sei fronti e le sei basi neutre native, senza ricodifica, e i livelli testuali EN/IT. Il registro conta 64 varianti, di cui 11 Fuoco. I renderer, i suoni, i ritorni HP e i tempi condivisi sono collegati a `OfficialFleetBattle3D`; lo scenario `.maglio-review.html` usa questo componente e il risolutore effettivo. Il collaudo StackBlitz è completato: dodici casi nella partita ufficiale, sei basi native HD e video con audio. Dettagli e limite del salvataggio persistente in [VERIFICA_STACKBLITZ](collaudi/lotto-binario-fuoco-2026-11-28/VERIFICA_STACKBLITZ.md). Le registrazioni e le sezioni di preparazione qui sotto restano documentazione storica.

## Revisione approvata: inglese e tre firme visive distinte

L'autore ha segnalato la somiglianza degli effetti e la consegna in italiano.
La prima realizzazione e il suo filmato sono superati dalla revisione 2.
La regola dell'inglese era già nella procedura del 26/11: la presentazione
italiana è stata un errore di consegna. I sei fronti inglesi originali sono
stati riutilizzati e verificati per SHA-256; non sono state rigenerate
illustrazioni, cornici o testi. `preview-en.png` è la tavola principale.

| Arma | Volo e progressione | Contatto e conseguenze |
| --- | --- | --- |
| Binary Overload Cannon | Due masse di plasma con filamenti controrotanti; 1.140 / 1.260 / 1.480 ms nelle fasi di tiro T1/T3/T5. Un solo proiettile composto per bersaglio reale. | Compressione e due lobi di fiamma con fronte di pressione. Ricariche HP solo negli eventi effettivi. |
| Thermophagic Coupler Cannon | Ago lungo e rapido: 910 ms Epica, 740 ms Leggendaria. La Leggendaria aggiunge un mantello sfaccettato alla stessa punta. | Contatto stretto e termico. Un nastro di carica nell'Epica, tre intrecciati nella Leggendaria; cura separata, soltanto se il motore la produce. |
| Pressurized Crucible Howitzer | Capsula solida in parabola alta: 1.720 / 1.560 / 1.660 ms Rara/Epica/Leggendaria. Bronzo, camicia e alette rotanti argentate, stabilizzatori prismatici. | Esplosione più pesante, fumo transitorio e frammenti di rivestimento. Un colpo, nessuna Bruciatura o Energia aggiunta. |

Suoni e pattern aptici sono stati differenziati e sincronizzati alle nuove
tempistiche. Ogni azione finisce prima della successiva. Nello studio
dell'Accoppiatore compare anche il Binario compagno: il titolo ora segue
l'azione effettivamente mostrata, così il colpo del Binario non viene
presentato come se provenisse dall'Accoppiatore. Le didascalie e i fronti
predefiniti del nuovo filmato sono in inglese.

Il nuovo studio contiene otto sequenze, 63,733 secondi a 720×1280 / 30 fps,
con AAC stereo 48 kHz. Picco PCM: circa 0,271. Sono state verificate tutte
le sei varianti, lato B e Difesa; l'HTML conserva 25 casi del motore.
`comparison-en.png` mostra dettagli ingranditi di volo e contatto.
Prove e hash degli originali EN in `verifica-revisione-inglese.json`.

Lo studio consegnato prima dell’approvazione non è una registrazione
di partita StackBlitz; la vibrazione fisica non è stata collaudata.

## Preparazione iniziale e meccaniche conservate

I sei fronti sono completi e pronti per la revisione dell'utente. Le direzioni sono autorizzate dalla richiesta «procedi, sistema quello che devi sistemare e crea carte e effetti». L'approvazione grafica dei nuovi fronti rimane da ricevere: il registro delle immagini approvate e gli asset pubblici di gioco non sono stati modificati per questo lotto.

| Carta | Rarità | Comportamento nominale |
| --- | --- | --- |
| Cannone Binario a Sovraccarico | Leggendaria | Cinque turni propri: 8%, ricarica, 16%, ricarica, 20% a ciascuna nave nemica |
| Cannone Accoppiatore Termofagico | Epica | Un colpo da 34 HP per turno proprio, per due turni |
| Cannone Accoppiatore Termofagico | Leggendaria | Un colpo da 48 HP per turno proprio, per due turni |
| Obice a Crogiolo Pressurizzato | Rara | Un colpo: 32 HP ai supporti oppure 22 HP alla madre |
| Obice a Crogiolo Pressurizzato | Epica | Un colpo: 77 HP ai supporti oppure 53 HP alla madre |
| Obice a Crogiolo Pressurizzato | Leggendaria | Un colpo: 107 HP ai supporti oppure 74 HP alla madre |

I numeri sulle carte provengono da `WEAPON_NEAR_FINAL_VALUES`. Copertura, Difese, Arsenale e altri modificatori continuano a determinare gli HP effettivamente sottratti. I nomi sono quelli del catalogo corrente.

## Correzione dell'Accoppiatore

Il profilo confermato richiedeva l'alimentazione dagli HP nemici, mentre il motore applicava un costo del 3% alla madre alleata. Ora il primo colpo riuscito trattiene come carica fino al 3% degli HP massimi del bersaglio, entro il danno realmente inflitto da quello stesso colpo. Non viene sottratto un secondo pacchetto di HP. Nessun costo alla madre viene applicato dall'Accoppiatore.

Ogni colpo riuscito mantiene la cura già prevista: massimo 2% degli HP massimi della propria madre, entro il danno effettivo e gli HP mancanti. Un colpo bloccato non carica e non cura. Se il primo colpo è bloccato, il secondo può caricare. Le vecchie partite con il precedente profilo conservano il valore di ricarica del 3% senza produrre `NaN`.

Il bonus nominale di 30 HP al finale del Binario richiede un Accoppiatore carico, vivo, abilitato, nel proprio periodo operativo e con lo slot disponibile. Il bonus viene valutato nel momento del colpo finale. Durata di due turni e danni per rarità restano quelli esistenti. Una nuova replica olografica deve guadagnare la propria carica; non eredita quella nemica. Anche le descrizioni derivate dal catalogo sono state aggiornate.

I costi programmati del Binario restano invariati: al secondo turno 6% degli HP massimi della propria madre; al quarto turno 4% degli HP massimi di ciascuna alleata viva. Possono essere letali. La disabilitazione del fuoco non annulla questi costi programmati nel motore attuale.

## Grafica ed effetti

- Cornici ufficiali rosse per Carte Arma, a 3072 × 4608 RGBA. Rara bronzo, Epica argento, Leggendaria prismatica. Simboli ufficiali di Arma e Fuoco.
- Sei illustrazioni originali generate a 1448 × 1086, separate dalle cornici e dai testi. Il canvas HD della carta non viene presentato come risoluzione nativa dell'illustrazione.
- Le evoluzioni conservano i pezzi precedenti e aggiungono moduli: radiatori e gabbia termica nell'Accoppiatore; modulo di caricamento, camicia di raffreddamento e stabilizzatori prismatici nell'Obice.
- Sei basi senza testo, sei fronti inglesi, sei italiani e dodici livelli SVG distinti. L'inglese resta la lingua predefinita.
- Binario: due filamenti convergono in un singolo impulso; il finale segue i bersagli realmente risolti. Nei turni di ricarica compaiono solo i flussi HP effettivi.
- Accoppiatore: dardo sottile, filamenti termici e ritorni distinti per carica e cura, soltanto dopo gli eventi positivi del motore.
- Obice: una capsula pesante in arco. Scia, rivestimento, rotazione e impatto evolvono con la rarità. Nessuna Energia o Bruciatura viene inventata.
- La carta si ingrandisce prima dell'azione. Le azioni indipendenti si completano in sequenza; il ventaglio finale del Binario conserva i contatti della stessa azione.
- I colpi entrano dal bordo inferiore per A e superiore per B, con ascisse variabili. Scafi e barre HP seguono danni, costi e cure effettivi. La reazione dello scafo torna a zero al termine dell'impatto.
- Audio sintetizzato originale e sequenze aptiche condividono i tempi degli stessi eventi. La vibrazione fisica su telefono non è verificata.

Gli studi usano gli asset della plancia e delle navi del gioco e il risolutore effettivo. Il video è uno studio dell'effetto su eventi del motore, non una registrazione di partita da StackBlitz. I nuovi renderer sono predisposti come moduli condivisi con l'anteprima; la loro promozione nelle associazioni della battaglia avverrà insieme all'approvazione dei fronti.

## Verifiche

Suite mirata: 61 test superati fra `fireOverloadReview`, `fleetNextProvisionalWeapons`, `fleetNextProvisionalEdgeCases`, `cardTextLayers`, `weaponRendererBindings`, `fleetNextNextBalancedWeapons` e `fleetNextWeaponBalanceV2`. Include entrambi i lati, entrambi gli slot, madre e supporti, blocchi, scadenza, vecchi profili salvati, carica, cura e assenza di doppi prelievi. La build TypeScript/Vite è stata completata.

La verifica pixel dei sei fronti conferma zero cambiamenti nei pixel protetti della cornice, alfa esterna identica agli originali e nessun cambiamento fuori dai settori testo passando tra EN, IT e base neutra. I testi sono controllati con le metriche del font ufficiale.

L'HTML include 25 sequenze reali selezionabili. Il video contiene otto sequenze, tutte le sei varianti, il lato B e una Difesa: 65,733 secondi, 720 × 1280, 30 fps, H.264 e audio AAC stereo a 48 kHz. Il picco PCM misurato è circa 0,285, entro l'intervallo senza clipping.

## File e riproduzione

Fonti e fronti: `asset-sources/weapon-previews/lotto-binario-fuoco-2026-11-28/`. `manifest-review.json` conserva percorsi, parametri, hash, dimensioni e stato di revisione. `verifica-fronti.json` e `verifica-effetti.json` conservano le prove.

Come per gli altri fronti del progetto, i PNG nativi sono versionati in parti binarie con hash. `archive.json` e `chunks/` ricostruiscono gli stessi 27 file, inclusi illustrazioni, fronti, basi neutre e tavole. Il ricostruttore rifiuta parti corrotte prima di sostituire un file e non cambia compressione, risoluzione o pixel. Nessuno dei fronti del lotto viene promosso automaticamente nel gioco.

Eseguire, dalla radice, con Sharp, Canvas, esbuild e FFmpeg disponibili:

```sh
node scripts/previews/lotto-binario-fuoco-20261128/catalog.mjs /tmp/eclissi-binario-review
python scripts/previews/lotto-binario-fuoco-20261128/make-masks.py . /tmp/eclissi-binario-review
node scripts/previews/lotto-binario-fuoco-20261128/compose-cards.mjs /tmp/eclissi-binario-review
python scripts/previews/lotto-binario-fuoco-20261128/verify-frames.py . /tmp/eclissi-binario-review
node scripts/previews/lotto-binario-fuoco-20261128/export.mjs /tmp/eclissi-binario-review
```

Dopo l'approvazione dei fronti: promuovere le sei basi e i testi nei registri approvati, associare gli effetti condivisi alla battaglia, verificare il registro completo e collaudare sulla copia StackBlitz esistente. Questo lotto non dichiara già compiuti tali passaggi.

## Verifica alla ripresa del 28 novembre

Il lavoro è stato riallineato alle sei rinomine già approvate e salvate nel frattempo sul ramo `main`, conservandole integralmente. Ripetuti i 61 test mirati: 61 superati, zero fallimenti. I sei PNG originali necessari al controllo dei livelli testo sono stati materializzati e verificati per SHA-256 prima del test. Compilazione TypeScript/Vite riuscita con gli asset HD esistenti serviti dal repository, come nella configurazione StackBlitz; la build segnala la dimensione del bundle JavaScript.

Nessuna nuova approvazione grafica è stata dedotta dalla richiesta di continuare. I sei fronti e le direzioni dell'effetto restano quelli prodotti; il registro giocabile rimane in attesa della loro approvazione. L'inserimento dei renderer nella battaglia e il relativo collaudo StackBlitz sono ancora il passo successivo.

Materiale consegnato per la revisione:

- `Sei_Carte_Fuoco.png` — `libfile_7277f424ddf881918eb8e495c3396d95`.
- `Effetti_Armi_con_Audio.mp4` — `libfile_d2cd45223f488191be90440c5690e412`.
- `Carte_Fuoco_HD.zip` — `libfile_18bdc8ca23808191bb7a214a5bd786b8`.
- `Anteprima_Sei_Carte.html` — `libfile_298038e9b7748191a7ffb5b150915112`.

