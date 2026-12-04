# Progressione 3D: proposta integrabile e collaudo

## Catalogo e mazzi
- La base ufficiale usa oggi 40 carte generiche (10 esclusive Madre disattivate).
- Tre mazzi iniziali gratuiti, **solo Comune**: Equilibrato, Offensivo, Difensivo; scelta una sola volta. Nessuna carta posseduta in precedenza viene sottratta.
- Dodici mazzi boss da 40 carte con identità, rarità, energia e supporti ufficiali. Il Personaggio boss è quello già installato dal combat engine; nessun doppio Personaggio nel mazzo CPU. Il profilo CPU può influenzare la priorità della carta legale senza alterare danni o legalità.
- L'album espone tutti gli ID selezionabili ufficiali (621 al momento della scrittura: conteggio dinamico), non gli archivi disattivati. Mostra possedute/mancanti, fonti di acquisizione, filtri e ricerca.

## Parametri di bilanciamento, ancora da approvare
- XP cumulativo per livello L: n=L−1, XP=80n+2n(n−1). Campagna, prime vittorie, boss e PvP simulato danno XP solo a incontro realmente concluso con turni giocati. Sconfitte/draw hanno premio ridotto; abbandono senza premio.
- Shop virtuale, solo crediti di gioco. Comune dal livello 1, Rara 8, Epica 20, Leggendaria 32. Pacchetti con 5 o 10 carte, estrazioni indipendenti (doppioni volutamente ammessi), rarità dichiarate e garantite. Mazzi di ciascuna rarità con 3 esclusive per mazzo. Boss, premi livello, forzieri ed esclusive mazzo non entrano nei pacchetti. Nessuna vendita singola, denaro reale o conversione.
- Portali dei dodici luoghi boss: livelli 1/7/11/15/19/23/27/31/35/39/43/47. Ogni regione ha dieci settori sbloccati in sequenza per vittoria; il decimo è il boss. Forzieri dopo la vittoria nel settore 3 (carta segreta), 6 e 9 (crediti).
- 4 integrità del giocatore all'inizio. +1 ai livelli 12/24/36 (max 7). Una battaglia confermata consuma una integrità, non crediti. Dopo la quarta (o ultima) battaglia finita/abbandonata, riparazione condivisa automatica legata alla Madre utilizzata. Da 6 min (N00) a 17 min (L04), valori distinti per tutte 12 e provvisori. Cambio Madre non resettante. Rimborso solo se il lancio fallisce prima dell'avvio effettivo.
- Tre obiettivi moderni al giorno, reset a mezzanotte Europe/Rome; telemetria reale battaglie (turni, danno, HP residui, modalità, vittorie). Premio XP e crediti, rivendicazione manuale una sola volta.

## API
- `starterDecks.js`, `bossDecks.js`, `progressionCatalog.js`, `progressionEconomy.js`, `progressionState.js`: moduli puri, nessuna modifica diretta ai salvataggi esistenti. La persistenza nuova è `eclissi_overhaul_progression_v1`; migrazione esplicita e conservativa tramite legacy XP/stelle/portali e `adoptExistingStarter`.
- `ProgressionHub.jsx`: componente controllato, schede starter/shop/hangar/mazzo/album/sfide; callback onCommit per persistenza (risultato contiene state+inventory e, all'acquisto mazzo o starter, deck). Equipaggiamento e salvataggio mazzo tramite callback espliciti.
- `beginProgressionBattle` → token → `confirmProgressionBattle`; fallimento pre-avvio → `refundUnstartedBattle`; fine → `completeProgressionBattle` o `abandonProgressionBattle`. Non premiare due volte tramite i vecchi handler campagna.
- Forziere: `claimRegionChest(state, inventory, {planetId,sectorLevel})`, chiave `chest:planetId:sectorLevel`. Vittoria: `state.campaignWins['planetId:sectorLevel']`. Boss premio: `claimBossCard(state,inventory,planetId)`. Verificare i premi idempotenti.
- `bossAiScoreAdjustment` può essere aggiunto alla priorità CPU, non alla validazione delle mosse.

## Collaudo
`node scripts/overhaul/progression.test.mjs` controlla invarianti catalogo, 3 mazzi iniziali, 12 boss distinti e caricamento nel motore di combattimento corrente con generazione turno automatico, legalità delle copie, compartimentazione delle fonti, garanzie shop e doppioni, XP/blocco portali, integrità/riparazione e impossibilità di bypass, salvataggio non distruttivo, premi ed idempotenza, reset giornaliero. Bundle JSX/CSS verificato con esbuild. Il collaudo visivo e dei callback collegati al router/plancia è da fare nell'integrazione globale; i tempi/prezzi/soglie sono una proposta, non il bilanciamento definitivo.
