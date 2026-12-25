#!/usr/bin/env python3
"""Stage-only: independent native equipment and inventory suitcase HUD entries."""
from pathlib import Path
import os,sys
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1'
root=Path(sys.argv[1])/'src'/'overhaul'
def one(s,a,b):
    assert s.count(a)==1,(a[:120],s.count(a))
    return s.replace(a,b,1)
p=root/'ApprovedVillageHome.jsx';s=p.read_text()
s="import {Inventory53Case} from './Inventory53Case.jsx';\n"+s
s=one(s," const [kit,setKit]=useState(false),[kitClosing,setKitClosing]=useState(false);"," const [kit,setKit]=useState(false),[kitClosing,setKitClosing]=useState(false),[kitKind,setKitKind]=useState('assetto');")
s=one(s," function toggleKit(){\n  if(panel==='assetto'){close();return;}\n  if(kit){closeKit();return;}\n  kitTrigger.current=document.querySelector('.helios-thread .collaudo2040-zaino');\n  setKitClosing(false);kitClosingRef.current=false;setKit(true);\n }"," function toggleKit(kind='assetto'){\n  if(kit){closeKit();return;}\n  if(kind==='assetto'&&panel==='assetto'){close();return;}\n  kitTrigger.current=document.querySelector(kind==='inventario'?'.helios-thread .kit53-inventory-trigger':'.helios-thread .collaudo2040-zaino');\n  setKitKind(kind);setKitClosing(false);kitClosingRef.current=false;setKit(true);\n }")
s=one(s,'onKit={toggleKit} onSettings={onOpenSettings}',"onKit={()=>toggleKit('assetto')} onInventory={()=>toggleKit('inventario')} onSettings={onOpenSettings}")
s=one(s,'''  {kit&&<Kit37Overlay title={hud.kit} closeLabel={words.close} locale={words.lang} closing={kitClosing} onClose={closeKit}>
   <ZainoHome locale={locale} playerLevel={effectiveLevel} risorse={collaudo.risorse}/>
  </Kit37Overlay>}''','''  {kit&&<Kit37Overlay key={kitKind} title={kitKind==='inventario'?hud.inventory:hud.kit} originId={kitKind==='inventario'?'filo-inventario':'filo-dotazione'} kind={kitKind} closeLabel={words.close} locale={words.lang} closing={kitClosing} onClose={closeKit}>
   {kitKind==='inventario'?<Inventory53Case title={hud.inventory} locale={locale} risorse={collaudo.risorse} inventory={inventory}/>:<ZainoHome locale={locale} playerLevel={effectiveLevel} risorse={collaudo.risorse}/>}
  </Kit37Overlay>}''')
p.write_text(s)
p=root/'HomePilotMark.jsx';s=p.read_text()
s=one(s,"const strings={","const inventoryNames={it:'Inventario',en:'Inventory',de:'Inventar',fr:'Inventaire',es:'Inventario',zh:'物品'};\nconst loadoutNames={it:'Assetto',en:'Loadout',de:'Ausrüstung',fr:'Équipement',es:'Equipo',zh:'装备'};\nconst strings={")
s=one(s," return {kit,settings,open,close,map,campaign,archive};"," return {kit:loadoutNames[locale]||loadoutNames.it,inventory:inventoryNames[locale]||inventoryNames.it,settings,open,close,map,campaign,archive};")
s=one(s,'onClick,onKit,onSettings,text','onClick,onKit,onInventory,onSettings,text')
a=s.index('   <g transform="translate(285 27)"');b=s.index('   <g transform="translate(355 27)"',a)
assert 'repair.units' in s[a:b]
s=s[:a]+'''   <g transform="translate(290 27)" filter="url(#filo-shadow)">
    <g id="filo-inventario">
     <image href={kit37Closed} x="-20" y="-15" width="40" height="31" preserveAspectRatio="xMidYMid meet" style={{filter:'hue-rotate(135deg) saturate(.95)'}}/>
     <path d="M0-5 5-1 0 5-5-1Z" fill="#6fc5bc" stroke="#f1d49a" strokeWidth=".8"/>
     <path d="M0-5 0 5M-5-1h10" stroke="#d3fff2" strokeWidth=".45" opacity=".8"/>
    </g>
   </g>
'''+s[b:]
s=one(s,'textLength={units.length>11?55:undefined} lengthAdjust="spacingAndGlyphs">{units.toUpperCase()}','textLength={text.inventory.length>11?55:undefined} lengthAdjust="spacingAndGlyphs">{text.inventory.toUpperCase()}')
s=one(s,'<span className="thread-repairs" role="img" title={repairLabel} aria-label={repairLabel}/>','<button type="button" className="thread-repairs kit53-inventory-trigger" title={text.inventory} aria-label={text.inventory} aria-haspopup="dialog" onClick={onInventory}/>')
p.write_text(s)
p=root/'HomeMapPull.css';s=p.read_text();s+="\n.helios-thread .kit53-inventory-trigger{cursor:pointer}\n";p.write_text(s)
p=root/'Kit37.jsx';s=p.read_text()
s=one(s,"function Kit37Overlay({title,closeLabel,closing,onClose,locale,children})","function Kit37Overlay({title,closeLabel,closing,onClose,locale,children,originId='filo-dotazione',kind='assetto'})")
s=one(s,"document.getElementById('filo-dotazione')||document.querySelector('.collaudo2040-zaino')","document.getElementById(originId)||document.querySelector(kind==='inventario'?'.kit53-inventory-trigger':'.collaudo2040-zaino')")
s=one(s,'data-active={active}>','data-active={active} data-case-kind={kind}>')
p.write_text(s)
p=root/'Kit37.css';s=p.read_text();s+="\n.kit37-overlay[data-case-kind=inventario] .kit37-closed{filter:hue-rotate(135deg) saturate(.95)}\n.approved-village-home:has(.kit37-overlay[data-case-kind=inventario]) #filo-dotazione{opacity:1}\n.approved-village-home:has(.kit37-overlay[data-case-kind=inventario]) #filo-inventario{opacity:0}\n";p.write_text(s)
print('R53: two distinct HUD entry points, independent physical case, animation originates at selected case; no resource balance changes')
