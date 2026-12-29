#!/usr/bin/env python3
"""Merge only the tower window+roof model render contract; leave weather and other roles untouched."""
import json,re,sys
from pathlib import Path
src=Path(sys.argv[1]).read_text();meta=json.loads(Path(sys.argv[2]).read_text())
m=re.search(r'const R128=(\{[^;]+\});',src);data=json.loads(m.group(1));data.update(meta);src=src[:m.start(1)]+json.dumps(data,separators=(',',':'))+src[m.end(1):]
m=re.search(r'const R80=(\{[^;]+\});',src);data=json.loads(m.group(1));route=data['window']['route']
def curve(t):
 a=.1
 if t<a:return t*t/(2*a*(1-a))
 if t>1-a:return 1-(1-t)**2/(2*a*(1-a))
 return (t-a/2)/(1-a)
route.update({'turnN':24,'walkN':54,'endN':12,'setupN':0,'path':[0]*24+[curve(k/53) for k in range(54)]+[1]*12})
src=src[:m.start(1)]+json.dumps(data,separators=(',',':'))+src[m.end(1):]
# Select versions at the asset boundary so other roles keep their assigned art.
if "const towerVersion=" not in src:
 src=src.replace("const poses=['reader','tech','window','roof']","const towerVersion=role=>role==='window'||role==='roof'?'r189-':'r188-';\nconst poses=['reader','tech','window','roof']")
else:
 raise ValueError("Merge shared towerVersion manually")
src=src.replace("const pose='r188-'+role+","const pose=towerVersion(role)+role+")
src=src.replace("if(fallback.src.includes('/r188-'))fallback.src=fallback.src.replace('/r188-','/r140-')", "if(fallback.src.includes('/r189-'))fallback.src=fallback.src.replace('/r189-','/r188-');else if(fallback.src.includes('/r188-'))fallback.src=fallback.src.replace('/r188-','/r140-')")
src=src.replace("load('r188-'+key,check)","load(towerVersion(roles[i])+key,check)")
src=src.replace("im.__r188=true;im.__r140=true","im.__r189=towerVersion(roles[i])==='r189-';im.__r188=true;im.__r140=true")
src=src.replace("const p=src('r188-'+key+'-poster');","const p=src(towerVersion(roles[i])+key+'-poster');")
src=src.replace("node.style.setProperty('--feet-x',lerp(0).toFixed(3)+'%');node.style.setProperty('--feet-y',lerp(1).toFixed(3)+'%');", "const qmeta=R128[roles[i]][i===3?'activity':'guard'];node.style.setProperty('--r189-camera-pad',qmeta.neutralBottom?((480-qmeta.neutralBottom)/480*100).toFixed(3)+'%':'0%');node.style.setProperty('--feet-x',lerp(0).toFixed(3)+'%');node.style.setProperty('--feet-y',lerp(1).toFixed(3)+'%');")
src=src.replace("actor.dataset.r188Quality='continuous-painted-single-silhouette';","actor.dataset.r188Quality='continuous-painted-single-silhouette';\n   if(im.__r189)actor.dataset.r189Quality='fixed-length-3d-skeleton-render';else delete actor.dataset.r189Quality;")
Path(sys.argv[3]).write_text(src)
