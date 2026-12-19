#!/usr/bin/env python3
"""Stage-only complete released collection. Run after sblocca-native.py."""
import os, sys
from pathlib import Path
if len(sys.argv)!=2 or os.environ.get('STAGE_NATIVE_UNLOCKS')!='1':
    raise SystemExit('STAGE_NATIVE_UNLOCKS=1 python scripts/staging/sblocca-collezione.py <checkout-staging>')
root=Path(sys.argv[1]).resolve(); src=root/'src'
if not (src/'overhaul/stagingAccess.js').is_file():
    raise SystemExit('Applicare prima sblocca-native.py')
updates={}
def edit(path,*pairs,add=''):
    p=src/path;s=add+p.read_text()
    for a,b in pairs:
        if s.count(a)!=1:raise SystemExit(f'Punto non univoco in {path}: {a}')
        s=s.replace(a,b)
    updates[p]=s
p=src/'overhaul/stagingCollection.js'
if p.exists():raise SystemExit('La patch della collezione è già presente')
updates[p]='''import {stageAccess} from './stagingAccess.js';
import {OFFICIAL_CARD_CATALOG,approvedWagerCardEligible} from './progressionCatalog.js';
import {starterDeckForMother,validateOfficialDeck} from './starterDecks.js';
import {PREBOSS_CARDS} from './prebossCatalog.js';
import {GUARDIAN_COMBO_CARDS} from './guardianComboCards.js';
import {FUSION_SHIP_CARDS,FUSION_PAIR_CARDS} from '../fleetNext/fusionShipCards.js';
import {ROBOT_COMBO_CARDS} from '../fleetNext/robotComboCards.js';
import {canSelectNewGeneric} from '../fleetNext/nextDeckLoadout.js';
import {cardCopyLimit,BOSS_CARDS} from '../fleetNext/rules.js';
import {readFleetInventory,writeFleetInventory} from '../fleetNext/collection.js';
import {OFFICIAL_MOTHER_IDS,EVENT_HORIZON} from '../fleetNext/officialMotherIds.js';
import {APPROVED_STARTER_MOTHER} from './starterMotherData.js';
import {motherMachineModel} from '../motherMachineArt.js';
import {approvedMotherRepairMinutes} from './villageProgression.js';
import {nativeMotherRarity,SHIP_RARITIES,rarityIndex} from '../fleetNext/shipRarity.js';
import {readShipCollection,writeShipCollection,grantShipCopy} from '../shipCollection.js';
import {SUPPORT_CATALOG,SUPPORT_ACTIVE_SLOTS} from '../fleetNext/supportCatalog.js';
import {hasOfficialMachineModel} from './officialMachineModels.js';
import {readSupportCollection,writeSupportCollection,grantSupportInstance} from '../fleetNext/supportCollection.js';
// Never run on the official save: this marker is defined by the scoped
// synchronous storage shim before the staging entry or any staging iframe.
const seedKey='eclissi-collaudo-inventario-completo:v1';
export function seedStagingCollection(storage=globalThis.localStorage){
 if(!stageAccess()||!storage||storage.getItem(seedKey)==='done')return false;
 let inventory=readFleetInventory(storage),mothers=readShipCollection(storage),supports=readSupportCollection(storage);
 const owned={...inventory.owned};
 const eligible=c=>c.playable!==false&&!c.archiveOnly&&!c.balancePending&&!c.artPending;
 for(const c of [...OFFICIAL_CARD_CATALOG,...GUARDIAN_COMBO_CARDS,...FUSION_SHIP_CARDS,...FUSION_PAIR_CARDS,...ROBOT_COMBO_CARDS]){
  if(!eligible(c)||!canSelectNewGeneric(c.id)||cardCopyLimit(c.id)<=0)continue;
  const quantity=approvedWagerCardEligible(c.id)?Math.max(2,cardCopyLimit(c.id)):Math.max(1,cardCopyLimit(c.id));
  owned[c.id]=Math.max(owned[c.id]||0,quantity);
 }
 for(const [id,c] of Object.entries(BOSS_CARDS))if(eligible(c))owned[id]=Math.max(owned[id]||0,1);
 for(const c of PREBOSS_CARDS)if(c.collectible===true&&eligible(c)&&c.fronts?.it&&c.fronts?.en)owned[c.id]=Math.max(owned[c.id]||0,1);
 for(const id of [...OFFICIAL_MOTHER_IDS,...(EVENT_HORIZON.releaseReady?[EVENT_HORIZON.id]:[]),...(APPROVED_STARTER_MOTHER.playable?[APPROVED_STARTER_MOTHER.id]:[])]){
  const first=nativeMotherRarity(id);
  for(const rarity of SHIP_RARITIES){
   if(rarityIndex(rarity)<rarityIndex(first)||mothers.cards.some(m=>m.shipId===id&&m.rarita===rarity))continue;
   if(!motherMachineModel(id,rarity)&&!hasOfficialMachineModel('mother',id,rarity)&&
    !(id===EVENT_HORIZON.id&&EVENT_HORIZON.releaseReady&&rarity===first)&&
    !(id===APPROVED_STARTER_MOTHER.id&&APPROVED_STARTER_MOTHER.playable&&rarity===first))continue;
   mothers=grantShipCopy(mothers,id,rarity);
  }
 }
 for(const model of SUPPORT_CATALOG){
  if(model.visualPlaceholder||!model.visual)continue;
  for(const rarity of SHIP_RARITIES){
   if(rarityIndex(rarity)<rarityIndex(model.rarita)||supports.owned.some(m=>m.supportId===model.id&&m.rarita===rarity))continue;
   if(rarity!==model.rarita&&!hasOfficialMachineModel('support',model.shipModelId,rarity))continue;
   supports=grantSupportInstance(supports,model.id,rarity);
  }
 }
 const styles=['balanced','offensive','defensive'];
 const decks=inventory.village.savedDecks.map((existing,i)=>{
  if(existing)return existing;
  const deck=starterDeckForMother(styles[i],'N00')?.cards;
  return deck&&!validateOfficialDeck(deck,{owned})?[...deck]:null;
 });
 if(!mothers.approvedAssetto||mothers.loadout.length<3){
  const loadout=[...mothers.loadout];
  const ids=new Set(loadout.map(id=>mothers.cards.find(m=>m.instanceId===id)?.shipId));
  for(const id of ['N00','C01','E01','C03']){
   if(loadout.length>=3)break;
   const candidate=mothers.cards.find(m=>m.shipId===id&&approvedMotherRepairMinutes(id,m.rarita)!==null);
   if(candidate&&!ids.has(id)){loadout.push(candidate.instanceId);ids.add(id);}
  }
  mothers={...mothers,approvedAssetto:true,loadout};
 }
 const equipped=[...supports.equipped];
 for(const [i,id] of ['support-model-n00','support-model-c01'].entries()){
  if(equipped[i])continue;
  const candidate=supports.owned.find(u=>u.supportId===id&&u.rarita===SUPPORT_CATALOG.find(x=>x.id===id)?.rarita&&!equipped.includes(u.instanceId));
  if(candidate)equipped[i]=candidate.instanceId;
 }
 writeShipCollection(mothers,storage);
 writeSupportCollection({...supports,unlockedSlots:SUPPORT_ACTIVE_SLOTS,equipped},storage);
 writeFleetInventory({...inventory,owned,village:{...inventory.village,savedDecks:decks}},storage);
 storage.setItem(seedKey,'done');
 return true;
}
'''
edit('main.tsx',("if(shopTrial){","if(stageAccess()&&!shopTrial&&!arenaTrial)seedStagingCollection();\n\nif(shopTrial){"),
 add="import {seedStagingCollection} from './overhaul/stagingCollection.js'\nimport {stageAccess} from './overhaul/stagingAccess.js'\n")
