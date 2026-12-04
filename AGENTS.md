# AGENT INSTRUCTIONS — ECLISSI STELLARE / test7

## Personaggi di lancio, 4 dicembre 2026

Approvati i 14 Operativi 01–14 e i 12 Boss 31–42. Il Tecnico di recupero
06 usa il secondo ritratto alieno. Le schede 15–30 restano fuori dal lancio.
Per la battaglia ufficiale prevalgono launchCharacters.json e characterEffects.js
in src/fleetNext. Le bozze di novembre e i vecchi effetti semplificati non
vanno ripristinati. I 12 Boss restano premi di vittoria con ID invariati.
Le basi HD senza testo e le miniature EN/IT sono in public/assets/launch-characters.
I 10 record con test=true conservano valori o durate da bilanciare. Aggiornare
insieme regole, testi, livelli SVG e miniature quando cambiano questi numeri.
Verifica dedicata con node --test src/launchCharacters.test.js.

## Macchine Madri, 3 dicembre 2026

Le 12 Madri e le 32 varianti usano solo le carte e le viste di
motherMachineArt.js. Voltillery usa le viste approvate per tutte le rarità.
Non ripristinare le vecchie scocche, nemmeno nei supporti o nella Home.
I 13 supporti restano indipendenti.
Velo Risanestro (support-model-n00) usa le quattro carte e le otto viste approvate.
La cura al secondo nel turno avversario è 0,06%, 0,10%, 0,15%, 0,20% degli HP massimi della Madre.
Baluardo Eliovetro (support-model-c01) usa quattro carte EN/IT e otto viste.
Alla distruzione cura la Madre viva una sola volta. Dalla Comune alla Leggendaria
recupera 8/10/12/15% degli HP massimi con limiti di 80/100/120/150 HP.
Prisma Silente (support-model-c02) blocca le trappole di rarità pari o inferiore
finché operativo. Il lucchetto indica solo lo stato del supporto e non rivela
l'identità o la rarità delle carte coperte. Quattro carte EN/IT e otto viste.
Corvo Cartasonda (support-model-c03) usa quattro carte EN/IT e otto viste.
All’inizio di ogni turno proprio, incluso il primo, ogni Corvo operativo sceglie
una carta tra le prime 1/2/3/4 secondo rarità. Le altre vanno in fondo
in ordine. Le due eventuali scelte condividono i 30 secondi del turno.
Alla scadenza entra la prima carta per ogni scelta pendente. Giocate invariate.
Armeria Binaria (support-model-r01) usa tre carte EN/IT e sei viste del
bisonte di Metallo. Rara, Epica e Leggendaria hanno 96/125/174 HP.
Doppia carica aumenta i danni Robot Attack del 50/75/100% finché operativa.
In battaglia moderna si applica il bonus maggiore più metà del secondo.
Relè Ionico (support-model-r02) usa le tre carte EN/IT e le sei viste
del lupo di Fulmine. HP 96/125/174. Il colpo potente spende sempre quattro
carte. Raffreddamento ridotto di un turno, minimo uno. L’Epica recupera
l’ultima carta spesa in mano, la Leggendaria nello slot con le cariche
residue. Conta solo il Relè operativo migliore, anche in fusione.
Scudo Nebuloso (support-model-e01) usa due carte EN/IT e quattro viste della
tartaruga di Ghiaccio. Epica 147 HP, Leggendaria 204 HP. Finché operativa
annulla i malus del Terreno e conserva i bonus. La Leggendaria converte
la penalità al danno inflitto dalla Madre in un bonus uguale, una volta sola
anche con doppioni o fusione. Nessuna inversione sui Robot Attack.
Fenice Energetica (support-model-e03) usa due carte EN/IT e quattro viste.
Alla prima distruzione crea carte Energia Comuni dell’elemento primario della
Madre nello slot unico. Epica 130 HP, 2 carte. Leggendaria 180 HP, 4 carte.
Eclisse Sacrificale (support-model-l01) usa la carta EN/IT e le viste del
cervo di Luce. Leggendaria, 180 HP. SACRIFICA ORA si attiva solo su scelta
durante i propri 30 secondi con almeno l’80% degli HP al tocco. Danno diretto
immediato di base pari al 25% degli HP massimi della Madre nemica. Il timer
prosegue. Passaggio e scadenza non attivano il sacrificio.
Spina Gravitazionale (support-model-l02) usa la carta EN/IT e le viste
dello scorpione di Gravità. Leggendaria, 174 HP. Se sopravvive a danni
nemici, durante il prossimo turno di chi l’ha colpita, finché resta
operativa, avvelena la Madre (0,07% dei suoi HP massimi al secondo) e
ciascun supporto (0,10% dei propri). Arrotondamento al decimo ogni secondo.
Titano della Tempesta (support-model-l03) usa la carta EN/IT e le viste
del mammut di Terra. Leggendaria, 204 HP. Alla distruzione Tempesta finale
manda il Personaggio e tutte le Robot Attack attive sul campo nemico
negli scarti dei proprietari. Non tocca HP, Energie, Terreno o Counter.
Arca Condensatrice (support-model-l04) usa la carta EN/IT e le viste
del polpo di Acqua. Leggendaria, 180 HP. Se operativa accumula una carica
a fine turno proprio anche con Passa. Alla terza scarica e riparte da zero.
Danno base del 2,5% degli HP massimi della Madre avversaria e del 4,5%
di quelli di ogni supporto nemico. Non consuma carte Energia.
Falce Spezzaterreni C04 mantiene l’ID tecnico terrain-half nei salvataggi.
Lama di vento sottrae 5/10/15/20 secondi alla Centralina avversaria
all’inizio di ogni turno proprio, incluso il primo, per ogni Falce operativa.
Il Terreno non influisce. Quattro carte EN/IT e otto viste della mantide di Vento.
Conservare gli ID per i salvataggi e la sospensione delle 120 esclusive.

## Robot Attack, conversione delle carte Fuoco del 2 dicembre 2026

Quando una chat riceve un elemento, seguire la [guida alla sostituzione o creazione delle carte Robot Attack dalla vecchia categoria Carte Arma](docs/SOSTITUZIONE_O_CREAZIONE_CARTE_ROBOT_ATTACK_DALLA_VECCHIA_CATEGORIA_CARTE_ARMA.md) per preparare il lotto completo e integrare le varianti approvate.

La categoria delle precedenti Carte Arma ora si chiama **Robot Attack** in entrambe le lingue. La stessa dicitura e il volto meccanico con una sola lente identificano i due slot in battaglia. Le precedenti carte Attacco classificate Strategia conservano la loro categoria.

Seguire la [procedura di creazione delle carte](docs/PROCEDURA_OBBLIGATORIA_CREAZIONE_CARTE.md) e il [catalogo delle conversioni per elemento e rarità](docs/ROBOT_ATTACK_CATALOGO.md). Il Fuoco comprende 30 carte ufficiali distribuite in 11 famiglie. Mazzi ed evoluzioni continuano a usare gli ID esistenti. Il Ghiaccio comprende 35 varianti in 10 famiglie. Tutte e 35 usano i fronti Robot Attack approvati il 2 dicembre e le dieci animazioni Ghiaccio già presenti in battaglia.


## Robot Attack Metallo, fronti e animazioni approvati

Le 11 famiglie Metallo usano i 33 fronti approvati il 2 dicembre 2026, con scritte EN/IT nel pannello ufficiale a tre fasce. Il registro delle integrazioni associa a ogni ID fronte HD, base senza testo, miniatura e illustrazione. Il 3 dicembre l’autore ha approvato le animazioni di Batteria di Rivetti Magnetici, Obice a Pioggia di Schegge e Impattatore di Arqevrasto. Tutte le 33 varianti usano ora effetti di battaglia dedicati.

## Falco Binario R01 — Macchina Madre, 02/12/2026

Il modello approvato è il rapace meccanico con le due lenti cremisi della
Batteria Gemella alle radici delle ali e la Canna Diamante nel petto.
Parte dalla Rara con elemento Metallo. L’Epica aggiunge Vento e le superfici
alari d’argento. La Leggendaria ha le punte alari divise e il diaframma
d’ottone attorno alla Canna Diamante.
Catalogo, negozio e Hangar usano le tre basi HD in
`public/assets/mother-cards/falco-binario/` con testo EN/IT separato.
La plancia mostra il retro al giocatore e il fronte all’avversario per la
rarità di ciascuna copia. Le sei viste sono in
`public/assets/mother-machines/falco-binario/` e le sei immagini sorgenti
in `asset-sources/mother-machines/falco-binario/`.
La base Leggendaria usa una compressione PNG senza perdita. Con Pillow
13.0.0, `save(..., format='PNG', compress_level=5)` riproduce il PNG
approvato (SHA-256 `8c935741af1364b23134f3223736511dfa677934252a22f2f02e357f2bfa2c22`).

## Corvo a Impulsi C03 — quarta Macchina Madre, 02/12/2026

L’autore ha approvato le quattro carte e le otto viste di battaglia. Catalogo,
Shop e Hangar usano le basi HD in `public/assets/mother-cards/corvo-a-impulsi/`
con scritte EN/IT separate. La Mitraglia Verde e l’Arco Crepuscolo sono visibili
dalla Comune. La Rara aggiunge le alette di bronzo. L’Epica aggiunge l’affinità
Fulmine a Ombra e le penne conduttrici d’argento. Sulla Leggendaria si aprono
cinque piastre di opale nero. La battaglia usa il retro della madre equipaggiata
e il fronte di quella avversaria in `public/assets/mother-machines/corvo-a-impulsi/`.
Le basi Rara, Epica e Leggendaria hanno una compressione PNG senza perdita.
Pillow 13.0.0 con `convert('RGB')` e `save(..., format='PNG', compress_level=5)`
ricostruisce da ciascuna base i byte del corrispondente PNG approvato.
Illustrazioni e tavole fronte/retro originali sono in
`asset-sources/mother-machines/corvo-a-impulsi/`. Il Generatore prenota
un colpo su un bersaglio con due o quattro Carte Energia fisiche.

## Robot Attack Ombra approvate il 2 dicembre 2026

Le 8 famiglie Ombra giocabili comprendono 27 carte con evoluzioni. Il registro
`src/fleetNext/approvedWeaponIntegration.json` collega ciascun ID al fronte HD
approvato, alla base senza testo, alla miniatura e all’illustrazione originale.
Le scritte inglesi e italiane sono in `fleet-weapon-fronts/robot-attack/text/`.
Gli stessi ID conservano mazzi, costi e animazioni di battaglia. Le identità
degli effetti sono in `docs/CATALOGO_IDENTITA_EFFETTI_ARMI.json`.
Le due famiglie Ombra legate ai Personaggi restano da progettare.


## Vespa di Vetro C02 — terza Macchina Madre ufficiale, 01/12/2026

L’autore ha approvato la manta Acqua nelle quattro rarità. Catalogo, Shop e
Hangar usano le basi HD in `public/assets/mother-cards/vespa-di-vetro/` con
testi EN/IT separati. La Rara apre le lamelle in bronzo e vetro. L’Epica
mostra l’emettitore dorsale. La Leggendaria ha tre pinne opalescenti per lato.
In battaglia la copia equipaggiata sceglie il retro per il giocatore e il
fronte per l’avversario tra gli otto PNG in `public/assets/mother-machines/vespa-di-vetro/`.
Le illustrazioni e le tavole originali delle due viste sono in
`asset-sources/mother-machines/vespa-di-vetro/`. Il Lanciatore Prisma W03
colpisce un bersaglio con due Carte Energia fisiche per il colpo rapido o
quattro per il caricato. Le animazioni di movimento dedicate sono da progettare.

## Ariete Acqua E/L — due anteprime complete da approvare, 01/12/2026

Dopo l’approvazione dei precedenti sei effetti, l’autore ha scritto «procedi»
per le evoluzioni Epica e Leggendaria dell’Ariete. Le due nuove anteprime
sono complete nelle cornici PNG originali, con simboli e font verificati;
nomi e testi EN/IT sono strati indipendenti. Non sono ancora approvate né
inserite nei fronti giocabili. Il registro sorgente resta a 135, Acqua a 17.

Epica: 53/85/114 HP. Leggendaria: 74/120/161 HP. Livelli per zero/una/due
Carte Energia Acqua fisiche presenti e non consumate, un solo colpo e un
turno proprio. Giogo e due attuatori d’argento aggiunti all’Epica; quattro
piastre prismatiche articolate aggiunte alla Leggendaria conservando i
pezzi precedenti. Nessuna nuova abilità nasce da questi dettagli.

13 sorgenti originali verificate, 16 scenari del motore e quattro layout
EN/IT controllati. Illustrazioni AI native 1448×1086; fronti 3072×4608.
Gli effetti E/L sono soltanto proposti: il video della Rara già approvato
non attesta le due nuove varianti. Dopo il giudizio sui fronti integrare
soltanto queste due e creare/collaudare gli effetti nella plancia ufficiale.
Non rigenerare la Rara o le altre 17 carte Acqua approvate.
Stato, immagini e ricetta: docs/LOTTO_ACQUA_ARIETE_EVOLUZIONI_2026-12-01.json.

## Lince Solare C01: seconda Macchina Madre ufficiale — 01/12/2026

L'autore ha approvato le quattro carte e le viste fronte/retro della seconda
Macchina Madre, C01 Lince Solare (Fuoco). Le carte nel Catalogo, Shop e Hangar
usano i quattro fronti originali senza testo in `public/assets/mother-cards/lince-solare/`
con scritte EN/IT sovrapposte. Le cornici ufficiali restano grafite, bronzo,
argento e cristallo prismatico; la Leggendaria non diventa interamente rossa.
Le viste della battaglia sono otto PNG separati in
`public/assets/mother-machines/lince-solare/`: fronte al nemico, retro al
giocatore, una coppia per rarità. Comune/Rara hanno un laser centrale;
Epica/Leggendaria mostrano anche un emettitore laterale. Non usare flip CSS o
le precedenti immagini di profilo. I nuovi effetti di movimento e l'eventuale
azione distinta del secondo emettitore restano da progettare; il Generatore
risolve ancora un solo colpo prenotato alle soglie di 2/4 Carte Energia.
La DEF stampata è la percentuale sottratta ai danni diretti alla madre dopo
limiti per colpo/turno; l'HP delle Comuni include il moltiplicatore 1,15
della battaglia ufficiale (C01: 339). Ricetta e stato:
`docs/LINCE_SOLARE_CARTE_MADRE_2026-12-01.md`.

## Dieci famiglie Ghiaccio, 35 varianti approvate — 01/12/2026

L'autore ha confermato con «ok» le 35 carte mostrate nelle cornici ufficiali
rosse e gli effetti Ghiaccio già visti nella battaglia ufficiale. Dal 2 dicembre gli stessi ID usano i 35 fronti Robot Attack e le basi senza scritte in
`public/assets/fleet-weapon-fronts/robot-attack/`. Le illustrazioni approvate sono in
`asset-sources/robot-attack/ice/`. Nome, numeri, rarità,
simboli e regole sono nel registro
`docs/GHIACCIO_35_CARTE_APPROVATE_2026-12-01.json`. I testi sono livelli
EN/IT separati, con inglese predefinito. Il registro attivo conta 135 fronti.

I dieci effetti visivi hanno motivi, suoni e contatti distinti, prendono i
colpi reali del motore e partono dal lato del giocatore o dell'avversario.
Il Compressore somma fino a due cariche Ghiaccio disponibili in un solo
colpo, una verifica Difesa e nessun consumo di Energia. Non sostituire i
fronti approvati con anteprime o forme generiche; StackBlitz resta il monitor
del codice salvato su GitHub.


## Diffusore / Torretta / Ariete — fronti ed effetti approvati

L’autore ha risposto «ok, gli effetti?» alle sei anteprime: i fronti sono
approvati e il loro inserimento è autorizzato. Non rigenerare le immagini,
non chiedere di nuovo conferma. Registro a 100 fronti; dodici PNG originali
3072×4608 esatti, con testi EN/IT indipendenti. Il workflow 46610201022 ha
materializzato i PNG con hash verificati nel commit 8d756c30a65a69e72e79c1476c9b6a463b42e820.

Effetti implementati: Diffusore E/L sviluppa il ventaglio liquido R approvato;
Torretta R/E/L usa un getto liquido curvo con secondo getto soltanto dal
vero bonus Personaggio su un altro bersaglio; Ariete R emette un unico
impulso idraulico largo e deformabile. Risorse e Personaggio coinvolti sono
rappresentati sulle carte; suoni originali e aptica seguono gli stessi
contatti degli scafi. Valori, costi, durata e bersagli del motore invariati.
L’autore ha approvato i sei effetti con «ok» dopo il video MP4 compatibile;
non confonderli con i precedenti undici Acqua approvati. Nessuna prova fisica
della vibrazione. Stato: src/fleetNext/waterTrackingIntegrationReview.json.

Prova StackBlitz sul commit ed3eb56de6f7d7bad80109aa310674ea825ca4a9:
915 sorgenti, sei varianti, 17 casi, 57 proiettili A/B e due slot Arma.
Personaggio assente/attivo/scaduto, secondo bersaglio mancante, Energia
fisica 0/1/2 e singola Rara da due cariche, Difese e supporto distrutto.
Contatti e reazioni degli scafi osservati per tutte e tre le famiglie;
zero errori applicativi nella registrazione. 177 nuovi test e 680 regressioni
passati, TypeScript/Vite/struttura riusciti; esclusioni e vecchi limiti CI
documentati in docs/collaudi/water-tracking-2026-12-01/VERIFICA.md.
Video reale con audio, velocità originale, 3:07 e nomi dei casi:
https://chatgpt.com/library?file_id=libfile_1422184556b48191b85d9b768c9c5f54&account_id=personal
Originale integrale:
https://chatgpt.com/library?file_id=libfile_f1b028fc7db081919dbd6574b2f0d402&account_id=personal
Approvazione effetti ricevuta con «ok» il 01/12/2026 sul video compatibile:
https://chatgpt.com/library?file_id=libfile_2cfc4c7ce3388191960c3450225b70cf&account_id=personal
Il profilo delle sei varianti non è più in review. Conservare i 17 casi reali
e gli stessi PNG approvati; nessuna nuova conferma sul medesimo lotto.
L’Acqua ha ora 17 fronti/effetti approvati; il registro generale, inclusa
l’integrazione Ghiaccio dell’altra chat, conta 135 fronti.
Prossime evoluzioni sicuramente mancanti: Ariete Acqua E/L. Bassa/Alta
Marea hanno ancora profili e rarità da definire: non inventarli nel nuovo lotto.


