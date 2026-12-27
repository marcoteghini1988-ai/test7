#!/usr/bin/env python3
"""R132 Fulmine: exclude candidates with no actual front before random draw, like Luce.
Preserves exact 3C/2R/1E + exclusive legendary and receipt/idempotency logic."""
from pathlib import Path
import os,sys,hashlib
if os.getenv('ECLISSI_STAGE_ONLY')!='1': raise SystemExit('stage-only opt-in missing')
root=Path(sys.argv[1])
if root.name not in ('dist-stage','dist-staging'): raise SystemExit('stage destination required')
js=root/'assets/index-4C3M3Nce.js'
source=js.read_text()
edits=[["function OXe(e,t,a=Math.random){const i=Object.values(e).filter(n=>n.id!==s5&&n.elementId===\"ionic\"&&t(n.id));","function OXe(e,t,a=Math.random,l=()=>true,h={}){const i=Object.values(e).filter(n=>n.id!==s5&&n.elementId===\"ionic\"&&t(n.id)&&!!l(n.id)&&(h[n.id]||0)<999);"],[":OXe(o,s,u);if(g===\"quarta\"",":OXe(o,s,u,l,y.owned);if(g===\"quarta\""]]
for old,new in edits:
    if source.count(old)!=1: raise RuntimeError('Expected once: '+old[:100])
    source=source.replace(old,new,1)
js.write_text(source)
print(js.relative_to(root),hashlib.sha256(js.read_bytes()).hexdigest())
