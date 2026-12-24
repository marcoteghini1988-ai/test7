#!/usr/bin/env python3
"""Stage-only replacement of the Home workers. Regional NPCs stay untouched."""
from pathlib import Path
import os,sys,shutil
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1','solo collaudo'
root=Path(sys.argv[1])/'src/overhaul';here=Path(__file__).parent
dest=root/'npc-native-shop';dest.mkdir(exist_ok=True)
for f in ['NativeShopClerk.jsx','nativeClerkScene.mjs','nativeClerk.css','clip-meta.json','ritratto.webp','commessa-ferma.webp','carta.webp','pacchetto.webp']:
 shutil.copy2(here/f,dest/f)
# Split source assets are assembled before Vite compile; an exact SHA protects delivery.
parts=sorted(here.glob('commessa.glb.part[0-9][0-9]'))
if parts:
 import hashlib
 data=b''.join(p.read_bytes() for p in parts)
 assert hashlib.sha256(data).hexdigest()==(here/'commessa.sha256').read_text().strip()
 (dest/'commessa.glb').write_bytes(data)
else:shutil.copy2(here/'commessa.glb',dest/'commessa.glb')
staff=root/'marketStaff.jsx';s=staff.read_text()
a="import {MotionPicture,actorArt} from './npcMotion.jsx';"
assert s.count(a)==1
s=s.replace(a,a+"\nimport NativeShopClerk from './npc-native-shop/NativeShopClerk.jsx';")
a='if(globalThis.__eclissiStageStorage!==true||overlay)return null;'
assert s.count(a)==1
s=s.replace(a,"if(globalThis.__eclissiStageStorage!==true)return null;\n if(!market)return <NativeShopClerk stop={stop} overlay={overlay} canTalk={canTalk}/>;\n if(overlay)return null;")
staff.write_text(s)
guide=root/'StageHomeGuide.jsx';g=guide.read_text()
a="shop:{name:'Neri',role:'Venditore'"
assert g.count(a)==1,'Guida Home Shop non univoca';g=g.replace(a,"shop:{name:'Vera',role:'Commessa'",1)
# Other Home stage installers may change the pose declarations, but the
# first-entry dialogue still uses the shared native shop resident portrait.
# Update only the actual portrait fallback in that bubble.
a="activeShopStaff?.portrait?.url||poseB||poseA"
b="activeShopStaff?.portrait?.url||(room==='shop'?new URL('./npc-native-shop/ritratto.webp',import.meta.url).href:poseB||poseA)"
if g.count(a)==1:g=g.replace(a,b,1)
else:
 a="src={poseB||poseA}"
 b="src={room==='shop'?new URL('./npc-native-shop/ritratto.webp',import.meta.url).href:poseB||poseA}"
 assert g.count(a)==1,'Ritratto del dialogo Shop non univoco'
 g=g.replace(a,b,1)
guide.write_text(g)
print('R24: one native Home clerk; matching first-visit guide, props registered to real ledges; regional staff unchanged')
