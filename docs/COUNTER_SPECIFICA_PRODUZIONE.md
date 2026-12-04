# Counter — catalogo di produzione e collaudo

Data: 2026-12-04. Stato: specifica di produzione derivata dalle 51 progettazioni approvate; **non ancora distribuita nel catalogo giocabile**. I valori contrassegnati *P* sono proposte di bilanciamento/risoluzione da convalidare prima di pubblicare le carte. I valori approvati non vanno sostituiti con quelli delle vecchie carte. Nomi IT sono di lavoro; EN sono bozze originali da verificare per il lancio.

## Regole comuni

- Un'unica categoria collezionabile, Counter. Due slot condivisi per giocatore, in qualsiasi combinazione di due coperte o due scoperte. La modalità di schieramento (covered / open) è un attributo distinto dalla categoria, non una categoria aggiuntiva.
- Ogni attivazione pubblica o riattivazione deve mostrare chiaramente il fronte reale della Counter (circa 1,5 secondi) prima del proprio effetto. Se il motore indica una carta avversaria che ha causato la risposta, mostrare anche il suo fronte reale affiancato; nessuna identità di una carta ancora coperta va anticipata. I collaudi video devono mostrare carta giocata, attivazione e conseguenza, non solo il VFX isolato.
- Ogni video deve mostrare entrambe le prospettive con la propria flotta in basso: Counter propria (A) e Counter avversaria (B), carta reale ed effetti orientati sui bersagli effettivi. Il collaudo usa due esecuzioni del motore, non un ribaltamento grafico.
- Non mostrare identità, rarità o testo delle coperte all'avversario finché non rivelate. Rivelazione passiva non trasforma una trappola in difesa e non la attiva. Effetti contro le categorie storiche "Difesa" e "Trappola" selezionano il modo, non il tipo di catalogo.
- I turni indicati come avversari sono opportunità complete del giocatore nemico. Durate proprie indicate esplicitamente. Gli effetti a singolo impatto distinguono un singolo impatto reale dal totale di una salva; gli effetti per carta si innescano una sola volta per attivazione.
- Sequenza da collaudare: legalità gioco e slot, reazioni all'attivazione, installazione, risoluzione dei bersagli/coperture, prevenzione/deviazione, danni HP reali, effetti successivi, scadenze. Risoluzione lato motore deterministica; non usare il renderer per determinare l'esito. Non permettere loop di clonazione/reazione, o duplicazioni di carte possedute.
- Proprietà di carte temporaneamente rubate/clonate limitata alla partita. Provenienza conservata; quando lasciano il campo tornano ai rispettivi scarti del proprietario reale, salvo regola espressa. Copie virtuali scompaiono. Nessun acquisto implicito.
- I Terreni elementali ufficiali restano fino a sostituzione/rimozione; le difese non introducono un loro timer. Revival non ripristina i marker di passive alla morte già consumati (test esistente energyPhoenix.test.js). RNG deterministico per illusione e scelte segrete, mai rivelare stato privato.
- Rarità C/R/E/L = Common/Rare/Epic/Legendary. Le variazioni di rarità e le dieci versioni della resistenza elementale non costituiscono nuove meccaniche.
- Conservare le altre categorie, le carte e i progressi delle macchine già confermati; nessuna sostituzione delle carte attive finché un lotto non è approvato, poi rimuovere esclusivamente i riferimenti obsoleti corrispondenti.

## Lotto 1: dieci difese elementali scoperte

