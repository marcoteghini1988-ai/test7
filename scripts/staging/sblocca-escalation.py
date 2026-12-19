#!/usr/bin/env python3
"""Supply legal, temporary Escalation equipment on the isolated staging copy only."""
import os, sys
from pathlib import Path
if len(sys.argv)!=2 or os.environ.get('STAGE_NATIVE_UNLOCKS')!='1':
    raise SystemExit('STAGE_NATIVE_UNLOCKS=1 python scripts/staging/sblocca-escalation.py <checkout-staging>')
root=Path(sys.argv[1]).resolve()
p=root/'src/overhaul/escalationProgression.js'
if not (p.parent/'stagingAccess.js').is_file():
    raise SystemExit('Applicare prima sblocca-native.py')
s=p.read_text()
def replace(a,b):
    global s
    if s.count(a)!=1: raise SystemExit(f'Punto Escalation non univoco: {a}')
    s=s.replace(a,b)
s="""import {stageAccess} from './stagingAccess.js';
import {starterDeckForMother,validateOfficialDeck} from './starterDecks.js';
"""+s
replace("return {unlocked:crypt.portalRevealed,series:", "return {unlocked:stageAccess()||crypt.portalRevealed,series:")
replace('export function startApprovedEscalationAttempt(', """// This roster exists only in the stage Escalation attempt, never in the
// permanent player collection. These are released native Mother designs.
const trialMothers=Object.freeze([
 {instanceId:'stage-esc-voltillery',shipId:'N00',rarita:'Comune'},
 {instanceId:'stage-esc-lince-solare',shipId:'C01',rarita:'Comune'},
 {instanceId:'stage-esc-nefelarca',shipId:'E01',rarita:'Epica'},
 {instanceId:'stage-esc-corvo',shipId:'C03',rarita:'Comune'},
 {instanceId:'stage-esc-vortiluce',shipId:'E02',rarita:'Epica'},
 {instanceId:'stage-esc-manta',shipId:'R02',rarita:'Rara'}
]);
const trialStyles=['balanced','offensive','defensive'];
const trialDeckMother={N00:'N00',C01:'S01',E01:'S02',C02:'S03',R02:'N00',S01:'S01',S02:'S02',S03:'S03'};
const usableDeck=deck=>Array.isArray(deck)&&deck.length===40&&
 !deck.some(id=>APPROVED_ESCALATION_REWARD_IDS.includes(id));
export function startApprovedEscalationAttempt(""")
replace(""" const mothers=(collection?.loadout||[]).slice(0,3).map(id=>collection.cards?.find(c=>c.instanceId===id));
 if(mothers.length!==3||mothers.some(m=>!m||!approvedMotherRepairStatus(inventory,m.instanceId,now).available)||new Set(mothers.map(m=>m.shipId)).size!==3)
  return {ok:false,reason:'three_available_mothers_required',inventory};
 const decks=village.savedDecks;
 for(let slot=0;slot<3;slot++){
  const deck=decks[slot];
  if(!Array.isArray(deck)||deck.length!==40||deck.some(id=>APPROVED_ESCALATION_REWARD_IDS.includes(id))||!saveApprovedDeckSlot(inventory,slot,deck,now).ok)
   return {ok:false,reason:'three_legal_decks_without_reward_cards',inventory};
 }""",""" const test=stageAccess();
 let mothers=(collection?.loadout||[]).slice(0,3).map(id=>collection.cards?.find(c=>c.instanceId===id));
 const available=m=>m&&approvedMotherRepairStatus(inventory,m.instanceId,now).available;
 if(test){
  const used=new Set();
  mothers=mothers.filter(m=>{if(!available(m)||m.shipId==='L-GRAVITY'||used.has(m.shipId))return false;used.add(m.shipId);return true;});
  for(const candidate of trialMothers){
   if(mothers.length===3)break;
   if(used.has(candidate.shipId))continue;
   mothers.push(candidate);used.add(candidate.shipId);
  }
 }
 if(mothers.length!==3||(!test&&mothers.some(m=>!available(m)))||new Set(mothers.map(m=>m.shipId)).size!==3)
  return {ok:false,reason:'three_available_mothers_required',inventory};
 const decks=[...village.savedDecks];
 for(let slot=0;slot<3;slot++){
  const existing=decks[slot];
  if(usableDeck(existing)&&saveApprovedDeckSlot(inventory,slot,existing,now).ok)continue;
  if(!test)return {ok:false,reason:'three_legal_decks_without_reward_cards',inventory};
  const source=trialDeckMother[mothers[slot].shipId]??'N00';
  const fallback=starterDeckForMother(trialStyles[slot],source)?.cards;
  if(!usableDeck(fallback)||validateOfficialDeck(fallback))return {ok:false,reason:'three_legal_decks_without_reward_cards',inventory};
  decks[slot]=fallback;
 }""")
p.write_text(s)
q=p.parent/'ApprovedEscalationPanel.jsx'
t=q.read_text()
a="if(r.ok){setNotice('Assetto bloccato per il tentativo');changed();}"
b="if(r.ok){setNotice(stageAccess()?'Assetto bloccato per il tentativo. Se mancano Madri o mazzi si usano prestiti validi solo qui.':'Assetto bloccato per il tentativo');changed();}"
if t.count(a)!=1:raise SystemExit('Pulsante di avvio Escalation non univoco')
q.write_text("import {stageAccess} from './stagingAccess.js';\n"+t.replace(a,b))
print('Escalation: Madri e mazzi di prestito soltanto nel collaudo; la battaglia e i contenuti restano ufficiali.')
