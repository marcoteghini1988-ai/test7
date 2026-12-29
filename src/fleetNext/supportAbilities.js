import {applyExpansionWeakening} from './robotExpansionEngine.js';
import {supportFactor} from './launchCharacters.js';
import {recordCharacterSupportBoost} from '../overhaul/characterPresentationEvents.js';
import {waterHidden} from './counterElementalEffects.js';
import {isScythe,shearSeconds} from './windShear.js';
import {ARK_CHARGES,arkLines} from './capacitorArk.js';
import {suspendZone} from './fieldRemoval.js';
import {thornLines} from './gravityThorn.js';
import {phoenixCount,phoenixCopies} from './energyPhoenix.js';
import {chargeElementalEnergy} from './elementalAbilities.js';
import {legendaryNebula} from './nebulaShield.js';
import {binariaPercent,twinChargeRarity} from './binaria.js';
import {prismBlocks} from './silentPrism.js';
import {escortRarity} from './risanestro.js';
// Eclissi Stellare — 15 abilità condivise delle scudiere indipendenti.
import {supportRegenerationPerSecond,supportPoisonPerSecond,
 supportLastShieldHeal,supportCapacitorDamage,hasBalancedMother} from './confirmedCardBalance.js';
import {limitedMotherDamage} from './motherBalance.js';
// La progressione delle singole scudiere e i valori numerici sono provvisori.
// Nessuna scudiera spara autonomamente: l'unica scarica offensiva è una passiva.
export const SUPPORT_SKILL_LABELS=Object.freeze({
 'weapon-double':'Doppia carica',
 'regeneration':'Rigenerazione continua',
 'last-shield':'Guardia finale',
 'trap-silence':'Soppressione Trappole',
 'terrain-half':'Lama di vento',
 'terrain-immunity':'Protezione ambientale',
 'capacitor':'Accumulo e scarica di fulmini',
 'extra-draw':'Pescata mirata',
 'sacrifice':'Sacrificio volontario',
 'reactive-poison':'Veleno reattivo',
 'normal-boost':'Aumento attacchi normali',
 'special-boost':'Aumento Attacco Speciale',
 'energy-discount':'Raffreddamento rapido',
 'death-storm':'Scarica alla distruzione',
 'death-energy':'Conversione Energetica'
});
export const SUPPORT_SKILL_DESCRIPTIONS=Object.freeze({
 'weapon-double':'Armeria Binaria aumenta il danno Robot Attack del 50%, 75% o 100% secondo la rarità. In battaglia con due bonus conta il più alto più metà del secondo.',
 'regeneration':'Recupera gradualmente HP della madre durante i secondi del turno avversario.',
 'last-shield':'Possiede molti HP e alla distruzione restituisce HP alla madre.',
 'trap-silence':'Finché è operativo, blocca le trappole avversarie di rarità pari o inferiore alla propria. Restano coperte.',
 'terrain-half':'All’inizio di ogni tuo turno, se attiva, la Falce riduce il tempo della Centralina avversaria di 5/10/15/20 secondi secondo la rarità della Falce.',
 'terrain-immunity':'La madre ignora gli effetti negativi del Terreno ma conserva quelli positivi.',
 'capacitor':arkLines(true).join(' ')+' Non usa carte Energia.',
 'extra-draw':'A inizio del tuo turno pesca una carta extra tra le prime 1, 2, 3 o 4 secondo la rarità. Le altre vanno in fondo al mazzo.',
 'sacrifice':'Durante i tuoi 30 secondi puoi sacrificarla se ha almeno l’80% degli HP. Colpisce subito la Madre avversaria con danno base pari al 25% dei suoi HP massimi.',
 'reactive-poison':thornLines(true).join(' '),
 'normal-boost':'Aumenta del 25% i colpi delle carte Robot Attack nella nuova modalità; nelle partite storiche rafforza il tiro normale.',
 'special-boost':'Aumenta percentualmente la potenza dell’Attacco Speciale della madre.',
 'energy-discount':'Nella nuova modalità riduce di un turno il raffreddamento dell’attacco potente (minimo un turno). L’Epica recupera una carta Energia in mano, la Leggendaria nello slot. Vale solo il bonus migliore. Nelle vecchie partite riduce il costo speciale di una carica.',
 'death-storm':'Alla distruzione i fulmini mandano il Personaggio e tutte le Robot Attack sul campo nemico negli scarti dei proprietari.',
 'death-energy':'Alla prima distruzione la Fenice crea nello slot Energia 2 carte Energia Comuni se Epica, 4 se Leggendaria, dell’elemento primario della Madre.'
});
// Ogni riga corrisponde alle due copie base di una famiglia. Effetti ripetuti
// sono intenzionali e i giocatori possono montarne anche due uguali.
export const SUPPORT_SKILL_ASSIGNMENTS=Object.freeze({
 N00:['regeneration','weapon-double'],
 C01:['last-shield','normal-boost'],
 C02:['terrain-immunity','trap-silence'],
 C03:['reactive-poison','extra-draw'],
 R01:['normal-boost','weapon-double'],
 R02:['trap-silence','energy-discount'],
 R04:['last-shield','sacrifice'],
 E01:['terrain-immunity','terrain-half'],
 E02:['death-storm','capacitor'],
 L01:['special-boost','weapon-double'],
 L03:['death-storm','last-shield'],
 L04:['death-energy','capacitor']
});
export const supportSkillFor=(originShipId,slot)=>
 SUPPORT_SKILL_ASSIGNMENTS[originShipId]?.[slot]||null;
