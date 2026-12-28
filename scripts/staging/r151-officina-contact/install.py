#!/usr/bin/env python3
"""Replay R151 Luce contact changes against exact R149/R150 stage."""
from pathlib import Path
import hashlib,sys
def blob(b): return hashlib.sha1(f'blob {len(b)}\0'.encode()+b).hexdigest()
p=Path(sys.argv[1] if len(sys.argv)>1 else 'dist-stage')/'collaudo/officine/crew-r55/crew.mjs'
data=p.read_bytes()
if blob(data)=='d61385aa11fde3ca8296589412493d8047644a61': sys.exit(0)
assert blob(data)=='d2130009356e0269b674560fb87b564f2a129439', f'unexpected source {blob(data)}'
s=data.decode()
replacements=[('const h=clamp(rect.height*(s.p[5]+.8)/100,76,165),w=rect.width*(s.p[2]-s.p[0]+14)/100;', "const h=clamp(rect.height*(s.p[5]+.8)/100,76,165),w=rect.width*(s.node.dataset.city==='luce'?39.4:(s.p[2]-s.p[0]+14))/100;"), ('const lx=l0-7,ly=y0+1.5,rx=r0+7,ry=y1+1.5;', "let lx=l0-7,ly=y0+1.5,rx=r0+7,ry=y1+1.5,bend=arc;\n // R151 Luce: the actual painted optical worktable is on the left and the\n // optical lathe is on the small rear-right cabinet, not on the display rack.\n // The workers face outward into those two worktops. Match the perspective\n // at both phone and unfolded aspect ratios, with feet on the rear aisle.\n if(s.node.dataset.city==='luce'){\n  const fold=clamp(((s.width/s.height)-393/852)/(720/920-393/852),0,1);\n  lx=25.3;ly=58.10-.40*fold;rx=64.7;ry=56.45-1.23*fold;bend=.22;\n }"), ('ly+(ry-ly)*f-arc*Math.sin', 'ly+(ry-ly)*f-bend*Math.sin')]
for old,new in replacements:
    assert s.count(old)==1
    s=s.replace(old,new)
output=s.encode()
assert blob(output)=='d61385aa11fde3ca8296589412493d8047644a61'
p.write_bytes(output)
print(blob(output),p)
