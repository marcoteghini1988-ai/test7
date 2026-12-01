# Dieci famiglie Arma Vento — revisione e inserimento

**1 dicembre 2026.** Questo documento prepara il solo elemento `aerial`.
Le famiglie 1–8 e le loro **24 varianti** esistono nel catalogo corrente;
valori e vincoli qui sotto provengono da `WEAPON_NEAR_FINAL_BY_ID` e
`nextWeaponBalance20261126.json`. Le famiglie 9–10 sono **proposte nuove**:
non hanno ancora ID giocabili, valori, Personaggi compatibili o approvazione.
Il numero dieci conta le famiglie, non dieci fronti e non quaranta varianti.

## Regole artistiche per tutte

- Nel fronte: dispositivo offensivo completo, collegamenti e presa d'aria
  leggibili, **insieme alla sua vera emissione**. Nessuna macchina attaccata a
  muro/soffitto/piedistallo, nessun componente isolato.
- Nell'arena: solo aria in moto, rifrazione, condensa sottile dovuta alla
  pressione e contatto effettivo; **mai proiettili di ferro**, lame metalliche
  lanciate, acqua, ghiaccio, fulmini o sfere energetiche ricolorate.
  L'arma intera resta nel fronte; il colpo entra dal bordo basso per A e
  dall'alto per B, con punto variabile deterministico.
- Per una stessa famiglia i dettagli dell'arma si accumulano: prima struttura
  riconoscibile, poi aggiunte fisiche in bronzo (R), argento (E) e cristallo
  prismatico (L). Le finiture non modificano il numero dei colpi.
- Base ufficiale rossa Arma 3072×4608, simbolo Arma nello slot sinistro e
  spirale Vento nello slot destro. Cornice e illustrazione senza testo;
  scritte EN predefinite e IT su livello indipendente. Ogni fronte va
  mostrato prima della promozione tra i fronti giocabili.
- Ogni momento di carica, emissione, contatto, blocco e scadenza usa gli
  eventi del motore; la Difesa reagisce **anche sulla carta**. Audio e
  pattern aptico corrispondono agli stessi eventi, rispettando mute,
  preferenze, visibilità e movimento ridotto. La richiesta software di
  vibrazione non certifica la vibrazione fisica di un telefono.

## Identità, evoluzioni e danni già nel catalogo

