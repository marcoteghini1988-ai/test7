#!/usr/bin/env python3
"""Stage-only shared native shop initial stop: packs, physical order unchanged."""
import os,sys
from pathlib import Path
assert os.environ.get("ECLISSI_STAGE_ONLY")=="1","stage replay only"
root=Path(sys.argv[1])
c=[p for p in (root/"assets").glob("index-*.js") if "function KJe({words:e,market:t})" in p.read_text()]
assert len(c)==1,c
p=c[0];s=p.read_text()
old="[l,c]=G.useState(s?0:MA.indexOf(o)),[d,u]=G.useState(s?\"\":n?o:\"\")"
new="[l,c]=G.useState(s?1:MA.indexOf(o)),[d,u]=G.useState(s?\"\":n?o:\"\")"
if s.count(new)==1:
 print("Shop initial stop already Pacchetti")
else:
 assert s.count(old)==1, "KJe initial stop anchor not unique"
 p.write_text(s.replace(old,new,1))
 print("Shop initial stop Pacchetti; all order/guide/data paths unchanged")
