import {characters,activeNumber,supportFactor} from '../fleetNext/launchCharacters.js';
// Public effects carry only committed amounts/target IDs already visible on
// the field. Never include hidden deck cards, hand choices, guessed slots or
// random future outcomes. Logs keep their existing privateTo convention.
const effectLabels=Object.freeze({
 'discard-recovered':'Recupero dagli scarti','fleet-healed':'Riparazione HP',
 'component-repaired':'Riparazione componente','component-reconstructed':'Ricostruzione componente',
 'support-sacrifice':'Sacrificio supporto','discard-recycled':'Recupero strategico',
 'energy-converted':'Conversione Energia','support-coordination-ended':'Coordinamento interrotto',
 'hydra-guess-resolved':'Esito illusione','chaos-applied':'Effetto Caos','progression-boost':'Bonus progressivo',
 'attack-modifier':'Bonus attacco','defense-modifier':'Protezione passiva','defense-extended':'Durata difesa aumentata',
 'generator-discount':'Costo Generatore ridotto','generator-recharge':'Carica Energia ripristinata','generator-cooldown':'Raffreddamento Generatore ridotto',
 'fourth-play':'Quarta giocata abilitata','elemental-vulnerability-prevented':'Debolezza elementale neutralizzata','support-coordination':'Coordinamento supporti',
 'private-scout':'Scansione privata'
});
const publicEffectFields=new Set(['count','targetId','targetWho','amount','component','secondsRestored','secondsTransferred','fromComponent','toComponent',
 'discardedCount','step','active','hit','destroyed','mode','attackPercent','defensePercent','nominalBonus','nominalReduction','defenseCardId','extraPlies','untilPly',
 'fromElement','toElement','convertedCharges','originalCost','actualCost','recoverCount','originalCooldown','actualCooldown','savedAmount','boostPercent']);
function publicEffectDetails(details){
 const out={};for(const [key,value] of Object.entries(details||{})){
  if(key==='targets'&&Array.isArray(value)){out.targets=value.map(t=>({targetId:t.targetId,amount:t.amount}));continue;}
  if(publicEffectFields.has(key)&&['string','number','boolean'].includes(typeof value))out[key]=value;
 }
 return out;
}
export function characterEffectEvent(b,w,events,id,action,details={},options={}){
 if(!characters[id]||!Array.isArray(events)||!['A','B'].includes(w)||!action)return null;
 if(options.once&&events.some(e=>e.kind==='character-effect'&&e.ply===b.ply&&e.who===w&&e.cardId===id&&e.action===action&&e.privateTo===options.privateTo))return null;
 if(options.oncePerPly){const c=b.sides[w]?.commander,key=action+(options.privateTo?':private':'');if(c?.id===id){c.presentationEffectPly??={};if(c.presentationEffectPly[key]===b.ply)return null;c.presentationEffectPly[key]=b.ply;}}
 const e={ply:b.ply,who:w,kind:'character-effect',cardId:id,phase:'effect',action,
  text:characters[id].it.name+' · '+(options.label||effectLabels[action]||action),...publicEffectDetails(details),
  ...(options.privateTo?{privateTo:options.privateTo}:{})};
 events.push(e);b.log.push(e);return e;
}
/** Only a successfully committed Generator result reaches this hook.
 * Read the actual charged cost/cooldown/recovery, never the preview alone. */
export function recordCharacterGeneratorEffects(b,w,events,fired,preview,priorRechargeTurn){
 const s=b.sides[w],n=activeNumber(s),id=s.commander?.id;
 if(!id||!fired?.spent||!fired.ready)return;
 if([8,14].includes(n)){
  const originalCost=fired.tier==='heavy'?4:2,actualCost=fired.physicalCardsCost;
  if(actualCost<originalCost)characterEffectEvent(b,w,events,id,'generator-discount',{originalCost,actualCost},{once:true});
 }
 if(n===36){
  const originalCooldown=Math.max(1,Number(preview?.coolingOwnTurns||0)-(fired.discounted?1:0)),actualCooldown=fired.coolingOwnTurns;
  if(actualCooldown<originalCooldown)characterEffectEvent(b,w,events,id,'generator-cooldown',{originalCooldown,actualCooldown},{once:true});
 }
 recordCharacterEnergyRecharge(b,w,events,priorRechargeTurn);
}
export function recordCharacterEnergyRecharge(b,w,events,priorRechargeTurn){
 const s=b.sides[w],n=activeNumber(s);
 if([9,14].includes(n)&&s.rechargedTurn===s.turnCount&&s.rechargedTurn!==priorRechargeTurn)
  characterEffectEvent(b,w,events,s.commander.id,'generator-recharge',{recoverCount:1},{once:true});
}
/** Only record the positive increment of an actual support calculation.
 * Coalesce consecutive timed pulses to avoid playing the same character
 * twenty or thirty times during one passive turn. */
export function recordCharacterSupportBoost(b,w,events,actual,baseline,details={},options={}){
 const s=b.sides[w],amount=Math.round((Number(actual)-Number(baseline))*100)/100;
 if(activeNumber(s)!==10||supportFactor(s)<=1||!(amount>0))return null;
 return characterEffectEvent(b,w,events,s.commander.id,'support-coordination',{amount,boostPercent:25,...details},{once:true,oncePerPly:true,...options});
}