| # | ID famiglia | Nome corrente IT / nome EN proposto | Varianti e valore nominale attuale | Emissione distintiva |
| --- | --- | --- | --- | --- |
| 1 | `weapon-base-aerial-01` | Lancia di Pressione Lamellare / **Lamellar Pressure Lance** | C 11 · R 29 · E 70 · L 98 HP; 1 turno, 1 bersaglio, 1 evento | Un taglio sottile di aria refrattiva a mezzaluna, senza lama solida. |
| 2 | `weapon-base-aerial-02` | Cannone Vorticatore a Doppia Turbina / **Twin Turbine Vortex Cannon** | C 15 · R 38 · E 90 · L 128 HP; 1 turno, 1 bersaglio, 1 evento | Due flussi controrotanti si saldano in **un** vortice orizzontale cavo. |
| 3 | `weapon-base-aerial-03` | Arpione di Bora Astrale nel catalogo; **Emettitore a Punta di Bora / Boreal Airspike Launcher** nel fronte proposto | R 33 · E 78 · L 111 HP; 1 turno, 1 bersaglio, 1 evento | Una punta conica di sola aria compressa, elica di condensa, nessun arpione metallico sparato. |
| 4 | `weapon-transferred-aerial-cicloreattore` | Cannone Cicloreattore Grandinifero nel catalogo; **Cannone Cicloreattore di Bora / Squall Cycloreactor** nel fronte proposto | E 14/20/27 · L 19/30/39 HP **a ogni nave nemica viva** sui tre turni propri; blocco mano 2/3/4 secondi, timer continua | Tre fronti successivi di pressione oscillante, uno per turno; blocco temporaneo visibile sulla mano, niente grandine o ghiaccio. |
| 5 | `weapon-design-20261126-aerial-vortici-ciclonici` | Generatore di Vortici Ciclonici / **Cyclonic Vortex Generator** | E 3 cariche Vento, 3 HP × scarti nemici; L 4 cariche, 4 HP × scarti; valore pieno a ogni nave nemica viva | Tornado verticale di aria che conta le carte negli scarti avversari e le restituisce; nessun consumo delle carte. |
| 6 | `weapon-design-20261126-aerial-spinta-eolica` | Turbina a Spinta Eolica / **Wind Thrust Turbine** | R 12 · E 20 · L 30 HP a **ciascun supporto nemico vivo**; 1 carica Vento; 1 turno | Una larga raffica trasversale respinge i supporti. Solo se almeno uno subisce danno, i successivi attacchi singoli dello stesso turno puntano alla madre. |
| 7 | `weapon-design-20261126-aerial-boato-cosmico` | Boato Cosmico / **Cosmic Pressure Boom** | R 55 · E 85 · L 120 HP per posizione avversaria corrispondente; contraccolpo nominale 25% alle proprie navi vive, anche contro slot vuoto | Un muro di pressione spinge **le vere navi alleate** verso le rispettive posizioni avversarie: scontro unico, non un proiettile di metallo. |
| 8 | `weapon-design-20261126-aerial-convertitore-cinetico` | Convertitore di Energia Cinetica / **Kinetic Wake Converter** | R/E/L: 100% dei soli HP di contraccolpo **realmente subiti** dal Boato di pari rarità; un attacco a bersaglio valido | Dalle scie d'aria del contraccolpo si compatta un unico impulso di pressione; niente guarigione. |

Le famiglie 3 e 4 conservano per ora i nomi storici e gli ID nel catalogo.
I nomi alternativi compaiono solo sui fronti di revisione: non raffigurano
un arpione sparato né chicchi di grandine. Approvare una traduzione non
riscrive in modo silenzioso l'ID o la meccanica.

## Due famiglie mancanti da sottoporre a scelta

| # | Nome EN/IT di lavoro | Meccanica proposta, non approvata | Progressione proposta |
| --- | --- | --- | --- |
| 9 | **Harmonic Pressure Harp / Arpa di Pressione Armonica** | Arma che emette una sola onda stazionaria d'aria su un bersaglio legalmente raggiungibile. Un **Personaggio Vento compatibile attivo**, ancora da definire, può accordarla: la stessa onda acquisisce un bonus di danno senza un secondo impatto. Difesa e copertura applicabili in entrambi i casi. | R → E → L, 1 turno; valori e bonus ancora da definire. |
| 10 | **Venturi Wake Shear / Taglio di Scia Venturi** | Aspira aria lateralmente attorno a un bersaglio valido e collassa la depressione in un contatto. Solo con il **Personaggio Vento compatibile** ancora da definire propone un secondo fronte contro **un altro bersaglio valido**; difesa indipendente e nessun colpo se non c'è un secondo bersaglio. | R → E → L, 1 turno; bersagli, danni e interazione con la copertura da approvare. |

Queste due occupano i due posti “Arma Personaggio” indicati dal registro
del 26/11. Nessun costo Energia, numero HP, bonus, Personaggio associato o
ID di motore è stato inventato come dato confermato. I nomi sono nomi di
lavoro, non una verifica di disponibilità commerciale o un'approvazione.

## Coreografia distinta, audio e aptica da verificare nella battaglia