| ID | Elemento — nome EN proposto | Rarità | Effetto e durata | Animazione e prova minima |
|---|---|---|---|---|
| D06 | Fire — Ember Reprisal | C/R/E/L | 3 turni avversari. Ogni attacco riuscito della Madre nemica applica bruciatura alla Madre nemica, 10/20/30/40 HP per tick per 2 turni; rinnova senza accumulare. *P*: tick ai successivi inizi turno del nemico, non al contatto. | Colpo normale, fiamme risalgono verso la Madre avversaria; test due colpi e rinnovo. |
| D07 | Ice — Cryogenic Lock | L | 3 turni avversari. Robot Attack nemica che colpisce congela il suo slot per il successivo turno nemico; slot occupato non spara ma scala durata, vuoto non utilizzabile; colpo iniziale normale. | Ghiaccio visibile sullo slot, contatore, disgelo; test slot pieno e vuoto. |
| D08 | Water — Tidal Sanctuary | E | Un turno avversario; scegli un proprio Supporto, immergilo e rimuovilo dal combattimento incluse aree, disabilita passiva/copertura; ritorna a fine turno con stessi HP e stato. | Supporto scende nell'acqua, nessun danno sul protetto, riemersione. |
| D09 | Lightning — Electrified Barrier | L *P* | 3 turni avversari. Ogni singolo impatto reale ricevuto sottrae 5 secondi alla Centralina della Madre nemica; danni normali. | Scarica lungo il campo sul componente, timer -5; test 4 impatti e impatto bloccato. |
| D10 | Earth — Stone Bastion | L | Muro dell'intero campo, 500 HP *P* fino a distruzione; Fuoco e Metallo ×4 al muro, tutti gli altri danni normali. *P*: eventuale eccedenza nominale passa al bersaglio senza moltiplicatore, non duplicare il danno in area. | Muro 3D con barra HP, crepe, frammenti e crollo; test ogni affinità. |
| D11 | Wind — Aerodynamic Barrier | L | 2 turni avversari, devia totalmente ogni singolo impatto di danno ≤50 HP *P*, sopra soglia passa integro. | Raffiche che spostano proiettili fuori campo; confronto 2×43 e 95. |
| D12 | Light — Reveal Field | E | 2 turni *P* di copertura, rende visibili trappole nemiche già posate e successive; non disarma, modalità covered invariata. | Luce attraversa slot e rivela fronti, test trigger dopo rivelazione e scadenza. |
| D13 | Gravity — Gravitic Seal | L | Fino a fine del proprio turno attuale, trappole nemiche non si girano né attivano, nessuna distruzione o rivelazione. | Gravità schiaccia le carte coperte; test attivazione impedita e turno seguente. |
| D14 | Metal — Forged Shell | C *P* | Riveste la propria macchina viva con meno HP attuali, riduce tutti i danni ricevuti del 5% senza aggiungere HP. *P*: 2 turni avversari con bersaglio fissato alla posa, spareggio deterministico; eventuali evoluzioni da approvare. | Piastre metalliche si agganciano alla macchina, impatto ridotto. |
| D15 | Shadow — Umbral Replica | L | 3 turni avversari; all'inizio di ciascuno seleziona segretamente e casualmente un proprio Supporto vivo (può essere lo stesso del turno precedente). Il duplicato visivo identico assorbe un intero primo impatto contro quel Supporto, svanisce; reale illeso. *P*: primo impatto indipendente anche se area; passiva reale resta attiva. | Campo proprio oscurato, duplicato indistinguibile prima del contatto, dissoluzione e ritorno del reale; test stessa scelta consecutiva, due colpi e area. |

## Lotti 2–3: quindici difese generiche scoperte

