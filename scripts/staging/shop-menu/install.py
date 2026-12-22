#!/usr/bin/env python3
"""Stage-only, shared between the Home shop and regional shops."""
from pathlib import Path
import os,sys,shutil
if os.getenv('STAGE_NATIVE_UNLOCKS')!='1':raise SystemExit('Solo collaudo.')
p=Path(sys.argv[1])/'src'/'overhaul'
def replace(s,a,b):
 if s.count(a)!=1:raise SystemExit('Shop Choice: '+str(s.count(a))+' '+a[:120])
 return s.replace(a,b)
f=p/'ShopTrialRoom.jsx'
s=f.read_text()
s=replace(s,"import './ShopTrialRoom.css';","import './ShopTrialRoom.css';\nimport {StageShopChoice} from './StageShopChoice.jsx';")
s=replace(s,''' const raritySelect=<select aria-label={w.shop} value={rarity} onChange={e=>{filter(e.target.value);select([]);search('')}}>{allowed.map(k=><option value={k} key={k}>{label(k)}</option>)}</select>;''',''' const raritySelect=<StageShopChoice label="Rarità" value={rarity}
  options={allowed.map(k=>({value:k,label:label(k)}))} onChange={k=>{filter(k);select([]);search('')}}/>;''')
s=replace(s,'''<select value={slot} aria-label={t.slot} onChange={e=>{target(+e.target.value);ask(false)}}>{Array.from({length:view.deckSlots},(_,i)=><option key={i} value={i}>{t.slot} {i+1}</option>)}</select>''','''<StageShopChoice label={t.slot} value={slot}
    options={Array.from({length:view.deckSlots},(_,i)=>({value:i,label:t.slot+' '+(i+1)}))} onChange={i=>{target(i);ask(false)}}/>''')
s=replace(s," const layer=base?cardTextSvgContents(id,lang,uid):'';",""" // Some older fronts already contain text but retain a legacy engraving flag.
 // Keep the existing front visible if that engraving has no catalog metadata.
 let layer='';
 if(base)try{layer=cardTextSvgContents(id,lang,uid);}catch(error){
  if(!(error instanceof TypeError))throw error;
 }""")
s=replace(s,'{base&&<svg className=', '{base&&layer&&<svg className=') if '{base&&<svg className=' in s else replace(s,'{base&&<svg viewBox=', '{base&&layer&&<svg viewBox=')
# Fill the approved Home cases only. These are display stock, never new products.
s=replace(s," const display=approvedShopDecks(market).filter(d=>d.rarityCap===r);", """ const display=approvedShopDecks(market).filter(d=>d.rarityCap===r);
 const homeCases=!market&&!shopTrial;
 const caseDecks=homeCases?Array.from({length:18},(_,i)=>display[i%display.length]).filter(Boolean):display;
 const oldFaces=['energy-ionic','counter-d01-c','energy-void','energy-mineral','energy-cryogenic'];
 const purchasable=homeCases?SHIP_RARITIES.slice(0,rank(r)+1).flatMap(k=>approvedOrdinaryPackPool(k)):[];
 const eligible=new Set(purchasable);
 const homePool=[...new Set([...oldFaces.filter(id=>eligible.has(id)),...purchasable])];
 const caseCards=homeCases?homePool.slice(0,20):market?approvedOrdinaryPackPool('Comune',market).slice(0,5):oldFaces;""")
s=replace(s,'''<span className="glass-stock">{display.map(d=><span className="deck-spine" key={d.id}><Face id={d.cards[0]} eager/></span>)}</span>''','''<span className="glass-stock">{caseDecks.map((d,i)=><span className="deck-spine" key={d.id+'-'+i}><Face id={d.cards[0]} eager/></span>)}</span>''')
s=replace(s,'''<span className="glass-stock">{(market?approvedOrdinaryPackPool('Comune',market).slice(0,5):['energy-ionic','counter-d01-c','energy-void','energy-mineral','energy-cryogenic']).map(x=><Face key={x} id={x} eager/>)}</span>''','''<span className="glass-stock">{caseCards.map(x=><Face key={x} id={x} eager/>)}</span>''')
f.write_text(s)
for file in ('StageShopChoice.jsx','StageShopChoice.css'):shutil.copyfile(Path(__file__).with_name(file),p/file)
