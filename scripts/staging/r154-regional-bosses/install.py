#!/usr/bin/env python3
"""Stage-only R153: native HD art for the seven official regional boss identities."""
import os,sys,json,hashlib,shutil,re
from pathlib import Path
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1'
D=Path(__file__).resolve().parent
root=Path(sys.argv[1] if len(sys.argv)>1 else 'dist-staging');assert root.name in ('dist-stage','dist-staging','candidate')
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
manifest=json.loads((D/'files.json').read_text())
ids=[2,3,6,7,11,14,19];city={'fuoco':2,'acqua':3,'ombra':6,'metallo':7,'ghiaccio':11,'vento':14,'terra':19}
assert sorted(x['id'] for x in manifest['figures'])==ids
assert set(manifest['files'])=={f'art/boss-{i}-{kind}.webp' for i in ids for kind in ('standing','portrait')}
for f,h in manifest['files'].items():assert sha(D/f)==h,('wrong art digest',f)
base=root/'campagna/arene-elementali'
old="portrait:p.boss==null?null:art+'world-overhaul/boss-'+p.boss+'-portrait.webp'};"
new="bossArt:p.boss==null?null:new URL('bosses-r153/boss-'+p.boss+'-standing.webp',import.meta.url).href,\n portrait:p.boss==null?null:new URL('bosses-r153/boss-'+p.boss+'-portrait.webp',import.meta.url).href};"
for name in ('profili.js','acqua-profili.js'):
 p=base/name;s=p.read_text()
 for key,id in city.items():assert re.search(r'\b'+key+r':\{boss:'+str(id)+r',',s),('boss ID drift',name,key)
 if name=='profili.js':assert 'gravita:{boss:null' in s
 if new not in s:assert s.count(old)==1,('profile anchor drift',name);s=s.replace(old,new)
 p.write_text(s);print(name,sha(p))
a="m.makeEncounter(figures,base,signal,{models:profile.models,airborne:profile.airborne,trim:profile.trim,ink:profile.ink})"
b="m.makeEncounter(figures,base,signal,{models:profile.models,airborne:profile.airborne,trim:profile.trim,ink:profile.ink,bossArt:profile.bossArt})"
c=".then(m=>{if(signal.aborted){m.dispose();return;}model=m;refresh();resize();});"
d=".then(m=>{if(signal.aborted){m.dispose();return;}model=m;if(profile.bossArt)figures.dataset.r153BossArt='native-official-'+profile.boss;refresh();resize();});"
for name in ('room.js','acqua-room.js'):
 p=base/name;s=p.read_text()
 for x,y in [(a,b),(c,d)]:
  if y not in s:assert s.count(x)==1,('room loader anchor drift',name,x);s=s.replace(x,y)
 p.write_text(s);print(name,sha(p))
mp=root/'asset-map.json';m=json.loads(mp.read_text())
for path,h in manifest['files'].items():
 stage='campagna/arene-elementali/bosses-r153/'+Path(path).name;dst=root/stage
 assert stage not in m['shared']
 dst.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(D/path,dst);assert sha(dst)==h;m['paths'][stage]='image/webp'
mp.write_text(json.dumps(m,separators=(',',':')))
print(json.dumps({'version':'R153 native official boss art','assetMap':sha(mp),'manifest':manifest},indent=2))