## Prossime sei anteprime Acqua — 01/12/2026

Dopo il video di 2:24 l’autore ha scritto «ok procedi»: i sei effetti del
lotto Gemellata/Doppia Mandata/Diffusore sono approvati. Nessuna nuova
richiesta di conferma sul medesimo video.

Le sei anteprime sotto sono poi approvate con «ok, gli effetti?»:
Diffusore E/L (58/43/37 e 81/61/54 HP sui reali livelli 0/1/2 Energie),
Torretta Acqua R/E/L (22/53/74 HP, bonus 14/34/46 HP solo con Personaggio
attivo e altro bersaglio disponibile), Ariete Abissale R (22/36/48 HP,
un solo colpo con 0/1/2 Energie Acqua fisiche presenti e non consumate).
I nomi inglesi proposti sono Tidal Fan Diffuser, Hydrotracking Turret,
Abyssal Hydraulic Ram. Conservare gli ID: la Torretta ha un ID storico
“crioguidata” ma è Acqua, senza effetti Ghiaccio.

Sei fronti 3072×4608 nelle cornici originali, arte AI 1448×1086 distinta e
progressiva, testi EN/IT indipendenti. Undici sorgenti e dodici layout
verificati; 15 scenari offline confermano i valori stampati. Registro
attivo a 100 dopo il nuovo inserimento. Gli effetti sono implementati,
collaudati live e approvati dall’autore con «ok» dopo il video compatibile. Non mostrare il video del lotto precedente come prova di
queste sei carte. Stato e collegamenti alle immagini:
`docs/LOTTO_ACQUA_DIFFUSORE_TORRETTA_ARIETE_2026-12-01.md`.
Ricetta, sei originali AI e prompt:
`asset-sources/card-reviews/water-fan-tracking-ram-20261201/`.

## Voltillery: carte della Macchina Madre N00 — 30/11/2026

L'autore ha approvato con «ok procediamo» le quattro anteprime corrette e il
loro inserimento come carte collezionabili. Shop e Hangar usano i PNG senza
testo `public/assets/mother-cards/voltillery/` con testi EN/IT separati;
il nome pubblico di N00 è Voltillery, elemento Fulmine. La Leggendaria conserva
la cornice ufficiale in cristallo prismatico. Le soglie del Generatore sono
due/quattro **Carte Energia fisiche di qualsiasi elemento**: la scritta
«Lightning Energy» delle vecchie anteprime non è una regola del motore.
L'attacco laterale Epico, la scarica combinata Leggendaria, i loro effetti in
battaglia sono lavoro
successivo: non descriverli come già giocabili. Stato e sorgenti:
`docs/VOLTILLERY_CARTE_MADRE_2026-11-30.md`.

## Smontaggio accantonato — 30/11/2026

Su richiesta dell'autore, le quattro rarità di Smontaggio Forzato non sono
più giocabili: i componenti montabili sono stati rimandati. Non mostrarle in
Shop, regole o battaglia e non inserirle in nuovi mazzi; preservare copie già
possedute nell'archivio dell'inventario. Conservare la definizione e la logica
per una futura revisione. Scarica Sifone Epica e Leggendaria resta attiva.
Il catalogo Strategia giocabile passa da 100 a 96 versioni; il gruppo di questa
chat resta a 61 carte (48 numerate più 13 Fusioni).

## Sei fronti Acqua ed effetti approvati — 01/12/2026

Dopo le sei anteprime l’autore ha risposto «ok, gli effetti?». Sono approvati
Gemellata E/L, Idrocannone a Doppia Mandata R/E/L, Diffusore di Marea R.
Non rigenerare immagini o richiedere la stessa conferma. Registro a 94 fronti;
le dodici immagini/basi 3072×4608 conservano esattamente i byte mostrati.
Gli effetti sono ora implementati: due fronti aerati e pieghe controrotanti
per Gemellata; un flusso liquido avvolto con spruzzo torsionale per Idrocannone,
uno per ciascuno dei due turni propri reali; ventaglio di lamina Acqua sui veri
1/2/3 bersagli del Diffusore. Stesse HP, coperture e Difese del motore.
Il Diffusore conta Carte Energia fisiche, non cariche, senza consumarle.
Le carte effettivamente partecipanti sono mostrate nello slot Energia.
I nuovi effetti sono stati collaudati nella battaglia ufficiale StackBlitz
sul commit 6aec5f28461328c54ea6d1dae3191cabbc15fcae: 907 sorgenti,
sei varianti, 14 casi e 46 proiettili A/B. Secondo turno reale delle tre
Idrocannone, Diffusore con 0/1/2 Energie e con una sola Energia Rara da due
cariche, Difesa e cambio bersaglio dopo distruzione, anche nello slot 2.
Video con audio della scheda, 2:24, velocità originale e nomi dei casi:
https://chatgpt.com/library?file_id=libfile_39a312c641a8819196495831d2791129&account_id=personal
Originale integrale:
https://chatgpt.com/library?file_id=libfile_8126a906afb08191ab0a064faf13f7e4&account_id=personal
115 nuovi test e 578 regressioni passati, TypeScript/Vite/struttura riusciti;
zero errori applicativi nella registrazione. Il CI generale conserva i due
controlli statici già falliti e il vecchio selettore della home mobile;
non descrivere l’intero repository come verde. Dettagli:
docs/collaudi/water-flow-2026-12-01/VERIFICA.md.
L’autore ha approvato il video con «ok procedi» il 01/12/2026.
I sei nuovi effetti sono ora approvati e non più in review;
non confonderli con i cinque Acqua R2 già approvati. Nessuna attestazione di
vibrazione fisica. Torretta Fuoco L resta fuori da questo lotto.
Stato: src/fleetNext/waterFlowIntegrationReview.json.

## Approvazione Acqua R2 e prossimo lotto — 01/12/2026

Dopo il video R2 di 1:13 con i cinque effetti Acqua l’autore ha risposto
«ok procedi». Cannone Abissale C/R/E/L e Batteria Gemellata Rara approvati,
senza rigenerare fronti o effetti. Il loro profilo non è più in review.
Torretta Fuoco L esclusa dalla ripresa: resta in attesa di giudizio.
La revisione 1 Acqua resta respinta. Nessun test fisico dell’aptica.
Lotto successivo ora integrato e collaudato: Gemellata E/L (2×43/61 HP), Idrocannone a Doppia
Mandata R/E/L (21/49/70 HP in ciascuno di due turni propri), Diffusore di Marea
R (24/18/16 HP su fino a 1/2/3 bersagli con 0/1/2 Carte Energia Acqua fisiche,
non consumate; Difese valide, copertura madre ignorata quando bersagliata).
PNG 3072×4608 nelle cornici originali, arte AI distinta e progressiva,
SVG/JSON EN/IT separati. I sei fronti sono approvati con «ok, gli effetti?»
e attivi: registro a 94. I nuovi effetti sono implementati e collaudati nella
battaglia ufficiale, e approvati dall’autore con «ok procedi» sul video da 2:24.
Ricetta e originali:
asset-sources/card-reviews/water-twin-dualfeed-fan-20261201/.
Stato: docs/LOTTO_ACQUA_GEMELLATA_MANDATA_DIFFUSORE_2026-12-01.md.

## Acqua: revisione 1 respinta, revisione 2 collaudata — 30/11/2026

L'autore ha detto «e questi li chiami effetti di attacchi acqua?» dopo il video
Abissale/Gemellata. R1 Acqua è respinta: cilindro simile a vetro e cresta solida.
I cinque fronti Acqua restano approvati; danni, bersagli, costi e due colpi della
Gemellata invariati. Torretta Fuoco L esclusa da questo rifacimento.
R2: getto turbolento deformabile con filamenti e gocce; due fronti larghi con
schiuma mobile, pieghe aperte e spruzzi. Un primo controllo R2 mostrava ancora
una sagoma da placca: rimossa, poi ripetuta tutta la registrazione. Nuovi suoni
originali di flusso e brevi risonanze liquide sugli stessi eventi reali.

Collaudo ufficiale StackBlitz su d75b0d9d598e534c94eaee10d7f158f4d869f908:
900 sorgenti, sette casi, cinque varianti, 20 proiettili A/B; due slot,
0/1/2 supporti, madre, Difesa e cambio bersaglio. Zero errori applicativi durante
la registrazione. 578 test mirati passati, 79 Acqua ripetuti dopo la correzione
finale; TypeScript, Vite, struttura e quattro test bootstrap riusciti. Cinque
test hash di PNG invariati non ripetuti nel checkout parziale. Nessun PNG cambiato.
Il bootstrap salvato resta su main con dodici script; la ricerca del ramo usa
una query temporale per non riprendere una risposta GitHub in cache.

Video reale R2 con audio, 1:13, velocità originale:
https://chatgpt.com/library?file_id=libfile_a888f33a0c88819184cf1a99e2fee1a6&account_id=personal
Originale integrale:
https://chatgpt.com/library?file_id=libfile_b063844a95448191b2db2560b30382eb&account_id=personal

R2 approvata dall’autore con «ok procedi» il 01/12/2026; il collaudo
precedente era soltanto prova tecnica. Vibrazione fisica sul telefono non verificata. Non mostrare il video
R1 come risultato aggiornato. Rapporto e dati: docs/collaudi/water-r2-2026-11-30/.

## Sei fronti Torretta / Abissale / Gemellata — integrati e collaudati, 30/11/2026

L'autore ha chiesto «ok, procedi con gli effetti» dopo le sei anteprime complete.
Inseriti Pyroclastic Targeting Turret L (102 HP, +35% solo con Artificiere attivo),
Abyssal Compression Cannon C/R/E/L (16/40/95/133 HP, un colpo) e
Twin Hydroballistic Battery R (due colpi indipendenti da 18 HP).
Registro 88 fronti: dodici PNG originali 3072×4608 byte per byte, testi EN/IT separati.
Non richiedere di nuovo l'approvazione degli stessi fronti. L'Artificiere resta
proposto e non giocabile.

Descrizione storica R1, respinta per Acqua: cilindro di acqua compressa, cavitazione, pieghe liquide, gocce e corona
idraulica; le quattro rarità sviluppano la stessa identità senza aggiungere colpi.
Batteria: due creste liquide ripiegate, lanciate a 430 ms; la seconda segue il nuovo
bersaglio solo se il primo è davvero distrutto. Torretta L: sviluppo della cresta
Fuoco r2 con due riccioli di combustione e cenere. Suoni originali e aptica dagli
eventi; nessun danno, costo, bypass o stato inventato. Difesa e mancata emissione
restano distinti. Il catalogo contiene 31 famiglie e 88 varianti.

Collaudo reale StackBlitz su f820c35424ef7dfc1125cd16cb6245d58be98c89:
898 sorgenti, otto casi, sei varianti e 22 proiettili A/B; due slot, 0/1/2 supporti,
madre, Difesa e cambio bersaglio. Nessun errore applicativo durante i casi registrati.
Rimossi due richiami al setter Smontaggio già eliminato: causavano ReferenceError
dopo ESEGUI e al riavvio. La ripresa finale è successiva alla correzione.
Bootstrap salvato e ricaricato su main, tutti i dodici script conservati:
non ripristinare il riferimento fisso 55cde2d. 590 test mirati passati, TypeScript,
Vite e struttura riusciti; 82 test ripetuti dopo la correzione UI.

Video storico R1 (Acqua respinta), 1:23, selezione degli otto casi alla velocità originale:
https://chatgpt.com/library?file_id=libfile_6e59748ca4b08191baf986c90583b130&account_id=personal
Originale integrale, inclusa la preparazione:
https://chatgpt.com/library?file_id=libfile_fd9666b660d88191aead94a6d1fac20d&account_id=personal

I nuovi effetti aspettano il giudizio visivo dell'autore; il collaudo non è una
loro approvazione. La precedente accettazione r2 riguarda Nucleo C/R/E/L e
Torretta R/E. Vibrazione fisica sul telefono ancora da verificare.
Stato/hash: src/fleetNext/abyssTwinIntegrationReview.json.
Rapporto: docs/collaudi/abyss-twin-2026-11-30/VERIFICA.md.
Ripristino: scripts/restore-abyss-twin-fronts.mjs; ricetta originale:
asset-sources/card-reviews/turret-abyss-twin-20261130.

## Effetti unici per ogni famiglia — correzione prioritaria 30/11/2026

L'autore ha rifiutato gli effetti Nucleo/Torretta revisione 1 perché simili
ad altre carte. I fronti restano approvati; la precedente accettazione
delle forme non certifica più i due effetti rifiutati.
Prima di ogni nuovo effetto aprire `docs/CATALOGO_IDENTITA_EFFETTI_ARMI.json`,
il catalogo giocabile e i renderer delle famiglie già create. Confrontare
sagoma, movimento, scia, contatto e suono prima di scegliere la nuova identità.
Una diversa etichetta, colore, grandezza o test superato non dimostra unicità.
Ogni famiglia deve distinguersi dalle altre; le sue evoluzioni devono invece
restare riconoscibili come evoluzioni dello stesso effetto.
La natura fisica dell'elemento deve essere evidente: per il Fuoco vere fiamme
mobili, combustione, gas caldi, brace e fumo quando pertinenti, senza ridurlo
ad aghi laser, poligoni luminosi o sfere energetiche ricolorate.
Aggiornare il catalogo anche quando una versione viene respinta.

Rifacimento autorizzato con «queste rifalle». Revisione 2 Nucleo: fiamma a
convezione e deflagrazione ascendente; Torretta: cresta piroclastica curva e
contatto tangenziale. Suoni di combustione e aptica sincronizzati.
Un solo colpo reale per carta; danni, costi e condizioni invariati.
Collaudo revisione 2 concluso sul sorgente 55cde2db1908dd4440beddf00f8b7858f665acfc,
882 sorgenti salvati/ricaricati: sei varianti, dodici colpi A/B, due slot,
0/1/2 supporti, Difesa A/B e fuoco impedito. Video nuovo con audio, 1:04:
https://chatgpt.com/library?file_id=libfile_167ddf0421c4819183b6ee5f896b4569&account_id=personal
455 test mirati, TypeScript, build e struttura passati. Revisione 2 approvata dall'autore con «ok procediamo».
Vibrazione fisica non verificata.
Rapporto: docs/collaudi/core-targeting-r2-2026-11-30/VERIFICA.md.

## Sei fronti Nucleo / Torretta approvati — 30/11/2026

Incandescent Core Cannon C/R/E/L e Pyroclastic Targeting Turret R/E:
82 fronti totali, dodici PNG nativi approvati e testi EN/IT conservati.
Il precedente video sul sorgente bbed585b documenta soltanto la revisione 1,
poi respinta dall'autore. La revisione corrente degli effetti è la 2,
descritta nella sezione prioritaria e nel rapporto nuovo.
La Torretta Legendary resta fuori dal lotto. Il Personaggio Artificiere
associato è ancora proposto e non giocabile; non abilitarlo implicitamente.


## Carte Strategia numerate integrate — 30/11/2026

L'autore ha fermato la progettazione alle funzioni già confermate e autorizzato
l'inserimento nel gioco ufficiale. Il registro giocabile contiene 33 funzioni
distinte, 48 carte considerando le quattro rarità delle funzioni 34–38.
Le 13 Carte Fusione Supporto appartengono alle Carte Strategia: «Fusione» indica
il loro effetto, non una categoria distinta. La proposta 41 non è stata approvata.
I nomi «Strategy 01» ecc. sono segnaposto, da decidere con
l'autore. Testi EN/IT sono separati nelle risorse `strategyTexts.*.json`.

Catalogo, acquisizione, mazzo e partita sono collegati in `strategyCards.js`,
`strategyEffects.js`, `nextDeckLoadout.js` e `combat.js`. Le scelte sono nella
plancia ufficiale; 34–37 sospendono per 1/2/3 turni avversari o scartano alla
rarità Leggendaria, 38 scarta 1/2/3/tutte le Energie fisiche, 40 consente tutte
le carte in mano nel turno rispettando gli slot compromessi. La 32 fa sparare
le Armi rivelate nello stesso turno e poi le scarta. I numeri di bilanciamento
e la grafica definitiva delle nuove Strategie restano da concordare.
La verifica mirata è `node --test src/fleetNext/strategyCards.test.js`.

## Sei fronti Ventaglio / Frammenti approvati — 30/11/2026

Dopo la correzione del Cannone da pistola ad artiglieria pesante, l’autore
ha risposto «ok». Il lotto Fan-Shaped Flamethrower C/R/E/L e Fragment-Fed
Cannon E/L è approvato e l’inserimento su test7/main è autorizzato.
Non chiedere nuovamente l’approvazione dello stesso lotto.
Il registro passa da 70 a 76 fronti. Quattro Lanciafiamme r3 invariati;
due Cannoni r4 senza impugnatura. Effetti: una cortina continua e un vortice
singolo alimentato dai veri scarti. Conservare valori, costi e meccaniche.
Stato, verifica e collaudo: docs/LOTTO_VENTAGLIO_FRAMMENTI_FUOCO_2026-11-30.md.
Collaudo reale StackBlitz concluso sul sorgente 5203f4e: sei varianti,
entrambi i lati, 28 contatti e video con audio. 332 test mirati passati;
i due errori del preflight generale sono precedenti al lotto e documentati.


## Cannone dei Frammenti: sagoma da cannone — correzione 30/11/2026

L'autore ha rifiutato le due illustrazioni con impugnatura da pistola.
Il Cannone dei Frammenti deve apparire come un cannone pesante da flotta:
canna lunga e spessa, culatta, sistema di rinculo e corpo meccanico continuo.
Niente impugnatura, grilletto o sagoma da pistola. Non aggiungere per questo
pareti o piedistalli. L'Epica conserva materiali d'argento, collettore
posteriore e singolo vortice arancione; la Leggendaria mantiene lo stesso
cannone e aggiunge le piastre articolate in cristallo prismatico.
Questa correzione riguarda solo le due illustrazioni del Cannone:
cornici, simboli, testi, valori e direzione del colpo restano invariati.
I quattro Lanciafiamme non sono stati modificati.
Le due immagini r3 con impugnatura sono respinte; stato e sorgenti
correnti nella revisione r4 documentata in
`docs/REVISIONE_GRAFICA_ARMI_COMPLETE_2026-11-30.md`.


## Armi complete e varietà di struttura — correzione dell'autore 30/11/2026

L'autore ha osservato «perche le crei tutte con una base o attacate a una
parete», poi ha corretto la revisione: «ma cosa è, devi creare carte armi,
non dei pezzi di metallo».

