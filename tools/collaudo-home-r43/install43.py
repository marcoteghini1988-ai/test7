#!/usr/bin/env python3
"""Stage-only R43 adjustments to the already approved R42 Home."""
import os,sys,shutil
from pathlib import Path
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1', 'R43 is trial-only'
root=Path(sys.argv[1])
candidate=root/'dist-staging/world2475/scripts/overhaul'
if not candidate.is_dir(): candidate=root/'world2475/scripts/overhaul'
p=candidate/'helios-home.bundle.js'; s=p.read_text()
def one(a,b):
 global s
 assert s.count(a)==1, ('R43 expected one R42 source anchor',a,s.count(a))
 s=s.replace(a,b,1)
one('groundR42.drawImage(patchR42.image,0,0,terrainR42.width,terrainR42.height);','''groundR42.drawImage(patchR42.image,0,0,terrainR42.width,terrainR42.height);
 try { const entryR43=await new Gi().loadAsync(new URL("./helios-valley-r43-library.webp",location.href).href);
 groundR42.drawImage(entryR43.image,0,0,terrainR42.width,terrainR42.height);
 entryR43.dispose(); } catch(errorR43) { console.warn("Home R43: conservata rifinitura biblioteca R42",errorR43); }''')
# The ground-plane anchor controls the complete 3D fountain and animated effect group.
one('var Tu=El(!0);Xv(Tu,.5,.522,.083,0);','var Tu=El(!0);Xv(Tu,.5,.466,.083,0);')
p.write_text(s)
shutil.copy2(Path(__file__).parent/'helios-valley-r43-library.webp',candidate/'helios-valley-r43-library.webp')
print('R43: biblioteca landing + fountain physical piazza centre. All other R42 areas unchanged.')