| # | Carica → volo → contatto | Suono e riscontro aptico previsti |
| --- | --- | --- |
| 1 | Aspirazione breve → lama **di rifrazione** larga pochi pixel e condensa filante → taglio d'aria localizzato, senza incisione fissa o secondo colpo. | Fischio secco e un impulso breve al contatto; blocco sulla Difesa senza graffi sullo scafo. |
| 2 | Due turbine in controfase → due spirali trasparenti si congiungono **prima** dell'impatto → il vortice cavo si schiaccia in un unico punto. | Due toni di aspirazione che si uniscono, riscontro di compressione al solo evento di danno. |
| 3 | Strozzatura dell'ugello → cono sottile d'aria che si avvita e lascia scie di vapore → punzonatura di pressione e rilascio del vapore; nessuna scia da proiettile solido. | Sibilo stretto crescente e colpo secco, senza rumore metallico di punta. |
| 4 | Il compressore pulsa a ogni turno **reale** → onda di bora a tre intensità sui bersagli esistenti → mano avversaria attraversata da linee di vento solo per i 2/3/4 s del blocco riuscito. | Tre altezze di battimento distinte nei turni, vibrazione breve per ogni impatto e avviso discreto all'inizio/fine del blocco. |
| 5 | Carte negli scarti avversari evidenziate e Energie effettivamente spese → colonna ciclonica che raccoglie solo le loro sagome → pressione piena su ciascuna nave viva; le carte ritornano negli scarti. | Aspirazione profonda, impatti separati sulle navi reali, rilascio morbido; senza scarti nessun danno mostrato. |
| 6 | Carta Energia realmente consumata → fronte d'aria orizzontale che colpisce i due supporti presenti → arretramento coerente **solo** se almeno un supporto ha subito danno e finestra di attacco madre nel turno corrente. | Soffio ampio e battito distinto per supporto, breve riscontro del varco aperto; nessun finto colpo alla madre. |
| 7 | Diaframma di pressione → frontone d'aria dietro le proprie navi → le navi si muovono alle posizioni corrispondenti; impatto e contraccolpo reale su ciascuna. | Ruggito d'aria e collisione degli scafi al contatto, impulsi più pesanti per la perdita HP reale; slot vuoto conserva solo contraccolpo. |
| 8 | Scie del contraccolpo del **Boato di pari rarità** → compressione unica sulla carta B → un solo impulso rarefatto da bordo proprio al bersaglio; token consumato. | Risucchio crescente, scarico singolo; nessuna animazione di cura o contraccolpo ripetuto. |
| 9 | Ance di pressione oscillano senza oggetti solidi in volo → un'unica onda d'aria a nodi regolari → contatto di pressione. Con Personaggio attivo cresce l'ampiezza, non il numero dei colpi. | Armonica d'aria, un contatto e un impulso; eventuale contributo del Personaggio sulla sua carta. |
| 10 | Risucchio laterale → zona trasparente di depressione che si richiude sul bersaglio → con Personaggio attivo un secondo fronte distinto, soltanto se un secondo bersaglio legale esiste. | Due registri di pressione opposti, impulsi per i veri contatti; nessun secondo suono se il bersaglio manca. |

Le sequenze 1–8 sono state riprese in locale nella vera `OfficialFleetBattle3D`
con gli eventi del motore; quelle 9–10 restano indicazioni artistiche perché
le rispettive meccaniche e i Personaggi non sono ancora definiti. Il motore
fornisce l'unica fonte di danni, bersagli, costi e durata.

## Progressione fisica dell'illustrazione

