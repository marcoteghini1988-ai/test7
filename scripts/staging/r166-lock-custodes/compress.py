#!/usr/bin/env python3
"""Optimize the verified animation frames for mobile; keep alpha exact and
pixel geometry unchanged. The source lossless animation is retained locally."""
from PIL import Image
from pathlib import Path
import sys,numpy as np,hashlib,json
D=Path(__file__).parent
p=D/'candidate/campagna/lock-guides/r142'/f'{sys.argv[1]}-inspect.webp';a=Image.open(p);f=[];d=[]
for j in range(a.n_frames):a.seek(j);f.append(a.convert('RGBA'));d.append(a.info['duration'])
backup=D/'lossless'/p.name;backup.parent.mkdir(exist_ok=True);p.replace(backup)
f[0].save(p,'WEBP',save_all=True,append_images=f[1:],duration=d,loop=0,lossless=False,quality=92,method=2,minimize_size=False,allow_mixed=False,kmin=0,kmax=0,exact=True)
a=Image.open(p);first=np.array(a.convert('RGBA'));lower=0;diff=[];h=520
for i in range(a.n_frames):
 a.seek(i);b=np.array(a.convert('RGBA'));lower=max(lower,int(np.abs(b[h:,:,3].astype('int16')-first[h:,:,3].astype('int16')).max()));diff.append(np.mean(np.abs(b[h:,:,:3].astype('int16')-first[h:,:,:3].astype('int16'))))
assert lower==0,lower
x=p.read_bytes();print(json.dumps(dict(path=p.name,size=a.size,frames=a.n_frames,durationsMs=sum(d),lowerAlphaMaxDiff=lower,lowerRGBMeanMaxDelta=float(max(diff)),bytes=len(x),gitBlob=hashlib.sha1(b'blob '+str(len(x)).encode()+b'\0'+x).hexdigest())))
