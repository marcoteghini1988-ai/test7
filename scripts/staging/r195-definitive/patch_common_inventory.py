from pathlib import Path
p=Path(__file__).parent/'bundle-with-inventory.js'
s=p.read_text()
old='common:Object.fromEntries(a7.map(f=>[f.id,f.id==="fulmine"?l:f.id==="luce"?c:null]))'
new='common:Object.fromEntries(a7.map(f=>[f.id,R195PausedPreboss()?R195CommonInventoryCount(f.id,e,t,i,n):f.id==="fulmine"?l:f.id==="luce"?c:null]))'
assert s.count(old)==1
s=s.replace(old,new)
i=s.index('function KKe(')
s=s[:i]+"function R195CommonInventoryCount(id,storage,inventory,fulmine,luce){if(!R127CityUnlocked(id,vg(storage),inventory))return 0;if(id==='fulmine')return Math.max(0,3-WKe.slice(0,3).filter(k=>fulmine?.locks?.[k]==='comune').length);if(id==='luce')return Math.max(0,3-Object.values(luce||{}).filter(v=>v==='comune').length);const keys={acqua:'conchiglia.sblocco',ombra:'suggelli',metallo:'caveau',ghiaccio:'caveau',vento:'rosa',fuoco:'dischi',terra:'cassaforte',gravita:'cassaforte'};try{const phase=JSON.parse(storage.getItem('eclissi.collaudo.'+id+'.'+keys[id]+'.v1')||'[]');return Math.max(0,3-[0,2,3].filter(k=>Number(phase?.[k])>0).length)}catch{return 3}}"+s[i:]
(p.parent/'bundle-with-common.js').write_text(s)
