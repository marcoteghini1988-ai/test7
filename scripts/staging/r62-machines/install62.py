#!/usr/bin/env python3
from pathlib import Path
import os,sys,shutil
if os.environ.get('ECLISSI_STAGE_ONLY')!='1':raise SystemExit('Stage only')
root=Path(sys.argv[1]).resolve();here=Path(__file__).parent.resolve();src=root/'src'
p=src/'main.tsx';s=p.read_text();anchor='if(stageAccess()&&!shopTrial&&!arenaTrial)migrateR40Repairs();'
if s.count(anchor)!=1 or 'seedAllOwnedMachines62' in s:raise RuntimeError('Run precisely after R61 native hangar migration')
s="import {seedAllOwnedMachines62} from './overhaul/stagingMachineOwnership62.js';\n"+s.replace(anchor,anchor+'\nif(stageAccess()&&!shopTrial&&!arenaTrial)seedAllOwnedMachines62();',1)
shutil.copyfile(here/'seed62.js',src/'overhaul'/'stagingMachineOwnership62.js');p.write_text(s)
print('R62 stage-only additive machine ownership: canonical Guardian, fixed preboss and Support editions, preserves real saves')
