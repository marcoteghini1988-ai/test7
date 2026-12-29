"""Exact Fulmine native contacts and established atlas keys must remain intact."""
from pathlib import Path
import json,shutil,sys
D=Path(sys.argv[1]);stage=Path(sys.argv[2])
old=json.loads((stage/'manifest.json').read_text());new=json.loads((D/'manifest.json').read_text())
for key in ['native','pageFrames','columns','clips','contactFrames']:
 assert new[key]==old[key],(key,new[key],old[key])
assert new['maxContact']<=1.0 and set(new['files'])==set(old['files'])
for p in D.glob('*.webp'):
 assert (stage/p.name).exists(),p.name
 shutil.copyfile(p,stage/p.name)
shutil.copyfile(D/'manifest.json',stage/'manifest.json')
print('Exact',len(new['clips']),'clips,',sum(new['clips'].values()),'frames,',new['contactFrames'],'verified contacts,',len(new['files']),'lossless paged atlases:',sum(new['files'].values()),'bytes')
