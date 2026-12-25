#!/usr/bin/env python3
"""Stage-only R52 Home: repair physical path joins, move the animated fountain to marked spot."""
from pathlib import Path
import os,sys,shutil
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1', 'R52 is trial-only'
root=Path(sys.argv[1])
candidate=root/'dist-staging/world2475/scripts/overhaul'
if not candidate.is_dir(): candidate=root/'world2475/scripts/overhaul'
p=candidate/'helios-home.bundle.js'; s=p.read_text()
def one(a,b):
 global s
 assert s.count(a)==1, ('R52 expected one source anchor',a,s.count(a))
 s=s.replace(a,b,1)
one('groundR42.drawImage(entryR43.image,0,0,terrainR42.width,terrainR42.height);','''groundR42.drawImage(entryR43.image,0,0,terrainR42.width,terrainR42.height);
 try { const libraryR52=await new Gi().loadAsync(new URL("./helios-valley-r52-library.png",location.href).href);
 groundR42.drawImage(libraryR52.image,300/941*terrainR42.width,360/1672*terrainR42.height,260/941*terrainR42.width,190/1672*terrainR42.height);
 libraryR52.dispose(); } catch(errorR52) { console.warn("Home R52: conservata rifinitura precedente",errorR52); }''')
one('var Tu=El(!0);Xv(Tu,.5,.466,.083,0);','var Tu=El(!0);Xv(Tu,.503,.482,.083,0);')
p.write_text(s)
q=candidate/'helios-home.html'; h=q.read_text()
anchor='<main><canvas id="view"'
assert h.count(anchor)==1
# The new R47 ground already has the correct continuous arena landing. The obsolete
# arena-piede pseudo-element laid a second, incompatible old surface across it.
# Keep the separate rocky foreground and the building relief/hit mask.
h=h.replace(anchor,'<style id="eclissi-r52-arena-ground">main button:has(>img[data-plot="arena"])::before{display:none!important}</style>\n'+anchor,1)
q.write_text(h)
shutil.copy2(Path(__file__).parent/'helios-valley-r52-library.png',candidate/'helios-valley-r52-library.png')
print('R52 Home: accesso Biblioteca ritoccato; viale Arena nativo senza doppio piede; fontana animata allineata al segno X.')