Il requisito di modellabilità 3D richiede un'arma completa e riconoscibile:
corpo funzionale, alimentazione, condotti e parte offensiva coerente con la
carta. Non impone una parete, un piedistallo o lo stesso supporto a ogni
famiglia. Variare davvero forma e configurazione. Togliere i sostegni non
autorizza a ridurre l'arma a una piastra, un emettitore isolato, una sfera o
un componente astratto. Il soggetto deve leggersi a prima vista come
armamento completo, mantenendo l'identità attraverso le evoluzioni.

Le prime prove Ventaglio/Frammenti fissate alla parete e le successive prove
con corpi autonomi semplificati sono state respinte: non usarle come immagini
approvate o inserirle nei fronti giocabili. Le due direzioni dei colpi e i
valori già confermati restano conservati. Una nuova prova dell'arma completa
deve essere mostrata prima di ripetere il lotto intero.
Stato: docs/REVISIONE_GRAFICA_ARMI_COMPLETE_2026-11-30.md.



## Sei fronti Batteria / Condensatore confermati — 29/11/2026

Dopo aver ricevuto il video della battaglia ufficiale e la proposta GitHub #3,
l'autore ha risposto «confermo» alla richiesta di inserire questo lotto su
`test7/main`. Questa conferma autorizza il passaggio a main e supera il precedente
blocco automatico per autorizzazione giudicata non abbastanza esplicita.
Non richiedere nuovamente l'approvazione per questo stesso inserimento.

Approvati fronti HD inglesi e basi senza testo per Rara/Epica/Leggendaria sia di
Three-Nozzle Thermal Battery sia di Pyroballistic Capacitor Cannon. Due renderer
di colpo, audio e contatti specifici sono collegati alla plancia ufficiale e agli
eventi del motore; sovrapposizioni EN/IT separate. Il costo del Condensatore resta
0/1/2 cariche Fuoco reali. Registro approvato: 70 fronti (22 Metallo, 31 Fulmine,
17 Fuoco). Stato e hash in `src/fleetNext/thermalFireIntegrationReview.json`.

Collaudo StackBlitz effettivo sul commit `45d8523331a33528766a2ac74fb2dce4eb1b6ecd`,
849 sorgenti: tutte le varianti, entrambi i lati, due slot, Energia 2→0 / 3→1 / 4→2,
Difesa e mancato consumo a fuoco disabilitato. Video reale 900×1600 con audio, 187 s.
89 test mirati e build passati. La vibrazione fisica sul telefono resta da provare.
GitHub main conserva codice e risorse; StackBlitz resta il monitor dello stesso
progetto esistente. Procedura e rapporto:
`docs/LOTTO_BATTERIA_CONDENSATORE_FUOCO_2026-11-29.md`.

## Le 120 vecchie esclusive delle madri sono sospese — 29/11/2026

Correzione dell'autore: le dieci carte finora create per ognuna delle dodici
madri non corrispondono alle Carte Componente immaginate. Conservare catalogo,
motori e documentazione come archivio consultabile, ma non sbloccare, pescare,
equipaggiare, potenziare o giocare queste 120 definizioni nelle partite nuove.
Le future Carte Componente saranno specifiche della macchina, pescate e montate
in combattimento, con cambiamenti visibili del modello; progettazione e dettagli
rinviati. Non trasformare le 120 vecchie esclusive nei nuovi componenti.
Non mostrare le 120 vecchie carte né riferimenti al loro archivio in Shop,
Hangar, preparazione del mazzo, regole o altre schermate del gioco.
Proseguire ora la progettazione delle Carte Strategia, incluse le Carte Fusione
dei supporti. Stato tecnico: `docs/SOSPENSIONE_ESCLUSIVE_MADRI_2026-11-29.md`.

## Condensatore Pirobalistico: consumo approvato — 29/11/2026

Dopo la spiegazione completa l'autore ha richiesto il consumo e approvato
con «ok procedi» la proposta: colpo base gratuito, medio con una carica
Fuoco, massimo con due cariche. Il livello è quello più alto pagabile;
si contano le cariche reali, anche nella stessa Carta Energia, non il
numero delle carte. Una Rara da due cariche alimenta il massimo e va
negli scarti; una Epica ne conserva una, una Leggendaria due. Stesso
costo per Arma Rara/Epica/Leggendaria; danni, bersagli e durata invariati.

La regola è applicata al solo `weapon-designed-plasma-condensatore-pirobalistico`
e alle sue evoluzioni. `energyCostPerTier: 1` distingue questa famiglia
dalle altre Armi che contano la presenza senza consumo. Paga una volta
prima della Difesa: un colpo bloccato paga, un'Arma che non può sparare
non consuma. Gli eventi riportano le vere carte, le cariche residue e
gli scarti; il Generatore usa soltanto la riserva successiva. La pila
mostra le cariche residue nel testo consultabile. Descrizioni EN/IT
separate e anteprima dei danni leggono le cariche.

93 test mirati e TypeScript/Vite passati, inclusa la pagina della plancia.
Collaudo reale StackBlitz su `2002f22d704d595875a0c54de95d0f5eeb7c9996`: 839
sorgenti; Rara 2→0, Epica 3→1 e Leggendaria 4→2 su entrambi i lati.
Confermati anche base gratuito, medio, Difesa e fuoco disabilitato.
Il collaudo esistente include tre voci testuali «rules test» e controlli
Energia per questa famiglia; il registro dei fronti approvati resta 64.
Nessuna immagine o coreografia definitiva è stata approvata da questo
«procedi»: restano nel prossimo lotto, insieme alla Batteria a Tre Ugelli.
La risposta precedente che descriveva il conteggio gratuito è storica.
Dettagli e stato del collaudo dal vivo:
`docs/CONDENSATORE_PIROBALISTICO_ENERGIA_2026-11-29.md`.

## GitHub conserva il progetto; StackBlitz lo visualizza — 29/11/2026

**Correzione successiva del caricamento:** l'avviso StackBlitz «Unexpected
error occurred. Try to save the project later or download it to not lose the
changes» è stato riprodotto mentre la copia dell'editor ricostruiva più di
800 sorgenti; il gioco desktop si apriva comunque dopo Vite. Il launcher
salvato nella stessa copia `github-edu2s6xy` scarica ora il sorgente canonico
in `/tmp/eclissi-preview` e avvia Vite da lì, con le dipendenze già installate
collegate. I duplicati `docs`, `scripts`, `src` dell'editor sono stati
rimossi; GitHub resta integro. Salvataggio e reload reali: 841 sorgenti
verificati da `35fa984b530eb6f3edbd751d61ff06e8b894d2a5`, Vite pronto,
splash e battaglia aperti, senza riprodurre l'avviso rosso. Un errore di
escaping delle nuove righe nel primo tentativo è stato corretto prima del
reload riuscito. Non è stato testato sul dispositivo Android dell'autore.
Generator e procedura: `scripts/stackblitz-saved-package.mjs`,
`docs/AVVIO_STACKBLITZ_DA_GITHUB.md`.

Correzione esplicita dell'autore: codice e risorse si salvano su
`marcoteghini1988-ai/test7/main`. StackBlitz è il monitor per il collaudo.
Il salvataggio della copia StackBlitz non è un salvataggio del progetto.
Non subordinare un inserimento su GitHub al pulsante Save di StackBlitz.

`scripts/stackblitz-saved-package.mjs` genera ora per default un avvio che
risolve `main` a ogni apertura, poi sincronizza i sorgenti verificati e
fissa le immagini allo stesso SHA. Conserva tutti gli script e le altre
impostazioni del package. Un errore di GitHub blocca l'avvio senza aprire
una vecchia partita come se fosse aggiornata. Il riferimento fisso
`--ref=SHA` resta disponibile per riprodurre uno specifico collaudo.
Sulla copia esistente basta configurare una volta questo collegamento;
le modifiche successive si salvano su GitHub. Non creare altri fork.
Le istruzioni storiche sotto sul cambio manuale dello SHA a ogni lotto
si riferiscono al vecchio avvio. Procedura corrente:
`docs/AVVIO_STACKBLITZ_DA_GITHUB.md`.

**Verifica effettiva del 29/11:** corretto anche il rifiuto HTTP 413 del
salvataggio StackBlitz. A terminale fermo, le sole copie `src`, `scripts`,
`docs` e `public` sono state tolte dalla copia salvata tramite l'albero
dell'editor. I file canonici su GitHub restano intatti; a ogni avvio i
sorgenti si ricostruiscono e gli asset HD sono remoti. Le sole rinomine
dal terminale non alleggerivano la copia salvata. Non premere Save dopo
il sync per ripubblicare l'intero albero dei sorgenti nell'anteprima.
Il launcher completo con dodici script è stato salvato e verificato al
reload; legge ora `main`, non il precedente SHA fisso. Rimossa l'opzione
fetch `cache: no-store`, incompatibile con il bridge del WebContainer.
Avvio reale da `117b93071bfef7f3b05fe1cd4996c54e7b943718`: 834 sorgenti,
828 aggiornamenti, Vite pronto e plancia `OfficialFleetBattle3D` aperta.
Registro 64 varianti; sei basi Fuoco 3072×4608 effettivamente caricate da
quello SHA. EN/IT dell'Accoppiatore conserva il medesimo URL. Smoke test
Obice Leggendario A/B: supporti 174→94, madri 820 invariate, ESEGUI torna
attivo. Non è un nuovo collaudo completo di tutti gli effetti/audio,
né una prova della vibrazione fisica. Rapporto:
`docs/collaudi/avvio-github-2026-11-29/VERIFICA.md`.

## I nomi della versione di lancio si progettano in inglese — 29/11/2026

Correzione esplicita dell'autore dopo il lotto sottostante: «Vanno bene,
ma perché usare parole in italiano? Le carte sono in inglese come versione
di lancio». L'inglese è la lingua in cui progettare e controllare i nomi
mostrati al lancio. L'italiano è una localizzazione successiva; aggiungere
Bulwark/Collapse/Node/Impactor a un composto italiano non soddisfa questa
preferenza. Non serve chiedere di nuovo conferma della lingua di lancio.

Le vecchie proposte EN Eliovetro/Svuotafronte/Assorbifase/Ribattiscossa sono
superate dalla correzione linguistica; conservarne lo screening come storico.
Il riscontro positivo riguarda le proposte presentate, non approva in
anticipo una nuova dicitura inglese. Nuove proposte per le stesse quattro
famiglie: **Sunlit Glass Bulwark**, **Twin Front Collapse**,
**Singularity · Phase Absorption Node**, **Marked Echo Impactor**.
Non sono ancora applicate o scelte nella nuova formulazione EN.

Controlli nuovi, senza trasferire quelli italiani: web su frasi/varianti,
UIBM frase esatta e AND delle parole in denominazione/descrizione, EUIPO
CONTAINS delle frasi, USPTO CM con frasi e due varianti concatenate, AU
Word phrase con Single non selezionato. Nessun risultato per le query
riuscite; UIBM dice «nessun risultato o risultati non pubblicabili».
Sono controlli di corrispondenza delle diciture, non una nuova verifica
completa dei marchi simili. UK non completato; nessuna nuova copertura
TMview/WIPO o fonetica attestata per queste frasi. I precedenti risultati
Fuzzy/Phonetic dei composti italiani non valgono per i nuovi nomi inglesi.
Evidenze nel primo paragrafo di `docs/CONTROLLO_NOMI_CARTE_2026-11-28.md`
e nel campo `englishLaunchNameReview` del registro JSON.

UIBM ha ripreso a rispondere in questa sessione: non ripetere che è ancora
in errore 503 per queste nuove frasi. La precedente ricerca CO del nome
Sunlit Glass Bulwark ha restituito 488 voci generiche su GLASS ed è esclusa
come ricerca negativa. In AU i Word term dividono automaticamente gli
spazi: per le frasi è stato usato l'apposito campo Word phrase con tutti
i Word term vuoti. Non contare il tentativo scisso come controllo riuscito.
Nessuna modifica a Personaggi, abilità, asset, nomi runtime o dizionari.

## Quattro famiglie non Personaggio — screening precedente alla correzione EN

Continuazione dei controlli, senza nuove rinomine nel runtime. Proposte:
mantenere **Baluardo Eliovetro / Eliovetro Bulwark**, anche per la Fusione;
**Collasso Svuotafronte / Svuotafronte Collapse** per `sys-black-hole`;
**Singolarità · Nodo Assorbifase / Singularity · Assorbifase Node** per
`singularity_core`; **Impattatore Ribattiscossa / Ribattiscossa Impactor**
per `weapon-designed-ionic-martello-tuono`. Le tre diciture nuove non erano
ancora state scelte dall'autore. Non registrare «Proseguiamo» come loro
approvazione prima della presentazione.

Completate query nominative EUIPO contains e USPTO con radici/varianti,
Part/Fuzzy australiane, fonetica AU e confronto testuale UK 9/28/41. AU
Phonetic: Eliovetro 13, Svuotafronte 0, Assorbifase 5, Ribattiscossa 361;
lette le denominazioni/classi/stati. UK: 500 righe per candidato, lette,
limite del servizio e duplicati inclusi. Prodotti approfonditi solo su
casi selezionati. Non dire «tutto a zero» o «nomi esclusivi».

UIBM 503 e TMview fermo su Loading interface anche dopo reload: nessuna
query utilizzabile di questo lotto, nessuna copertura WIPO nuova attestata.
Arcoribatto e Sondaribatto sono alternative intermedie scartate prima della
proposta dopo i riscontri ARCORI/ARKHERON e SONDAR; non ripristinarle e non
chiamarle violazioni accertate. RIBBITING RICHES compare nella fonetica di
Ribattiscossa e copre software di giochi: non nasconderlo dietro uno zero
di query esatta. Evidenze, ID, meccaniche e limiti nel documento
`docs/CONTROLLO_NOMI_CARTE_2026-11-28.md` e nel campo
`provisionalNonCharacterReview` del registro JSON. Il lotto resta aperto,
senza modifiche a fronti, dizionari o meccaniche. Le sedici rinomine e W11
già approvate non richiedono nuova approvazione.

## Rinomina W11 completata — 29/11/2026

Dopo la presentazione del candidato e il successivo «Procedi» dell'autore,
completata la query EUIPO rimasta sospesa: Trade mark name CONTAINS
`incrociavolt`, senza filtro di classe/stato, risposta «No results were
found using the criteria introduced.». Verificato il criterio nel testo
della pagina e nell'URL dopo reload. Il modulo aveva inizialmente ignorato
gli input: ricerca generale e modifica non applicata a `incrociavold`
escluse dagli esiti. Questa variante non è una query EUIPO riuscita.

W11 ora **Scaricatore Incrociavolta / Incrociavolta Discharger**, in
sostituzione di Bifolgore. Nome IT nel catalogo, nomi EN/IT nei dizionari
con chiave W11, nome del tooltip dell'armamento montato collegato al locale
(EN predefinito). Le altre parole del tooltip restano nel sistema precedente;
non attestare la localizzazione completa della schermata. W11 è armamento
nativo della nave R02, non uno dei nuovi fronti HD delle Carte Arma.
ID, semi, combo, danni ai cinque livelli, costi, effetti e grafica conservati.
Il controllo è preliminare: nessuna certificazione di esclusività o
disponibilità commerciale. Dettagli nel documento delle sedici rinomine.
Le frasi sul candidato non ancora applicato nella sezione datata 28/11
descrivono lo stato precedente, superato da questa rinomina.
Verifiche: 53 test mirati passati, TypeScript riuscito, render React SSR
del vero MountedWeapons in EN/IT/EN con markup identico salvo il nome.
Nessuna nuova verifica in partita StackBlitz o build completa degli asset.

## Collaudo in partita delle sei carte Fuoco — 28/11/2026

Il lotto approvato sotto è integrato e collaudato in `OfficialFleetBattle3D`
sulla copia StackBlitz esistente, sorgente
`f5c3dd8d74f8f74120c5aa9c7a53d85e171c35dc`: 833 sorgenti,
sei basi HD native caricate, dodici casi A/B, entrambi gli slot, ricariche,
combinazione, Difesa e requisito del Binario. Registro: 64 varianti.
Inglese predefinito, medesima immagine al cambio EN/IT. Rapporto:
`docs/collaudi/lotto-binario-fuoco-2026-11-28/VERIFICA_STACKBLITZ.md`.
Registrazione reale con audio: `libfile_ff42e49a99448191bb7b7fcceb65d8d0`;
originale: `libfile_9816fc65e60081919a5144c4954d0776`.
Il video dura 230,109 s e conserva la velocità nativa.

TypeScript/Vite e preflight passati; suite completa 2448/2449, con una
asserzione storica sui titoli degli SVG originali ancora fallita.
Non attestare la vibrazione fisica. **Avvio persistente StackBlitz non
aggiornato:** Save dà errore e il reload riprende il vecchio 9fd9a46.
La copia aperta è stata risincronizzata al nuovo sorgente; GitHub conserva
l'integrazione. Non confondere esecuzione aggiornata e bootstrap salvato.
Le sezioni di preparazione sotto precedono questo collaudo.

## Sei carte Fuoco approvate — 28/11/2026

Il successivo «ok» dell'autore approva i sei fronti inglesi e gli effetti
della revisione 2 mostrati in conversazione. Non chiedere di nuovo questa
approvazione. Lotto: Binary Overload Cannon Leggendaria, Thermophagic
Coupler Cannon Epica/Leggendaria, Pressurized Crucible Howitzer
Rara/Epica/Leggendaria. Gli originali EN e le basi neutre sono promossi
senza rigenerazione; il registro passa da 58 a 64 varianti (11 Fuoco).
La regola dell'inglese predefinito e dei livelli traducibili resta valida.
L'inserimento include ricariche HP, carica nemica e cura effettive, oltre
ai colpi, con suono e aptica. Il collaudo della partita StackBlitz deve
essere registrato dopo l'integrazione: i filmati precedenti sono studi.
La vibrazione fisica non è attestata. I passaggi sotto che indicano
approvazione pendente descrivono la situazione precedente a questo «ok».

## Correzione della presentazione e degli effetti Fuoco — 28/11/2026

L'autore ha segnalato effetti troppo simili e ha ricordato che le carte
devono essere in inglese. La regola era già salvata dal 26/11: inglese
predefinito per TUTTI i testi, traduzioni su livelli separati. L'errore
era la consegna della tavola italiana. Mostrare `preview-en.png` come
anteprima principale; non riproporre `preview-it.png` salvo richiesta
esplicita della traduzione. I sei fronti EN già prodotti sono conservati
byte per byte: nessuna nuova illustrazione o cornice per cambiare lingua.

