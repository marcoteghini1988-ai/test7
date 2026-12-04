"""Create an isolated pilot checkout, patch ONLY copy (not official source).
Exact candidate integration for D02 + T02/T03 + T12. This proves combat HP
impact and generator consumption, not card/shop/art/capture approval.
"""
from pathlib import Path
import shutil,tempfile,os,subprocess,difflib
root=Path(__file__).resolve().parents[2];target=Path(tempfile.mkdtemp(prefix='counter-pilot-'));shutil.copytree(root/'src',target/'src',symlinks=True);shutil.copy(root/'package.json',target/'package.json')
os.symlink(root/'node_modules',target/'node_modules')
os.symlink(root/'docs',target/'docs')
def change(path,edits):
 p=target/path;s=p.read_text();before=s
 for old,new in edits:
  if s.count(old)!=1:raise RuntimeError(f'{path}: expected unique anchor: {old[:100]}, got {s.count(old)}')
  s=s.replace(old,new)
 p.write_text(s)
 diffs.extend(difflib.unified_diff(before.splitlines(True),s.splitlines(True),fromfile='a/'+path,tofile='b/'+path))
diffs=[]
# Engine can resolve the preview records, but only in this isolated test copy.
change('src/fleetNext/rules.js',[
 ("import {ELEMENTAL_COUNTER_BY_ID} from './counterElementalCards.js';","import {ELEMENTAL_COUNTER_BY_ID} from './counterElementalCards.js';\nimport {REMAINING_COUNTER_BY_ID} from '../overhaul/counterRemainderCatalog.js';"),
 ("export const generalCard = id => ELEMENTAL_COUNTER_BY_ID[id]||","export const generalCard = id => ELEMENTAL_COUNTER_BY_ID[id]||REMAINING_COUNTER_BY_ID[id]||"),
 ("if(def.kind==='defense')return 'defense';","if(def.kind==='defense'||def.counterMode==='covered')return 'defense';")
])
change('src/fleetNext/combat.js',[
 ("function discardDefense(side,token){","function discardDefense(side,token){"),
 ("function cancelCorvoDisturbance(b,who,defender,events,sourceCardId=null){", """function remainderTrapCanTrigger(b,owner,d,actor){const side=b.sides[owner];return owner!==actor&&d.armedAtPly<b.ply&&!!findActiveTrap(b,side,x=>x===d);}
function applyRemainderContact(b,ctx,events,defender,kind,unit,amount){
 const owner=ctx.who==='A'?'B':'A',machine=(b.sides[ctx.who].machines||[]).find(m=>m.id===ctx.activeWeaponMachineId);
 const p=elementalProtectionPlan(b,owner,ctx.attackElement||b.sides[ctx.who].ships[0].element,amount);
 for(const ev of p.events)events.push(emit(b,ev.who,ev.kind,ev.cardId+' · '+ev.action,{...ev,targetKind:kind,targetId:kind==='part'?defender.ships[0].id:unit.id,targetSlot:unit.slot,attackCardId:machine?.sourceCardId||ctx.counterAttackCardId||null}));
 const contact=coveredContactPlan(b,{actor:ctx.who,defender:owner,damage:p.damage,kind,unitId:kind==='part'?defender.ships[0].id:unit.id,sourceCardId:machine?.sourceCardId||ctx.counterAttackCardId||null,sourceCategory:ctx.activeWeaponMachineId?'weapon':'mother',bypass:!!ctx.bypass},remainderTrapCanTrigger);
 if(contact.consumed){discardDefense(defender,contact.consumed.source);const ev=contact.consumed.event;events.push(emit(b,ev.who,ev.kind,ev.cardId+' · '+ev.action,ev));}
 return contact.damage;
}
function cancelCorvoDisturbance(b,who,defender,events,sourceCardId=null){"""),
 ("amount=counterPreventImpact(b,ctx,events,emit,defender,kind,unit,amount);","amount=counterPreventImpact(b,ctx,events,emit,defender,kind,unit,amount);\n amount=applyRemainderContact(b,ctx,events,defender,kind,unit,amount);"),
 ("amount=counterPreventImpact(b,ctx,events,emit,defender,kind,target,amount);","amount=counterPreventImpact(b,ctx,events,emit,defender,kind,target,amount);\n amount=applyRemainderContact(b,ctx,events,defender,kind,target,amount);"),
 (" const fired=commitGeneratorFiring(side,ready,b.ply);\n if(!fired)return;"," const fired=commitGeneratorFiring(side,ready,b.ply);\n if(!fired)return;\n const intercepted=coveredGeneratorPlan(b,who,fired,remainderTrapCanTrigger);\n if(intercepted){discardDefense(b.sides[intercepted.owner],intercepted.source);ctx.counterGeneratorCancelled=true;const ev=intercepted.event;events.push(emit(b,ev.who,ev.kind,ev.cardId+' · '+ev.action,ev));}"),
 ("const ownShot=order.pass||side.ships[0].hp<=0?","const ownShot=order.pass||side.ships[0].hp<=0||ctx.counterGeneratorCancelled?"),
 ("const spec=effectiveEffectSpec(def,side.exclusiveUpgrades?.[id]||1);\n const source=id+'@'+b.ply+'-'+ctx.effectSerial++;","const spec=effectiveEffectSpec(def,side.exclusiveUpgrades?.[id]||1);\n const source=id+'@'+b.ply+'-'+ctx.effectSerial++;\n if(spec.type==='counterRemainder'){if(!['D02','T02','T03','T12'].includes(spec.family))throw Error('Famiglia pilota non integrata');const d=stageRemainderEntry(id,source,who,b.ply);d.rarita=def.rarita;side.defenses.push(d);side.defenseSlots=side.defenses.map(x=>x.id);events.push(emit(b,who,d.hidden?'trap-set':'counter-effect',d.hidden?'Una trappola è stata preparata coperta.':def.name,{...(d.hidden?{}:{cardId:id,family:spec.family,element:'neutral',phase:'activate',action:'activate',targetWho:who})}));synchronizeRevealedTraps(b,events,emit);return true;}")
])
p=target/'src/fleetNext/combat.js';before=p.read_text();after="import {stageRemainderEntry,elementalProtectionPlan,coveredContactPlan,coveredGeneratorPlan} from '../overhaul/counterRemainderRules.js';\n"+before;p.write_text(after)
diffs.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/src/fleetNext/combat.js',tofile='b/src/fleetNext/combat.js'))
# test script reads staged entries from real battle; for integration try actual
# card activation, then fire real Generator against the armed defense.
test=root/'scripts/overhaul/counter-pilot.test.mjs';shutil.copy(test,target/'counter-pilot.test.mjs')
(target/'pilot.patch').write_text(''.join(diffs));print('PILOT_DIR',target,flush=True)
ret=subprocess.run(['node','--test','counter-pilot.test.mjs'],cwd=target);raise SystemExit(ret.returncode)
