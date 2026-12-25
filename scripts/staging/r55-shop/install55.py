#!/usr/bin/env python3
"""Stage-only: same approved Home counter/motion for all ten regional markets.
Preserves native inventory economy, pending transactions and prices."""
from pathlib import Path
import os,sys,shutil,re
assert os.getenv('ECLISSI_STAGE_ONLY')=='1','solo collaudo'
root=Path(sys.argv[1])/'src'/'overhaul'; here=Path(__file__).parent
cities={'fulmine','luce','acqua','ombra','metallo','ghiaccio','vento','fuoco','terra','gravita'}
assert {p.stem for p in (here/'panorami').glob('*.webp')}==cities
assets=root/'regional-bar-r55';assets.mkdir(exist_ok=True)
for p in (here/'panorami').glob('*.webp'):shutil.copy2(p,assets/p.name)
for n in ('RegionalUniform.mjs','RegionalShop.css'):shutil.copy2(here/n,root/n)
def one(s,a,b):
 assert s.count(a)==1,('R55 anchor',a[:130],s.count(a))
 return s.replace(a,b,1)
p=root/'ShopTrialRoom.jsx';s=p.read_text()
a="import {centers as barCenters} from './home-bar-r34/motion.mjs';"
s=one(s,a,a+"\nimport './RegionalShop.css';\nconst regionalShopArt=Object.fromEntries(Object.entries(import.meta.glob('./regional-bar-r55/*.webp',{eager:true,query:'?url',import:'default'})).map(([k,v])=>[k.split('/').pop().replace(/\\.webp$/,''),v]));")
s=one(s,'const bar=globalThis.__eclissiStageStorage===true&&!market&&!shopTrial;','const regionalBackdrop=market&&regionalShopArt[market.city];\n const bar=!!regionalBackdrop||globalThis.__eclissiStageStorage===true&&!market&&!shopTrial;')
s=one(s,'data-home-bar-r34={bar?true:undefined}','data-home-bar-r34={bar?true:undefined} data-regional-bar-r55={regionalBackdrop?market.city:undefined}')
s=one(s,'src={bar?homeBarBackdrop:(market?.panorama??shopBackdrop)}','src={bar?(regionalBackdrop||homeBarBackdrop):(market?.panorama??shopBackdrop)}')
s=one(s,'<HomeBarClerk stop={stations[position]} overlay={page} canTalk={()=>performance.now()>=ignore.current}/>','<HomeBarClerk stop={stations[position]} overlay={page} canTalk={()=>performance.now()>=ignore.current} regional={regionalBackdrop?{city:market.city,panorama:regionalBackdrop}:null}/>')
# Every ordinary visit begins at Mazzi; interrupted native purchases still resume.
s=one(s,'const [position,move]=useState(globalThis.__eclissiStageStorage===true&&!market&&!shopTrial&&!pending?0:stations.indexOf(station));','const [position,move]=useState(!pending&&(market&&regionalShopArt[market.city]||globalThis.__eclissiStageStorage===true&&!market&&!shopTrial)?0:stations.indexOf(station));')
# Fill only visible display stock with the actual local catalog at unlocked rarity.
# Repetitions are purely presentation and never modify the purchase pool.
a='const caseDecks=homeCases?Array.from({length:18},(_,i)=>display[i%display.length]).filter(Boolean):display;'
s=one(s,a,'const caseDecks=(homeCases||regionalBackdrop)?Array.from({length:18},(_,i)=>display[i%display.length]).filter(Boolean):display;')
m=re.search(r"const caseCards=homeCases\?homePool\.slice\(0,bar\?26:20\):market\?approvedOrdinaryPackPool\('Comune',market\)\.slice\(0,5\):oldFaces;",s)
assert m, 'R55 native regional singles stock anchor'
s=one(s,m.group(0),"const localDisplay=regionalBackdrop?[...new Set(SHIP_RARITIES.slice(0,rank(r)+1).flatMap(k=>approvedOrdinaryPackPool(k,market)))]:[];\n const caseCards=homeCases?homePool.slice(0,bar?26:20):regionalBackdrop?Array.from({length:26},(_,i)=>localDisplay[i%localDisplay.length]).filter(Boolean):market?approvedOrdinaryPackPool('Comune',market).slice(0,5):oldFaces;")
# Repeat visual stock with stable unique React keys only in the regional case;
# native purchase grids retain ID uniqueness and native availability.
s=one(s,'{caseCards.map(x=><Face key={x} id={x} eager/>)}','{caseCards.map((x,i)=><Face key={regionalBackdrop?x+\'-\'+i:x} id={x} eager/>)}')
assert 'transact(' in s and 'purchaseApprovedShopPack' in s
p.write_text(s)
p=root/'HomeBarClerk.jsx';s=p.read_text()
s=one(s,"import './HomeBarClerk.css';","import './HomeBarClerk.css';\nimport {paintRegionalUniform} from './RegionalUniform.mjs';")
s=one(s,'function HomeBarClerk({stop,overlay,canTalk})','function HomeBarClerk({stop,overlay,canTalk,regional=null})')
s=one(s,'paintClerk(canvas.current,hit.current,images,data,state);lastKey=key;','paintClerk(canvas.current,hit.current,images,data,state);if(regional&&state.visible)paintRegionalUniform(canvas.current,regional.city);lastKey=key;')
s=one(s,'aria-label="Lia, commessa dietro il bancone"','aria-label={regional?\'Commessa del mercato dietro il bancone\':\'Lia, commessa dietro il bancone\'}')
s=one(s,'<img className="home-bar-foreground-r34" src={foreground} aria-hidden="true" alt="" draggable="false"/>','<img className={\'home-bar-foreground-r34\'+(regional?\' regional-bar-mask-r55\':\'\')} src={regional?.panorama||foreground} style={regional?{maskImage:\'url(\'+foreground+\')\',WebkitMaskImage:\'url(\'+foreground+\')\'}:undefined} aria-hidden="true" alt="" draggable="false"/>')
s=one(s,'aria-label="Parla con Lia, la commessa"','aria-label={regional?\'Parla con la commessa\':\'Parla con Lia, la commessa\'}')
p.write_text(s)
print('R55: dieci panorami originali locali, geometria e commessa R51, stock visuale locale e acquisti nativi, solo collaudo.')
