#!/usr/bin/env python3
from pathlib import Path
import sys, os
assert os.getenv('ECLISSI_STAGE_ONLY')=='1','solo collaudo'
base=Path(sys.argv[1]);here=Path(__file__).parent
# The CSS is appended only after stage build. The official home is not modified.
files=[p for p in (base/'assets').glob('index-*.css') if '.r8-monitor-device' in p.read_text()]
assert len(files)==1,files
p=files[0];s=p.read_text();assert 'R28 collaudo: the display' not in s
p.write_text(s+'\n'+(here/'monitor-front.css').read_text()+'\n')
print('R28: front-facing 16:10 monitor, symmetric frame and rectangular glass; native mission actions unchanged')
