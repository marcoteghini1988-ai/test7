import re,json,sys
from pathlib import Path
src=Path(sys.argv[1]);out=Path(sys.argv[2]);s=src.read_text()
meta=json.loads((Path(__file__).parent/'product/motion.json').read_text())
s,n=re.subn(r'const R128=\{[^;]+\};','const R128='+json.dumps(meta,separators=(',',':'))+';',s,count=1);assert n==1
# Replace only the explicitly tower-family assets. Weather code and all actions untouched.
s=s.replace("portrait:'r140-","portrait:'r188-").replace("const pose='r140-'","const pose='r188-'")
s=s.replace("const p=src('r140-'+key+'-poster')","const p=src('r188-'+key+'-poster')")
s,n=re.subn(r"  fallback\.addEventListener\('error',\(\)=>\{.*?\}\);","  fallback.addEventListener('error',()=>{if(fallback.src.includes('/r188-'))fallback.src=fallback.src.replace('/r188-','/r140-')});",s,count=1);assert n==1
# Never patch a torso onto a separately animated body. On transport errors retain
# the single complete poster, not old segmented/interpolated body fragments.
a=s.index(' // R118: original skeletal animation')
b=s.index(' function ensureAtlas(i,mode){',a)
s=s[:a]+" // R188: complete painted poses are retained throughout every frame.\n"+s[b:]
a=s.index("     const revised=key==='reader-activity'||key==='reader-route'")
b=s.index("\n   })();",a)
s=s[:a]+"""     const revised=key==='reader-activity'||key==='reader-route',check=v=>v.naturalWidth===q.cols*q.w&&v.naturalHeight===q.rows*q.h;
     try{const im=await load('r188-'+key,check);im.__r188=true;im.__r140=true;im.__r131Book=revised;im.__r128=q;value.im=im;value.done=true;return im}
     catch(e){cache.delete(key);throw e}"""+s[b:]
a=s.index('   if(im.__r128){')
b=s.index('   const rg=ref.getContext',a)
s=s[:a]+"""   const q=im.__r128;
   // Exactly one indivisible full-body raster; no masking, independent
   // scaling of limbs, head/torso patch or second-body crossfade.
   g.drawImage(im,(k%q.cols)*q.w,Math.floor(k/q.cols)*q.h,q.w,q.h,q.x,q.y,q.w,q.h);
   actor.dataset.r128Quality='painted-full-body-2x';
   actor.dataset.r140Quality='contextual-tower-uniform';
   actor.dataset.r188Quality='continuous-painted-single-silhouette';
   actor.dataset.r131Book=im.__r131Book?'painted-contact':'original';
   actor.dataset.r118Detail='single-frame-2x';
"""+s[b:]
out.write_text(s)
