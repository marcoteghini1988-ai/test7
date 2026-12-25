#!/usr/bin/env python3
"""Stage-only Home terrain detailing; leave the original and official build intact."""
import os,sys,shutil
from pathlib import Path
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1', 'R42 is trial-only'
root=Path(sys.argv[1])
candidate=root/'dist-staging/world2475/scripts/overhaul'
# Allow the stage output directory itself as the argument.
if not candidate.is_dir(): candidate=root/'world2475/scripts/overhaul'
p=candidate/'helios-home.bundle.js'
s=p.read_text()
needle='var Ll=await new Gi().loadAsync(new URL("./helios-valley.webp",location.href).href);'
assert s.count(needle)==1, 'R42 must only target the approved Home scene'
modifier='''try {
 const patchR42=await new Gi().loadAsync(new URL("./helios-valley-r42-patch.webp",location.href).href);
 const terrainR42=document.createElement("canvas");
 terrainR42.width=Ll.image.width;terrainR42.height=Ll.image.height;
 const groundR42=terrainR42.getContext("2d",{alpha:false});
 groundR42.drawImage(Ll.image,0,0);
 groundR42.drawImage(patchR42.image,0,0,terrainR42.width,terrainR42.height);
 Ll.image=terrainR42;Ll.needsUpdate=true;patchR42.dispose();
} catch(errorR42) {console.warn("Home R42: ripristino terreno base",errorR42);}
'''
p.write_text(s.replace(needle,needle+modifier,1))
shutil.copy2(Path(__file__).parent/'helios-valley-r42-patch.webp',candidate/'helios-valley-r42-patch.webp')
print('R42: 6 accessi Home, texture locale applicata, architettura e interazioni originali.')
