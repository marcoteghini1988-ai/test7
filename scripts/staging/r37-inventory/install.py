#!/usr/bin/env python3
"""Stage-only R37 portable physical Dotazione. Native state/actions remain the source of truth."""
import os,sys,shutil
from pathlib import Path
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1','stage only'
root=Path(sys.argv[1])/'src'
home=root/'overhaul/ApprovedVillageHome.jsx'
hud=root/'overhaul/HomePilotMark.jsx'
panel=root/'overhaul/VillagePanels.jsx'
resources=root/'overhaul/CampagnaCollaudo.jsx'
cards=root/'FleetCollectionWorkshop.jsx'
crypt=root/'overhaul/CryptLab.jsx'
src=Path(__file__).parent
def one(s,old,new,path):
    assert s.count(old)==1,(str(path),old[:150],s.count(old))
    return s.replace(old,new,1)
patch={}
s=home.read_text()
a=s.index('function ZainoHome(')
b=s.index('export default function ApprovedVillageHome',a)
s="import {Kit37Case,Kit37Overlay,KIT37_CLOSE_MS} from './Kit37.jsx';\n"+s[:a]+"""function ZainoHome({playerLevel,risorse,locale}){
 const t=hangarText(locale),kit=homeText(locale).kit;
 const [vista,setVista]=useState('assetto');
 return <Kit37Case title={kit} view={vista} onView={setVista} loadout={t.loadout} resources={t.resources}
  assetto={<ApprovedAssettoPanel portable locale={locale} playerLevel={playerLevel}/>} risorse={risorse}/>;
}
"""+s[b:]
s=one(s," const [kit,setKit]=useState(false);"," const [kit,setKit]=useState(false),[kitClosing,setKitClosing]=useState(false);\n const kitCloseTimer=useRef(0),kitClosingRef=useRef(false);",home)
a=s.index(' function toggleKit(){')
b=s.index(' const repair=view.village.repairs;',a)
assert "setKit(old=>!old)" in s[a:b] and "setKit(false)" in s[a:b]
s=s[:a]+""" function closeKit(){
  if(kitClosingRef.current)return;
  kitClosingRef.current=true;
  const finish=()=>{setKit(false);setKitClosing(false);kitClosingRef.current=false;kitCloseTimer.current=0;};
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return}
  setKitClosing(true);
  kitCloseTimer.current=window.setTimeout(finish,KIT37_CLOSE_MS);
 }
 function toggleKit(){
  if(panel==='assetto'){close();return;}
  if(kit){closeKit();return;}
  kitTrigger.current=document.querySelector('.helios-thread .collaudo2040-zaino');
  setKitClosing(false);kitClosingRef.current=false;setKit(true);
 }
 useEffect(()=>()=>clearTimeout(kitCloseTimer.current),[]);
 useEffect(()=>{
  if(!kit)return;
  const button=kitTrigger.current;
  const escape=e=>{if(e.key==='Escape'&&!e.defaultPrevented)closeKit();};
  window.addEventListener('keydown',escape);
  return ()=>{window.removeEventListener('keydown',escape);button?.focus({preventScroll:true});};
 },[kit]);
"""+s[b:]
a=s.index('  {kit&&<div className="thread-interior thread-kit">')
b=s.index('\n </section>;',a)
assert 'ZainoHome' in s[a:b] and 'setKit(false)' in s[a:b]
s=s[:a]+"""  {kit&&<Kit37Overlay title={hud.kit} closeLabel={words.close} locale={words.lang} closing={kitClosing} onClose={closeKit}>
   <ZainoHome locale={locale} playerLevel={effectiveLevel} risorse={collaudo.risorse}/>
  </Kit37Overlay>}
"""+s[b:]
# Do not hide or reset the Crypt during a portable inventory overlay.
assert s.count('hidden={kit||collaudo.active||citySuspended}')==2
s=s.replace('hidden={kit||collaudo.active||citySuspended}','hidden={!!collaudo.active||citySuspended} suspended={kit}')
patch[home]=s
s=crypt.read_text()
s=one(s,'export function CryptRoom({frame,words,noScene,inside,hidden,enter,close,cityPath,stations,action,reset,controls,onSettled}){','export function CryptRoom({frame,words,noScene,inside,hidden,suspended=false,enter,close,cityPath,stations,action,reset,controls,onSettled}){',crypt)
s=one(s,"if(!hidden&&e.key==='Escape')","if(!hidden&&!suspended&&e.key==='Escape')",crypt)
s=one(s,'},[inside,focus,hidden,close]);','},[inside,focus,hidden,suspended,close]);',crypt)
s=one(s,'aria-busy={!shown} inert={!shown}','aria-busy={!shown} inert={!shown||suspended}',crypt)
assert s.count('inert={inside}')==2
s=s.replace('inert={inside}','inert={inside||suspended}')
patch[crypt]=s
s=hud.read_text()
a=s.index('<g id="filo-dotazione"')
b=s.index('\n</g>\n   <g transform="translate(285 27)"',a)
assert '<g transform="translate(8.1 -1)' in s[a:b]
s="import kit37Closed from './kit37/case-closed.webp';\n"+s[:a]+"""<g id="filo-dotazione">
 <image href={kit37Closed} x="-20" y="-15" width="40" height="31" preserveAspectRatio="xMidYMid meet"/>
</g>"""+s[b:]
patch[hud]=s
s=panel.read_text()
a=s.index('export function ApprovedAssettoPanel(')
b=s.index('// Physical order is support 1, Mother, support 2.',a)
block=s[a:b]
block=one(block,"export function ApprovedAssettoPanel({playerLevel=1,locale='it'}){","export function ApprovedAssettoPanel({playerLevel=1,locale='it',portable=false}){",panel)
block=one(block,' return <section aria-label={t.loadout}>\n  <div className="bay-pack">',' const mothers=<div className="bay-pack">',panel)
block=one(block,'  </div>\n  {active&&<FleetCollectionWorkshop key={active.instanceId} approvedCampaign approvedMotherId={active.shipId}/>}\n </section>;',"""  </div>;
 const renderDeck=tab=>active&&<FleetCollectionWorkshop key={active.instanceId+(portable?':'+tab:'')} approvedCampaign approvedMotherId={active.shipId} initialTab={tab} portable={portable}/>;
 const renderUpgrade=track=><VillageUpgradeControl track={track} locale={locale} playerLevel={playerLevel}/>;
 if(portable)return <Kit37Assetto view={view} inventory={inventory} ships={ships} ids={ids} active={active} name={name} status={status} t={t}
  mothers={mothers} setSelected={setSelected} renderDeck={renderDeck} renderUpgrade={renderUpgrade} onChanged={changed} repairCap={APPROVED_REPAIR_UNIT_CAP} closeLabel={arenaText(locale).close}/>;
 return <section aria-label={t.loadout}>{mothers}{renderDeck('generic')}</section>;""",panel)