edit('overhaul/progressionCatalog.js',
 ("const cap=categoryOf(c)==='Robot Attack'?MAX_WEAPON_INVENTORY_COPIES:cardCopyLimit(id);",
  "const cap=stageAccess()?999:categoryOf(c)==='Robot Attack'?MAX_WEAPON_INVENTORY_COPIES:cardCopyLimit(id);"),
 ("const wagerCopyCap=c=>categoryOf(c)==='Robot Attack'?MAX_WEAPON_INVENTORY_COPIES:cardCopyLimit(c.id);",
  "const wagerCopyCap=c=>stageAccess()?999:categoryOf(c)==='Robot Attack'?MAX_WEAPON_INVENTORY_COPIES:cardCopyLimit(c.id);"))
edit('shipCollection.js',("if(job&&now>=job.readyAt){","if(job&&(stageAccess()||now>=job.readyAt)){"),
 add="import {stageAccess} from './overhaul/stagingAccess.js';\n")
edit('fleetNext/supportCollection.js',("const completed=job&&now>=job.readyAt;","const completed=job&&(stageAccess()||now>=job.readyAt);"),
 add="import {stageAccess} from '../overhaul/stagingAccess.js';\n")
for p,s in updates.items():p.write_text(s)
print('Collezione completa di collaudo: solo asset e carte ufficiali pubblicate, tre mazzi validi, progressi preservati.')
