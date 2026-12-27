#!/usr/bin/env python3
from pathlib import Path
import os,sys
if os.environ.get('ECLISSI_STAGE_ONLY')!='1': raise SystemExit('stage-only')
root=Path(sys.argv[1])
def patch(f,a,b):
 p=root/f;s=p.read_text()
 if s.count(a)!=1: raise RuntimeError(f+': '+str(s.count(a))+' anchors')
 p.write_text(s.replace(a,b,1))
patch('fulmine/residenti/scene.js',' Le lettere che trovi servono per la botola.','')
for f in ('fulmine/decisioni/scene.js','campagna/scelte-luce/scene.js'):
 patch(f,'Gira le ruote. Usa le lettere raccolte dai bauli, in ordine da sinistra a destra.','Gira le ruote per cercare la combinazione.')
 patch(f,'Trova prima le lettere nei tre bauli.','Il lucchetto non si apre ancora.')
print('R131: no spoiler on letters, unchanged logic')
