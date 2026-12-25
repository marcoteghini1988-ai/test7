#!/usr/bin/env python3
"""Stage-only interactive R40 physical assetto draft; install after R37."""
import os,sys,shutil
from pathlib import Path
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1'
root=Path(sys.argv[1])/'src'/'overhaul'; here=Path(__file__).parent
def one(s,a,b):
 assert s.count(a)==1,(a[:120],s.count(a))
 return s.replace(a,b,1)
p=root/'Kit37.jsx';s=p.read_text()
s="import {Kit40Machines} from './Kit40Machines.jsx';\nimport {Kit44Trays,Kit44TrayContext,Kit44CloseContext,Kit46Rig} from './Kit44Trays.jsx';\n"+s
s=one(s,"repairCap,closeLabel}){","repairCap,closeLabel,equip,busy}){")
s=one(s,"const [drawer,setDrawer]=useState(null),[notice,setNotice]=useState('');","const [drawer,setDrawer]=useState(null),[notice,setNotice]=useState('');const trays=React.useContext(Kit44TrayContext);")
a=s.index('  <button type="button" className="kit37-machine kit37-main-machine"')
b=s.index('  {[0,1,2].map(slot=>',a)
s=s[:a]+'''  <div className="kit44-upper-region">
  {(trays.upper>0||trays.settling==='upper')&&<div className="kit44-support-tray" inert={trays.upper!==1||!!trays.dragging||!!trays.settling}><Kit40Machines key="support" kind="support" view={view} inventory={inventory} ships={ships} ids={ids} equip={equip} onChanged={onChanged} busy={busy} freeze={!!trays.dragging||!!trays.settling||trays.closing}/></div>}
  <div className="kit44-mother-tray" inert={trays.upper!==0||!!trays.dragging||!!trays.settling}>
   <Kit46Rig kind="upper"/><div className="kit44-upper-skin" aria-hidden="true"/>
   {(trays.upper<1||trays.settling==='upper')&&<Kit40Machines key="mother" kind="mother" view={view} inventory={inventory} ships={ships} ids={ids} equip={equip} onChanged={onChanged} busy={busy} freeze={!!trays.dragging||!!trays.settling||trays.closing}/>}
  </div>
  </div>
  <div className="kit37-assetto kit44-cardtray" inert={trays.lower!==0||!!trays.dragging||!!trays.settling}>
   <Kit46Rig kind="lower"/><div className="kit44-lower-skin" aria-hidden="true"/>
'''+s[b:]
s=one(s,"  {notice&&<p className=\"kit37-notice\"","  </div>\n  {notice&&<p className=\"kit37-notice\"")
a=s.index('export function Kit37Case(');b=s.index('export function Kit37Overlay(',a)
s=s[:a]+'''export function Kit37Case({title,view,onView,loadout,resources,assetto,risorse}){
 return <Kit44Trays title={title} view={view} onView={onView} assetto={assetto} risorse={risorse} assettoArt={assettoArt} resourcesArt={resourcesArt}/>;
}
'''+s[b:]
s=one(s,"close.current?.focus({preventScroll:true})","root.current?.querySelector('[data-lift-handle=lid]')?.focus({preventScroll:true})")
s=one(s,"<div className=\"kit37-open\" inert={!active||closing}>{children}\n    <button ref={close} className=\"jade-key kit37-close\" type=\"button\" aria-label={closeLabel} onClick={onClose}>×</button>\n   </div>","<div className=\"kit37-open\" inert={!active||closing}><Kit44CloseContext.Provider value={onClose}>{children}</Kit44CloseContext.Provider></div>")
# A hardware Back closes the overlay without navigating away; the same URL is
# temporarily pushed and popped, preserving the existing scene.
s=one(s," function trap(e){"," useEffect(()=>{const tag='kit44-'+Date.now();try{history.pushState({...history.state,kit44:tag},'',location.href)}catch{return}const back=()=>onClose();window.addEventListener('popstate',back);return()=>{window.removeEventListener('popstate',back);if(history.state?.kit44===tag)history.back()}},[]);\n function trap(e){")
# Keep exact amounts and capacities in the accessibility labels and detail;
# use compact separators in the narrow physical pockets.
s=one(s,"<small>C {amount(w.marketCredits,w.marketCapacity)} · E {amount(w.energy,w.capacity)}</small>","<small>C {format(w.marketCredits)}/{format(w.marketCapacity)} · E {format(w.energy)}/{format(w.capacity)}</small>")
p.write_text(s)
p=root/'VillagePanels.jsx';s=p.read_text()
s=one(s,'mothers={mothers} setSelected={setSelected} renderDeck={renderDeck}', 'mothers={mothers} setSelected={setSelected} equip={equip} busy={busy} renderDeck={renderDeck}')
s="import {repairJobs,machineRepairStatus} from './Kit40Repair.js';\n"+s
# Keep the original three illustrated bays and their existing local technicians.
s=one(s,"id=index?model?.shipModelId:unit.shipId;","id=index?model?.shipModelId:unit?.shipId;")
s=one(s,"motherMachineBattleArt(id,unit.rarita,'enemy',ASSET_ROOT);","unit?motherMachineBattleArt(id,unit.rarita,'enemy',ASSET_ROOT):null;")
a=s.index('export function ApprovedHangarPanel(');b=s.index('export function ApprovedShopVillagePanel',a)
old=s[a:b]
# Preserve native swipe controller and WorkshopBay; only supply machines in repair.
s=s[:a]+'''export function ApprovedHangarPanel({locale='it',onExit}){
 const {view,inventory,now,t,ships,name}=useMachines(locale);
 const [bay,setBay]=useState(0),[actions,setActions]=useState(false),[exchange,setExchange]=useState(null),[clock,setClock]=useState(Date.now);
 useEffect(()=>{const timer=setInterval(()=>setClock(Date.now()),500);return()=>clearInterval(timer)},[]);
 const support=readSupportCollection(),slot=bay;
 const m=repairJobs('mother',inventory,clock),runningSupports=repairJobs('support',inventory,clock);
 const su=[0,1].map(bay=>runningSupports.find(job=>job.bay===bay));
 const units=[ships.cards.find(c=>c.instanceId===m[0]?.instanceId),...Array.from({length:2},(_,i)=>support.owned.find(u=>u.instanceId===su[i]?.instanceId))];
 const jobs=[m[0],su[0],su[1]];
 const title=n=>n?'Riparazione Supporto '+n:'Riparazione Madre';
 const caption=n=>!units[n]?'Postazione libera':n?(supportDefinition(units[n].supportId)?.name||units[n].supportId):name(units[n]);
 function go(n){setBay(n);setActions(false);}
 const travel=useWorkshopTravel(slot,2,go,exchange,setExchange);
 function arrow(n){
  const step=lane[n]-lane[slot];
  return <button className="bay-arrow" aria-label={title(n)} onClick={()=>travel.move(step)}>
   <svg aria-hidden="true" width="16" height="24" viewBox="0 0 16 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path transform={step<0?'translate(16 0) scale(-1 1)':undefined} d="M4 3L12 12 4 21"/>
   </svg>
  </button>;
 }
 const room=React.useRef(null);
 useEffect(()=>{room.current?.focus({preventScroll:true});},[slot]);
 function back(e){
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();if(!e.repeat)travel.move(e.key==='ArrowLeft'?-1:1);return;}
  if(e.key!=='Escape')return;e.preventDefault();e.stopPropagation();if(actions)setActions(false);else if(slot)travel.move(-lane[slot]);else onExit();
 }
 return <section ref={room} tabIndex={-1} className="machine-bay" aria-label={title(slot)} onKeyDown={back} data-bay={slot}>
  <div className="bay-stage" data-arrival={travel.arrival} data-dragging={travel.dragging} {...travel.events}>
   <div className="bay-track" ref={travel.track} style={{'--position':-lane[slot]*100+'%'}}>
    {units.map((unit,index)=><WorkshopBay key={index} index={index} phase={travel.target===index?travel.arrival:'ready'} unit={unit} selected={slot===index}
     label={title(index)+' · '+caption(index)} actions={actions} onTap={()=>setActions(!actions)}/>)}
   </div>
   <div className="bay-left">{slot===2?arrow(0):!slot?arrow(1):null}</div>
   <div className="bay-right">{slot===1?arrow(0):!slot?arrow(2):null}</div>
  </div>
  <div className="bay-caption" key={slot} aria-live="polite">
   <h2>{title(slot)}</h2><h3>{caption(slot)}</h3>
   {jobs[slot]&&<p role="timer">{duration(jobs[slot].readyAt-clock)}</p>}
  </div>
  {actions&&<div className="bay-dock" data-open="true"><div className="bay-actions"><p>{jobs[slot]?'Macchina in riparazione.':'Invia una macchina dalla valigetta.'}</p></div></div>}
 </section>;
}

'''+s[b:]
p.write_text(s)
for n in ('Kit40Machines.jsx','Kit40Machines.css','Kit40Repair.js','Kit44Trays.jsx'):shutil.copyfile(here/n,root/n)
# Stage-only: use the same physical GLB models and camera/lighting for every
# thumbnail, but keep the rendered image still until its size or model changes.
# The large selected machine retains its native animation. No global scene
# behavior changes for any caller not opting in.
p=root.parent/'Fleet3DModelSlot.jsx';s=p.read_text()
s=one(s,"detail=false,alive=true})","detail=false,alive=true,staticPreview=false,fitPreview=false,pauseMotion=false})")
s=one(s,"const ref=useRef(null),api=useRef(null),[ready,setReady]=useState(false);","const ref=useRef(null),api=useRef(null),[ready,setReady]=useState(false),pauseMotionRef=useRef(false);pauseMotionRef.current=pauseMotion;")
s=one(s,"if(!el)return;const entry=registerFleet3DSlot(el,{","if(!el)return;let renderedSize='';const paused=(staticPreview||fitPreview)?()=>{const size=el.clientWidth+'x'+el.clientHeight+'@'+(window.devicePixelRatio||1);const same=renderedSize===size;renderedSize=size;return same&&(staticPreview||pauseMotionRef.current)}:undefined;const entry=registerFleet3DSlot(el,{")
s=one(s,"fusionPartner,detail,onReady","fusionPartner,detail,staticPreview,fitPreview,paused,onReady")
s=one(s,"fusionPartner,detail,alive]);","fusionPartner,detail,alive,staticPreview,fitPreview]);")
p.write_text(s)
p=root.parent/'fleet3dSharedRenderer.js';s=p.read_text()
s=one(s,"detail=false,onReady,onError,paused}","detail=false,onReady,onError,paused,staticPreview=false,fitPreview=false}")
s=one(s,"reduced:window.matchMedia('(prefers-reduced-motion: reduce)').matches","reduced:staticPreview||window.matchMedia('(prefers-reduced-motion: reduce)').matches")
# Fit just the suitcase opt-in model preview to exact projected bounds.
s=one(s,"size,center,radius,pitchAngle,span:size.y","size,center,radius,pitchAngle,fitPreview,span:size.y")
s=one(s,'s.camera.right=span*ar/2;s.camera.updateProjectionMatrix();','s.camera.right=span*ar/2;\n   if(s.fitPreview){\n    s.camera.updateMatrixWorld(true);\n    const projected=new THREE.Box3(),corner=new THREE.Vector3(),min=s.bounds.min,max=s.bounds.max;\n    // s.bounds was computed at carrier height 0, before its final grounded/hover offset.\n    for(const x of [min.x,max.x])for(const y of [min.y,max.y])for(const z of [min.z,max.z])\n     projected.expandByPoint(corner.set(x,y+s.carrier.position.y,z).applyMatrix4(s.camera.matrixWorldInverse));\n    const fitSize=projected.getSize(new THREE.Vector3()),fitCenter=projected.getCenter(new THREE.Vector3());\n    // Generous enough for silhouettes and shadows, without changing proportions.\n    const fitSpan=Math.max(fitSize.y,fitSize.x/ar)*1.12;\n    if(Number.isFinite(fitSpan)&&fitSpan>0){\n     s.camera.left=fitCenter.x-fitSpan*ar/2;s.camera.right=fitCenter.x+fitSpan*ar/2;\n     s.camera.bottom=fitCenter.y-fitSpan*.52;s.camera.top=fitCenter.y+fitSpan*.48;\n    }\n   }\n   s.camera.updateProjectionMatrix();')
p.write_text(s)
print('R40: physical mother/support carousel, touch drop, draft repair choices, three native repair bays')
