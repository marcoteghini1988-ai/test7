from pathlib import Path
import numpy as np,json,math,sys
D=Path(__file__).parent;R=D/'multiview-landmarks';role=sys.argv[1];group=sys.argv[2] if len(sys.argv)>2 else 'walk'
F=[json.load(open(R/f'{role}-{group}-{d}.json')) for d in range(8)]
frames=sorted(set.intersection(*(set(int(k)for k in q)for q in F)));parts=[0,7,8,11,12,13,14,15,16,19,20,23,24,25,26,27,28,29,30,31,32]
def solve(beta,all_results=False):
 sb,cb=math.sin(beta),math.cos(beta);out={};res=[]
 for i in frames:
  G=[q[str(i)]for q in F];root=[np.array([(d[23]['x']+d[24]['x'])/2,(d[23]['y']+d[24]['y'])/2])for d in G];result={}
  for j in parts:
   A=[];B=[];W=[]
   for d in range(8):
    theta=d*math.pi/4;c,s=math.cos(theta),math.sin(theta);q=G[d][j]
    xy=np.array([q['x'],q['y']])-root[d]
    w=max(.025,min(1,q['v'])**1.5)*max(.2,q['p'])
    A.extend([[c,s,0],[-s*sb,c*sb,cb]]);B.extend([xy[0],-xy[1]]);W.extend([w,w])
   A=np.array(A);B=np.array(B);W=np.array(W)
   x=np.linalg.lstsq(A*np.sqrt(W[:,None]),B*np.sqrt(W),rcond=None)[0]
   for _ in range(3):
    err=np.abs(A@x-B);wt=W*np.minimum(1,3/np.maximum(err,1e-4))
    x=np.linalg.lstsq(A*np.sqrt(wt[:,None]),B*np.sqrt(wt),rcond=None)[0]
   err=np.abs(A@x-B)
   res.extend(err[W>.25]);result[j]=list(x)
  out[i]=result
 return (float(np.median(res)),float(np.mean(res)),out) if all_results else np.mean(res)
betas=np.deg2rad(np.arange(2,27,1));best=min(betas,key=solve);med,mean,out=solve(best,True)
# Smooth reconstructed 3D gait cyclically (same complete original cycle).
# One sample every two frames. Three-point symmetric lowpass reduces
# detector landmark jitter, no body geometry interpolation.
for j in parts:
 a=np.array([out[i][j]for i in frames]);smooth=(np.roll(a,1,axis=0)+a*6+np.roll(a,-1,axis=0))/8
 if group.startswith('turn'):smooth[0]=a[0];smooth[-1]=a[-1]
 for k,i in enumerate(frames):out[i][j]=smooth[k].tolist()
(R/f'{role}-{group}-reconstructed.json').write_text(json.dumps({'beta':math.degrees(best),'meanReprojection':mean,'medianReprojection':med,'frames':out},separators=(',',':')))
print(role,group,'frames',len(frames),'camera elev',math.degrees(best),'mean',mean,'median',med)