// Un solo modello per navicella; la scelta della passiva tra le due
// vecchie varianti conserva tutte le 15 meccaniche già implementate.
// Assegnazioni provvisorie fino alla fase di bilanciamento dei 13 modelli.
export const NATIVE_SUPPORT_SKILL_SLOTS=Object.freeze({
 N00:0,C01:0,C02:1,C03:1,R01:0,R02:1,R04:1,
 E01:0,E02:1,L01:1,L03:0,L04:1
});
export const nativeSupportSlotFor=id=>NATIVE_SUPPORT_SKILL_SLOTS[id]??0;
export const nativeSupportSkillFor=id=>supportSkillFor(id,nativeSupportSlotFor(id));


if(Object.keys(SUPPORT_SKILL_ASSIGNMENTS).length!==12||
 Object.keys(SUPPORT_SKILL_LABELS).length!==15||
 Object.values(SUPPORT_SKILL_ASSIGNMENTS).some(pair=>pair.length!==2||
  pair.some(id=>!SUPPORT_SKILL_LABELS[id]))||
 Object.keys(SUPPORT_SKILL_LABELS).some(skill=>
  !Object.values(SUPPORT_SKILL_ASSIGNMENTS).some(pair=>pair.includes(skill))))
 throw Error('Le 34 scudiere devono assegnare tutte e 15 le abilità condivise');

const idsFor=e=>Array.isArray(e?.supportSkillIds)?e.supportSkillIds:
 e?.supportSkillId?[e.supportSkillId]:[];
const commandSuspends=(side,e,ply)=>side.commandSuspended?.ply===ply&&
 side.commandSuspended.slots.includes(e.slot);
export const livingSkillSupports=(side,skillId,ply=0)=>
 side?.independentSupportRoster?
 (side.escorts||[]).flatMap(e=>e.hp>0&&!e.destroyed&&
  e.linked!==false&&!waterHidden(side,e,ply)&&(e.disabledUntilPly||0)<=ply&&(e.jammedUntilPly||0)<=ply&&
  (e.silencedUntilPly||0)<=ply&&(skillId==='sacrifice'||!commandSuspends(side,e,ply))?
  idsFor(e).filter(id=>id===skillId).map(()=>e):[]):[];
