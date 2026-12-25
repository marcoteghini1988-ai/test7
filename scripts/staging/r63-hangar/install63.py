#!/usr/bin/env python3
from pathlib import Path
import os,sys,shutil
if os.environ.get('ECLISSI_STAGE_ONLY')!='1':raise SystemExit('Stage only')
root=Path(sys.argv[1]).resolve();here=Path(__file__).parent.resolve();o=root/'src'/'overhaul'
def one(s,a,b):
 if s.count(a)!=1:raise RuntimeError(('R63 anchor',a[:140],s.count(a)))
 return s.replace(a,b,1)
shutil.copyfile(here/'hangarBrowse63.js',o/'hangarBrowse63.js')
p=o/'VillagePanels.jsx';s=p.read_text();s="import {ownedHangarMachines} from './hangarOwnedCatalog.js';\nimport {hangarPreviewRows63,resolveHangarPreview63,nextHangarPreview63,hangarDisplayUnit63} from './hangarBrowse63.js';\n"+s
a=s.index('export function ApprovedHangarPanel(');b=s.index('export function ApprovedShopVillagePanel',a);h=s[a:b]
h=one(h,'[clock,setClock]=useState(Date.now),[catalog,setCatalog]=useState(false);','[clock,setClock]=useState(Date.now),[catalog,setCatalog]=useState(false),[previewIds,setPreviewIds]=useState([null,null,null]),[catalogFocus,setCatalogFocus]=useState(null);')
h=one(h,' const units=[ships.cards.find(c=>c.instanceId===m[0]?.instanceId),...Array.from({length:2},(_,i)=>support.owned.find(u=>u.instanceId===su[i]?.instanceId))];\n const jobs=[m[0],su[0],su[1]];', ''' const repairUnits=[ships.cards.find(c=>c.instanceId===m[0]?.instanceId),...Array.from({length:2},(_,i)=>support.owned.find(u=>u.instanceId===su[i]?.instanceId))];
 const jobs=[m[0],su[0],su[1]],owned=ownedHangarMachines(ships,support);
 const rows=[0,1,2].map(n=>hangarPreviewRows63(owned,n));
 const preferred=[ships.loadout[0],support.equipped[0],support.equipped[1]];
 const previews=rows.map((r,n)=>resolveHangarPreview63(r,previewIds[n],preferred[n]));
 const units=repairUnits.map((unit,n)=>hangarDisplayUnit63(jobs[n],unit,previews[n]));
 const english=locale==='en',preview=previews[slot],previewIndex=preview?rows[slot].findIndex(x=>x.unit.instanceId===preview.unit.instanceId)+1:0;
 function cyclePreview(step){if(jobs[slot])return;const next=nextHangarPreview63(rows[slot],preview?.unit.instanceId,step);if(next){setPreviewIds(ids=>ids.map((id,n)=>n===slot?next.unit.instanceId:id));setActions(false);}}
 function openCatalog(focus=null){setCatalogFocus(focus);setActions(false);setCatalog(true);}''')
h=one(h," const caption=n=>!units[n]?'Postazione libera':n?(supportDefinition(units[n].supportId)?.name||units[n].supportId):name(units[n]);"," const caption=n=>!units[n]?(english?'Empty bay':'Postazione libera'):n?(supportDefinition(units[n].supportId)?.name||units[n].supportId)+' · '+(t[units[n].rarita]||units[n].rarita):name(units[n]);")
h=one(h,' const travel=useWorkshopTravel(slot,2,go,exchange,setExchange);',''' const travel=useWorkshopTravel(slot,2,go,exchange,setExchange);
 function previewBay(row){if(travel.arrival!=='ready'||exchange)return -1;if(row.kind==='mother')return jobs[0]?-1:0;if(row.kind!=='support')return -1;return (slot===2?[2,1]:[1,2]).find(n=>!jobs[n])??-1;}
 function inspect(row){const target=previewBay(row);if(target<0)return;setPreviewIds(ids=>ids.map((id,n)=>n===target?row.unit.instanceId:id));setCatalog(false);setActions(false);if(target!==slot)travel.move(lane[target]-lane[slot]);}
 const previewCondition=preview?machineRepairStatus(slot?'support':'mother',preview.unit,inventory,clock):null;''')
h=one(h,"  <button className=\"jade-key owned-hangar-open\" onClick={()=>setCatalog(true)}>{locale==='en'?'My machines':'Le mie macchine'}</button>\n  {catalog&&<OwnedHangarCatalog locale={locale} onClose={()=>setCatalog(false)}/>}",'''  <button className="jade-key owned-hangar-open hangar63-catalog" aria-label={(english?'All machines':'Tutte le macchine')+' ('+owned.length+')'} onClick={()=>openCatalog()}>{english?'All machines':'Tutte le macchine'} ({owned.length})</button>
  {catalog&&<OwnedHangarCatalog locale={locale} initialFocus={catalogFocus} canPreview={row=>previewBay(row)>=0} onPreview={inspect} onClose={()=>setCatalog(false)}/>}''')
