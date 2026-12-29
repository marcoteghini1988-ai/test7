from pathlib import Path
from PIL import Image
import numpy as np
import sys
root=Path(__file__).parent/'art'
for n in map(int,sys.argv[1:] or [1,2]):
 src=Image.open(root/f'r175-turn-{n}.png').convert('RGBA');cols=4 if n==2 else 3;rows=2
 atlas=Image.new('RGBA',(480*cols,720*rows));records=[]
 a0=np.asarray(src.getchannel('A'))>20
 def split(arr,target,window):
  start=max(1,int(target-window));end=min(len(arr)-1,int(target+window));runs=[];beg=None
  for j in range(start,end):
   if arr[j]==0 and beg is None:beg=j
   if arr[j]!=0 and beg is not None:runs.append((beg,j));beg=None
  if beg is not None:runs.append((beg,end))
  if not runs:return min(range(start,end),key=lambda j:(arr[j],abs(j-target)))
  a,b=max(runs,key=lambda v:(v[1]-v[0],-abs(sum(v)/2-target)));return (a+b)//2
 ys=[0,split(a0.sum(1),src.height/2,80),src.height]
 xs=[0]+[split(a0.sum(0),j*src.width/cols,50) for j in range(1,cols)]+[src.width]
 print('grid',n,xs,ys)
 for y in range(rows):
  for x in range(cols):
   cel=src.crop((xs[x],ys[y],xs[x+1],ys[y+1]))
   a=np.array(cel.getchannel('A'));mask=a>20;yy,xx=np.where(mask);assert len(xx)>1000
   bbox=(xx.min(),yy.min(),xx.max()+1,yy.max()+1);cell=cel.crop(bbox);w,h=cell.size;scale=692/h;scaled=cell.resize((round(w*scale),692),Image.Resampling.LANCZOS)
   a=np.asarray(scaled.getchannel('A'));yy,xx=np.where(a>60);bottom=yy>=a.shape[0]*.93;cx=float(np.median(xx[bottom]));left=round(240-cx);left=max(0,min(480-scaled.width,left));assert scaled.width<=480
   atlas.alpha_composite(scaled,(x*480+left,y*720+26));records.append((x,y,bbox,scaled.size,left,cx))
 out=root/f'r175-turn-{n}.webp';atlas.save(out,quality=94,method=4,alpha_quality=100);print(n,atlas.size,out.stat().st_size,records)