| ID | Famiglia EN proposta | Rarità | Effetto |
|---|---|---|---|
| D01 | Apex Absorption | C/R/E/L | Un turno avversario; assorbe 15/30/60/100% del singolo colpo più forte della serie, cura la macchina propria viva con meno HP fino al massimo. Necessita pianificazione deterministica dell'intera serie, senza posticipare arbitrariamente un esito fatale. |
| D02 | Elemental Ward | C/R/E/L | Dieci famiglie per elemento; 25/50/75/100% su tutti gli impatti dell'elemento indicato per 1/1/1/2 turni nemici. |
| D03 | Cross Guard | E *P* | Un turno nemico, con entrambi i supporti vivi il supporto con meno HP non è bersagliabile direttamente; area valida. |
| D04 | Adaptive Plating | E | Primo impatto per ogni macchina normale; successivi sulla stessa macchina dimezzati nello stesso turno nemico. |
| D05 | Degrading Armor | E/L | Cinque turni nemici, E 25/20/15/10/5%; L 30/25/20/15/10% di riduzione. |
| D16 | Energy Seal | E *P* | Sigilla slot Energia avversario: niente inserimento, estrazione, spesa/cariche/abilità finché attivo; risorse intatte alla scadenza. Durata 2 turni avversari *P*. |
| D17 | Progressive Deflection | C/R/E/L | 3 turni avversari; primi 1/2/3 impatti rivolti alla propria Madre, anche senza Supporti: devia 10/30/60/100% del danno, non trasferisce ad altri. |
| D18 | Support Replication | L | Con un solo Supporto proprio vivo crea automaticamente copia fisica nell'altro slot, 100% HP massimi, stesso elemento, senza abilità, fino a distruzione. *P*: non clonabile né fondibile. |
| D19 | Terrain Interdiction | E *P* | Finché attiva sopprime bonus del Terreno per il nemico, non i malus; effetti propri e permanenza del Terreno invariati. 2 turni avversari *P*. |
| D20 | Character Interdiction | E *P* | Finché attiva sopprime abilità del Personaggio nemico anche di nuovi schieramenti; rimane in slot e sua durata scala. 2 turni nemici *P*. |
| D21 | Fusion Interdiction | L | Blocca giocate Fusione nemiche; una sola volta per attivazione può prendere una Fusione dagli scarti nemici, utilizzabile se Supporto proprio compatibile e LEG/unfused, entro limite fusioni. 2 turni nemici *P*. |
| D22 | Tactical Restriction | E | 2 turni nemici; massimo una nuova carta per categoria per turno, oltre alle normali regole e senza bloccare le carte già attive. |
| D23 | Reactive Regeneration | C/R/E/L | 2 turni nemici; ogni nuova Robot Attack attivata dal nemico cura tutte le proprie macchine vive del 10/12/15/20% dei rispettivi HP massimi, massimo HP. Una volta per carta, non per impatto. |
| D24 | Discard Seal | E | 2 turni nemici; blocca recupero/furto/riciclo di carte dalle pile degli scarti, normale scarto consentito. *P*: riciclo obbligatorio per esaurimento mazzo escluso per evitare stallo. |
| D25 | Combo Interference | E | 2 turni nemici; blocca gli effetti aggiuntivi specifici delle combo tra Robot Attack nemiche, attacchi individuali normali. |

## Lotti 4–6: ventisei trappole coperte