export const skillCount=(side,skillId,ply=0)=>livingSkillSupports(side,skillId,ply).length;
export const trapsSuppressed=(battle,ownerSide,trapRarity)=>{
 const otherSide=battle?.sides?.A===ownerSide?battle?.sides?.B:
  battle?.sides?.B===ownerSide?battle?.sides?.A:null;
 return livingSkillSupports(otherSide,'trap-silence',battle?.ply||0)
  .some(support=>prismBlocks(escortRarity(support),trapRarity));
};
// Only the owner's outgoing Mother salvo can invert. Independent Robot
// Attacks retain their previous immunity. Never modify the shared terrain.
export function protectedTerrainModifier(raw,side,ply,motherShot=true){
 if(raw.value>=0)return raw;
 const shields=livingSkillSupports(side,'terrain-immunity',ply);
 if(!shields.length)return raw;
 return {...raw,value:motherShot&&shields.some(legendaryNebula)?-raw.value:0};
}
export const terrainImmunity=(side,ply)=>skillCount(side,'terrain-immunity',ply)>0;
export const terrainHalf=(side,ply)=>livingSkillSupports(side,'terrain-half',ply).some(e=>!isScythe(e));

// Trigger only for the incoming player, including the opening turn.
export function applyWindShear(b,events,emit,onExpired){
 if(b.phase!=='playing'||b.windShearPly===b.ply)return;
 b.windShearPly=b.ply;
 const who=b.turn;
 const shears=livingSkillSupports(b.sides[who],'terrain-half',b.ply).filter(isScythe);
 const seconds=shears.reduce((n,e)=>n+Math.round(supportFactor(b.sides[who])*shearSeconds(escortRarity(e))),0);
 const baseSeconds=shears.reduce((n,e)=>n+Math.round(shearSeconds(escortRarity(e))),0);
 const victim=who==='A'?'B':'A',side=b.sides[victim],timer=side.componentTimers?.command;
 if(!seconds||!timer||timer.expired||!(timer.remainingSeconds>0))return;
 const cut=Math.min(seconds,timer.remainingSeconds),baseCut=Math.min(baseSeconds,timer.remainingSeconds);
 recordCharacterSupportBoost(b,who,events,cut,baseCut,{component:'command',targetWho:victim});
 side.nextCommandExtraSeconds=(side.nextCommandExtraSeconds||0)+cut;
 timer.remainingSeconds-=cut;
 timer.expired=timer.remainingSeconds===0;
 events.push(emit(b,who,'support-wind-shear','Lama di vento · −'+cut+' s alla Centralina avversaria',
  {targetSide:victim,component:'command',extraSeconds:cut,remainingSeconds:timer.remainingSeconds}));
 if(timer.expired){
  events.push(emit(b,victim,'component-expired','Centralina esaurita',{component:'command'}));
  onExpired(side,b.ply);
 }
}
export const effectiveSupportEnergyCost=(side,ability,ply=0)=>
 ability?Math.max(1,ability.cost-(ability.kind==='attack'?
 skillCount(side,'energy-discount',ply):0)):null;
export const supportSpecialBoost=(side,power,ply=0)=>
 Math.max(0,Math.round(power*(1+.25*supportFactor(side)*skillCount(side,'special-boost',ply))));
export const supportNormalBoost=(side,power,ply=0)=>
 Math.max(0,Math.round(power*(1+.25*supportFactor(side)*skillCount(side,'normal-boost',ply))));
// Nella nuova modalita' le Armi sparano da sole: la vecchia passiva
// "attacco normale +25%" potenzia invece il danno delle carte Robot Attack.
// In battaglia moderna il bonus maggiore vale per intero, il secondo a metà.
export const supportWeaponCardBoost=(side,amount,ply=0)=>{
 const [first=0,second=0]=livingSkillSupports(side,'weapon-double',ply)
  .map(e=>supportFactor(side)*binariaPercent(twinChargeRarity(e))/100).sort((a,b)=>b-a);
 if(!side?.newGeneratorCombat)return amount*(1+first)*(1+second);
 const weaponBoost=1+first+second/2;
 const normalBoost=1+.25*Math.min(2,skillCount(side,'normal-boost',ply));
 return amount*weaponBoost*normalBoost;
};

