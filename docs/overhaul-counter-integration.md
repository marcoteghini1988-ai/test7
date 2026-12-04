# Counter – lotto restante: staging e integrazione responsabile

**Nessuna delle definizioni di questo lotto è dichiarata giocabile/ufficiale.** Il catalogo vigente resta quello con 28 varianti di 18 famiglie scoperte. Sono registrate le 33 meccaniche mancanti: 7 scoperte e 26 coperte, incluse le varianti per rarità/elemento/categoria. In totale 110 record in staging (49 scoperte, 61 coperte), in italiano e inglese; 138 oggi previste sommando i 28 record ufficiali. I nomi inglesi e i parametri non confermati sono proposte, le incertezze esplicite nel campo `pending`. Non include proposte rifiutate/pending (salvaguardia, neutralizzazione, ecc.). D21 riaperta per il nuovo lavoro sulle fusioni.

## Sorgenti

- `src/overhaul/counterRemainderCatalog.js`: catalogo, testi, element/rarity/trigger, famiglia e variante separate. `REMAINING_OPEN`, `REMAINING_COVERED`, `REMAINING_COUNTERS`, `REMAINING_COUNTER_BY_ID`.
- `src/overhaul/counterRemainderRules.js`: planner puri, senza alterare motore/registri. `HOOK_READY_FAMILIES` significa "esiste un adattatore con contract"; non significa integrato nel gioco. `TRANSACTION_GATED_FAMILIES` richiede ancora hook/ownership/decisione di regola. Tutti gli helper delle coperte richiedono explicit legal trigger callback. Nessun trigger senza callback, e nessuna emissione pubblica alla semplice posa nascosta.
- `src/overhaul/counterRemainderVfx.js`: 33 coreografie di particelle prospettiche con materiali volumetrici, ancoraggi a scheda e macchina. `counterRemainderAudio.js`: 33 firme PCM e haptic per fase.
- `src/overhaul/counterUnifiedPresentation.js`: 18 effetti ufficiali esistenti mantenuti identici, dispatch comune anche per famiglie staged (disabilitato di default), 18 haptic personalizzati. Per gli ufficiali resta il sistema di Foley approvato.
- `scripts/overhaul/counter-art.py`, `src/overhaul/counterArt/`: bozzetti illustrativi originali renderizzati in Blender, non illustrazioni definitive HD approvate. 43 scene originali, incluse 10 varianti elementali D02. Manifest con SHA e dimensioni in counterArt/manifest.json; 220 anteprime bilingui 512×768 in counterDraftFronts/{en,it}, marchiate BOZZA / PREVIEW, frammenti di frame approvato mantenuti. Rigenerazione: scripts/overhaul/counter-art-manifest.py e counter-preview-fronts.py. Asset/font/branding devono seguire standard precedenti in fase di compositing definitivo.
- `scripts/overhaul/counter-pilot.py`: copia isolata di src; crea diff e lo prova, senza modificare globali della workspace. **Non usare il diff direttamente su main.**

## Integrazione esatta, primo lotto

In copia isolata è stata verificata la patch D02/T02/T03, con T12 hook di contatto aggiunto ma non collaudato end-to-end nella stessa copia. Comando:
```
python scripts/overhaul/counter-pilot.py
```
Stampa la directory /tmp/counter-pilot-*/pilot.patch e l'esito dei test. Il file in quella directory è un diff candidato di motore/registro, **non release**. L'entry nella patch riconosce la carta solo nell'ambiente isolato. Il gate in produzione deve ammettere solo famiglie integralmente integrate/approvate.

1. `rules.js`: aggiungere il lookup del sottoinsieme approvato in generalCard. Il ruolo tecnico di una Counter coperta deve essere defense (slot condiviso), distinguendo via counterMode. Il test pilota include solo il lookup per prova offline, non acquisto/evoluzione.
2. `combat.js applyCard`, dopo risoluzione spec+source: se famiglia abilitata, `stageRemainderEntry(id,source,who,b.ply)`, aggiungere entry a defenses, ricostruire defenseSlots; posa coperta emette solo `trap-set` senza ID e sincronizza D12. Attivazione scoperta emette counter-effect pubblico con ID. Validare due slot condivisi e legalità prima dell'inserimento (mai terzo slot).
3. `combat.js` dopo `findActiveTrap`: una callback `(b,owner,d,actor)=>owner!==actor && d.armedAtPly<b.ply && !!findActiveTrap(b,b.sides[owner],x=>x===d)` conserva D13, Prisma e silenziamento; non aggirarla.
4. `combat.js` dopo counterPreventImpact / prima HP write, anche percorso supporto diretto: `elementalProtectionPlan(b,other(ctx.who),ctx.attackElement||mother.element,amount)`, poi `coveredContactPlan(...,canTrigger)` con target effettivo, non nominale. Per il piano consumato chiamare `discardDefense(defender,source)` ed emettere EVENTO pubblico del piano via emit con targetId, targetKind, targetSlot, attackCardId. Non ritoccare amount in altri punti.
5. `resolveModernGeneratorActivation`: solo dopo `commitGeneratorFiring`, `coveredGeneratorPlan`; se restituisce intercettazione, discartare trappola, evento pubblico, flag ctx.counterGeneratorCancelled. In ramo ownShot saltare resolveSalvo solo con questo flag. Non rimborsare Energia/cooldown. `generator-shot` resta evento reale, semmai aggiungere marker blocked per coordinare VFX e non fingere contatto.
6. Catalogo diffusione: soltanto varianti ufficialmente approvate in ALL_COUNTER_CARDS/collection/nextDeckLoadout. Per D02 evoluzione deve conservare elementId; T21 deve conservare variant/cancelCategory. Non usare solo counterFamily. Non inserire in shop o assegnare prezzo prima conferma. Preparare facce definitive IT/EN secondo frame ufficiale, poi doppio collaudo e video.

