import {createFleetNextBattle} from '../../../src/fleetNext/combat.js';
import {SUPPORT_CATALOG} from '../../../src/fleetNext/supportCatalog.js';
import {HP_SYNC_RULESET} from '../../../src/fleetNext/hpSynchronization.js';
import {shadowVariants} from '../../../src/shadowBatchSpec.js';
const lookup=new Map(shadowVariants.map(v=>[v.file,v]));
const single=(key,rarities)=>rarities.map(r=>({card:key+'-'+r}));
const combo=rarity=>[{card:'drone-'+rarity},{card:'extractor-'+rarity},{},{},{card:'extractor-'+rarity}];
export const scenarios={
 ash:single('ash',['common','rare','epic','legendary']),
 blade:single('blade',['common','rare','epic','legendary']),
 rifle:single('rifle',['rare','epic','legendary']),
 eclipse:[{card:'eclipse-rare',delay:1},{card:'eclipse-epic',delay:1,guess:1},{guess:2},{},{card:'eclipse-legendary',delay:2},{guess:3},{},{},{}],
 inversion:single('inversion',['rare','epic','legendary']),
 'drone-r':combo('rare'),'drone-e':combo('epic'),'drone-l':combo('legendary')
};
export function createShadowScenario(name,now=Date.now()){
 const plan=scenarios[name];if(!plan)throw Error('Unknown Shadow scenario');
 const roster=SUPPORT_CATALOG.slice(0,2).map((ship,slot)=>({supportId:ship.id,instanceId:'shadow-'+slot,slot,rarita:'Leggendaria'}));
 const swap=name==='inversion';
 const b=createFleetNextBattle({shipA:swap?'C01':'N00',shipB:swap?'N00':'C01',raritaA:'Leggendaria',raritaB:'Leggendaria',
  supportRosterA:roster,supportRosterB:roster,mode:'pvp',deckA:[],deckB:[],seed:251202+Object.keys(scenarios).indexOf(name),
  nowMs:now,ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,strategicNoDeterioration:true});
 for(const [index,who] of ['A','B'].entries()){
  const side=b.sides[who],cards=plan.filter((entry,i)=>i%2===index&&entry.card).map(entry=>lookup.get(entry.card).id);
  side.hand=[...cards,...Array(7-cards.length).fill('gen-234')];side.deck=Array(22).fill('gen-234');
 }
 return b;
}
export function shadowOrder(b,name){
 const command=scenarios[name][b.ply]||{},side=b.sides[b.turn],other=b.sides[b.turn==='A'?'B':'A'];
 const target=other.escorts[1];
 return {cards:command.card?[side.hand.indexOf(lookup.get(command.card).id)]:[],pass:false,partId:'weapons',
  targetKind:'escort',targetId:target.id,escortSlot:target.slot,nextEclipseTurn:command.delay,nextEclipseGuess:command.guess};
}
