#!/usr/bin/env python3
"""R158 final physical feet registration follow-up after late contact installer.
Safe to apply to either initial late geometry or already-corrected geometry.
Only the two photographed foot-floating endpoints changed; no art, scale, motion
timeline, economy or dialogue changes."""
from pathlib import Path
import sys
p=Path(sys.argv[1])/'collaudo/officine/crew-r55/crew.mjs';s=p.read_text()
assert 'R158_LATE_WORKSHOP_CONTACT' in s
changes=[
 ('support:{left:[165,850],right:[850,808],hand:[.330,-.332],height:[156,195],bend:1.5}',
  'support:{left:[165,850],right:[850,848],hand:[.330,-.332],height:[156,195],bend:1.5}'),
 ('support:{left:[160,763],right:[900,800],hand:[.277,-.363],height:[152,192],bend:1.15}',
  'support:{left:[160,786],right:[900,800],hand:[.277,-.363],height:[152,192],bend:1.15}')]
for old,new in changes:
 assert s.count(old)+s.count(new)==1,(old,'unique endpoint')
 s=s.replace(old,new)
p.write_text(s)
print('R158 Terra/Gravità footing correction applied')
