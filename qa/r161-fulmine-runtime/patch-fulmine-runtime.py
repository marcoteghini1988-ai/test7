from pathlib import Path
import sys
src=Path(sys.argv[1]).read_text()
def sub(a,b):
 global src
 assert src.count(a)==1,(a[:120],src.count(a))
 src=src.replace(a,b)
sub("dense.width=192;dense.height=230;","dense.width=480;dense.height=576;")
a=src.index(" function ensure79(name)")
b=src.index(" function atlasName79",a)
src=src[:a]+''' // Native 16-cel pages; decode one at a time and pin the displayed pose.
 let decodeChain=Promise.resolve(),pageRequest='',pageWait=false,crewEpoch=0;
 function close79(entry){entry?.im?.close();if(entry)entry.im=null;}
 function clear79(){crewEpoch++;for(const e of a79.values())close79(e);a79.clear();}
 function ensure79(name,index=0,required=false){
  if(!name||!motionMeta80(name))return null;
  const page=Math.floor(index/16),tag=name+':'+page;
  if(required)pageRequest=tag;
  let e=a79.get(tag);
  if(e?.failed){a79.delete(tag);close79(e);e=null;}
  if(!e){const epoch=crewEpoch;e={im:null,ready:false,failed:false,used:++atlasUse};a79.set(tag,e);
   const item=e,url=abs('arte/cf161/'+key+'-'+name+'-'+page+'.webp');
   const run=async()=>{if(epoch!==crewEpoch)return;let timer,expired=false;try{
    const controller=new win.AbortController();
    const job=(async()=>{const r=await win.fetch(url,{signal:controller.signal,cache:'force-cache'});if(!r.ok)throw Error('HTTP '+r.status);const im=await win.createImageBitmap(await r.blob());if(expired||epoch!==crewEpoch){im.close();throw Error('stale page');}return im;})();
    item.im=await Promise.race([job,new Promise((_,reject)=>{timer=win.setTimeout(()=>{expired=true;controller.abort();reject(Error('decode timeout'));},12000);})]);item.ready=true;
   }catch(error){item.failed=true;item.reason=String(error);}finally{win.clearTimeout(timer);}};
   e.done=decodeChain.then(run,run);decodeChain=e.done.catch(()=>{});
  }e.used=++atlasUse;
  while(a79.size>5){const old=[...a79.entries()].filter(([k,v])=>k!==tag&&k!==pageRequest&&k!==denseKey+':'+Math.floor(denseIndex/16)&&(v.ready||v.failed)).sort((a,b)=>a[1].used-b[1].used)[0];if(!old)break;close79(old[1]);a79.delete(old[0]);}
  pane.dataset.cf79AtlasCache=String(a79.size);return e;
 }
 const frames79=[];ensure79('idle-2',0,true);
'''+src[b:]
# Limit whole-clip prewarm: current/next exact page first.
a=src.index(" function warmNext79()")
b=src.index(" const faceName",a)
src=src[:a]+''' function warmNext79(){const n=route[0];if(!n||!segment||segment.duration-segment.age>500)return;const from=segment.to,face=segment.desired??facing,motion=n.kind==='walk'||n.kind==='push',to=n.to||from,desired=motion?heading(from,to,n.kind):cf75ActionKinds.has(n.kind)?3:face;if(desired!==face){let d=((desired-face+12)%8)-4;if(d===-4)d=4;ensure79('turn-'+(d>0?'plus':'minus')+'-'+face);}else ensure79(atlasName79(n.kind,desired));}
'''+src[b:]
a=src.index("  function render79")
b=src.index("  motionKind=kind;pane.dataset.cf80Bridge",a)
src=src[:a]+''' function selection79(kind,phase){
  const micro=micro80(kind,phase),name=micro?.name||atlasName79(kind);if(!name)return null;const m=motionMeta80(name);if(!m)return null;
  const loop=kind==='walk'||kind==='push'||kind==='idle'||kind.startsWith('reach-')||kind.startsWith('release-');const t=loop?((phase%1+1)%1):Math.max(0,Math.min(.999,phase));const release=kind==='cart-release'&&segment?.releaseBin!==undefined;const end=release?11:kind.startsWith('turn-')&&segment?.cut!==undefined?segment.cut:m.count-1;const i=micro?micro.index:(release?segment.releaseBin*12:0)+Math.max(0,Math.min(end,Math.floor(t*(end+1))));
  return {micro,name,m,i,loop,end};
 }
 function render79(kind,phase){
  const selected=selection79(kind,phase);if(!selected)return false;const {micro,name,m,i,loop,end}=selected,entry=ensure79(name,i,true);if(!entry?.ready||!entry.im){pageWait=true;return true;}
  const j=i%16,im=entry.im;
  if(denseKey!==name||denseIndex!==i||dense.hidden){ctx.clearRect(0,0,dense.width,dense.height);ctx.drawImage(im,(j%4)*480,Math.floor(j/4)*576,480,576,0,0,dense.width,dense.height);for(const sprite of sprites)sprite.hidden=true;dense.hidden=false;denseKey=name;denseIndex=i;button.dataset.frame=kind+':'+name+':'+i;}
  if(j>=9&&i+7<m.count)ensure79(name,i+7);else if(loop&&i>=m.count-5)ensure79(name,0);
'''+src[b:]
sub("  const show=p.visible&&active;\n  actor.hidden",'''  const show=p.visible&&active;
  if(show){const selected=selection79(kind,phase??0);if(selected&&!ensure79(selected.name,selected.i,true)?.ready){pageWait=true;return false;}}
  pageWait=false;
  actor.hidden''')
sub("  pane.dataset.cf68X=p.x.toFixed(3);pane.dataset.cf68Y=p.y.toFixed(3);","  pane.dataset.cf68X=p.x.toFixed(3);pane.dataset.cf68Y=p.y.toFixed(3);return true;")
a=src.index("  if(segment){const frame=ensure79")
b=src.index("   segment.age+=dt",a)
src=src[:a]+'''  if(segment){
   const snapshot={segment:{...segment},p:{...p},workAge,gaitAge,gaitDistance,lastGait,lastGaitDir,pendingGaitPhase};
   let painted=true;
'''+src[b:]
sub("if(kind.startsWith('turn-')){lastGait='';paint(0,kind,t);}","if(kind.startsWith('turn-')){lastGait='';painted=paint(0,kind,t);}")
sub("    paint(frameFor(kind,gaitAge),kind,gaitDistance/r74Stride);","    painted=paint(frameFor(kind,gaitAge),kind,gaitDistance/r74Stride);")
sub("    paint(frameFor(kind,segment.age),kind,cf75PoseTime(kind,segment.age,segment.duration));}","    painted=paint(frameFor(kind,segment.age),kind,cf75PoseTime(kind,segment.age,segment.duration));}\n   if(!painted){({segment,p,workAge,gaitAge,gaitDistance,lastGait,lastGaitDir,pendingGaitPhase}=snapshot);previous=ts;frameDebt=0;pane.dataset.cf80Waiting='true';raf=win.requestAnimationFrame(tick);return;}delete pane.dataset.cf80Waiting;warmNext79();")
sub("bubble.hidden=true;a79.clear();","bubble.hidden=true;clear79();")
sub("dead=true;win.cancelAnimationFrame(raf);bubble.remove();","dead=true;clear79();win.cancelAnimationFrame(raf);bubble.remove();")
Path(sys.argv[2]).write_text(src)
