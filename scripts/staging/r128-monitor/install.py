#!/usr/bin/env python3
from pathlib import Path
import os,sys,shutil,json
if os.environ.get('ECLISSI_STAGE_ONLY')!='1':raise SystemExit('stage-only')
src=Path(__file__).parent
root=Path(sys.argv[1])
def patch(path,old,new):
 s=path.read_text()
 if s.count(old)!=1:raise RuntimeError(f'{path}: {s.count(old)} anchors')
 path.write_text(s.replace(old,new,1))
patch(root/'assets/index-4C3M3Nce.js','className:"approved-village-home","data-home-scenica":','className:"approved-village-home","data-r128-monitor-level":F.arenaLevel,"data-r128-monitor-lang":oe.lang,"data-r128-monitor-home":!Pe&&!i&&!C&&!r127Gate&&!H&&!W.active&&!W.inside&&!E&&!v,"data-home-scenica":')
patch(root/'index.html','</body>','<link rel="stylesheet" data-r128-monitor href="./r128-monitor/monitor-ada.css"><script defer data-r128-monitor src="./r128-monitor/monitor-ada.js"></script>\n</body>')
dest=root/'r128-monitor';dest.mkdir(exist_ok=True)
for f in ('monitor-ada.js','monitor-ada.css','ada-parla.webp','ada-osserva.webp'):shutil.copyfile(src/f,dest/f)
# Existing staging pipeline regenerates manifest; local R127 overlay also needs paths.
m=root/'asset-map.json'
if m.exists():
 d=json.loads(m.read_text())
 for f,t in [('monitor-ada.js','application/javascript; charset=utf-8'),('monitor-ada.css','text/css; charset=utf-8'),('ada-parla.webp','image/webp'),('ada-osserva.webp','image/webp')]:d['paths']['r128-monitor/'+f]=t
 m.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':'))+'\n')
print('R128 Ada monitor: Arena L3+, world-anchor, first tap dialogue, persistent monitor-facing pose; native monitor unchanged')
