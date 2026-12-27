#!/usr/bin/env python3
"""Stage-only R127: authored Arena door lock art and true Hangar upgrade gates."""
import os,pathlib,sys,json,shutil
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1'
p=pathlib.Path(sys.argv[1])/'assets/index-4C3M3Nce.js'
s=p.read_text()
if 'r127ArenaLockTexture' in s:
 print('R127 Arena/Hangar polish already installed');sys.exit(0)
def edit(a,b):
 global s
 assert s.count(a)==1,(a[:120],s.count(a))
 s=s.replace(a,b,1)
a=s.index('function r126ArenaPadlock(ctx,x,y,w,h){')
b=s.index('function EQe(',a)
assert a>=0 and b>a
s=s[:a]+'''const r127ArenaLockTexture="/test7/collaudo-gioco/assets/arena-lucchetto-r127.webp";
function r126ArenaPadlock(ctx,lock,x,y,w,h){if(!lock||!lock.width||!lock.height)return;const ratio=lock.width/lock.height,cw=Math.min(w*1.16,h*ratio),ch=cw/ratio;ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";ctx.drawImage(lock,x+(w-cw)/2,y+(h-ch)/2,cw,ch);ctx.restore()}
'''+s[b:]
edit('{atlas:s,field:l,door:c}=t,d=s.width>>1','{atlas:s,field:l,door:c,lock:r127Lock}=t,d=s.width>>1')
edit('r126ArenaPadlock(Et,ze+tt*.375,Ye+te*.415,tt*.25,te*.225)','r126ArenaPadlock(Et,r127Lock,ze+tt*.375,Ye+te*.415,tt*.25,te*.225)')
edit('Promise.all([oP(vQe),oP(SQe),oP(TQe)]).then(([s,l,c])=>{n=EQe(e,{atlas:s,field:l,door:c}','Promise.all([oP(vQe),oP(SQe),oP(TQe),oP(r127ArenaLockTexture).catch(()=>null)]).then(([s,l,c,r127Lock])=>{n=EQe(e,{atlas:s,field:l,door:c,lock:r127Lock}')
# Actual progression applies to hangar navigation, assetto slots and battle support filtering.
edit('supportBays:(ua()?_r.hangar.max:i.hangar.level)-1','supportBays:i.hangar.level-1')
edit('[d,u]=G.useState(0),[p,f]=G.useState(!1);G.useEffect(()=>{if(l==="ready")return;','[d,u]=G.useState(0),[p,f]=G.useState(!1),[r127Locked,setR127Locked]=G.useState(null);G.useEffect(()=>{setR127Locked(null)},[e,t]);G.useEffect(()=>{if(r127Locked===null)return;const tm=setTimeout(()=>setR127Locked(null),2600);return()=>clearTimeout(tm)},[r127Locked]);G.useEffect(()=>{if(l==="ready")return;')
edit('const M=dg.indexOf(dg[e]+x);M<0||M>t||(c("ready"),a(M))','const M=dg.indexOf(dg[e]+x);if(M<0)return;if(M>t){setR127Locked(M+1);return}setR127Locked(null),c("ready"),a(M)')
edit('return{track:r,arrival:l,dragging:p,move:g,reverse:A,target:d,events:','return{track:r,arrival:l,dragging:p,move:g,reverse:A,target:d,r127Locked,events:')
edit('m.jsx("h2",{children:N(V)}),m.jsx("h3",{children:z})]},V)','m.jsx("h2",{children:N(V)}),m.jsx("h3",{children:z}),H.r127Locked!==null&&m.jsx("p",{className:"hangar-level-notice",role:"status",style:{color:"#ffe1a0",fontWeight:600,textShadow:"0 2px 3px #000",margin:".35rem 0"},children:N(H.r127Locked-1)+" · "+vm(e).locked+" · "+vm(e).level+" "+H.r127Locked})]},V)')
p.write_text(s)
name='arena-lucchetto-r127.webp'
shutil.copyfile(pathlib.Path(__file__).parent/'assets'/name,p.parent/name)
mp=p.parent.parent/'asset-map.json'
if mp.is_file():
 m=json.loads(mp.read_text());m.setdefault('paths',{})['assets/'+name]='image/webp';mp.write_text(json.dumps(m,ensure_ascii=False,separators=(',',':')))
map_source=pathlib.Path(__file__).parent/'assets'/'mappa-elementi-r127.webp'
if map_source.is_file():
 target=p.parent.parent/'campagna'/'mappa-elementi.webp'
 target.parent.mkdir(parents=True,exist_ok=True)
 shutil.copyfile(map_source,target)
print('R127 lock authored texture, Hangar actual levels and map cartigli')