patch[panel]="import {Kit37Assetto} from './Kit37.jsx';\n"+s[:a]+block+s[b:]
s=resources.read_text()
a=s.index('function RisorseCollaudo({ready,pending,official,globals,inVoltera}){')
r=s.index(' return <section className="collaudo2040-risorse"',a)
b=s.index('\nexport function useCampagnaCollaudo',r)
old=s[r:b]
assert "['Materiali da costruzione',amount(globals?.buildingMaterials)]" in old and "['Minerale',amount(globals?.minerals)]" in old
assert "w.marketCredits" in old and "w.energy" in old
patch[resources]="import {Kit37Resources} from './Kit37.jsx';\n"+s[:r]+""" return <Kit37Resources ready={ready} pending={pending} wallets={wallets} general={[
   ['credits','Crediti normali',inVoltera?(voltera?number(voltera.normal)+' / '+number(voltera.normalCapacity):'—'):amount(globals?.credits)],
   ['prisms','Prismi',inVoltera?(voltera?(voltera.unlimitedPrisms?'∞':number(voltera.prisms)):'—'):amount(globals?.prisms)],
   ['repair','Riparazioni',number(globals?.repair?.units)+' / '+number(globals?.repairCap)]
 ]}/>;
}

"""+s[b:]
s=cards.read_text()
s=one(s,"export default function FleetCollectionWorkshop({initialTab='generic',approvedCampaign=false,approvedMotherId=null}){","export default function FleetCollectionWorkshop({initialTab='generic',approvedCampaign=false,approvedMotherId=null,portable=false}){",cards)
s=one(s,"return <div key={c.id} style={box}>","return <div key={c.id} className={portable?'kit37-card':undefined} style={box}>",cards)
s=one(s,"<div key={c.id} style={box}>\n     <FleetCardArt","<div key={c.id} className={portable?'kit37-card':undefined} style={box}>\n     <FleetCardArt",cards)
s=one(s,"return <div style={{...box,display:'flex',flexDirection:'column',gap:'9px',minHeight:'310px',fontSize:'12px'}}>","return <div className={portable?'kit37-card-workshop':undefined} style={{...box,display:'flex',flexDirection:'column',gap:'9px',minHeight:'310px',fontSize:'12px'}}>",cards)
# Keep all native callbacks/disabled constraints, restyle just these known native buttons inside the portable drawer.
s=s.replace('<button style={btn}',"<button className={portable?'jade-key kit37-native-action':undefined} style={btn}")
s=s.replace('<button key={id} style={{...btn,',"<button key={id} className={portable?'jade-key kit37-native-action':undefined} style={{...btn,")
s=s.replace('<button type="button" key={slot} style={btn}',"<button type=\"button\" key={slot} className={portable?'jade-key kit37-native-action':undefined} style={btn}")
patch[cards]=s
for path,text in patch.items():path.write_text(text)
overhaul=root/'overhaul'
for p in ('Kit37.jsx','Kit37.css'):shutil.copyfile(src/p,overhaul/p)
art=overhaul/'kit37';art.mkdir(exist_ok=True)
for p in ('case-closed.webp','case-assetto.webp','case-risorse.webp'):shutil.copyfile(src/p,art/p)
print('R37: portable Dotazione HUD and opener, native Assetto and resources ledger, drawer controls; stage only.')