## Contratti altri hook

- D16: `energyLocked(b,actor)` nei gate di ogni reale aggiunta/rimozione/consumo volontario di energia e preview Generatore; non eliminare energia già presente. Le modifiche effettuate da un diverso attore vanno valutate coerentemente con chi compie l'azione.
- D20: `characterSuppressed(b,actor)` in TUTTI i dispatcher commander, install/repeat e bonus effettivi; personaggio resta nello slot e scadenza continua. Non fare removeSource indiscriminato perché impedisce ripristino.
- D21: `fusionLocked` in validatePrepared/validateFleetTurn e risolutore effettivo; `fusionBorrowPlan(b,owner,entry,cardFor,compatible)` restituisce indice reale negli scarti, ID, patch una volta sola. Usare tracker canonico istanze prestate e fusioni compatibili nello slot. Produrre evento soltanto dopo commit.
- D24: `discardAbilityLocked` su recupero/furto/riciclo da abilità, non nel consumo normale o esaurimento obbligatorio mazzo.
- D25: `comboSuppressed` in ogni ramo bonus/combo; mantenere colpi individuali, costi, durata. Audit tutte le RA, non solo una.
- D01: `peakAbsorptionPlan` richiede piano transazionale di contatti effettivi pre-HP-write, non nominali. Risoluzione sequenziale può cambiare bersagli, attivazioni e KO: vietato "curare dopo" un KO retroattivamente. Serve preflight deterministico e test replay con reazioni reali.
- T05/06/07/08/21: `coveredActivationPlan` PRIMA del vero effetto e DOPO verifica legale; T21 separa mode open/trap e rarità. Posare una trappola NON conta come attivazione. Prevenire ricorsione/catena rivelazioni non autorizzate.
- T13/14: `coveredRobotPlan` al confine nuova attivazione/riattivazione persistente, update weaponSlotLocks e durata corretti, rimozione reale per L/termine. T20: `coveredRevivalPlan` prima gestione fine/distruzione ma dopo evento letale; no duplicazione passiva di morte. T24: `coveredTacticalPlan` conta azioni effettivamente eseguite; applicare nextOwnPly e cap in validazione/UI solo una volta.
- T22: `terrainMutationPlan` richiede equivalente canonico nel catalogo 120 Terreni, rarità e bonus identici; non inventare nuovo ID.
- T01, T04, T09–11, T15–19, T23, T25–26: intent transazionali separati, con validatori e istanze reali. Non usare semplici stringhe di mano per distinguere copie, durata, ownership e scadenza. Non copiare fusioni non compatibili, cloni ricorsivi o carte senza legalità. Decisioni non confermate elencate nel catalogo.

## VFX comune e integrazione

In CounterBattleEffects.jsx (file condiviso, non modificato dal worker):
```js
import {drawCounterUnified,COUNTER_UNIFIED_ASSETS,
 requestUnifiedCounterHaptic,unifiedCounterSoundType} from './overhaul/counterUnifiedPresentation.js';
const assets=COUNTER_UNIFIED_ASSETS;
const draw=(ctx,e,g,t)=>drawCounterUnified(ctx,e,g,t,resources);
```
Sincronizzare requestUnifiedCounterHaptic una sola volta all'inizio dell'effetto pubblico (dopo spotlight, mai nei frame persistenti o posa coperta). SoundType usa le 18 esistenti; il bus attuale le riconosce. Per famiglie nuove SOLO dopo release/abilitazione: `allowStaged:true` e dispatch `playRemainderCounterSound` nel bus audio unico. Planner eventi non deve aggiungere famiglie staged prima di verifica engine e card face; il parser counterFamilyFromId deve supportare variant D02/T21. Sempre mostrare carta vera attivante e vero trigger pubblico prima effetto, entrambi i lati.

## Collaudo ottenuto

- 12/12 test adapter/catalogo/PCM/haptic: `node --test scripts/overhaul/counter-remainder.test.mjs`.
- 6/6 collaudo motore integrato in **copia isolata**: D02, T02, T03 sui 2 lati, HP reale, scarto trappola, energia consumata e attacco rapido inalterato. Non equivale a produzione.
- 66/66 frame canvas isolati bilaterali (33 famiglie) con atlanti esistenti e pixel alfa; `CHROME_BIN=/tmp/chromium python scripts/overhaul/counter-remainder-render.py`, matrice /tmp/counter-remainder-render/matrix.jpg. Non equivalgono a collaudo live delle 33 carte, poiché non integrate.
- 33 firme audio originali e pattern vibrazione; nessuna conferma del motorino fisico in browser headless. Haptic rispetta impostazione, visibilità, user activation.
- Tutte le 18 famiglie già ufficiali hanno route VFX + suono + pattern haptic, con comportamento visivo precedente invariato. Integrazione stessa via adapter richiede modifica del file condiviso da parte del parent.

**Rimanente:** integrazione completa delle famiglie, card front finali HD, bilanciamenti pendenti, inventario/evoluzione, registrazione ufficiale bilaterale, approvazione visuale e release. Non presentare 110 record staged come 110 carte già funzionanti.