const roundTenth=x=>Math.round(Math.max(0,x)*10)/10;
const available=b=>b?.phase==='playing'&&
 Object.values(b.sides||{}).some(side=>side?.independentSupportRoster);
const note=(b,who,kind,text,detail={})=>{
 const event={round:b.round,ply:b.ply,who,kind,text,...detail};
 b.log=[...(b.log||[]),event].slice(-80);
 return event;
};

// Rileva danni REALI dopo gli attacchi. Nessun trigger per i colpi bloccati.
// Una sola attivazione di veleno per supporto e turno, mai ripetuta per
// ogni secondo. I supporti con 0 HP non riattivano effetti permanenti.
export function settleIndependentSupportDamage(b,attackerWho=null){
 if(!available(b))return [];
 const events=[];
 for(const [who,side] of Object.entries(b.sides)){
  for(const e of side.escorts||[]){
   const last=Number.isFinite(e.supportObservedHp)?e.supportObservedHp:e.maxHp;
   if(!commandSuspends(side,e,b.ply)&&e.hp<last&&idsFor(e).includes('reactive-poison')&&e.hp>0&&
    attackerWho!==null&&who!==attackerWho){
    e.poisonReadyPly=b.ply+2;
    events.push(note(b,who,'support-poison',e.name+
     ' prepara Veleno reattivo per il prossimo turno di chi l’ha colpita',
     {supportId:e.catalogSupportId,readyPly:e.poisonReadyPly}));
   }
   e.supportObservedHp=e.hp;
   if(e.hp>0&&!e.destroyed||e.supportDeathResolved)continue;
   e.hp=0;e.destroyed=true;e.linked=false;e.supportDeathResolved=true;
   if(side.commander?.effectSpec?.number===10)side.commander.broken=true;
   if(commandSuspends(side,e,b.ply))continue;
   if(idsFor(e).includes('last-shield')){
    const mother=side.ships[0];
    const healed=mother.hp<=0?0:Math.min(supportLastShieldHeal(mother,escortRarity(e)),
     Math.max(0,mother.maxHp-mother.hp));
    mother.hp+=healed;
    e.lastGuardHealed=roundTenth(healed);
    events.push(note(b,who,'support-death',e.name+
     ' si spegne: +'+healed+' HP alla madre',{skillId:'last-shield',healed}));
   }
   if(idsFor(e).includes('death-storm')){
    const enemy=b.sides[who==='A'?'B':'A'];
    const previousAttacks=(enemy.attackSlots||[]).filter(Boolean);
    const commander=enemy.commander;
    const robots=suspendZone(b,who,'weapons',4);
    if(commander)suspendZone(b,who,'character',4);
    enemy.attackSlots=[];
    enemy.stagedComboCards=[];
    events.push(note(b,who,'support-death',e.name+
     ' scatena Scarica alla distruzione su Personaggio e Robot Attack avversari',
     {skillId:'death-storm',clearedAttacks:robots.length||previousAttacks.length,
      clearedCharacter:!!commander}));
   }
   if(idsFor(e).includes('death-energy')){
    side.elementalCharges??={};
    const element=side.ships[0].element;
    const copies=phoenixCopies(e);
    if(copies){
     if(e.phoenixConverted)continue;
     e.phoenixConverted=true;
     const charge=copies*phoenixCount(escortRarity(e)),cardId='energy-'+element;
     let actual=0;for(let i=0;i<charge;i++)if(chargeElementalEnergy(side,element,cardId,{allowAnyElement:true}))actual++;
     if(!actual)continue;
     events.push(note(b,who,'support-death',e.name+' crea '+actual+
      ' carte Energia Comuni nello slot Energia',
      {skillId:'death-energy',element,charge:actual,cardId,supportId:e.catalogSupportId,slot:e.slot}));
     continue;
    }
    // Compatibilità con le vecchie scudiere L04 prive della Fenice.
    // Non crea Carte Energia fisiche fittizie nella pila.
    const charge=2;
    if(side.counterEnergyLocked)continue;
    side.elementalCharges[element]=(side.elementalCharges[element]||0)+charge;
    events.push(note(b,who,'support-death',e.name+' diventa '+charge+
     ' cariche Energia per la madre',
     {skillId:'death-energy',element,charge}));
   }
  }
 }
 return events;
}

