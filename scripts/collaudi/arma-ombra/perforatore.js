import {createFleetNextBattle} from '../../../src/fleetNext/combat.js';
import {SUPPORT_CATALOG} from '../../../src/fleetNext/supportCatalog.js';
import {HP_SYNC_RULESET} from '../../../src/fleetNext/hpSynchronization.js';
import {ANTILIGHT_VARIANTS} from '../../../src/antilightPiercerSpec.js';

// The review starts from one arranged match. From the first play onward,
// all changes to cards, shields, hulls and turns come from the combat engine.
export function makeShadowMatch(nowMs=Date.now()) {
  const roster=SUPPORT_CATALOG.slice(0,2).map((ship,slot)=>({
    supportId:ship.id, instanceId:'shadow-review-'+slot, slot, rarita:'Leggendaria'
  }));
  const battle=createFleetNextBattle({shipA:'N00',shipB:'C01',raritaA:'Leggendaria',
    raritaB:'Leggendaria',supportRosterA:roster,supportRosterB:roster,mode:'pvp',
    deckA:[],deckB:[],seed:251201,nowMs,ruleset:HP_SYNC_RULESET,
    newGeneratorCombat:true,strategicNoDeterioration:true});
  const [common,rare,epic,legendary]=ANTILIGHT_VARIANTS.map(v=>v.id);
  const a=battle.sides.A,b=battle.sides.B;
  a.hand=[common,rare,epic,legendary,'gen-234','gen-235','gen-236'];
  a.deck=Array(20).fill('gen-234');
  b.hand=[legendary];
  b.deck=Array(25).fill('gen-216');
  const source='shadow-review-opening-defense';
  const escort=a.escorts[0];
  a.defenses.push({id:'gen-227',source,hidden:false,untilPly:6});
  a.protections.push({id:'gen-227',source,kind:'protect',target:'escort',escortSlot:escort.slot,remaining:1,untilPly:6});
  return battle;
}
