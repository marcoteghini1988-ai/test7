#!/usr/bin/env python3
"""Stage-only R60: apply after R59 and parity adapters; no base source mutation."""
from pathlib import Path
import os,sys,shutil,subprocess
if os.environ.get('ECLISSI_STAGE_ONLY')!='1':raise SystemExit('Stage only')
root=Path(sys.argv[1]).resolve();here=Path(__file__).parent.resolve();src=root/'src';o=src/'overhaul'
def one(s,a,b):
 if s.count(a)!=1:raise RuntimeError(('R60 anchor',a[:130],s.count(a)))
 return s.replace(a,b,1)
if len(sys.argv)>2 and sys.argv[2]=='stage':
 # Applied only to final stage artifact, AFTER postbuild storage hook and all city installers.
 tree=root
 out=tree/'collaudo/officine/index.html';s=out.read_text()
 if 'owned-catalog-bridge.js' in s:raise RuntimeError('already applied')
 s=one(s,'</body>','<script defer src="./owned-catalog-bridge.js"></script></body>')
 out.write_text(s);shutil.copyfile(here/'owned-catalog-bridge.js',out.parent/'owned-catalog-bridge.js')
 print('R60 city: retains stage workshop/evolution and adds the actual owned catalog entry')
 raise SystemExit(0)
if not (o/'Kit40Machines.jsx').is_file() or 'kit59-case' not in (o/'Kit44Trays.jsx').read_text():
 raise RuntimeError('Run precisely after native R59 stage installers')
# backend pure changes, not UI. Fail closed if unexpected stage source changed.
subprocess.run(['patch','--batch','--forward','--fuzz=0','-p1','-i',str(here/'support-ledger.patch')],cwd=root,check=True)
# Earlier full staging overlays prepend imports. Keep all those imports intact;
# insert the new module beside the uniquely identified native import, not a file-start hunk.
p=o/'villageProgression.js';s=p.read_text()
anchor="import {advanceApprovedPlayerXp,approvedCampaignBattleReward,playerXpThresholdForLevel,normalizeApprovedShopPackPurchases} from './progressionBalance.js';"
s=one(s,anchor,"import {SUPPORT_REPAIR_PREVIEW_ENABLED,normalizeSupportRepairCandidates,normalizeSupportRepairLedger,supportRepairStatusFromLedger,ownedSupportRepairIdentity} from './supportRepairPreview.js';\n"+anchor)
p.write_text(s)
p=src/'fleetNext/supportCollection.js';s=p.read_text()
anchor="import {approvedVillageView} from '../overhaul/villageProgression.js';"
s=one(s,anchor,"import {SUPPORT_REPAIR_PREVIEW_ENABLED} from '../overhaul/supportRepairPreview.js';\nimport {approvedSupportRepairStatus,approvedVillageView} from '../overhaul/villageProgression.js';")
p.write_text(s)
for f in ('supportRepairPreview.js','hangarOwnedCatalog.js','HangarOwnedCatalog.css','Kit40Repair.js','OwnedHangarCatalog.jsx'):
 shutil.copyfile(here/f,o/f)