// Effetti persistenti: rigenerazione e veleno procedono ogni secondo REALE
// del turno in corso, anche mentre le tre carte sono soltanto preparate.
// supportSecondsProcessed impedisce riapplicazioni e il timer si ferma a 30s.
export function advanceIndependentSupportTime(battle,nowMs,hooks={}){
 if(!available(battle)||!Number.isFinite(nowMs))return {battle,events:[],changed:false};
 const started=Number.isFinite(battle.turnStartedAtMs)?battle.turnStartedAtMs:
  battle.deadlineMs-30000;
 const elapsed=Math.max(0,Math.min(30,Math.floor((Math.min(nowMs,battle.deadlineMs)-started)/1000)));
 const consumed=Math.max(0,Math.floor(battle.supportSecondsProcessed||0));
 if(elapsed<=consumed)return {battle,events:[],changed:false};
 const b=JSON.parse(JSON.stringify(battle)),events=[];
 for(let sec=consumed;sec<elapsed&&b.phase==='playing';sec++){
  const activeSide=b.sides[b.turn],opponent=b.sides[b.turn==='A'?'B':'A'];
  const liveBefore=new Set((activeSide.escorts||[]).filter(x=>x.hp>0&&!x.destroyed).map(x=>x.id));
  for(const e of livingSkillSupports(opponent,'regeneration',b.ply)){
   const m=opponent.ships[0];
   if(m.hp>0&&m.hp<m.maxHp){
    const before=m.hp,base=supportRegenerationPerSecond(m,escortRarity(e),sec),baseline=Math.min(m.maxHp,roundTenth(before+base));
    m.hp=Math.min(m.maxHp,roundTenth(before+supportFactor(opponent)*base));
    if(m.hp>before){
     recordCharacterSupportBoost(b,b.turn==='A'?'B':'A',events,m.hp,baseline,{targetId:m.id});
     const tick=b.ply+'-'+sec;
     const prior=e.regenerationPulse?.tick===tick?e.regenerationPulse.hp:0;
     e.regenerationPulse={tick,ply:b.ply,hp:roundTenth(prior+m.hp-before)};
    }
   }
  }
  for(const e of livingSkillSupports(opponent,'reactive-poison',b.ply)){
   if(e.poisonReadyPly!==b.ply)continue;
   const victims=[activeSide.ships[0],...(activeSide.escorts||[])];
   for(const target of victims){
    if(target.hp>0&&!target.destroyed&&!waterHidden(activeSide,target,b.ply)){
     const before=target.hp,base=supportPoisonPerSecond(target,activeSide.ships[0]),baseline=roundTenth(Math.max(0,before-base));
     let raw=supportFactor(opponent)*base;
     if(b.robotExpansionReview){
      const reduced=applyExpansionWeakening(e,raw,b.ply,{autonomous:true});raw=reduced.amount;
      if(reduced.reduced)events.push(note(b,b.turn==='A'?'B':'A','robot-expansion-weaken-consume','Danno autonomo indebolito',{cardId:reduced.cardId,targetId:e.id,actualReduced:reduced.reduced}));
      const shield=target.robotExpansionShield;
      if(shield?.untilPly>b.ply&&shield.amount>0&&raw>0){
       const absorbed=Math.min(shield.amount,raw);shield.amount-=absorbed;raw-=absorbed;if(shield.amount<=0)delete target.robotExpansionShield;
       events.push(note(b,b.turn==='A'?'B':'A','robot-expansion-shield-absorb','Scudo Robot Attack',{cardId:shield.cardId,targetId:target.id,actualAbsorbed:absorbed}));
      }
     }
     target.hp=roundTenth(Math.max(0,before-raw));
     if(b.robotExpansionReview&&target.hp<before)activeSide.weaponObservedHpLoss=(activeSide.weaponObservedHpLoss||0)+before-target.hp;
     recordCharacterSupportBoost(b,b.turn==='A'?'B':'A',events,baseline,target.hp,{targetId:target.id,targetWho:b.turn});
     if(target!==activeSide.ships[0]&&target.hp===0){
      target.destroyed=true;target.linked=false;
     }
    }
   }
  }
  events.push(...settleIndependentSupportDamage(b,null));
  if(hooks.onDeath)for(const u of activeSide.escorts||[])if(liveBefore.has(u.id)&&u.hp<=0)hooks.onDeath(b,b.turn,b.turn==='A'?'B':'A',u,events);
  if(b.sides.A.ships[0].hp<=0||b.sides.B.ships[0].hp<=0){
   const deadA=b.sides.A.ships[0].hp<=0,deadB=b.sides.B.ships[0].hp<=0;
   b.phase='finished';b.winner=deadA&&deadB?'draw':deadA?'B':'A';
   b.finishReason='La nave madre ha esaurito gli HP durante un effetto temporizzato.';
   b.finishedAtMs=Math.min(nowMs,b.deadlineMs);
   events.push(note(b,'system','finish','Fine partita per danno nel tempo'));
  }
 }
 b.supportSecondsProcessed=elapsed;
 b.lastEvents=events.length?events:b.lastEvents;
 return {battle:b,events,changed:true};
}