h=one(h,"   {jobs[slot]&&<p role=\"timer\">{duration(jobs[slot].readyAt-clock)}</p>}",'''   {jobs[slot]&&<p role="timer">{duration(jobs[slot].readyAt-clock)}</p>}
   {!jobs[slot]&&<div className="bay-preview-nav63" data-preview-instance={preview?.unit.instanceId||''} data-preview-total={rows[slot].length} data-preview-rarity={preview?.unit.rarita||''} data-preview-kind={slot?'support':'mother'}>
    <button type="button" className="preview-arrow63" aria-label={english?'Previous machine':'Macchina precedente'} disabled={rows[slot].length<2} onClick={()=>cyclePreview(-1)}>‹</button>
    <div><b>{previewIndex}/{rows[slot].length}</b><small>{previewCondition?(english?'Owned preview':'Anteprima posseduta')+' · '+(previewCondition.job?(english?'Repairing':'In riparazione'):previewCondition.damaged?(english?'Damaged':'Guasta'):(english?'Operational':'Operativa')):(english?'No owned machine':'Nessuna macchina posseduta')}</small></div>
    <button type="button" className="preview-arrow63" aria-label={english?'Next machine':'Macchina successiva'} disabled={rows[slot].length<2} onClick={()=>cyclePreview(1)}>›</button>
   </div>}''')
h=one(h,"{jobs[slot]?'Macchina in riparazione.':'Scegli una macchina posseduta dall’Hangar o, se preferisci, dalla valigetta.'}</p>",'''{jobs[slot]?(english?'Machine under repair.':'Macchina in riparazione.'):(english?'Owned machine preview.':'Anteprima di macchina posseduta.')}</p>{!jobs[slot]&&preview&&<button className="jade-key" onClick={()=>openCatalog({kind:preview.kind,id:preview.unit.instanceId})}>{english?'Machine details':'Scheda macchina'}</button>}''')
h=one(h,"  if(['ArrowLeft','ArrowRight'].includes(e.key)){","  if(catalog&&['ArrowLeft','ArrowRight'].includes(e.key))return;\n  if(['ArrowLeft','ArrowRight'].includes(e.key)){")
s=s[:a]+h+s[b:];p.write_text(s)
p=o/'OwnedHangarCatalog.jsx';s=p.read_text()
s=one(s,"export function OwnedHangarCatalog({locale='it',onClose}){", "export function OwnedHangarCatalog({locale='it',onClose,initialFocus=null,canPreview=()=>false,onPreview}){")
s=one(s,"const [group,setGroup]=useState('guardian'),[selected,setSelected]=useState(null)","const [group,setGroup]=useState('all'),[query,setQuery]=useState(''),[selected,setSelected]=useState(initialFocus?initialFocus.kind+':'+initialFocus.id:null)")
s=one(s,"const groups=['guardian','preboss','support','preboss-card'],cardOnlyLabel=english?'Pre-boss cards owned':'Carte pre-boss possedute',cardOnlyStatus=english?'Card owned – machine cannot be deployed':'Carta posseduta – macchina non schierabile',rows=all.filter(u=>u.family===group),key=x=>x.kind+':'+x.unit.instanceId;", """const groups=['all','guardian','preboss','support',...(all.some(x=>x.cardOnly)?['preboss-card']:[])],cardOnlyLabel=english?'Pre-boss cards owned':'Carte pre-boss possedute',cardOnlyStatus=english?'Card owned – machine cannot be deployed':'Carta posseduta – macchina non schierabile',key=x=>x.kind+':'+x.unit.instanceId;
 const groupLabel=g=>g==='all'?(english?'All':'Tutte'):g==='guardian'?labels[1]:g==='preboss'?labels[2]:g==='support'?labels[3]:cardOnlyLabel;
 const rows=all.filter(x=>(group==='all'||x.family===group)&&(!query.trim()||(kit40Name(x.cardOnly?'mother':x.kind,x.unit)+' '+x.unit.rarita).toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())));
 useEffect(()=>{if(initialFocus){const el=Array.from(document.querySelectorAll('.owned-hangar article[data-machine-instance]')).find(el=>el.dataset.machineInstance===initialFocus.id&&el.dataset.machineKind===initialFocus.kind);if(el)requestAnimationFrame(()=>el.scrollIntoView({block:'nearest'}));}},[]);""")
s=one(s,"<nav>{groups.map((g,i)=><button type=\"button\" className=\"jade-key\" aria-pressed={group===g} key={g} onClick={()=>{setGroup(g);setSelected(null);setConfirmation(null);setNotice('')}}>{g==='preboss-card'?cardOnlyLabel:labels[i+1]} <b>{all.filter(x=>x.family===g).length}</b></button>)}</nav>",'''<nav>{groups.map(g=><button type="button" className="jade-key" aria-pressed={group===g} key={g} onClick={()=>{setGroup(g);setQuery('');setSelected(null);setConfirmation(null);setNotice('')}}>{groupLabel(g)} <b>{g==='all'?all.length:all.filter(x=>x.family===g).length}</b></button>)}</nav>
  <input className="hangar-search63" aria-label={english?'Search machines':'Cerca macchina'} placeholder={english?'Search machine or rarity':'Cerca macchina o rarità'} type="search" value={query} onChange={e=>{setQuery(e.target.value);setSelected(null);setConfirmation(null);setNotice('')}}/>''')
s=one(s,'<div className="owned-hangar-list">','<div className="owned-hangar-list" key={group} data-visible-count={rows.length}>')
s=one(s,'data-machine-instance={c.instanceId} data-state=', 'data-machine-instance={c.instanceId} data-machine-kind={kind} data-machine-family={x.family} data-machine-rarity={c.rarita} data-state=')
s=one(s,'{open&&!x.cardOnly&&<div className="owned-hangar-actions">','''{open&&!x.cardOnly&&<div className="owned-hangar-actions">
     {onPreview&&canPreview(x)&&<button className="jade-key" onClick={()=>onPreview(x)}>{english?'View in bay':'Mostra nella stanza'}</button>}''')
p.write_text(s)
p=o/'HangarOwnedCatalog.css';s=p.read_text();p.write_text(s+'\n'+(here/'hangar63.css').read_text())
print('R63: idle physical Hangar bays browse all owned native machines; repair jobs stay authoritative; accessible all-machines catalog')
