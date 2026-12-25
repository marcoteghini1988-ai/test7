#!/usr/bin/env python3
"""Stage-only R47: refine the arena entry lane over approved R42/R43 Home."""
import os,sys,shutil
from pathlib import Path
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1', 'R47 is trial-only'
root=Path(sys.argv[1])
candidate=root/'dist-staging/world2475/scripts/overhaul'
if not candidate.is_dir(): candidate=root/'world2475/scripts/overhaul'
p=candidate/'helios-home.bundle.js'; s=p.read_text()
anchor='groundR42.drawImage(patchR42.image,0,0,terrainR42.width,terrainR42.height);'
assert s.count(anchor)==1,'Expected approved R42 compositor'
assert 'var Tu=El(!0);Xv(Tu,.5,.466,.083,0);' in s,'Expected R43 plaza placement'
s=s.replace(anchor,anchor+'''
 try { const arenaR47=await new Gi().loadAsync(new URL("./helios-valley-r47-arena.webp",location.href).href);
 groundR42.drawImage(arenaR47.image,0,0,terrainR42.width,terrainR42.height);
 arenaR47.dispose(); } catch(errorR47) { console.warn("Home R47: conservato il viale R42",errorR47); }''',1)
p.write_text(s)
shutil.copy2(Path(__file__).parent/'helios-valley-r47-arena.webp',candidate/'helios-valley-r47-arena.webp')
print('R47: viale Arena raccordato alla soglia, Home R43 intatta.')