La revisione 2 distingue il Binario (doppia massa di plasma e scoppio di
pressione), l'Accoppiatore (ago termico rapido e ritorni reali) e l'Obice
(capsula solida in arco, camicia rotante, frammenti). Differiscono anche
tempi, impatti, suoni e pattern aptici. La didascalia del filmato segue
l'azione attiva: il Binario compagno non viene etichettato Accoppiatore.
Confronto in `comparison-en.png`; prove in `verifica-revisione-inglese.json`
e `verifica-effetti.json` nella cartella del lotto. L'autore non ha ancora
approvato i sei fronti né questa revisione degli effetti: non promuoverli
in battaglia automaticamente e non presentare lo studio come partita
StackBlitz o come prova fisica della vibrazione. Non riproporre il primo
filmato come risultato aggiornato.

## Ripresa Carte Arma Fuoco — sei fronti pronti, 28/11/2026

La richiesta «procedi, sistema quello che devi sistemare e crea carte e
effetti» ha prodotto il lotto Binario Leggendaria, Accoppiatore
Termofagico Epica/Leggendaria e Obice a Crogiolo Pressurizzato
Rara/Epica/Leggendaria. I fronti nuovi aspettano ancora l'approvazione
grafica dell'autore. Non confonderli con il precedente lotto Giudizio /
Mortaio / Inceneritore, già approvato e inserito. Non rigenerare questi
sei originali durante la ripresa e non promuoverli automaticamente nel
registro dei fronti giocabili. Il loro studio audiovisivo usa eventi
del motore, ma non è una partita registrata su StackBlitz.

La correzione meccanica dell'Accoppiatore è pronta: carica dal danno
nemico realmente inflitto, nessun costo alla propria madre, nessun
secondo prelievo; cura entro il danno effettivo e gli HP mancanti. Il
bonus finale del Binario richiede l'Accoppiatore carico e operativo.
Una replica olografica nuova non eredita la carica nemica. Specifica,
limiti, valori e verifiche sono in `docs/LOTTO_BINARIO_FUOCO_2026-11-28.md`.
Nella ripresa sono passati nuovamente 61 test mirati e TypeScript/Vite,
preservando le sei rinomine successivamente approvate negli altri cataloghi.
Il prossimo passo dopo l'approvazione grafica è promuovere i fronti,
collegare i renderer condivisi e collaudare nella copia StackBlitz
esistente, con suono e controlli A/B. La vibrazione fisica resta da
verificare su telefono.

## Sedici ulteriori nomi non Personaggio — 28/11/2026

L'autore ha autorizzato l'applicazione dei nomi proposti dopo lo screening.
La mappatura degli ID, delle due coppie di Terreni con funzioni distinte,
della passiva R04 e dello stato delle ricerche è in
`docs/RINOMINE_16_NOMI_NON_PERSONAGGI_2026-11-28.md`. La modifica preserva
ID, effetti, rarità, valori e grafica. Dopo lo screening web iniziale sono
state eseguite query nominative UIBM, EUIPO eSearch, USPTO e IP Australia,
con radici, frasi e confronti Fuzzy/Phonetic australiani. Quindici nomi
conservano esito preliminare favorevole nelle ricerche riuscite.
**Scaricatore Bifolgore (W11) è da rivedere:** Fuzzy Australia restituisce
due FOLGORE protetti; AU2107535 / IR1542597 comprende carte da gioco e giochi
in classe 28. Non è un accertamento di violazione. Bifolgore resta applicato
finché non si sceglie la sostituzione. Candidato di ricerca:
**Scaricatore Incrociavolta / Incrociavolta Discharger**, NON approvato o
applicato. Web/UIBM/USPTO e Part/Fuzzy AU non hanno dato identità osservate;
Phonetic AU restituisce due IN2CRICKET, confronto UK 9/28/41 mostra 500 righe
con somiglianze parziali, lette. Due INCRO approfonditi: dispositivi classe 9.
**EUIPO per questo candidato resta da fare**, servizio in manutenzione:
non consigliarlo come scelta finale già verificata. Restano non verificate
anche le due varianti britanniche Artefacts della frase composta in EUIPO.
Per i sedici: 572 righe fonetiche AU e due Fuzzy lette per nome/classi,
non tutti i prodotti di tutte le registrazioni. Non dire «tutto a zero»,
non trasferire gli esiti ad altri nomi o attestare l'intero audit concluso.
Copertura e riferimenti nel documento. Le sei proposte intermedie ritirate non
devono sostituire i sei nomi scelti nel blocco seguente. Il titolo
commerciale resta da decidere alla fine del progetto.

## Preferenza dell'autore sullo stile dei nomi — 28/11/2026

L'autore non gradisce la ricorrenza di «qua», «que» e «qui» nei nomi inventati.
Per le prossime proposte evitare questi suoni e preferire nomi scorrevoli,
pronunciabili e coerenti con l'effetto della carta. Le sei proposte del lotto
successivo alle due Armi sono state riviste secondo questa preferenza e
scelte dall'autore con «prosegui». Le due rinomine Arma già approvate sotto restano valide, senza
modifiche automatiche. La revisione linguistica e i controlli effettivamente
riusciti sono in `docs/PROPOSTE_SEI_NOMI_CARTE_2026-11-28.md`.
L'autore ha poi chiesto «controlla più che puoi prima di propormele».
La selezione successiva, dopo screening più ampio, comprende **Tempesta
Nembofranta, Velo Risanestro, Marea Talassofluente, Raggiera Trispetalica,
Convergenza Bifondastra, Banchisa Brinavolta**. Sono i sei nomi scelti e
applicati a cataloghi, schede testuali e dizionari EN/IT, compresa la fusione
del supporto. ID, effetti, valori e immagini sono conservati. Nemboradica,
Rilavennio, Ondalvessa, Trifiorente,
Bistellante e Brinargentea sono bozze ritirate: non ripristinarle.
Il documento registra query e limiti: web IT/EN, UIBM/EUIPO/USPTO con sei
radici e dodici varianti; confronto UKIPO su giochi/software/servizi di
gioco nelle classi 9/28/41; IP Australia con radici, Fuzzy e Phonetic.
La ricerca fonetica australiana ha restituito 614 voci complessive per i
sei candidati, lette per denominazione e classi: non dire «tutto a zero».
Non sono stati controllati tutti i prodotti/servizi di tutte le voci.
Madrid Monitor resta escluso per il precedente 403; TMview non ha fornito
una ricerca utilizzabile; la Global Brand Database non è stata interrogata
per questi sei nomi. Non trasferire gli esiti WIPO di vecchi candidati.
Esito preliminare favorevole nelle query eseguite, senza certificazione
di disponibilità o esclusività. Non ripristinare i vecchi nomi né richiedere
di nuovo la stessa scelta. T01 e T03 sono ambienti storici; le altre schede
del lotto usano il layout testuale esistente, non nuovi fronti HD approvati.
Non confondere la rinomina con la creazione di illustrazioni definitive.

Verifica applicazione: 127 test mirati e build TypeScript/Vite riusciti;
confronto prima/dopo di sette schede, cataloghi Terreno/supporti e
progressione con sole differenze di nome, dodici chiavi lette in EN/IT.
I valori Acqua 5/6/7/8% vengono dal catalogo. I quattro PNG PvP recuperati
per il test sono quelli già versionati, senza modifiche. Non usare i
filmati precedenti come verifica visiva automatica di queste rinomine.

Codice rinomine: `a1779e9045403eaea08b181566d1ec5a9128becc` su main.
StackBlitz: sincronizzati 812 sorgenti, 23 aggiornamenti; le sette schede
e i terreni ambientali sono stati letti in EN/IT con la plancia ufficiale
in uno scenario temporaneo di verifica. Stessi URL delle sette immagini
al cambio lingua. I titoli lunghi nella mano usano il troncamento esistente;
nomi completi in tooltip/etichette accessibili. Alcune etichette HUD e i
comandi generali restano in IT: non dichiarare tutta l'app localizzata.
**Avvio persistente StackBlitz NON aggiornato con successo:** Save ha
mostrato errore del servizio e i reload hanno ripreso il precedente
`9fd9a4652d4ab67af25b08369a021c49fd3920ca`; il tentativo a sync fermo non
ha confermato il nuovo riferimento. Distinguere la copia in esecuzione
aggiornata dal package salvato. La versione canonica nuova è su GitHub;
non dichiararla persa e non attestare la persistenza in base al solo
pulsante Save disabilitato. Dettagli nel documento delle sei rinomine.

## Due nomi Arma approvati — 28/11/2026

L'autore ha confermato con «si» **Cannone Quervaldissio** / **Quervaldissio
Cannon** e **Turbina Svarquendica** / **Svarquendica Turbine**. Sostituiscono
Cannone del Giudizio Temporale e Inceneritore a Plasma Rotante, anche nelle
evoluzioni esistenti. Conservare gli ID `weapon-designed-ionic-giudizio-temporale`
e `weapon-designed-plasma-inceneritore-rotante`, rarità, statistiche, effetti,
illustrazioni e cornici. Cambiano soltanto nomi, dizionari EN/IT e livelli
SVG del testo; i PNG originali restano immutati. Cronovarca e Pirovelica
sono proposte ritirate, non nomi da ripristinare. Le citazioni precedenti
nelle sezioni datate e nei filmati sono storiche. Mappatura e portata della
ricerca in `docs/RINOMINE_DUE_ARMI_APPROVATE_2026-11-28.md`; nessuna
certificazione di disponibilità dei marchi.

Rinomine salvate nel commit di codice `9fd9a4652d4ab67af25b08369a021c49fd3920ca`:
53 test mirati e compilazione riusciti; PNG e basi originali verificati per
hash. Nella copia StackBlitz esistente `github-edu2s6xy` il riferimento di
avvio è salvato a quel commit e verificato dopo reload (812 sorgenti).
Tutte le tre varianti sono state lette in EN/IT nella plancia ufficiale:
nomi corretti, stesse basi native 3072×4608 e stessi URL al cambio lingua.
È un controllo della rinomina; i video del 27/11 restano storici.
Per aggiornare l'avvio conservare l'intera configurazione e tutti i dodici
script: sostituire soltanto lo SHA. Fermare il primo terminale prima del
sync; modificare nell'editor la singola occorrenza, salvare a sync fermo e
verificare il riferimento dopo reload. Il salvataggio globale dopo il sync
ha dato errore; questa procedura con il solo riferimento è riuscita.

## Decisione dell'autore sui nomi dei Personaggi — 28/11/2026

L'autore ha scelto le dodici proposte presentate in conversazione: quattro
Personaggi generici (ID 01, 05, 25, 29) e otto Boss (ID 1, 6, 8, 9, 14, 17,
19, 20). I nomi correnti e lo stato di approvazione del **solo nome** sono in
`docs/REGISTRO_42_PERSONAGGI_CON_BOSS.json`; la mappatura completa è in
`docs/RINOMINE_CARTE_PERSONAGGI_2026-11-28.md`. I Personaggi 01 e 25 sono
stati aggiornati a Juqelvessa e Arqevrasto dopo ulteriore scelta dell'autore.
Anche l'Arma collegata al Personaggio 25 si chiama «Impattatore di
Arqevrasto». Conservare ID, abilità,
rarità, sblocchi e risorse grafiche. Le illustrazioni finali delle carte
Personaggio Boss restano in preparazione; approvare un nome non approva la
meccanica di una scheda ancora proposta. I nomi precedenti citati nelle
sezioni datate sotto sono storici. Le ricerche esatte preliminari non
certificano la disponibilità dei marchi o l'assenza di segni simili.

## Nomi correnti dopo la revisione del 28/11/2026

Il registro corrente `docs/AUDIT_NOMI_INTERNI_COMPLETO_2026-11-27.json`
elenca 440 denominazioni in sorgenti esistenti, incluse proposte non giocabili.
Il conteggio include tre famiglie Terreno prima assenti e aggiunte nella
rinomina delle sei famiglie; non è un censimento completo di tutti i Terreni.
Altri 23 nomi dei vecchi Piloti erano stati contati per errore come correnti:
i due file sorgente sono stati rimossi e questi nomi sono ora storici nel
campo `retiredNames`. Il 28/11, su indicazione dell'autore, le dieci
famiglie di carte Energia sono tornate ai nomi originali **Energia Fuoco,
Energia Acqua, Energia Ghiaccio, Energia Fulmine, Energia Terra, Energia
Vento, Energia Luce, Energia Ombra, Energia Metallo, Energia Gravità**.
Le proposte con «Riserva» sono state ritirate. Gli elementi non devono essere
rinominati per una coincidenza di parole comuni con altri giochi. Fra le
altre sette rinomine presenti nel codice a quella data: il Personaggio 05 **Decifratrice degli Scarti**, il
Boss 1 **Curatore delle Falde Vive**, la Strategia `sys-black-hole`
**Collasso dei Due Campi**, il supporto C01 **Baluardo Eliovetro**, l'Arma
`weapon-designed-ionic-martello-tuono` **Impattatore Folgorico**. Queste sette
rinomine erano **provvisorie**: i due nomi Personaggio sono stati sostituiti
nella decisione successiva sopra; le altre cinque rimangono provvisorie.
Non inserire ulteriori rinomine prima della scelta dell'autore. Gli ID, le rarità,
le affinità e le abilità
restano identici. Il modulo `singularity_core` è **Singolarità · Nodo di
Assorbimento**. Le vecchie denominazioni nei documenti storici descrivono
versioni precedenti; i nomi attivi sono nel registro e in
`docs/RINOMINE_CARTE_PERSONAGGI_2026-11-28.md`. Le dodici carte Personaggio
Boss restano prive di fronti approvati; otto hanno il nome scelto e quattro
portano ancora etichette numerate provvisorie.
Non presentare questa revisione come un'attestazione di libertà dei marchi.

## Rinomine prudenziali dopo la verifica dei marchi — 27/11/2026

Su richiesta dell'utente, i nomi delle navi madri `E01` e `E02` e dei piloti `pilot_rare_3` e `pilot_leg_3` sono ora **Nefelarca**, **Vortiluce**, **Mazziere dell'Etere** e **Armiere dei Tre Fronti**. Conservare ID, meccaniche, statistiche e immagini. Anche le etichette direttamente legate alle due navi e le rispettive carte esclusive sono state allineate; la parola comune «tempesta» nelle descrizioni meteorologiche e nel nome approvato dell'arma Condensatore della Tempesta Stellare è un caso separato. Le ricerche esatte UIBM ed EUIPO sui quattro nuovi nomi non hanno mostrato risultati pubblicabili, ma non certificano disponibilità giuridica: restano ricerche per segni simili, territori e classi pertinenti. Si veda `docs/VERIFICA_MARCHI_NOMI_PRIORITARI_2026-11-27.md`.

**Precisazione di portata:** `E01` e `E02` sono navi madri del combattimento 3D corrente. I due `pilot_*` sono ancora nel catalogo/nei menu dell'app e nei sistemi precedenti, ma `OfficialFleetBattle3D` non riceve né usa `selectedPilot` e il catalogo `fleetNext` non li tratta come carte Personaggio della nuova battaglia. Non presentare i quattro nomi come quattro Personaggi ufficiali della versione corrente. Nessun nome inventato o ricerca senza risultati garantisce assenza di diritti anteriori.

## Correzione prioritaria — illustrazioni Personaggio Boss, 27/11/2026

L'utente ha chiarito che immagini, cornici, scritte e icone del progetto sono state create in ChatGPT; il dorso di cui sta parlando è ancora da creare. Questo non significa che siano già state composte e approvate le dodici carte Personaggio Boss complete. I vecchi PNG/SVG `public/assets/boss-characters/` e gli SVG `public/assets/fleet-next-boss-cards/` con ritratti incorporati erano prove provvisorie: sono stati eliminati. Non descriverli come carte originali o definitive e non rigenerarli dagli script. I cataloghi, gli ID, gli sblocchi e le meccaniche esistenti restano per la futura composizione e approvazione delle carte con i materiali creati. Nelle viste del gioco va mostrata soltanto l'indicazione testuale «Carta in preparazione» finché l'utente non approva ciascuna carta completa secondo la procedura ufficiale. L'audit dei diritti deve rispecchiare questa distinzione.

## Aggiornamento prioritario — 27/11/2026, secondo audit nomi

La categoria di carte offensiva **non è più Carte Attacco**: le categorie editoriali sono **Carte Arma** e **Carte Strategia**. Lato motore, `attack` e `offense` possono continuare a indicare ruoli o azioni per compatibilità; la categoria visibile è **STRATEGIA**. L'audit è ampliato da 453 a **460** denominazioni correnti distinte (più 167 bozze storiche), includendo sette nomi pilota/comandante prima omessi. Rinomine precauzionali: `pilot_rare_1` = **Corsaro della Rivalsa** (ex Il Vendicatore), `planet_char_6` = **Saturno · Contromossa degli Anelli** (ex Saturno · Crono). Ulteriore rinomina prudenziale: `pilot_rare_4` = **Mercante dei Riflessi Gemelli** (ex Il Collezionista di Specchi, titolo di romanzo 2024). Conservare sempre gli ID e le meccaniche. Non è un certificato di libertà d'uso: marchi simili, diritti su asset/font e alcune diciture legacy restano da verificare. Il titolo commerciale sarà scelto solo alla fine. Fonti operative aggiornate: `docs/AUDIT_NOMI_INTERNI_COMPLETO_2026-11-27.json` e `docs/AUDIT_NOMI_PROPRIETA_INTELLETTUALE_2026-11-27.md`.


## Ambito audit dei nomi e decisione sul titolo — 27/11/2026

Decisione dell'utente: **il titolo del gioco verrà scelto solo dopo che il progetto sarà finito**. «Eclissi Stellare» è un nome di lavorazione. Non avviare ricerche o proposte sul titolo adesso e non rinominare il progetto/il repository. Controllare invece tutti i nomi **interni**: personaggi (devono sembrare personaggi, non dispositivi), Boss, carte, armi, navi, supporti, moduli, esclusive, carte Fusione e loro etichette visibili. Conservare ID e abilità. Consultare il manifest `docs/AUDIT_NOMI_INTERNI_COMPLETO_2026-11-27.json` e l'audit di interpretazione legale `docs/AUDIT_NOMI_PROPRIETA_INTELLETTUALE_2026-11-27.md`. Inventariate 453 etichette attuali e 167 bozze non approvate; zero duplicati esatti nei cataloghi censiti dopo le correzioni. Personaggio Arca Astrale `ex-l04-01` ora **Vegliatore delle Rotte Celesti**; Attacco `nx-l03-02` ora **Tiro d’Assedio Ossidiano** per differenziarlo dall'arma nativa W38 «Obice Nero». La verifica ufficiale dei marchi non è conclusa; non dichiarare mai i nomi «certificati liberi».