| # | Struttura minima e componenti aggiunti, conservando i precedenti |
| --- | --- |
| 1 | C camera a doppia presa e alette di taglio in grafite; R stabilizzatori laterali in bronzo; E anello di collimazione in argento; L gabbia prismaticamente sfaccettata intorno alle alette. |
| 2 | C due turbine, collettore e canna in grafite; R divisorio elicoidale bronzeo; E compressore interstadio in argento; L bordo di uscita prismatico. |
| 3 | R corpo del lanciatore e ugello ad ance bronzo; E corona concentrica in argento; L matrice prismatica sulla stessa bocca. Il colpo rimane aria. |
| 4 | E tre camere collegate in argento; L manicotto di controllo prismatico e alette più sviluppate. Tre turni, nessuna grandine. |
| 5 | E due prese spiraliformi e camera a vortice in argento; L gabbia di sostegno prismatica del vortice. Le carte non sono consumate. |
| 6 | R turbina piatta e uscita trasversale in bronzo; E alette secondarie in argento; L setti prismatici di deflessione. |
| 7 | R diaframma largo e smorzatori in bronzo; E doppia presa in argento; L nervature prismatiche di compressione. |
| 8 | R collettori di rinculo e condotti in bronzo; E anelli di controflusso in argento; L camera prismatica di raccolta. |
| 9 | Proposta: R ance in bronzo; E camera di risonanza in argento; L traliccio prismatico. |
| 10 | Proposta: R ugello Venturi in bronzo; E presa laterale in argento; L corpo di controllo prismatico. |

## Stato verificabile oggi

- Dieci illustrazioni e dieci primi fronti EN/IT sono prodotti per revisione
  con cornici rosse e icone originali: i primi otto leggono valori dal
  catalogo; i fronti 9–10 mostrano esplicitamente «TO DEFINE».
  La Lancia di Pressione Lamellare ha anche la prima evoluzione Rara illustrata
  con stabilizzatori aggiunti e scia trasparente. Sono dunque **undici fronti
  di revisione**, non dieci famiglie complete nelle quattro rarità.
  Le undici illustrazioni di revisione esistono nel lavoro locale; su GitHub
  sono pubblicati i sorgenti e le anteprime degli **otto fronti approvati**,
  insieme al manifesto testuale. Il compositore produce i PNG HD e gli SVG
  testuali separati. Dopo «ok inseriamole», **solo i primi fronti
  delle otto famiglie già giocabili** sono stati promossi a 3072×4608 in
  `public/assets/fleet-weapon-fronts/` e registrati in
  `src/fleetNext/approvedWeaponIntegration.json`. Ciascuno conserva la base
  senza scritte e il livello EN/IT in
  `asset-sources/card-text/wind-20261201/`; il gioco usa il fronte EN e
  sovrappone il testo della lingua selezionata. Il registro
  `src/fleetNext/windFrontIntegration.json` documenta gli otto file e gli
  hash delle fonti. La Lancia Rara illustrata, le altre evoluzioni e le
  famiglie 9–10 non sono state promosse.
- I VFX e i suoni per le otto famiglie esistenti sono stati approvati
  dall'autore dopo la prima ripresa e sono collegati localmente
  agli eventi reali del motore; i test automatici mirati controllano motivi,
  direzione A/B, colpi e blocchi. Il banco di prova della plancia ufficiale
  esiste nel file `wind-review.html`. Otto attacchi sono stati giocati e
  registrati in locale nella vera `OfficialFleetBattle3D` usando il motore
  della partita e un mazzo deterministico. Dopo la correzione richiesta,
  il fronte della carta attivata parte dalla mano, appare ingrandito e
  raggiunge lo slot prima del colpo, come per le carte già approvate.
  Il banco di prova offre ora soltanto gli otto fronti ufficiali promossi;
  le rarità e le proposte non approvate non compaiono nel selettore.
  Il montaggio verticale H.264/AAC di 40,3 s comprende le otto sequenze,
  identifica i fronti e riproduce i suoni dagli stessi profili del gioco.
  È un montaggio di riprese locali: non è una partita PvP
  pubblica e **non è stato osservato in StackBlitz**. La nuova registrazione
  dopo l'inserimento ha riprodotto tutti e otto gli attacchi con il fronte
  ufficiale visibile, senza errori della pagina. Il Cicloreattore nel
  filmato mostra solo la prima delle tre attivazioni; il Convertitore è
  preceduto dal Boato reale. L'aptica fisica non è stata verificata.
  Le altre evoluzioni illustrate restano da produrre. Nessuna anteprima statica
  sostituisce la battaglia reale. Le otto carte approvate sono pronte per
  `main`; le altre rimangono in revisione.
