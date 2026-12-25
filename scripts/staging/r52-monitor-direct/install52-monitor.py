#!/usr/bin/env python3
"""Stage-only: open the Home mission monitor directly from its existing hit target."""
from pathlib import Path
import os, sys
assert os.environ.get('ECLISSI_STAGE_ONLY') == '1', 'R52 monitor is stage-only'
root = Path(sys.argv[1])
p = root/'world2475/scripts/overhaul/helios-home.bundle.js'
s = p.read_text()
helper='function r52ChoosePlot(plot){if(plot?.id==="challenges"&&parent!==window&&document.body.classList.contains("official-embedded")){Ki(null);parent.postMessage({type:"eclissi:open-building",building:"events"},location.origin);return}Ki($i===plot?null:plot)}'
anchors=[
 ('s.onclick=()=>{fn==="outside"&&Ki($i===o?null:o)}','s.onclick=()=>{fn==="outside"&&r52ChoosePlot(o)}'),
 ('Ki($i===hit?null:hit)}};xt("enter")','r52ChoosePlot(hit)}};xt("enter")'),
 ('function Ki(i){',helper+'function Ki(i){'),
]
assert 'function r52ChoosePlot' not in s, 'already patched'
for anchor,replacement in anchors:
 assert s.count(anchor)==1,(anchor,s.count(anchor))
 s=s.replace(anchor,replacement,1)
p.write_text(s)
print('R52 Home: monitor opens on first touch; existing embedded overlay, other buildings, standalone selection and close unchanged.')