// Il condensatore accumula senza armi ordinarie: solo alla terza carica
// rilascia una scarica alle unità nemiche.
export function resolveIndependentSupportOwnTurn(b,who,hooks={}){
 if(!available(b))return [];
 const side=b.sides[who],enemy=b.sides[who==='A'?'B':'A'],events=[];
 const liveBefore=new Set((enemy.escorts||[]).filter(x=>x.hp>0&&!x.destroyed).map(x=>x.id));
 for(const e of livingSkillSupports(side,'capacitor',b.ply)){
  e.supportCharge=(e.supportCharge||0)+1;
  if(e.supportCharge<ARK_CHARGES)continue;
  e.supportCharge=0;
  let motherDamage=0,supportDamage=0;
  for(const target of [enemy.ships[0],...(enemy.escorts||[])])
   if(side.ships[0].hp>0&&enemy.ships[0].hp>0&&target.hp>0&&!target.destroyed&&!waterHidden(enemy,target,b.ply)){
    const base=supportCapacitorDamage(target,enemy.ships[0]),raw=supportFactor(b.sides[who])*base;
    const actual=hooks.hit?hooks.hit(e,target,raw,events):target===enemy.ships[0]?
     limitedMotherDamage(target,raw,b.ply):Math.min(target.hp,raw);
    target.hp=roundTenth(Math.max(0,target.hp-actual));
    if(actual>0)recordCharacterSupportBoost(b,who,events,raw,base,{targetId:target.id,targetWho:who==='A'?'B':'A',nominalBonus:Math.max(0,Math.round(raw-base))});
    if(target===enemy.ships[0])motherDamage+=actual;
    else{
     supportDamage+=actual;
     if(target.hp===0){target.destroyed=true;target.linked=false;}
    }
    hooks.postHit?.(e,target,actual,events);
   }
  events.push(note(b,who,'support-lightning',e.name+
   ' scarica fulmini sulle unità nemiche (−'+motherDamage+' HP alla madre)',
   {supportId:e.catalogSupportId,
    damagePerUnit:hasBalancedMother(enemy.ships[0])?null:1,
    motherDamage,supportDamage}));
 }
 events.push(...settleIndependentSupportDamage(b,who));
 if(hooks.onDeath)for(const u of enemy.escorts||[])if(liveBefore.has(u.id)&&u.hp<=0)hooks.onDeath(b,who==='A'?'B':'A',who,u,events);
 return events;
}