p=o/'villageProgression.js';s=p.read_text()
s="import {PREBOSS_BY_ID} from './prebossCatalog.js';\n"+s
s=one(s,' return n>=0&&times?times[n]:null;',' return n>=0&&times?times[n]:SUPPORT_REPAIR_PREVIEW_ENABLED&&PREBOSS_BY_ID.get(shipId)?.rarity===rarity?[12,9,6,4][n]:null;')
p.write_text(s)
# Prior stage installers change the deck selection logic; do not overwrite it.
p=src/'OfficialFleetBattle3D.jsx';s=p.read_text()
s="import {SUPPORT_REPAIR_PREVIEW_ENABLED} from './overhaul/supportRepairPreview.js';\n"+s
s=one(s,'approvedVillageView,approvedMotherRepairStatus,approvedMotherRepairMinutes','approvedVillageView,approvedSupportRepairStatus,approvedMotherRepairStatus,approvedMotherRepairMinutes')
s=one(s,'  const view=approved?approvedVillageView(inventory):null;',"  const view=approved?approvedVillageView(inventory):null;\n  if(SUPPORT_REPAIR_PREVIEW_ENABLED&&approved&&supportCollection.equipped.slice(0,view.supportBays).some(id=>id&&!approvedSupportRepairStatus(inventory,id).available))throw Error('Supporto da riparare o in riparazione. Sostituiscilo, rimuovilo dall’assetto o aspetta la conclusione.');")
p.write_text(s)
# The stage fixture and same namespace remain unchanged. Import once AFTER its
# existing seed, before React mounts. Original R40 key never removed.
p=src/'main.tsx';s=p.read_text()
s="import {migrateR40Repairs} from './overhaul/Kit40Repair.js';\nimport {OwnedHangarCatalog} from './overhaul/OwnedHangarCatalog.jsx';\n"+s
anchor='if(stageAccess()&&!shopTrial&&!arenaTrial)seedStagingCollection();'
if anchor in s:s=one(s,anchor,anchor+'\nif(stageAccess()&&!shopTrial&&!arenaTrial)migrateR40Repairs();')
else: # Only isolated QA source subset, real stage always has seed anchor.
 if os.environ.get('R60_QA_SUBSET')!='1':raise RuntimeError('Missing stage seed anchor')
 s=one(s,'if(shopTrial){','if(globalThis.__eclissiStageStorage===true&&!shopTrial&&!arenaTrial)migrateR40Repairs();\nif(shopTrial){')
s=one(s,'const territoryMarket=new URLSearchParams(location.search).has(\'mercatoTerritorio\');',"""const territoryMarket=new URLSearchParams(location.search).has('mercatoTerritorio');
const ownedWorkshop=globalThis.__eclissiStageStorage===true&&new URLSearchParams(location.search).has('officinaMacchine')&&window.frameElement?.getAttribute('data-native-owned-catalog')==='1';""")
s=one(s,'if(territoryMarket){',"""if(ownedWorkshop){
 createRoot(document.getElementById('root')!).render(<div className="machine-bay" style={{position:'fixed',inset:0}}><OwnedHangarCatalog locale={localStorage.getItem('eclissi_lang')||'it'} onClose={()=>parent.postMessage({type:'owned-hangar-close'},location.origin)}/></div>);
}else if(territoryMarket){""")
p.write_text(s)
# Actual R59 valigetta: preserve original carousel, controls, resource icons,
# drag, decks and methods. Only owned active instances, real damage ledger.
p=o/'Kit40Machines.jsx';s=p.read_text()
s="import {ownedHangarMachines} from './hangarOwnedCatalog.js';\n"+s
s=one(s," const catalog=kind==='mother'?ships.cards:supports.owned;"," const catalog=ownedHangarMachines(ships,supports).filter(r=>r.kind===kind).map(r=>r.unit);")
# Existing stage's Prova guasto now uses native ledger and dispatches changed.
# Existing stage text/durations unchanged; only clearly mark timing preview.
s=one(s,'<strong>Gratis</strong><small>','<strong>Gratis · collaudo</strong><small>')
p.write_text(s)
# Actual R40 repair bays visible and unchanged; list adds direct entry.
p=o/'VillagePanels.jsx';s=p.read_text()
s="import {OwnedHangarCatalog} from './OwnedHangarCatalog.jsx';\n"+s
a=s.index('export function ApprovedHangarPanel(');b=s.index('export function ApprovedShopVillagePanel',a);h=s[a:b]
h=one(h,'[clock,setClock]=useState(Date.now);','[clock,setClock]=useState(Date.now),[catalog,setCatalog]=useState(false);')
h=one(h,"if(actions)setActions(false);else if(slot)","if(catalog)setCatalog(false);else if(actions)setActions(false);else if(slot)")
h=one(h,'  <div className="bay-stage" data-arrival={travel.arrival}',"""  <button className="jade-key owned-hangar-open" onClick={()=>setCatalog(true)}>{locale==='en'?'My machines':'Le mie macchine'}</button>
  {catalog&&<OwnedHangarCatalog locale={locale} onClose={()=>setCatalog(false)}/>}
  <div className="bay-stage" inert={catalog} data-arrival={travel.arrival}""")
h=one(h,"'Invia una macchina dalla valigetta.'","'Scegli una macchina posseduta dall’Hangar o, se preferisci, dalla valigetta.'")
s=s[:a]+h+s[b:];p.write_text(s)
print('R60: stage-only repair catalog on owned physical copies; existing R59 and city visuals preserved')