## Rinomine per originalità — 27/11/2026

I nomi pubblici di sette Boss sono stati aggiornati senza cambiare ID, abilità, rarità o sblocchi: Devastatore delle Ere (ID 6), Predone della Penombra (9), Sovvertitore del Caso (14), Boss del Sacrificio (17), Divoratore delle Scorie (19), Custode dell’Antispazio (20). Il Personaggio generico n.29 è Tracciatore del Buio Astrale, il Pilota epico n.4 è Comandante della Galaverna e il Pilota leggendario n.1 è Stratega delle Tre Figure. I riferimenti di documenti storici non modificati vanno interpretati tramite la mappatura contenuta nel registro `docs/AUDIT_NOMI_PROPRIETA_INTELLETTUALE_2026-11-27.md`. Le etichette non sono certificazione di libertà di marchio commerciale. Non ripristinare i nomi precedenti durante la progettazione.



## Carte Arma — lavoro in gruppi, 27/11/2026

L’utente chiede «ok, ma lavora su piu carte contemporaneamente». Da questa
conversazione si preparano più famiglie e rarità insieme, con un lotto di
sei fronti completi; si propongono insieme le direzioni nuove. Giudizio
Temporale Leggendaria: direzione dei tre anelli elettrici approvata. Mortaio
Magmatico Rara/Epica/Leggendaria e Inceneritore a Plasma Rotante
Epica/Leggendaria: entrambe le direzioni confermate esplicitamente con
«Confermo entrambe le direzioni». Non richiederle di nuovo.

L’utente ha confermato con «procedi» i sei fronti completi e l’inserimento
nel gioco su test7/main. Approvazione definitiva: non rigenerare PNG,
cornici, testi o simboli e non chiedere nuovamente conferma. Lo studio usa gli
eventi reali del motore e suono/aptica propri; non è la partita StackBlitz.
Promozione completata: 58 varianti, 22 Metallo, 31 Fulmine e 5 Fuoco.
Il collaudo della partita StackBlitz è completato sul sorgente
`cf381aaafd0a5b5f12239ef38e115f26cac4ef74`, che materializza i PNG
originali del commit di integrazione `6ae9bfd178d8900e39b368f238db591a69d7c2d0`.
Tutte le sei varianti dai due lati, madre/supporti, entrambi gli slot,
cariche 0/1/2/3, carica residua al T2, due Energie Fuoco giocate dalla
mano, secondo getto, Bruciatura dopo scadenza, Giudizio senza nuovi tiri
al T2/T3 e scadenza T4, tre Difese e sei Armi disabilitate verificati.
Sei basi native 3072×4608; EN/IT mantiene gli stessi URL e cambia i testi.
Salvataggio e reload della copia esistente verificati: 826 sorgenti,
58 varianti. Il bootstrap conserva il package salvato dopo il sync;
incollare con la tastiera nativa, aggiungere una nuova riga, Ctrl+S,
attendere il salvataggio e verificare lo SHA dopo reload.
Suite 2493/2493, build e preflight passati; tre test del sync passati.
Video REALE della partita con audio della scheda, 900×1600: integrale
196,665 s (`libfile_cf6ad2563d1c8191b47292aada0c41b5`), estratto
97,077 s con sole attese tagliate (`libfile_2130dc7cc2b48191a3a9f7eb76e24d3a`).
Nessun audio aggiunto o cambio di velocità; originale WebM conservato.
Fluidità cloud variabile; vibrazione fisica da verificare su telefono.
Questo lotto non certifica la distinta specifica sugli effetti immediati.
Fonti, valori e ripresa: `docs/LOTTO_6_ARMI_GIUDIZIO_FUOCO_2026-11-27.md`;
riscontri e file in `docs/collaudi/lotto-giudizio-fuoco-2026-11-27/verifica-partita-stackblitz.json`.



## Regola prioritaria 27/11 — effetti immediati e combattimento sequenziale

