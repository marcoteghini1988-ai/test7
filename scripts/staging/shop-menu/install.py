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
f.write_text(s)
for file in ('StageShopChoice.jsx','StageShopChoice.css'):shutil.copyfile(Path(__file__).with_name(file),p/file)
