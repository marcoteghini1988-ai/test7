#!/usr/bin/env python3
"""Stage-only postbuild patch: use actual canonical models at selected rarities."""
import os,sys,re,json
from pathlib import Path
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1','solo collaudo'
root=Path(sys.argv[1]);p=root/'collaudo/officine/index.html';s=p.read_text()
def one(a,b):
 global s
 assert s.count(a)==1,(a[:120],s.count(a))
 s=s.replace(a,b,1)
# Pin the official public asset root already used for territory payloads.
m=re.search(r'<meta name="officina-collaudo-assets" content="([^"]+)">',s)
assert m and m[1].endswith('assets/officine-collaudo/'), 'territory asset root'
asset=m[1].removesuffix('officine-collaudo/')
# The validated payload was authored before release of Event Horizon; adapt
# the already approved machine in-memory, after validation. No trial lock jobs,
# feature flags, economy or inventory mutations.
one('Object.assign(CITY[k],payload);','''const r55Payload=k==='gravita'&&payload.machines?.mother?.locked?
  {...payload,machines:{...payload.machines,mother:{...payload.machines.mother,name:'Event Horizon',rarity:'Leggendaria',locked:false,art:R55_GRAVITY_ART.Leggendaria}}}:payload;
 Object.assign(CITY[k],r55Payload);''')
idx=s.index('const evolutionArt=')
art_end=s.index(';',idx)
old=s[idx:art_end+1];data=json.loads(old[len('const evolutionArt='):-1])
gravity={rarity:asset+'mother-machines/event-horizon/'+key+'-front.png' for rarity,key in [('Comune','common'),('Rara','rare'),('Epica','epic'),('Leggendaria','legendary')]}
data['mother']['L-GRAVITY']=gravity
one(old,'const R55_GRAVITY_ART='+json.dumps(gravity,separators=(',',':'),ensure_ascii=False)+';\nconst evolutionArt='+json.dumps(data,separators=(',',':'),ensure_ascii=False)+';')
# Do not display a historical original CITY bitmap in lieu of the chosen real edition.
one("fromArt:card.modelKey==='original'&&originalNative===from?card.art:fronts[from]","fromArt:fronts[from]")
one('function refreshWorkshopModel(side,cell,button,card){','''function r55WorkshopIdentity(side,card){
 const raw=card?.model||((card?.modelKey&&card.modelKey!=='original')?card.modelKey:evolutionDefault[id]?.[side==='mother'?0:1]);
 if(!raw)return null;
 const fronts=evolutionArt[side]?.[raw]||{};
 const rarity=(card?.from?(card.to&&card.art===card.toArt?card.to:card.from):card?.rarity)||Object.keys(fronts)[0];
 // A real selected copy is supplied by evolutionOptions; if no evolution
 // is possible, inspect the available copy of the exact native definition.
 let owned=null;
 if(!card?.from)try{
  const state=JSON.parse(localStorage.getItem(side==='mother'?'eclissi_ship_collection':'eclissi_support_collection_v1'));
  const rows=state?.[side==='mother'?'cards':'owned']||[], field=side==='mother'?'shipId':'supportId';
  const copies=rows.filter(c=>c[field]===raw&&fronts[c.rarita]);owned=copies.find(c=>c.rarita===rarity)||copies[0];
 }catch{}
 const actual=card?.from?rarity:owned?.rarita||rarity;
 const modelId=side==='support'?raw.replace(/^support-model-/,'').toUpperCase():raw;
 // Derived directly from fleet3dMobility.js (official silhouette; not city element).
 const airborne=(side==='mother'?['C02','C03','R01','R02','R04','E01','E02','L04','L-GRAVITY']:['N00','C03','E03']).includes(modelId);
 return {modelId,rarity:actual,art:fronts[actual]||null,airborne};
}
function refreshWorkshopModel(side,cell,button,card){''')
one(""" const image=button.querySelector('img');
 if(card?.art&&image.getAttribute('src')!==card.art){image.referrerPolicy='no-referrer';image.src=card.art;}
 if(!card?.art&&image.getAttribute('src'))image.removeAttribute('src');""",""" const image=button.querySelector('img'),model=r55WorkshopIdentity(side,card);
 const art=model?.art||card?.art||null;
 if(art&&image.getAttribute('src')!==art){image.referrerPolicy='no-referrer';image.src=art;}
 if(!art&&image.getAttribute('src'))image.removeAttribute('src');
 if(model?.modelId&&model.rarity&&!card?.locked){
  button.dataset.r55Kind=side;button.dataset.r55ModelId=model.modelId;button.dataset.r55Rarity=model.rarity;
  button.dataset.r55Mobility=model.airborne?'airborne':'grounded';
  const mode=model.airborne?'hover':'feet';
  if(cell.dataset.dockMode!==mode){
   cell.dataset.dockMode=mode;
   const fixture=cell.querySelector('.physical-fixture');
   const f=OFFICINA_MOUNTS.fixtures[model.airborne?'magnete':'ganasce'];
   if(fixture&&f?.uri)fixture.src=f.uri;
  }
 }else{delete button.dataset.r55Kind;delete button.dataset.r55ModelId;delete button.dataset.r55Rarity;delete button.dataset.r55Mobility;}""")
# Re-use the exact GLB pipeline as battle/Hangar, align its real floor point
# to the hand-authored local platform independently of model silhouette.
css="""<style id="r55-workshop-native-models">
#inside .bay-cell[data-dock-mode] .bay-machine[data-r55-model-id][data-empty=false]:is([data-r55-state=loading],[data-r55-state=ready],[data-r55-state=error]){
 top:var(--fixture-y)!important;transform:translate(-50%,-91%)!important;
 aspect-ratio:1.32!important;height:auto!important;width:clamp(20%,var(--machine-w),52%)!important
}
#inside .bay-machine .r55-machine-native{position:absolute;inset:0;display:block;pointer-events:none;z-index:1;transform:translateY(var(--r55-ground-shift,0%))}
#inside .bay-machine .r55-machine-native canvas{width:100%;height:100%;display:block}
#inside:not([data-reveal-working]) .bay-machine:is([data-r55-state=loading],[data-r55-state=ready])>img{visibility:hidden!important}
#inside[data-reveal-working] .bay-machine .r55-machine-native{visibility:hidden}
#inside .bay-machine[data-r55-state=error] .r55-machine-native{display:none}
#inside .bay-machine .r55-sprite-native{transform:translateY(-9%)}
#inside .bay-machine .r55-sprite-native img{display:block;width:100%;height:100%;object-fit:contain;object-position:center bottom;pointer-events:none;animation:none!important}
#inside .r55-sprite-native[data-model-mobility=airborne] img{animation:r55-sprite-hover 4.6s ease-in-out infinite!important}
@keyframes r55-sprite-hover{0%,100%{transform:translateY(-13%)}50%{transform:translateY(-16%)}}
@media (prefers-reduced-motion:reduce){#inside .r55-sprite-native[data-model-mobility=airborne] img{animation:none!important;transform:translateY(-13%)}}
#inside .bay-cell:has(.bay-machine[data-r55-state=ready][data-r55-presentation=glb]) .physical-shadow{opacity:0!important}
#inside .bay-cell[data-dock-mode=feet] .bay-machine[data-r55-model-id] img{animation:none}
</style><script type="module" src="./official-workshop-r55.js"></script>"""
assert s.count('</body>')==1
s=s.replace('</body>',css+'</body>',1)
p.write_text(s)
print('Officine R55: approved GLB module, current rarity, actual airborne or feet, Event Horizon available.')
