# Dieci famiglie Arma Vento — revisione e inserimento

**1 dicembre 2026.** Questo documento prepara il solo elemento `aerial`.
Le famiglie 1–8 e le loro **24 varianti** provengono dal catalogo corrente;
valori e vincoli sono letti da `WEAPON_NEAR_FINAL_BY_ID` e
`nextWeaponBalance20261126.json`. Le famiglie 9–10 aggiungono **sei varianti**
R/E/L con valori dichiarati provvisori per il futuro bilanciamento PvP.
Il lotto completo comprende **dieci famiglie e trenta fronti**.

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
| 3 | `weapon-base-aerial-03` | Emettitore a Punta di Bora / **Boreal Airspike Launcher** | R 33 · E 78 · L 111 HP; 1 turno, 1 bersaglio, 1 evento | Una punta conica di sola aria compressa, elica di condensa, nessun arpione metallico sparato. |
| 4 | `weapon-transferred-aerial-cicloreattore` | Cannone Cicloreattore di Bora / **Squall Cycloreactor** | E 14/20/27 · L 19/30/39 HP **a ogni nave nemica viva** sui tre turni propri; blocco mano 2/3/4 secondi, timer continua | Tre fronti successivi di pressione oscillante, uno per turno; blocco temporaneo visibile sulla mano, niente grandine o ghiaccio. |
| 5 | `weapon-design-20261126-aerial-vortici-ciclonici` | Generatore di Vortici Ciclonici / **Cyclonic Vortex Generator** | E 3 cariche Vento, 3 HP × scarti nemici; L 4 cariche, 4 HP × scarti; valore pieno a ogni nave nemica viva | Tornado verticale di aria che conta le carte negli scarti avversari e le restituisce; nessun consumo delle carte. |
| 6 | `weapon-design-20261126-aerial-spinta-eolica` | Turbina a Spinta Eolica / **Wind Thrust Turbine** | R 12 · E 20 · L 30 HP a **ciascun supporto nemico vivo**; 1 carica Vento; 1 turno | Una larga raffica trasversale respinge i supporti. Solo se almeno uno subisce danno, i successivi attacchi singoli dello stesso turno puntano alla madre. |
| 7 | `weapon-design-20261126-aerial-boato-cosmico` | Boato Cosmico / **Cosmic Pressure Boom** | R 55 · E 85 · L 120 HP per posizione avversaria corrispondente; contraccolpo nominale 25% alle proprie navi vive, anche contro slot vuoto | Un muro di pressione spinge **le vere navi alleate** verso le rispettive posizioni avversarie: scontro unico, non un proiettile di metallo. |
| 8 | `weapon-design-20261126-aerial-convertitore-cinetico` | Convertitore di Energia Cinetica / **Kinetic Wake Converter** | R/E/L: 100% dei soli HP di contraccolpo **realmente subiti** dal Boato di pari rarità; un attacco a bersaglio valido | Dalle scie d'aria del contraccolpo si compatta un unico impulso di pressione; niente guarigione. |

Gli ID storici delle famiglie 3 e 4 sono conservati per i salvataggi; i nomi
nel catalogo corrispondono ai fronti e ai colpi d'aria, senza arpioni o grandine.

## Due nuove famiglie Arma con Personaggio

| # | Nome EN/IT | Regola giocabile | Progressione e danno provvisorio |
| --- | --- | --- | --- |
| 9 | **Harmonic Pressure Harp / Arpa di Pressione Armonica** | Una sola onda di pressione su un bersaglio legalmente raggiungibile. Con un **Personaggio attivo** la stessa onda aumenta di danno senza creare un secondo impatto. Copertura e Difesa si applicano. | R 30+15 · E 72+30 · L 105+45 HP con Personaggio; 1 turno. |
| 10 | **Venturi Wake Shear / Taglio di Scia Venturi** | Il risucchio si richiude sul bersaglio. Con un **Personaggio attivo** un secondo fronte colpisce **un diverso bersaglio legale**, se presente. Ogni impatto usa Difesa e copertura. | R 28/14 · E 65/32 · L 95/48 HP (primo/secondo); 1 turno. |

Queste due occupano i due posti “Arma Personaggio” indicati dal registro
del 26/11. La condizione eseguibile è **qualsiasi Personaggio attivo nello
slot**: non è ancora stato definito un Personaggio Vento specifico. I valori
R/E/L sono provvisori; non si applica un costo Energia aggiuntivo.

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

Le trenta varianti sono state riprese in un incontro locale deterministico
della vera `OfficialFleetBattle3D`, usando eventi, bersagli e danni del motore.
Le famiglie 9–10 sono giocabili e verificano l'interazione con un Personaggio
attivo, senza assegnare loro un Personaggio Vento specifico. Il motore resta
l'unica fonte di danni, bersagli, costi e durata.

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
| 9 | R ance in bronzo; E camera di risonanza in argento; L traliccio prismatico. |
| 10 | R ugello Venturi in bronzo; E presa laterale in argento; L corpo di controllo prismatico. |

## Conversione Robot Attack approvata il 2 dicembre 2026

Le 10 famiglie e le 30 varianti usano i nuovi fronti approvati, con gli stessi ID
giocabili. Il registro `src/fleetNext/windFrontIntegration.json` identifica
il fronte inglese, la base HD senza scritte, l’illustrazione sorgente e i livelli
testo inglese e italiano di ogni variante. Il registro di gioco include anche
l’hash dell’anteprima usata in mano e negli slot. Le carte del Cicloreattore
riportano i danni di ciascuno dei tre turni. Il Convertitore riporta la rarità
del Boato richiesta per attivarlo.

- I dieci motivi visivi hanno percorsi d'aria e contatti diversi. Le rarità
  della stessa famiglia mantengono il motivo e ne aumentano la presenza.
  Il colpo entra dal bordo basso per il giocatore A e dall'alto per B;
  il fronte della carta attivata parte dalla mano, appare ingrandito e
  raggiunge lo slot prima dell'attacco. Il suono segue gli eventi del motore.
- Il banco `wind-review.html` usa la plancia ufficiale con mazzo deterministico
  e consente di scegliere le trenta varianti. Le trenta riprese locali sono
  prive di errori della pagina; i test mirati verificano i fronti WebP approvati,
  registrazione dei fronti, evoluzioni e motivi, difese, costi e interazione
  con il Personaggio. Il filmato di revisione è montato dalle riprese della
  battaglia locale, con la carta attivata visibile: non è un PvP pubblico
  né una verifica osservata in StackBlitz. La vibrazione fisica su telefono
  non è stata verificata.