Leggere e applicare la nuova sezione in [Regole permanenti effetti carte](docs/REGOLE_PERMANENTI_EFFETTI_CARTE.md). Personaggi, Strategie con effetto immediato ed Energie si attivano al momento della giocata valida, durante i 30 secondi; rispettare i trigger periodici e condizionali specifici. Terza giocata (quarta con l'eccezione di Crono attivata) o ESEGUI avvia la fase offensiva: ogni azione con la propria risposta di Difesa/Trappola, impatto e conseguenze deve concludersi prima della successiva. Vietata la sovrapposizione di azioni indipendenti; preservare la coreografia interna delle raffiche e combo approvate. Grafica, suono e aptica seguono gli eventi reali; il timer successivo parte dopo la risoluzione. Le vecchie istruzioni incompatibili sono superate.

Lo Stratega di flotta, Personaggio generico n.11 nella revisione del 27/11, è Leggendario con una sola abilità approvata in eccezione, due turni propri. Preselezione ordinata nella creazione del mazzo (anche più di cinque); alla giocata porta subito in cima fino a cinque carte ancora nel mazzo. Una Strategia di pesca giocata dopo deve poter pescare quelle carte nello stesso turno. Le non pescate si rimescolano a scadenza o uscita anticipata. Nessuna finestra o estensione del timer. La scheda nel documento permanente prevale sulla vecchia proposta n.11 del catalogo Personaggi; i registri progettuali aggiornati del 27/11 recepiscono i 14 Personaggi confermati e distinguono le 16 proposte. Il catalogo aggiornato prevale sulle vecchie proposte.

Stato: specifica salvata, non modifica né certifica il motore o il collaudo. Priorità fra azioni equivalenti e tempi esatti di animazione da definire in implementazione.


## Carte Arma — Condensatore della Tempesta, due fronti approvati il 27/11

L'utente ha confermato «confermo» dopo i due fronti completi Epica e
Leggendaria e il video dello studio. Fronte e direzione della nube sono
approvati: nessuna nuova conferma e nessuna rigenerazione. I quattro PNG
(fronti EN e basi senza testo) sono conservati byte per byte in
`asset-sources/weapon-fronts/condensatore-tempesta-2026-11-27` e ripristinati
con verifica delle parti, SHA-256, dimensioni e RGBA. Registro: 52 varianti,
22 Metallo e 30 Fulmine. Partita e studio condividono nube, contatto,
contraccolpo, suoni e aptica; la Leggendaria intreccia tre correnti nella
stessa nube, senza aggiungere attacchi. Energia spesa e supporti vivi sono
segnalati solo dagli eventi reali. Nominali allineati ai fronti per questa
famiglia: Epica 31 +14/supporto, Leggendaria 43 +19/supporto; il fattore di
rarità non viene applicato due volte. Le altre Armi restano invariate.
Leggere `docs/FULMINE_09_CONDENSATORE_TEMPESTA_2026-11-27.md`.
Il collaudo della partita StackBlitz è completato sulla revisione
`5295fbe23800fb064be42b0b92aee2aab042bcd1`: dodici prove registrate, due
rarità A/B, madre/supporti, entrambi gli slot, pagamento, riserva vecchia,
Arma disabilitata, Difesa, salto/ripresa al terzo turno e scadenza. I due
fronti nativi caricano a 3072×4608; EN/IT mantiene la stessa base. Salvataggio
e reload verificati con 790 sorgenti e 52 varianti. Suite 2485/2485, build
e preflight passati. Rapporto: `docs/collaudi/condensatore-tempesta-2026-11-27/verifica-partita-stackblitz.json`.
Video REALE con audio della scheda, senza audio aggiunto né cambi di
velocità; distinto dal vecchio studio. Filmato di 63,626 secondi:
`condensatore-tempesta-battaglia-stackblitz-con-audio.mp4`,
`libfile_f9ff2f7314f481918c9768804805293a`. La fluidità del browser cloud è
variabile: non dichiarare 30 FPS costanti.
La vibrazione fisica resta da verificare su telefono. La prossima famiglia
sarà Giudizio Temporale, da leggere prima di proporne la direzione.

## Carte Arma — Lancia del Comando Ionico, direzione approvata il 27/11

Questa conversazione riguarda le Carte Arma e i loro effetti. Dopo Sonda
e Martello l'utente ha approvato con «ok» la direzione della Lancia:
richiamo sulla carta Personaggio, lancia elettrica dal bordo del proprio
lato, scariche ramificate, scintille, contraccolpo, suono e aptica.
Leggere `docs/FULMINE_08_LANCIA_COMANDO_2026-11-27.md`. Tre fronti R/E/L
3072×4608 con livelli EN/IT sono approvati con il successivo «ok», che
autorizza esplicitamente l'inserimento nel repository pubblico test7/main.
Registro aggiornato a 50 varianti: 22 Metallo e 28 Fulmine. Gli originali
e le basi senza testo sono archiviati byte per byte; nessuna rigenerazione.
Renderer, suono e piano aptico sono condivisi con lo studio. Il collaudo in partita su StackBlitz è completato su
`bd2e96fab68688e159ae5af0845b696827d63448`: otto casi, tre rarità, A/B,
madre/supporti, slot 2, Personaggio nello stesso turno, assente/scaduto,
Arma disabilitata e Difesa. Personaggio e Difesa leggono ora i fronti
dallo stesso riferimento remoto; salvataggio e reload della copia
esistente verificati con 765 sorgenti e 50 varianti. Registro:
`docs/collaudi/lancia-comando-2026-11-27/verifica-partita-stackblitz.json`.
Suite 2470/2470; dopo la correzione dei percorsi, 20 test mirati, build
e preflight passati. Video REALE della partita con audio della scheda,
900×1600 e velocità nativa, salvato come
`lancia-comando-battaglia-stackblitz-con-audio.mp4`
(`libfile_1b957eda591c8191b75bff2522e4ed5b`). Lo studio precedente rimane
separato. La vibrazione fisica sul telefono resta da verificare. Questo
collaudo non certifica la distinta nuova specifica sugli effetti immediati.
Non riaprire la direzione approvata o confondere questa chat con i Personaggi.

## Sonda / Martello — sette fronti e direzione B approvati il 27/11/2026

L'utente ha confermato «si» dopo aver visto i sette fronti completi e il
video della direzione B. L'approvazione è definitiva: non rigenerare arte,
cornici o testi rasterizzati e non richiedere un'altra conferma.
Sono promosse **47 varianti Arma: 22 Metallo e 25 Fulmine**. Sonda C/R/E/L;
Martello R/E/L. I PNG HD originali approvati e le basi senza testo sono
conservati byte per byte nell'archivio
`asset-sources/weapon-fronts/sonda-martello-2026-11-27`; il ripristino
verifica parti, file completo e RGBA 3072×4608 nei checkout e in CI.
StackBlitz serve i PNG nativi pubblicati da GitHub, senza copiarli in massa
nel WebContainer: la copia completa di 14 PNG ne provocava l’arresto.
I sette nuovi fronti hanno testo inglese predefinito e livelli EN/IT,
insieme alle tre varianti già tradotte del Nucleo: dieci Armi localizzate.
Reticolo persistente sul vero bersaglio, lama volumetrica rotante, secondo
fendente con BOOM elettrico e contraccolpo soltanto se il motore lo emette.
Partita e studio condividono geometrie, suoni e pattern aptici. Origini
variabili dai bordi A/B; nessuna macchina Arma montata sulla plancia.
Danni, costi, durata e quantità dei colpi restano quelli del motore.
La verifica precedente `verifica-stackblitz.json` è dello studio isolato.
Il collaudo della partita ufficiale è completato e registrato separatamente
in `docs/collaudi/sonda-martello-2026-11-27/verifica-partita-stackblitz.json`:
otto casi reali, poi combo e doppia Difesa ricontrollate sul sorgente finale
`bd116313c0d6478a1082d74c520e85724e7663f8`. Salvataggio e reload verificati
con 740 sorgenti e 47 varianti. La fluidità resta variabile nel browser
cloud; non dichiarare 30 FPS costanti né collaudo hardware del telefono.
La vibrazione fisica resta da provare su un telefono compatibile.
Dettagli in `docs/FULMINE_06_07_SONDA_MARTELLO_2026-11-26.md`.

## Catalogo Personaggi — 42, inclusi 12 Boss

Regola confermata il 27/11/2026: ogni Personaggio Boss Epico (settori 70, 80 e 90) deve avere due abilità. Se una riprende un'abilità di un Personaggio Comune o Raro, deve essere potenziata rispetto all'originale; l'incremento concreto si definisce in progettazione e bilanciamento. Non è richiesta la ripresa di una meccanica esistente. La regola riguarda sia il Boss fisso sia la carta sbloccata, salvo futura decisione esplicita. Le singole abilità e durate dei tre Epici sono confermate; dettagli operativi e bilanciamento restano aperti. Eccezione confermata il 27/11/2026: il Sovvertitore del Caso (settore 90) è Epico con una sola abilità, Caos imprevedibile, articolata in sette eventi casuali alternativi. La regola delle due abilità resta valida per gli altri Boss Epici. La carta Personaggio sbloccabile mantiene la stessa unica abilità e gli stessi sette eventi per cinque turni propri, con effetti soltanto sull'avversario. Alla scadenza, all'inizio del sesto turno proprio, va negli scarti e il Caos cessa; il Boss rimane attivo per tutto lo scontro.

Leggere `docs/CATALOGO_42_PERSONAGGI_CON_BOSS.md` e `docs/REGISTRO_42_PERSONAGGI_CON_BOSS.json`. Il registro riprende i 30 generici aggiornati al 27/11 (14 confermati, 16 proposte) e riconcilia i 12 Boss ufficiali con i loro ID e settori. Gaia (settore 10) è confermato Comune, una sola abilità di rigenerazione: permanente nello scontro, temporanea quando sbloccato; senza supporti nello scontro, cura una nave scelta dal giocatore nella versione giocabile. Versione giocabile di tre turni propri, con bersaglio selezionabile a ogni turno, confermata; percentuale definitiva e dettagli di esecuzione restano aperti. Tharsis (settore 20) è confermato Comune, una sola abilità di sacrificio offensivo: permanente nello scontro, temporanea quando sbloccato; sacrifica HP del supporto per potenziare il primo attacco del turno. Versione sbloccata confermata per tre turni propri, supporto selezionabile a ogni attivazione; percentuali e dettagli di risoluzione da definire. Matriarca Tossica (settore 30): neutralizza le debolezze elementali di tutte le proprie navi mantenendo i vantaggi offensivi, stessa abilità confermata nella carta sbloccata ma con durata limitata. Un Boss fisso può avere le abilità temporaneamente sospese da una Strategia idonea senza lasciare lo slot; per Matriarca tornano le debolezze durante la sospensione di un turno e l'effetto riprende alla scadenza. Rarità Comune (correzione della precedente Rara) e durata giocabile di tre turni propri confermate; dettagli della Strategia restano da definire. Devastatore delle Ere (settore 40): confermato il sacrificio di una carta dalla mano una volta per turno per poter giocare quattro carte anziché tre nei medesimi 30 secondi, indipendente dai supporti. Permanente nello scontro, temporaneo come Personaggio sbloccato; Rara e tre turni propri confermati. Il proprietario sceglie la carta da sacrificare (non casuale), confermato; definire attivazione prima della chiusura automatica; leggere l'eccezione nel documento permanente effetti. Sentinella Ionica (settore 50): confermata una sola abilità di previsione tattica, visione privata delle prime tre carte del proprio mazzo a inizio turno finché attiva, senza pesca aggiuntiva né riordino; permanente nello scontro e temporanea dopo lo sblocco. Rara e tre turni propri confermati. Rarità fisse dei 12 Personaggi Boss, confermate il 27/11/2026: settori 10–30 Comuni, 40–60 Rari, 70–90 Epici, 100–120 Leggendari (tre per rarità, nell'ordine della progressione). La rarità non implica approvazione di abilità o durate ancora in progettazione. Serpe delle Fosse Abissali (settore 60): una sola abilità confermata, riduce di un turno il raffreddamento del Generatore per entrambi gli attacchi, senza modificare il consumo di Energia. Permanente nello scontro, Rara e tre turni propri dopo lo sblocco. Interazioni con Relè Ionico e limite minimo ancora da definire e testare. Le abilità e durate degli altri 6 Boss restano proposte da riesaminare secondo la rarità; nessuna implementazione nuova. Conservare il sistema di ricompensa e le identità esistenti; distinguere Boss permanente della sfida da Personaggio giocabile. Il personaggio generico n.29 è Tracciatore del Buio Astrale: rinomina già applicata nei registri correnti. Gli esclusivi delle macchine restano separati.


## Progettazione Personaggi — 30 generici, rarità fissa

Il n.14 Maestro dell'energia, Leggendario, 3 turni, è confermato: combina le tre abilità dei n.8, 9 e 12 senza sostituire le carte singole. Abilità multiple possono essere tutte attive nello stesso turno, con costi e limiti propri. Sono ammesse combinazioni di abilità esistenti e nuove coerenti. Nessuna implementazione implicita. Ripresa: n.15 dopo la discussione dei 12 Boss.

Leggere `docs/PROGETTAZIONE_30_PERSONAGGI_GENERICI.md` e `docs/REGISTRO_30_PERSONAGGI_GENERICI.json` prima di creare o integrare Personaggi. Decisioni approvate: neutri, nessuna evoluzione, 4 rarità (Comune 1 abilità, Rara 1–2, Epica 2, Leggendaria 3; eccezioni approvate n.11 e n.13), durata permanente/temporanea/istantanea, uno attivo ma sostituibile prima della scadenza usando una giocata, più copie/famiglie nel mazzo secondo futuri limiti; Plancia esaurita disattiva lo slot. 30 generici (20 strategici e 10 specializzati Arma); primi 14 confermati, altre 16 proposte da verificare (6 generici e 10 specialisti Arma). Boss fisso e potenziato durante la sfida, versione sbloccabile adattata. Il motore non è stato cambiato: sostituzione, timer riparabili, scelta Plancia esaurita e sinergie richiedono integrazione e test. Non dichiarare le proposte già approvate o giocabili. Le dieci Armi Personaggio di Terra, Vento, Luce, Ombra e Gravità restano da progettare.


## Regola permanente — testi delle carte in inglese e traducibili

**Conferma esplicita dell'utente, 26/11/2026:** tutti i testi delle carte
sono in inglese come lingua predefinita, compresi nome, categoria,
elemento, rarità, caratteristiche, condizioni, costi ed effetto.
Testi e traduzioni devono essere livelli separati da illustrazione e
cornice: stringhe esterne con chiavi stabili e locale predefinito `en`.
Cambiare lingua deve aggiornare il solo livello testo, senza generare
di nuovo immagini, cornici o simboli. Vale anche per i fronti nativi
creati dall'interfaccia. Leggere la sezione «Lingua e localizzazione» in
`docs/PROCEDURA_OBBLIGATORIA_CREAZIONE_CARTE.md` prima di ogni carta.
Le indicazioni precedenti sulle sole etichette inglesi sono superate.
La correzione del Nucleo è implementata: tre basi PNG HD senza scritte
separate dagli originali approvati; dizionari `cardTexts.en.json` e
`cardTexts.it.json`, livello SVG `CardTextLayer`, stesso fronte e stessi
valori al cambio lingua. Il nome predefinito è Growing Thunder Core Cannon.
I tre originali approvati restano intatti. Anche i nomi e gli effetti delle
40 Energie native usano il dizionario. Le altre 37 varianti Arma non sono
ancora migrate: non dichiarare tutto il catalogo localizzato.
Verifiche e stato del collaudo in `docs/CARTE_TESTI_TRADUCIBILI_2026-11-26.md`.

## Integrazione meccaniche 26/11 — nuovi nominali, collaudo pendente

Leggere `docs/INTEGRAZIONE_ARMI_26_11_2026.md` e `src/fleetNext/nextWeaponBalance20261126.json`. Le 22 famiglie hanno una tabella per rarità; 22 famiglie sono collegate al motore HP e alla collezione (57 varianti), incluse le due olografiche. Leggere `docs/INTEGRAZIONE_OLOGRAMMI_2026-11-26.md` per i casi limite e il collaudo; non confondere collegamento con approvazione visiva. Eclissi Quantistica è collegata alla scelta segreta nella partita locale; non dichiarare sicurezza PvP di rete. I nominali nuovi non subiscono il moltiplicatore strategico legacy. Non dichiarare bilanciamento definitivo collaudato né immagini/effetti approvati senza prove. Il registro storico 235 resta riproducibile; il catalogo corrente è CURRENT_WEAPON_CARDS. La sinergia Personaggio Isobarica aspetta la scheda Personaggio. Il lavoro parallelo grafico non viene modificato.


## Registro progettuale aggiornato — 22 nuove famiglie Arma (26/11/2026)

Prima di progettare altre Armi o i Personaggi, leggere
[`docs/REGISTRO_22_ARMI_CONFERMATE_2026-11-26.md`](docs/REGISTRO_22_ARMI_CONFERMATE_2026-11-26.md)
e il registro strutturato `src/fleetNext/confirmedNextWeaponDesigns.json`.
Sono 22 famiglie approvate nella progettazione: Acqua 2; Terra, Vento,
Luce, Ombra, Gravità 4 ciascuno. Sommate alle 69 precedenti, sono 91
famiglie nuove progettate su 101 (Metallo 11); le quattro storiche non
contano. Restano 10 famiglie Personaggio (due per Terra, Vento, Luce,
Ombra, Gravità) e la revisione delle sinergie Personaggio già previste.
**Il registro progettuale storico è stato seguito dall'integrazione meccanica delle 22 famiglie; consultare il registro di integrazione per lo stato corrente.**
Rarità/durate aperte e valori numerici rimangono espliciti. Non confondere
il conteggio progettuale con la disponibilità nel gioco o con l'approvazione
visiva. Applicare le regole permanenti di grafica, suono, aptica e collaudo.
Non sovrascrivere il lavoro parallelo Fulmine/Metallo.


## Decisione categorie del 26/11/2026 — prioritaria

ARMA è rossa (#ff594c), STRATEGIA è arancione (#ffb24d) e sostituisce la denominazione ATTACCO delle carte. Il colore di categoria riguarda il pannello delle caratteristiche; conservare illustrazione, simboli, geometria, rarità e stile dei testi. Le chiavi tecniche `attack`, gli ID e la risoluzione non cambiano. Gli slot dedicati/misti e il bilanciamento sono un intervento separato, non autorizzato da questa modifica cromatica. I PNG sorgente già approvati restano recuperabili; usare i fronti derivati verificati. Le anteprime non ancora approvate restano tali.





## Punto di ripresa — 40 varianti; Nucleo scenico 2 integrato e collaudato

L'utente ha approvato le tre carte del Cannone a Nucleo di Folgore
Crescente con «per le carte ok», quindi il colpo scenico 2 con «ok».
Entrambe le approvazioni sono definitive per questo inserimento:
non rigenerare le immagini né chiedere altre conferme.
I PNG RGBA 3072×4608 sono promossi senza alterare un byte, verificati
contro gli hash originali. Il registro comprende 40 varianti, 22 Metallo
e 18 Fulmine. La quinta famiglia Fulmine conserva un solo colpo per turno
proprio, crescita solo con nuova Energia e pagamento reale, perdita
permanente della crescita e scadenza reale negli scarti.
Il renderer della partita e quello dell'anteprima condividono lo stesso
codice: nucleo volumetrico, corone in precessione, compressione finale,
un solo sboccio elettrico e reazione dello scafo realmente colpito.
Audio PCM e piano aptico condividono gli stessi tempi. Energia spesa,
interruzione e scadenza seguono metadati del motore; nessun consumo finto.
Il collaudo reale su StackBlitz è completato: Rara T1, Epica T2 con
Energia e supporti, Leggendaria T3 sulla madre anche dal secondo slot,
interruzione, sole Energie vecchie, Difesa, tiro B e scadenza negli scarti.
Otto casi osservati, contributi Energia fisici e ripristino degli scafi
verificati. Registro: `docs/collaudi/nucleo-folgore-2026-11-26/verifica-stackblitz.json`.
Test completi, build e Chrome mobile passano sul commit di integrazione
`ed3489c7f103cc645d4ac163562d329946140f4c`; PNG nativi verificati nel figlio
`f00344fecc1a947ef39473d11f1eab960e441d1e`. Non confondere questa verifica
con la prima anteprima isolata.
La vibrazione fisica resta da verificare su telefono compatibile.
Scheda e sorgenti delle approvazioni:
`docs/FULMINE_05_NUCLEO_FOLGORE_CRESCENTE_2026-11-26.md`.

L'utente ha chiesto «procedi a sistemare tutto» e ha scelto espressamente:
- **Ganascia A e Ganascia B entrambe per tre turni propri.** Una ganascia
  per carta; ciascuna funziona da sola. A conserva lo strappo finale +50%.
  B conserva il danno base nei tre turni. Nomi, ID e rarità restano quelli
  del catalogo; A/B identificano le due funzioni, non nuove famiglie.
- Con entrambi gli agganci validi, **una sola collisione** della coppia:
  due navi vive si scontrano; se rimane una sola nave, entrambe le prese
  la schiantano contro il piano metallico. Dopo l'urto si rilasciano i
  ganci; gli eventuali turni autonomi rimasti non ripetono la combo.
  Il danno della combo conserva il valore provvisorio del vecchio
  Collassatore per nave coinvolta, senza raddoppiare quello sulla sola madre.
- **Induzione senza Difese: +20% con una Energia Metallo, +40% con due
  o più.** Energie non consumate. La modalità si fissa prima di rimuovere
  una Difesa: non cumulare bonus, superamento e rimozione nello stesso colpo.

Sono collegate **40 varianti: 22 Metallo e 18 Fulmine**, con i fronti
completi 3072×4608 e i tre canali dell'effetto. Le cinque Ganasce sono ora
la revisione approvata; non riproporre i vecchi due arpioni per carta né
il requisito di giocare B soltanto nel turno successivo ad A. Le ipotesi
storiche sotto e i parametri aperti delle vecchie anteprime sono superati.
La Super Combo del sacrificio resta una bozza esclusa da questo lavoro.

Registro: `src/fleetNext/approvedWeaponIntegration.json`. I sorgenti
originali delle carte rimangono recuperabili; la scena usa i fronti rossi
verificati. I cinque disegni Ganasce approvati sono conservati fuori dal
pannello; nel pannello sono aggiornati durata e numeri confermati.

La copia StackBlitz già esistente è
`https://stackblitz.com/edit/github-edu2s6xy?file=README.md`.
Il caricamento GitHub diretto ha fallito la clonazione. Usare il
sincronizzatore `scripts/sync-stackblitz.mjs` nella copia esistente:
verifica gli hash dei soli sorgenti del repository Test7, conserva
`.env.local` e serve le immagini HD da GitHub. Non clonare l'archivio
binario nel WebContainer e non creare un'altra copia/fork. La grande
tavola dei simboli viene servita anch'essa da ASSET_ROOT, senza duplicarla
nel limite di caricamento della copia salvata.
**Persistenza verificata:** le sole scritture del terminale non rimangono
nella copia salvata. Il `package.json` salvato tramite l'editor contiene
ora l'avvio dal commit verificato `f00344fecc1a947ef39473d11f1eab960e441d1e`.
Al ricaricamento completo scarica e verifica i 690 sorgenti, usa gli asset
dello stesso commit e rigenera il collaudo con tutte le 40 varianti.
Dopo Save e ricaricamento sono stati osservati il riferimento persistente,
il bootstrap con 690 sorgenti e 438 aggiornamenti, il selettore di 40
carte e i PNG del Nucleo realmente caricati a 3072×4608.
Per aggiornare la versione, generare il package con
`node scripts/stackblitz-saved-package.mjs --ref=SHA_VERIFICATO`, incollarlo
nell'editor di `package.json` della stessa copia e salvare prima dell'avvio.
Non sostituire questo avvio persistente con il package temporaneo scritto
dal sincronizzatore né creare copie nuove.
**Salvataggio verificato:** prima dell'aggiornamento fermare l'avvio
automatico prima che il sincronizzatore scriva i sorgenti. Nella UI,
Open New Terminal rende visibile Close Terminal: chiudere il primo
terminale (quello dell'avvio), lasciando il nuovo vuoto. Selezionare poi
esplicitamente `package.json` nell'albero e controllare che la scheda
attiva sia davvero quella: durante il bootstrap può tornare a README.
La copia salvata usa soltanto dev/build/predev nel package iniziale;
il sincronizzatore ripristina poi il package canonico in esecuzione.
Save a sincronizzazione ferma è stato osservato disabilitarsi dopo il
salvataggio; il ricaricamento ha confermato il nuovo riferimento.
Il README salvato conserva il testo originale. Non presumere riuscito
un Save che restituisce l'errore del servizio o perde la versione al reload. Il salvataggio globale della
sessione dopo la sincronizzazione può dare un errore del servizio;
l'avvio salvato nell'editor è quello verificato dopo il ricaricamento.
Distinguere sempre test, build e osservazioni
visive; la vibrazione hardware resta da provare su telefono compatibile.

Le altre sei famiglie Fulmine richiedono ancora riconciliazione con i nomi
pronunciati; non dichiarare «Fulmine chiuso».

**Correzione necessaria:** la frase dell'assistente «Fulmine chiuso» non
è sostenuta dal catalogo. Sono collegate con certezza alle prime quattro
voci reali le proposte di Pettine, Lanciadardi, Sferzatore e Lampo Bianco.
Nella trascrizione successiva l'assistente ha presentato altre nove
denominazioni non trovate nei due registri correnti
`approvedBaseWeapons.js` e `designedWeaponCards.js`. Le loro proposte
grafiche sono state accettate nel parlato e vanno conservate, ma non
contate come nuove famiglie codificate o come sostituzioni automatiche
delle sei famiglie reali rimanenti. Dettagli nel documento di ripresa.
Prima di cambiare elemento riconciliare proposte, veri ID e meccaniche;
non ripetere profili generici «un turno, un colpo, niente Energia»
attribuendoli a carte speciali senza leggerne il profilo operativo.

L'utente ha riconfermato il dettaglio fisico dell'arma nel materiale/
colore della rarità: Comune grafite, Rara bronzo, Epica argento,
Leggendaria cristallo diamantato prismatico. La regola già esiste nella
procedura di creazione; applicarla senza chiederne ancora conferma.


## Regola obbligatoria — coordinazione visibile tra Energia ed effetto

Per ogni elemento e carta che dipende da Energie, evidenziare sulle
Carte Energia realmente coinvolte il contributo all'attivazione o al
potenziamento e sincronizzarlo con grafica, suono e vibrazione
dell'effetto. Leggere la sezione corrispondente in
`docs/REGOLE_PERMANENTI_EFFETTI_CARTE.md`.
Il conteggio senza consumo lascia la carta nello slot; una spesa deve
mostrare solo l'aggiornamento o la rimozione realmente previsti.
I colpi continuano a entrare da fuori schermo e ogni famiglia conserva
il suo effetto. Si sta documentando: nessuna nuova implementazione qui.


## Regola corrente — in battaglia compaiono i colpi; macchina nella carta

**Correzione esplicita dell'utente, 26 novembre 2026, confermata con «Sì».**
Nella battaglia non mostrare il dispositivo/arma completo, la sua bocca
o le sue parti mentre si aprono per sparare: il lancio iniziale proviene
da fuori dello schermo del telefono.
- Lato giocatore: ingresso da punti variabili lungo il bordo inferiore.
- Lato avversario: ingresso da punti variabili lungo il bordo superiore.
- Si animano proiettile, scarica, frusta, ganascia o altre parti realmente
  emesse, traiettoria, contatto e conseguenze previste dalla carta.
  Non aggiungere modelli o immagini delle macchine al campo.
- Restano i trasferimenti successivi già previsti dalle meccaniche
  approvate, come il colpo residuo del Perforatore dal bersaglio distrutto.
- Nell'illustrazione della **carta** restano insieme macchina e suo colpo,
  con cornici e simboli ufficiali. Il colpo illustrato deve corrispondere
  a quello in battaglia. La coerenza tridimensionale della macchina nella
  carta non richiede di crearne un modello o un'animazione in battaglia.
Questa correzione prevale sulle vecchie indicazioni di mostrare macchine,
bocche, diaframmi o armi montate durante il lancio. Non rimuovere asset o
modificare codice di gioco ora: la fase corrente resta documentazione.

**Effetti distinti per famiglia:** la medesima provenienza dal bordo e
il medesimo elemento non autorizzano lo stesso sparo con un colore diverso.
Ogni famiglia mantiene la forma, il movimento, il ritmo e il contatto
approvati, con audio e aptica coerenti. Le rarità seguono la progressione
specificamente concordata; non inventare colpi o nuove abilità.


## Regola obbligatoria — leggere prima di creare qualsiasi effetto di carta

**Ordine permanente dell'utente, 26 novembre 2026.**
Prima di progettare, creare, modificare, integrare o collaudare effetti
di QUALSIASI carta, leggere autonomamente
[`docs/REGOLE_PERMANENTI_EFFETTI_CARTE.md`](docs/REGOLE_PERMANENTI_EFFETTI_CARTE.md).
Non aspettare che l'utente dica «leggi la regola». La lettura deve
precedere il lavoro sugli effetti, anche nelle chat successive. Se la
versione corrente è già stata letta nella stessa sessione, usarla senza
recuperarla di nuovo a ogni chiarimento; rileggerla se è stata aggiornata.

Poi leggere la scheda completa della carta, la variante di rarità, le
decisioni approvate e la risoluzione del motore/eventi. Distinguere sempre
il codice attuale dalle revisioni documentate ancora da implementare.

**Ogni effetto descritto dalla carta deve avere una corrispondenza visiva,
sonora e di vibrazione coerente e sincronizzata.** Vale per tutte le
categorie, per effetti principali/secondari/condizionali, durata e
scadenza, costi e conseguenze, e per ogni nave o carta realmente coinvolta.
Non limitarsi allo sparo: rappresentare anche attivazione, protezione,
superamento, rottura/rimozione, trasferimenti, cure, stati e interruzioni
quando la carta li prevede. Sulle Difese mostrare la reazione anche
sulla carta stessa. Un bypass non ne simula la distruzione.

Prima di dichiarare concluso un effetto verificare la copertura di ogni
meccanica nei tre canali e nei casi previsti, sincronizzati agli eventi
reali. Rispettare preferenze audio/aptiche, movimento ridotto e capacità
del dispositivo; non dichiarare provata la vibrazione fisica senza
riscontro sul dispositivo. Non inventare meccaniche dalla sola grafica.

La regola non autorizza la creazione anticipata delle sequenze: nella
modalità corrente si documentano le scelte; si realizzeranno al comando
esplicito dell'utente. Dettagli vincolanti nel documento collegato.

## Regola generale delle immagini — raffigurare anche il colpo dell'arma

Per **tutte le carte Arma**, tutte le famiglie e tutte le rarità,
l'illustrazione deve mostrare la macchina **insieme al tipo di colpo che
produce**, con aspetto coerente con ciò che si vedrà in battaglia.
Forma, natura elementale, materiali, scia e peculiarità del proiettile
o dell'emissione devono corrispondere; non usare un colpo scenico
estraneo al modello poi animato.

Leggere prima di creare immagini la sezione obbligatoria in
`docs/PROCEDURA_OBBLIGATORIA_CREAZIONE_CARTE.md`. Conservare cornici,
simboli e impaginazione: arma e colpo stanno nell'illustrazione centrale.
Non aggiungere impatti o abilità per sola decorazione.
La regola vale per il lavoro futuro e per rifacimenti autorizzati,
non dichiara nuove immagini già create.

Il lavoro da queste famiglie include **carte complete PNG HD nelle
rarità previste**, oltre agli effetti visivi, sonori e aptici.
Pettine, Lanciadardi, Sferzatore e Lampo Bianco sono stati approvati nella
progettazione degli effetti; le nuove immagini complete non sono ancora prodotte.
Il Lanciadardi è ora confermato in tutte le rarità: medesimo dardo con
due spirali, meccanica invariata e danno/intensità crescenti.

## Lavoro corrente — Fulmine, quattro famiglie approvate

Sono approvate nella progettazione le prime quattro famiglie Fulmine.
La fase resta documentazione: nessuna nuova carta completa o effetto
viene dichiarato già prodotto da questi appunti.
1. **Cannone a Pettine Ionico di Vega:** cinque archi/filamenti visibili
   confluiscono in una sola scarica azzurro-bianca a zigzag; reticolo
   elettrico transitorio all'impatto, crepitio e schiocco, breve impulso
   aptico. Le quattro rarità aumentano danno e intensità con variazioni lievi.
2. **Lanciadardi a Spirale di Tesla:** un dardo elettrico blu-violetto
   con due spirali di scintille rotanti; scarica locale al contatto,
   sibilo crescente e schiocco, un impulso aptico. Stessa dinamica nelle
   quattro rarità, danno e intensità crescenti.
3. **Sferzatore Ionico di Rame Lunare:** una frusta elettrica a zigzag,
   una sferzata sulla corazza, scintille, schiocco e breve impulso aptico.
   Quattro rarità, stessa dinamica e danno/intensità crescenti.
4. **Cannone del Lampo Bianco**, `weapon-base-ionic-04`, Fulmine:
   approvata la proposta corretta con «Sì». Una sola scarica elettrica
   bianca, rettilinea e rapidissima, entra dal bordo fuori schermo verso
   un solo bersaglio. Al vero contatto: scintille concentrate, bagliore
   localizzato, schiocco secco e vibrazione breve. Niente dispositivo,
   bocca, alette o diaframmi visibili in battaglia. Questi dettagli sono
   pertinenti soltanto all'illustrazione della carta.
   Rarità iniziale Rara nel catalogo; nessuna Comune inventata e nessun
   nuovo valore di danno stabilito durante questa revisione.

Queste armi hanno un attacco su un bersaglio in un turno proprio nel
profilo base, senza Energia aggiuntiva; le Difese e le protezioni ordinarie
si applicano normalmente. Gli effetti diversi non aggiungono abilità.
Tutti i lanci iniziali entrano da fuori schermo, basso per il giocatore
e alto per l'avversario. Il requisito di macchina+colpo riguarda la carta.

L'utente domanda se le prime due sono uguali al Lampo: spiegare subito
le tre firme distinte (archi convergenti a zigzag / dardo con doppia
spirale / impulso bianco rettilineo), senza ricontrolli ripetuti.
Alla ripresa successiva la quinta famiglia dell'elenco è Cannone a Nucleo
di Folgore Crescente: usare il suo profilo reale prima di presentarne la
meccanica. Non riaprire le approvazioni delle prime quattro.

## Stato corrente — otto armi riviste verbalmente; Super Combo in bozza

L'utente precisa che il completamento riguarda la **revisione verbale**,
non il codice. Per tutte le otto famiglie del gruppo è stata concordata
la direzione degli effetti; parametri tecnici/numerici ancora aperti
restano da definire. Nessuna nuova implementazione o verifica live viene
certificata da questa ricognizione e non va iniziata automaticamente.

La nuova Carta Attacco della Super Combo è **soltanto una bozza futura
approssimativa da accantonare**, per esplicita richiesta successiva
dell'utente. L'idea: Ganasce A e B già ancorate, sacrificio di uno o due
supporti propri, HP attuali convertiti in corrente lungo le catene,
rapporto ipotizzato 1:1; metà a ciascuno dei due bersagli agganciati o
tutto all'unico bersaglio. Nome e dettagli non definiti; fuori dalle dieci
Armi per elemento. Il «Sì» al riepilogo non è approvazione finale:
prevale «per ora è una bozza approssimativa e lasciamola stare».
Dettagli e riepilogo delle otto famiglie nel documento di ripresa.

## Ultima scelta approvata — Ganasce A/B; nuova idea futura Super Combo

**Due carte distinte A e B**, una sola ganascia ciascuna, entrambe
utilizzabili da sole; non due copie della stessa carta e non la vecchia
A con due ganasce seguita da una macchina diversa.

La coppia produce un solo schianto: con due navi agganciate vive,
collisione fra loro; con una sola nave presente, anche la sola madre,
due prese sullo stesso scafo, inclinazione e trazione verso il basso
contro il piano metallico dell'arena. L'utente ha approvato esplicitamente
quest'ultima soluzione con «Perfetto, aggiudicato» e ha chiesto tutti
i dettagli grafici, sonori e aptici. La specifica completa è all'inizio di
`docs/REGOLE_EFFETTI_E_RIPRESA_LAVORO_2026-11-26.md`.
Le vecchie ipotesi incompatibili sotto sono storiche. Non dichiarare
questa revisione già implementata: si stanno ancora salvando specifiche.

**Nuova idea dell'utente da conservare:** Super Combo da introdurre in
futuro **fuori dalla quota delle dieci Carte Arma per elemento**.
Non sostituire Armi approvate, non assegnare categoria o meccaniche
non ancora descritte e non iniziare la realizzazione ora.
L'utente vuole spiegare l'idea: ascoltare il seguito, senza richiedere
conferme già date o passare automaticamente ad altre carte.

## Metodo corrente e punto di ripresa — Artiglieria confermata

L'utente vuole rivedere gli effetti delle **otto armi già inserite**.
L'assistente propone la grafica, il suono e la vibrazione; l'utente
approva o corregge. Non chiedergli di inventare ogni effetto da zero.
Questa modalità aggiorna le vecchie istruzioni sul proponente della
direzione grafica; realizzare soltanto al comando esplicito.

Usare dati già verificati senza ricontrolli a ogni chiarimento; salvare
la scheda alla conferma o alla pausa, poi proseguire. Non inventare
altre carte del gruppo. Il Dissalatore citato per errore non risulta
nel catalogo e non va trattato come confermato.

L'Artiglieria delle Schegge Erranti è confermata nell'effetto corrente
3/6/9 schegge; è l'ultima del gruppo ordinato. La coppia Ganasce A/B ha ora una
nuova specifica approvata, dettagliata nella sezione più recente. Il Perforatore ha una nuova direzione
approvata: distruzione visibile, esplosione e nuovo colpo del danno residuo
formato dal relitto; non lo stesso siluro intatto fra tutti i bersagli.
Dettagli e stati reali nel documento di ripresa, da leggere per continuare.

## Revisione delle forme delle navi e grafica delle fusioni

L'utente vuole forme più particolari e varie: navi con silhouette proprie,
non scafi quasi uguali differenziati soltanto per colore. È una modifica
da realizzare; forme dei singoli modelli e nuove immagini non sono ancora
state scelte. Conservare il catalogo e le meccaniche, proporre le nuove
sagome prima di sostituire gli asset approvati.

L'utente chiede anche delle immagini delle navicelle fuse, distinte dalle
Carte Fusione. Il codice corrente usa `fusedEscortArtwork` e due livelli
in `OfficialFleetBattle3D.jsx`: sovrappone le immagini ordinarie dei due
modelli. Non sono state individuate immagini dedicate di nuove sagome
fuse negli asset del progetto. Non descrivere la sovrapposizione come
una nuova nave fusa già disegnata. Riscontro e lavoro aperto nel documento
di ripresa; nessun nuovo asset o modello è stato creato in questa fase.

## Nuova specifica navi — dimensioni dei supporti e stadi di danno

L'utente richiede **supporti più grandi** e tre-quattro stadi di rottura
visibili su **supporti e navi madri**, fino alla distruzione.
Lo stadio deve dipendere dalla percentuale reale di HP rimasta sulla
singola nave, non dal tempo. L'utente ha menzionato il 25%.

Schema operativo proposto dall'assistente, da discutere: quattro stadi
alle soglie 75% / 50% / 25% / 0% residui, oltre all'aspetto integro.
Non presentare le quattro percentuali o un fattore d'ingrandimento come
numeri già scelti esplicitamente dall'utente. Specifica dettagliata in
`docs/REGOLE_EFFETTI_E_RIPRESA_LAVORO_2026-11-26.md`.

I cambi di stadio devono avere corrispondenza visiva, sonora e aptica
secondo la regola obbligatoria sopra. Nessuna penalità o rottura di
componenti di gioco può essere introdotta dal solo aspetto danneggiato.
Per ora è una specifica: non dichiarare navi ingrandite o stadi realizzati.
La modalità corrente resta raccolta e salvataggio; creare al comando
esplicito dell'utente.

## Frantumatore a Induzione — chiarimento corrente: lame da realizzare

L'utente sta definendo il colpo desiderato, NON descrivendo un effetto già
inserito. Ha corretto esplicitamente l'assistente: «le lame vanno messe».
Per il Frantumatore annotare lame metalliche rotanti verso la navicella
bersaglio, convergenti sulla stessa nave, con contatto leggibile,
incisioni, scintille e schegge; su scudo solo quando il colpo è bloccato.

Ha aggiunto: «Primo turno si vede le lame colpiscono la navicella».
Non dedurne altri turni: la durata corrente è un turno proprio.
Conteggio delle lame e differenze grafiche per rarità non sono ancora
stati scelti in questa indicazione. Per ora salvare la specifica;
realizzazione e collaudo arriveranno al comando esplicito di creazione.
Le Ganasce sono in pausa per volontà dell'utente. Gli appunti sono nel
documento di ripresa già recuperato: non dichiararli mancanti.

## Revisione Ganasce e seconda macchina — chiarimento corrente del 26/11

Le **Ganasce Magnetiche Metallo** sono autonome: una o due navi, anche la
sola madre; tre turni propri, primi due con danno base da trazione, terzo
con distacco/strappo e danno maggiorato. La trazione appartiene alla prima
carta. La seconda deve avere danno base autonomo e bonus con le Ganasce.

L'utente ha rifiutato l'attrazione autonoma dell'Incudine e poi le proposte
Incudine a Propulsione, Pressa Orbitale e Spaccacorazze a Cuneo.
Non riproporle come alternative ancora da scegliere.

**Nuova idea dell'utente da registrare e valutare:** una macchina B di
elemento Tuono/Fulmine usa le catene delle Ganasce come conduttori per
amplificare il danno. È una proposta separata; l'utente chiede comunque
una macchina **Metallo** combinabile con le Ganasce. Non riclassificare
automaticamente il Collassatore e non sostituire una famiglia Fulmine.

La combinazione si attiva **una volta sola per bersaglio coinvolto**:
risposta esplicita «No, una volta sola». Non ripetere la domanda.
Il Percussore a Risonanza è soltanto una nuova proposta dell'assistente,
non approvata. Forma della seconda Metallo, bersagli, finestra della
combo e destino degli agganci restano da definire.

Leggere l'apertura aggiornata di
`docs/REGOLE_EFFETTI_E_RIPRESA_LAVORO_2026-11-26.md`.
**Solo documentare.** Nessuna nuova meccanica, effetto o prova di gioco
prima del comando esplicito di creazione. I vecchi scontri fra due scafi
descritti sotto appartengono al codice precedente.

## Modalità corrente — solo raccolta degli effetti, 26 novembre 2026

L'utente ha precisato: per ora scrivere gli effetti, poi li farà creare
tutti insieme quando darà il comando esplicito. **Adesso documentare
soltanto: non implementare effetti, non cambiare il motore o i renderer,
non avviare un collaudo come se la creazione fosse già stata richiesta.**
Questa indicazione sostituisce ogni precedente automatismo che faceva
seguire subito la realizzazione alla scelta della direzione grafica.

La Termobalistica è definita: **3 granate al danno base e 6 quando il
colpo è potenziato dagli HP persi dopo la posa**, in entrambe le rarità
Epica e Leggendaria. La risposta esplicita «Sei» chiude la scelta 5/6:
non richiederla più e non distinguere i numeri in base alla rarità.

Scelte documentate: Maglio, Cannone a Slitta, Termobalistica.
**Punto di ripresa:** Frantumatore a Induzione; leggere il documento di
ripresa aggiornato. Le Ganasce e la seconda Metallo sono in pausa per
volontà dell'utente. Non riproporre le alternative già rifiutate o aprire
un elenco nuovo.

Il completamento richiesto prima di passare alla carta dopo, in questa
fase, è la definizione e il salvataggio della scelta. Implementazione e
collaudo saranno una fase successiva su esplicita richiesta dell'utente.

## Ripresa obbligatoria — chiarimenti vocali del 26 novembre 2026

Leggere prima `docs/REGOLE_EFFETTI_E_RIPRESA_LAVORO_2026-11-26.md`.
L'utente ha chiesto espressamente un salvataggio dettagliato recuperabile
in un'altra chat. Questo documento distingue decisioni, codice e collaudi.

- **SOLO Maglio Ferrogravitazionale:** Comune 2 martelli, Rara 3, Epica 5,
  Leggendaria 7. Non estendere questi conteggi o la sua coreografia ad altre
  carte: gli effetti vengono decisi dall'utente carta per carta.
- **SOLO Cannone a Slitta d'Acciaio:** una sola palla di cannone per
  attivazione in tutte e quattro le rarità. Il danno cresce con la rarità;
  non aggiungere raffiche. Dimensioni o dettagli possono evolvere. L'utente
  ha scelto dettagli nei colori della rarità ufficiale: Comune grafite,
  Rara bronzo/sabbia bronzata, Epica argento, Leggendaria cristallo prismatico
  (la base più recente del 24/11 prevale sulla vecchia Leggendaria oro).
  Conservare la palla riconoscibile; non estendere questa sequenza al Maglio
  o alle altre carte. Anche questa nuova direzione resta da implementare.
- **SOLO Artiglieria Termobalistica di Recupero:** approvata la salva di
  granate metalliche tozze, con punta e nucleo incandescente, traiettorie
  a parabola, scie termiche ed esplosioni distinte sui veri impatti.
  Tre proiettili nell'attacco senza bonus; sei proiettili quando
  l'attacco è amplificato dagli HP realmente persi dalla flotta dopo la
  posa (bonus del 60%, entro il massimo). Il cambio di conteggio dipende
  dal bonus del colpo, NON dalla rarità Epica/Leggendaria. L'utente ha
  scelto esplicitamente «Sei» per il potenziato. La scelta è chiusa.
  Non inventare il conteggio e non ripetere la lettura errata «tre Epica,
  cinque Leggendaria». Due turni propri, danni totali e blocchi invariati.
  La carta successiva si affronta dopo aver completato l'attività corrente;
  documentazione salvata e implementazione/collaudo sono stati distinti.
- I martelli partono **uno dopo l'altro**, con un breve intervallo: non
  tutti nello stesso istante e non aspettando l'impatto del precedente.
  Si deve vedere una serie di martelli in volo, ciascuno in rotazione
  effettiva e con un proprio contatto leggibile sulla nave bersaglio.
  Non usare la parola «sovrapposizione» per indicare i lanci: l'utente
  l'ha interpretata come una partenza simultanea e l'ha corretta.
- **Regola generale di provenienza:** «porta USB» significa tutto il
  bordo inferiore del lato giocatore; «sopra» tutto il bordo superiore
  del lato avversario. Usare punti variabili lungo il rispettivo bordo,
  senza concentrare i colpi nel punto centrale USB o cambiarne il lato.
  Rimangono valide le eccezioni imposte da trasferimenti reali della carta.
- Nella conversazione, presentare una carta alla volta: nome completo,
  rarità, elemento e funzione reale. Poi ascoltare la scelta grafica
  dell'utente. La grafica precedente si descrive soltanto se richiesta;
  non interrompere una spiegazione in corso con la stessa domanda.
- Il nuovo conteggio non moltiplica il danno totale, i costi o i controlli
  difensivi. I pacchetti del motore, i testi, il renderer, l'audio e l'aptica
  devono risultare coerenti prima di dichiarare completato l'inserimento.

**Stato di questo salvataggio:** documentazione aggiornata; nessun codice
di combattimento o renderer modificato. Il codice di partenza `ff600528`
conta ancora 1/3/6/9 per il Maglio e 3/6/9/7 per la Slitta. Nuovi conteggi,
rotazione del Maglio, palla e dettagli di rarità della Slitta e provenienza
precisata vanno implementati e collaudati; non risultano già verificati.
Per la Termobalistica la direzione 3 base / 6 potenziati è completa.
Implementazione e collaudo restano da svolgere solo al successivo comando
esplicito dell'utente, come indicato nella modalità corrente sopra.
Le indicazioni precedenti contrastanti sono storiche e subordinate a queste.

## Ordine di lavoro deciso dall'utente — 26 novembre 2026

Da ora l'utente sceglie la direzione dell'effetto grafico di ogni carta.
Prima verificare il catalogo e il motore, creare/presentare la carta e
spiegarne chiaramente il ruolo reale: bersagli, durata, condizioni, costi,
combo e differenze fra rarità. Poi l'utente dice quale effetto realizzare.
Non inventare o implementare autonomamente una nuova coreografia prima
della sua indicazione. Nella modalità corrente, dopo la scelta salvarne
la descrizione dettagliata e passare alla carta successiva. Realizzare
le sequenze soltanto quando l'utente chiederà esplicitamente di crearle.

Per le carte già fatte, spiegare il ruolo reale e attendere la scelta della
revisione; descrivere la grafica attuale soltanto se l'utente la chiede.
La richiesta del 26/11 è una ricognizione: non cambia ancora i loro effetti.
Fotografia delle otto armi/22 varianti correnti in
`docs/RUOLI_ED_EFFETTI_CARTE_APPROVATE_2026-11-26.md`.
Questa sequenza precede le vecchie istruzioni che collegavano l'approvazione
del fronte alla creazione automatica dell'effetto. Restano valide le regole
di coerenza, impatti, prospettiva, salve e collaudo del 25/11.

## Regola permanente — impatti sulle navi e prossime carte, 25/11

L'utente approva salve e partenze variabili e chiede **esplosioni o altri
effetti evidenti quando le navi vengono colpite, non solo un leggero
scossone**. Queste decisioni devono guidare anche TUTTE le prossime carte.
Leggere `docs/REGOLE_PERMANENTI_EFFETTI_CARTE.md`: consolida meccanica reale,
inventiva del dispositivo, origini A/B variabili, salve, prospettiva 3D,
impatto personalizzato sullo scafo, suono, aptica e collaudo.

Ogni Arma deve progettare insieme lancio/volo e contatto. Al colpo reale
mostrare corpo dell'impatto, frammenti/scintille, eventuali plasma/fumo o
scariche e reazione dello scafo; le rarità evolvono la sequenza. Il contatto
segue il punto sulla vera nave anche durante il rinculo e non copre tutta
la flotta. Ganasce: morso e archi; Induzione: taglio e scarica; perforanti:
getto assiale; Maglio/Recuperatore/Schegge: detonazioni differenti. Non
copiare la stessa palla di fuoco su ogni carta. Il Collassatore mantiene
l'unico BOOM fra i due scafi, senza duplicarlo per le due contabilizzazioni HP.

`src/weaponHullImpacts.js` definisce i contatti attuali e la posa condivisa
da scafo e renderer. Nessun danno, colpo, bruciatura, distruzione o bersaglio
può essere inventato dalla grafica. Una Difesa bloccante mostra il contatto
sullo scudo; una quota zero di una salva reale fa solo un piccolo contatto
sulla corazza. Nessuna esplosione di danno su colpi bloccati/non alimentati.
Movimento ridotto, preferenze audio/aptiche e ripristino restano obbligatori.
I collaudi delle versioni precedenti non attestano automaticamente questa.

## Ultima decisione utente — raffiche e punti di lancio variabili, 25/11

L'utente ha rifiutato anche la seconda revisione: cambiava il disegno ma
restava la stessa azione. SOSTITUISCE il vincolo precedente del centro USB
fisso e del singolo proiettile per tutte le rarità. Usare lanci diversi
entro il lato A/B, salve vere 3/6/9, traiettorie curve/incrociate, rotazioni,
esplosioni coerenti e finali diversi. Il catalogo vincolante è ora
`src/fleetNext/approvedWeaponSalvos.js`; dettagli e matrice in
`docs/RAFFICHE_ORIGINI_VARIABILI_2026-11-25.md`.

Il danno totale resta quello della carta ed è distribuito esattamente nei
pacchetti `projectileHits` emessi dal motore. Una salva verifica Difesa e
copertura come un'azione per bersaglio; non moltiplicare danni, costi Energia
o reazioni per il numero di proiettili. Ganasce: due agganci reali e porte
persistenti; Collassatore: un solo scontro fra due scafi. La Cascata aspetta
l'ultimo impatto della salva precedente e paga una volta per trasferimento.

La plancia usa `fleetWeaponProjectiles`, non i colpi aggregati di diagnosi
`fleetWeaponShots`. I contatori della carta si compongono con il PNG HD
approvato e `WeaponSalvoCardMarks`: sfondi estratti dalle cornici originali,
testo vettoriale `TOTAL DAMAGE` / `N SHOTS` o `6 + 1`, stessi simboli e arte.
Nel salvare/esportare un fronte completo includere entrambi gli strati.
Le descrizioni e i manifest precedenti sono storici quando indicano uno
sparo fisso; leggere sempre la definizione corrente del codice.

Eseguire anche `weaponRendererBindings.test.js`: i test del combattimento
da soli non eseguono gli effetti React. È stato corretto un import mancante
che poteva fermare il canvas della revisione precedente. Non dichiarare
collaudata in partita una dimostrazione offline o una sola build riuscita.

## Revisione generale degli effetti — 25 novembre 2026

L'utente ha fermato le nuove carte per rivedere tutti i 22 effetti già
approvati: li considera troppo simili e piatti. Ogni famiglia deve avere
dinamica, volume, contatto, reazione degli scafi e suono riconoscibili;
le rarità devono cambiare struttura e sequenza, oltre al colore. Non
sostituire questa revisione con altri bagliori o una medesima esplosione.
Vedi `docs/REVISIONE_EFFETTI_22_ARMI_2026-11-25.md`.

La revisione è implementata e verificata nel codice; il nuovo collaudo
StackBlitz è ancora da eseguire a causa dell'errore di clonazione della
sessione. Lo studio offline dei renderer NON è una registrazione in
battaglia. Non riutilizzare i precedenti collaudi per dichiarare verificata
questa nuova versione. Conservare Maglio 0,48 / 1400 / 950 ms, Collassatore
450 / 1000 / 1350 ms, prospettiva, eventi, bersagli e danni reali.

## Regola dei colpi approvata il 24 novembre 2026

### Regola obbligatoria del 25/11 — meccanica reale, immagini, suoni e vibrazione

PRIMA di progettare l'effetto di QUALSIASI carta, leggere nel codice la
definizione aggiornata, la risoluzione effettiva del motore e gli eventi
emessi. Verificare condizioni, bersagli, quantità di colpi, durata, ordine,
combo, blocchi e scadenze; il nome della carta e i ricordi della chat non
bastano. Studiare quindi come rendere leggibile l'intera meccanica con una
sequenza personalizzata di **effetti visivi, suoni e vibrazione**. La
rarità evolve la sequenza coerentemente con l'illustrazione e con le regole.
La vibrazione segue le fasi reali (aggancio, tensione, urto, ecc.), rispetta
le preferenze del giocatore e va verificata su un dispositivo compatibile:
un browser senza riscontro aptico non costituisce un collaudo della vibrazione.

Esempio vincolante: **Arpioni a Ganasce Magnetiche → Cannone Collassatore
di Lega** sono due carte. La prima aggancia i due bersagli effettivamente
colpiti; nel turno proprio successivo la seconda richiede che entrambi
siano ancora vivi e li fa collidere. Mostrare agganci e catene/cavi sui
veri scafi, mantenerli per la durata dell'aggancio, tendere i collegamenti
e muovere le due navi fino all'urto, poi rilasciarle nelle posizioni corrette.
Abbinare suono e vibrazione ad aggancio, trazione e collisione. Non ridurre
la combinazione a due proiettili generici o a una sola esplosione mentre
le navi restano ferme. La coreografia rappresenta gli eventi reali, senza
aggiungere immobilizzazione, danni, bersagli o durata non previsti dal codice.
La meccanica e la presentazione dedicata sono implementate e collaudate su
StackBlitz per le sei carte del secondo gruppo Metallo approvate il 25/11.
Vedi `docs/ARMI_METALLO_CATENE_COLLISIONI_INDUZIONE_2026-11-25.md`.
La vibrazione fisica su telefono rimane da verificare.

**Correzione utente del 25/11 — urto del Collassatore:** quando le navi
vengono tirate l'una contro l'altra, il contatto deve avere un BOOM deciso:
lampo breve, esplosione incandescente, onda sul piano, schegge e scintille,
fumo e contraccolpo degli scafi, con audio profondo sincronizzato. La
Leggendaria aggiunge frammenti prismatici. Conservare un unico urto visivo
per la coppia, i bersagli e i danni del motore, la prospettiva, la sincronia e
il rientro nelle posizioni corrette; nessuna esplosione per colpi bloccati.

**Revisione successiva — movimento vivo:** la sola esplosione aggiunta al
lento scorrimento degli scafi è stata rifiutata come grafica spenta. Il
Collassatore libera prima il corridoio davanti alla madre, poi accelera
negli ultimi 380 ms fino allo schianto, senza frenare all'arrivo. Carica
450 ms, trazione 1000 ms (prima 1800), reazione/rientro 1350 ms; lo scafo
inizia il rilascio dopo 75 ms. Animare il vero scafo con inclinazione,
torsione speculare, contraccolpo, reattori in spinta e luce del contatto.
Ritarare il suono sul nuovo tempo. Non cambiare la velocità dei video per
simulare il risultato: verificare il movimento nativo nella partita.
La posa e tutte le proprietà transitorie devono essere ripristinate; le
preferenze di movimento ridotto restano rispettate.

**Proiettili approvati, revisione del 24/11:** il Maglio usa le quattro
sagome illustrate in `docs/riferimenti-carte/maglio-ferrogravitazionale-2026-11-24/proiettili-approvati.png`.
Il modello volumetrico è in `src/maglioProjectile3D.js`; l'atlante PNG RGBA
resta un riferimento artistico, non una faccia da ruotare per entrambi i lati.
La camera del tavolo mostra il retro nel tiro A e il fronte nel tiro B, con
verticale stabile, occlusioni reali e scala prospettica. Il naso arriva al
bersaglio misurato sulla plancia. Il renderer interpola 24 viste Cycles per
rarità dello stesso volume (fronte/retro, tre azimut e quattro elevazioni).
Le viste sono riproducibili con `scripts/build-maglio-projectile-atlas.mjs`;
la mesh CPU rimane disponibile durante il caricamento. Non tornare a un'unica
immagine obliqua ruotata nei due sensi. Conservare piastre, giroscopi, alette e prismi;
mostrare questi dettagli durante
il volo. **Correzione utente del 24/11:** testata compatta a piastre, senza
una grossa cornice quadrata vuota; scala fisica in partita 0,48 rispetto
al modello artistico. Ridimensionare anche scia e distanza naso/centro,
conservando arrivo sul bersaglio e viste fronte/retro. La calibrazione approvata richiede leggibilità: il Maglio viaggia per
1.400 ms e l'impatto rimane visibile 950 ms. Audio, reazione della nave e
rilascio del turno usano gli stessi tempi. Il numero di colpi deriva dal motore.

Leggere `docs/REGOLA_EFFETTI_VISIVI_CARTE_2026-11-24.md` quando si crea o
inserisce un'Arma o il suo effetto. La decisione successiva richiede porte
variabili entro il lato della propria flotta; forma, sequenza, contatto e
rifiniture seguono arma e rarità. Numero di colpi, bersagli e danno seguono
gli eventi del motore. Il Maglio corrente ha 1/3/6/9 colpi: la vecchia
prescrizione di un centro fisso e un solo colpo per rarità è superata.
Quando il fronte è approvato e l'utente ha indicato/confermato la direzione
grafica dell'effetto, nello stesso inserimento implementare il colpo univoco
e il suono per ogni sua rarità, pubblicare codice e PNG su `test7/main`
e controllare visivamente e acusticamente la partita su StackBlitz. Non
attribuire automaticamente a tutte le Armi uno sparo in base al solo elemento.
Le altre Armi conservano un effetto provvisorio finché progettate una per una.

## Correzione del 24 novembre 2026 — cornici di rarità e simboli

Le quattro cornici HD Comune, Rara, Epica e Leggendaria in `docs/riferimenti-carte/basi-rarita-ufficiali-2026-11-24/` rappresentano **rarità, non categoria Arma**. Consultare [docs/BASI_UFFICIALI_RARITA_2026-11-24.md](docs/BASI_UFFICIALI_RARITA_2026-11-24.md). Sono PNG trasparenti 3072×4608, senza testi, icone o illustrazioni. L'arancione interno è il colore dell'esempio Arma: per Difesa o altra categoria adattare il colore interno; conservare geometria degli slot e finitura esterna della rarità. La Leggendaria approvata è in cristallo prismatico. Le vecchie anteprime Arma WebP del 23/11 sono ritirate. Non ridurre o ricostruire queste basi.

**Nuova regola 24/11 — scheda completa:** il pannello sotto le scritte delle caratteristiche/effetto prende il colore della categoria (Arma rosso, Strategia arancione, Difesa azzurro, Personaggio magenta, Terreno verde, Trappola viola); cornice esterna e stile delle scritte seguono la rarità. Alla richiesta «crea una carta», scegliere la cornice HD originale, cercare nel catalogo ID, valori, categoria, elemento e rarità, usare i simboli indicizzati, comporre illustrazione e testi nei rispettivi spazi, verificare il contrasto e mostrare l'anteprima completa prima di inserirla nel gioco. Le prove di adesivi esistono ma devono ancora essere approvate visivamente. Per il dettaglio e l'esempio di allineamento ENERGY / ATTACK consultare la procedura.

Il simbolo della **categoria variabile** va nello slot tondo sinistro; l'eventuale elemento nello slot tondo destro. L'utente ha autorizzato prove di nuovi simboli fedeli ai soggetti della tavola del 21/11 ma adattati ai fori circolari, senza il vecchio contenitore a rombo/esagono. Le prove non sono asset approvati: mostrarle e ottenere approvazione prima di inserirle nel gioco. La tavola del 21/11 rimane fonte visiva dei soggetti fino all'approvazione dei nuovi simboli.

Le **16 prove PNG separate** sono indicizzate in [docs/SIMBOLI_ADESIVI_2026-11-24.md](docs/SIMBOLI_ADESIVI_2026-11-24.md) e in `docs/riferimenti-carte/adesivi-slot-2026-11-24/manifest.json`: sei categorie a sinistra e dieci elementi a destra, con ID reali del motore, soggetto e coordinate dei cerchi su ciascuna rarità. La posizione è confermata; l'aspetto dei singoli adesivi è ancora da revisionare. Quando si prepara una nuova carta usare l'indice per recuperare il candidato corretto e mostrarlo prima dell'inserimento.

## Aggiornamento approvato il 23 novembre 2026 — cornici di rarità

Leggere [docs/CRITERI_GRAFICI_RARITA_PER_CATEGORIA_2026-11-23.md](docs/CRITERI_GRAFICI_RARITA_PER_CATEGORIA_2026-11-23.md) per la palette del 23/11: **Comune grafite, Rara sabbia bronzata, Epica argento, Leggendaria oro**. Le quattro basi vuote Attacco del 23/11 sono approvate. Le quattro cornici HD più recenti del 24/11 sono riferimenti di rarità trasversali alle categorie, inclusa la Leggendaria prismatica; gli accenti interni e i simboli cambiano con categoria ed elemento. Le varianti delle altre categorie vanno verificate visivamente prima di diventare fronti giocabili.

## IMPORTANTISSIMO — ogni richiesta «crea una carta»

La PRIMA OPERAZIONE, anche in nuove chat o sessioni, è leggere il file
[docs/PROCEDURA_OBBLIGATORIA_CREAZIONE_CARTE.md](docs/PROCEDURA_OBBLIGATORIA_CREAZIONE_CARTE.md).
**Non saltare i passaggi perché l'utente ha scritto solo "crea la carta".**

Ordine FISSO: **catalogo + valori giocati → base PNG ufficiale → tavola
PNG dei simboli ufficiali → composizione sul modello ORIGINALE → controllo
visuale → anteprima in chat → approvazione prima dell'inserimento.**

Sorgenti obbligatorie, originali da riutilizzare MATERIALMENTE:
- `docs/riferimenti-carte/basi-rarita-ufficiali-2026-11-24/` (quattro cornici HD)
- `docs/riferimenti-carte/BASE_UFFICIALE_CARTE_2026-11-21.png`
- `docs/riferimenti-carte/SIMBOLI_CATEGORIE_ELEMENTI_2026-11-21.png`
- `docs/CARTE_RIFERIMENTI_GRAFICI_UFFICIALI_2026-11-21.md`
- `src/fleetNext/rules.js`, `src/fleetNext/weaponRarityEvolutions.js`
- `docs/VALORI_QUASI_DEFINITIVI_235_ARMI_2026-11-22.md` per le Armi

Fino all'approvazione dei nuovi simboli, usare i soggetti della tavola
ufficiale: ARMA è la torretta/cannone futuristico arancione, non cannone
storico su ruote o mirino. Le prove autorizzate possono eliminare i vecchi
contorni a rombo/esagono e adattare scala e composizione ai fori circolari,
conservando il soggetto riconoscibile. Nessun logo del gioco sulle carte.
Grafica della cornice esterna immutabile.
Le rarità cambiano la finitura esterna, non la categoria.

**Ogni evoluzione della stessa carta deve avere un dettaglio VISIVO
AGGIUNTIVO E DIVERSO nell'illustrazione centrale**, progressivo fra Comune,
Rara, Epica e Leggendaria. Non basta cambiare i danni, la cornice o il suo
colore: si deve vedere la progressione fisica del soggetto pur conservandone
identità, scena, simboli ufficiali e geometria della base. I dettagli artistici
NON aggiungono nuove abilità o modifiche al combattimento. Prima di mostrare
le varianti, verificare questa differenza a colpo d'occhio.
Riferimento operativo: `docs/PROCEDURA_OBBLIGATORIA_CREAZIONE_CARTE.md`.

**CARTE ARMA — REGOLA DI REALIZZABILITÀ 3D OBBLIGATORIA:** prima
di generare qualsiasi Arma, pensarla come un dispositivo offensivo
futuristico realmente modellabile e montabile su una navicella. La scena
deve mostrarne scocca, volumi 3D, innesti, struttura meccanica, emettitori,
nuclei e parti funzionali leggibili. **Non disegnare utensili fantasy o
martelli tradizionali**. Anche se la carta si chiama «Maglio
Ferrogravitazionale», raffigurare un apparato gravitazionale pesante
tecnologico con aggancio navale, non un martello da impugnare. Ogni
evoluzione mantiene l'identità dell'apparato ma ne evolve componenti
fisici riproducibili in 3D. Se non è plausibile modellarlo e animarlo
come arma della flotta, l'illustrazione va rifatta. Non alterare regole,
danni, simboli, cornice e base di carta. La procedura completa è in
`docs/PROCEDURA_OBBLIGATORIA_CREAZIONE_CARTE.md`.

Se una sorgente PNG non può essere letta come immagine, non dichiarare
conforme una generazione che ne imita la forma: dirlo e risolvere la lettura
della sorgente prima di proseguire.

**Le anteprime di immagini non si inseriscono negli asset giocabili finché
non sono approvate dall'utente.**

## Varietà delle Armi — decisione del 25 novembre 2026

Per le prossime illustrazioni variare davvero sagoma, struttura e agganci:
non ripetere per tutte le Armi un cannone o una base a quattro piedi.
Progettare, quando coerente con l'effetto, apparati ad anello, ganasce,
moduli laterali, bobine sospese, strutture pieghevoli o altri dispositivi
offensivi riconoscibili e modellabili. L'inventiva riguarda la macchina,
non introduce abilità, colpi o danni nuovi. Ogni famiglia conserva una
propria identità attraverso le rarità. Le sei carte Slitta e Recuperatore
mostrate il 25/11 sono approvate; questa indicazione vale dalle successive.

**Effetti per rarità, precisazione del 25/11:** leggere tutta la carta e
personalizzare anche la sequenza: carica, raffiche quando previste, scie,
componenti mobili, impatto ed effetti condizionali. Non riciclare lo stesso
colpo con un colore o una grandezza diversi per tutte le rarità. Gli effetti
seguono le condizioni effettive della carta; il numero dei colpi di danno,
le durate e i bersagli continuano a provenire dal motore. Per Slitta e
Recuperatore il catalogo prevede un colpo per turno di attivazione: le
evoluzioni rendono distinta l'intera sequenza, senza aggiungere danni.

## Lavoro sul repository

Repository unico: `marcoteghini1988-ai/test7`, ramo `main`.
Non creare cloni, progetti paralleli o versioni di prova.
Non cambiare meccaniche, valori, layout della plancia 3D o vecchie
immagini approvate mentre si crea un'anteprima carta.

**Questa è una regola operativa persistente del progetto.** Le prove di simboli restano separate dalle carte giocabili fino alla loro approvazione.

## Terzo gruppo Metallo — sei fronti confermati il 25/11

Frantumatore a Induzione Leggendario, Perforatore a Cascata Epico e
Leggendario, Artiglieria delle Schegge Erranti Metallo Rara, Epica e
Leggendaria sono approvati dall’utente. I loro PNG originali si ricompongono
con verifica SHA-256 tramite `scripts/restore-weapon-fronts.mjs`, eseguito
prima di dev/build/preflight; le parti sono in `asset-sources/weapon-fronts/`.
Conservare questa preparazione anche nei checkout nuovi. La Cascata
prosegue dallo scafo precedente soltanto per trasferimenti reali pagati;
le Schegge sparano una volta per turno proprio e usano il bersaglio reale.
Vedi `docs/ARMI_METALLO_TERZO_GRUPPO_INTEGRATO_2026-11-25.md`.

Le sei varianti del terzo gruppo sono state collaudate sulla plancia reale
StackBlitz: A/B, entrambi gli slot, turni successivi e condizioni Energia/
Difesa/blocco, con video e audio a velocità nativa. Il riscontro aptico
fisico sul telefono resta da verificare. Dettagli nel resoconto del lotto 3.


