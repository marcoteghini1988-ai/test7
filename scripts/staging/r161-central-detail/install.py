#!/usr/bin/env python3
"""Install complete native HD central artists, retaining original animation geometry and mechanics."""
from pathlib import Path
import sys,json,shutil,re
root=Path(sys.argv[1]);artifact=Path(sys.argv[2]);base=root/'campagna/centrali';dest=base/'r161-central-detail';dest.mkdir(parents=True,exist_ok=True)
generic=['ombra','metallo','ghiaccio','vento','fuoco','terra','gravita']
special=['acqua','luce']
for city in generic+special:
 path=artifact/'campagna/centrali/r158-native'/city
 roles=['crediti','energia'] if city in generic else ['mira','ennio']
 for role in roles:
  m=json.loads((path/f'motion-{role}.json').read_text())
  n=m['qa']['wholeCels'];assert n==696 if city=='luce' and role=='ennio' else n==682,(city,role,n)
  assert m['atlas']=={'tile':[480,576],'columns':8,'rows':4,'pageFrames':32},(city,role,m.get('atlas'))
  side=role if city in generic else ('crediti' if (role=='mira')==(city=='acqua') else 'energia')
  for page in range((n+31)//32): assert (path/'art'/f'{city}-{side}-{page}.webp').is_file(),(city,side,page)
  assert (path/'art'/f'portrait-{side}.webp').is_file(),(city,side)
 shutil.copytree(path,dest/city,dirs_exist_ok=True)
(dest/'manifest.json').write_text(json.dumps({'revision':'r161-native-detail','cities':generic},separators=(',',':'))+'\n')
p=base/'r134-crew.mjs';s=p.read_text()
def repl(a,b):
 global s
 assert s.count(a)==1,(a[:120],s.count(a))
 s=s.replace(a,b)
repl("const luceHDBase=new URL('../r158-luce-hd/',base);","const luceHDBase=new URL('../r161-central-detail/luce/',base);")
repl("const acquaBase=new URL('../r157-acqua-crew/',base);","const acquaBase=new URL('../r161-central-detail/acqua/',base);")
repl("const r158Base=new URL('../r158-native/',base);","const r158Base=new URL('../r161-central-detail/',base);")
repl(" const atlas=(waterHD||luceNativeHD||regionalHD)?{tile:[320,384],columns:8,rows:8,pageFrames:64}:{tile:[192,230],columns:meta.columns,rows:meta.rows,pageFrames:meta.pageFrames},[tw,th]=atlas.tile;",
     " const detailAtlas=motion?.atlas?.tile?.[0]===480&&motion.atlas.tile[1]===576&&motion.atlas.columns===8&&motion.atlas.rows===4&&motion.atlas.pageFrames===32?motion.atlas:null;\n const atlas=detailAtlas||(waterHD||luceNativeHD||regionalHD?{tile:[320,384],columns:8,rows:8,pageFrames:64}:{tile:[192,230],columns:meta.columns,rows:meta.rows,pageFrames:meta.pageFrames}),[tw,th]=atlas.tile;")
repl("layer.dataset.rig=rig;layer.setAttribute","layer.dataset.rig=rig;if(detailAtlas)layer.dataset.r161Detail='native-480x576';layer.setAttribute")
repl("while(pageCache.size>4){const old=[...pageCache.entries()].filter(([k,v])=>k!==key&&(v.ready||v.failed)).sort((a,b)=>a[1].used-b[1].used)[0];if(!old)break;pageCache.delete(old[0]);}","while(pageCache.size>4){const old=[...pageCache.entries()].filter(([k,v])=>k!==key&&(v.ready||v.failed)).sort((a,b)=>a[1].used-b[1].used)[0];if(!old)break;pageCache.delete(old[0]);if(detailAtlas&&!luceWarmPages.has(old[0]))old[1].img.src='';}")
# Current render pages have 32 frames (35.4 MB decoded, equivalent to old 31.5 MB giant page);
# prewarm threshold follows the actual active clip's local index. Cap decoded entries at four.
p.write_text(s)
mp=root/'asset-map.json';m=json.loads(mp.read_text());paths=m['paths']
for f in dest.rglob('*'):
 if f.is_file():paths[str(f.relative_to(root))]='image/webp' if f.suffix=='.webp' else 'application/json; charset=utf-8'
m['paths']=dict(sorted(paths.items()));mp.write_text(json.dumps(m,separators=(',',':'))+'\n')
print('Installed',len(list(dest.rglob('*.webp'))),'native sheets and portraits')