| ID | Famiglia EN proposta | Rarità | Effetto |
|---|---|---|---|
| T01 | Armament Swap | L *P* | All'attacco di RA nemica più forte, scambia con propria RA attiva più debole prima del colpo; ripristino fine successivo turno proprio, come indicato dal giocatore. |
| T02 | First Impact Absorption | C/R/E/L | Primo singolo colpo in arrivo assorbito per 25/50/75/100%, poi scarto. Successivi normali. |
| T03 | Heavy Strike Nullifier | L | Annulla attacco potente Madre nemica (4 Energie); costo e raffreddamento normali, non RA o rapido. |
| T04 | Rebound | E *P* | Devia un colpo rivolto al proprio Supporto verso un Supporto nemico legalmente colpibile. |
| T05 | Fusion Denial | L | Impedisce una Fusione nemica. |
| T06 | Terrain Denial | R/E/L | Impedisce nuovo Terreno: R blocca per un turno, E non attiva e rimischia, L scarta; verificare con T21 prima del lotto. |
| T07 | Failed Search | E *P* | Ferma una ricerca mirata nel mazzo da parte del nemico. |
| T08 | Hand Guard | E *P* | Annulla una Strategia che guarda, scambia o ruba carte dalla propria mano. |
| T09 | Energy Theft | L | Devia nuova carta Energia nemica nello slot proprio come neutra con stesse cariche, singolo furto. |
| T10 | Double Salvage | E *P* | Quando nemico recupera una carta dagli scarti, recupera una dai propri scarti. |
| T11 | Counter Discard | E *P* | Quando nemico costringe a scartare, nemico scarta una carta. |
| T12 | False Target | E *P* | Una RA nemica che aggira i Supporti per colpire la Madre manca. |
| T13 | Premature End | E *P* | RA nemica persistente termina prima della riattivazione successiva. |
| T14 | Robot Lock | C/R/E/L | Appena RA nemica schierata, blocca slot/attacco per 1/2/3 turni; L scarta prima del colpo. |
| T15 | Inverse Sabotage | L | Strategia nemica rimuove propria RA/componente temporaneo, annulla effetto su sé e applica a bersaglio nemico equivalente. |
| T16 | Strategy Imprint | L | Dopo effetto Strategia nemica, copia in propria mano utilizzabile turno proprio successivo entro limiti normali o scade. |
| T17 | Immediate Counterstrike | E | Colpo nemico va a segno; gioca e fa attaccare RA propria più debole dalla mano se slot libero; monouso scarto, persistente resta. |
| T18 | Boost Theft | E | Sottrae potenziamento da Strategia destinato a RA nemica e lo dà al prossimo attacco della propria RA attiva più debole; danno base nemico normale. |
| T19 | Temporal Echo | L | Copia durata originale della RA appena posata dal nemico e la somma a propria RA più potente in mano; durata nemica invariata. |
| T20 | Support Revival | L | Supporto proprio distrutto torna con 10% HP massimi, nessun costo HP Madre e nessun secondo trigger della passiva alla morte. |
| T21 | Category Nullification | C/R/E/L | Sei famiglie: Personaggio, Difesa, Trappola, Strategia, Terreno, RA. Annulla attivazione carta di quella categoria di pari o inferiore rarità. |
| T22 | Terrain Mutation | L | Trasforma Terreno appena giocato dal nemico nell'elemento primario della propria Madre conservando rarità e bonus, resta condiviso. |
| T23 | Mother Response | L | Attacco potente Madre nemica attiva rapido della propria Madre se 2 Energie e disponibile; spesa/cooldown normali, entrambi colpiscono. |
| T24 | Tactical Edge | E | Dopo tre giocate nemiche, consente quarta giocata proprio turno seguente. |
| T25 | Universal Clone | C/R/E/L | Copia RA, Personaggio, Strategia o Difesa appena giocata dal nemico fino a pari rarità; slot corretto libero o esecuzione immediata; originale resta, copia temporanea, niente clone di clone. |
| T26 | Enhanced Robot Clone | C/R/E/L | Come T25 solo RA, copia con +10/20/30/40% danno. |

## Produzione e collaudo

1. Catalogo verificato e risoluzione dei parametri *P*, traduzioni IT/EN non ambigue, conteggio rarità dal catalogo finale; congelare ID e schemi prima di asset.
2. Base Counter isolata in una branca di anteprima, test per due slot condivisi, categoria collezione/mazzo/negozio/hangar, copertura informazione avversaria, interazioni con strategie 34–37, 38, Prisma Silente, bot, replay e salvataggi. Nessuna vecchia carta rimossa prima della sostituzione.
3. Primo lotto D06–D15; originalità grafica, arte HD senza testo, fronti coerenti nell'inglese di lancio e variante italiana, cornici ufficiali e simbolo Counter; distinguere modalità open/covered con etichetta e stato visivo.
4. Per ciascuna famiglia effetto in engine e evento renderer; prova controllata su plancia ufficiale 9:16, animazioni univoche leggibili, nomi/cornici/icona, carte in mano, hangar e slot, HP/timer, scarto, slot liberi/occupati, bersagli e scadenza. Registrare cattura battle e video per approvazione. Verificare effetti anche senza animazioni e con riduzione movimento.
5. Collaudo auto + visuale per entrambe le parti, rarità, interazioni, eventi persi/doppi, assenza regressioni. Mostrare immagini e video all'autore. Solo dopo approvazione integrare il lotto su main e sostituire vecchie carte; verificare build e test su main.
6. Lotti successivi: 15 generiche in due gruppi, 26 coperte in tre gruppi. Ripetere approvazione per ogni lotto.

Non inclusi: Campo di neutralizzazione, Scudo di salvaguardia, Equilibrio delle risorse, idee elementali rifiutate. Questi non diventano carte senza esplicita conferma. 
