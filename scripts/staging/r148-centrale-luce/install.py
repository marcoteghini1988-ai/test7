#!/usr/bin/env python3
"""R147 Luce arrival and whole-pose orientation replay; other cities unchanged."""
from pathlib import Path
import sys
def edit(s,a,b):
    if s.count(a)!=1: raise RuntimeError(f"Expected one anchor, found {s.count(a)}: {a[:100]}")
    return s.replace(a,b,1)
def patch_crew(s):
    if 'r147-luce-aisle' in s.lower(): return s
    s=edit(s,"const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),mix=(a,b,t)=>a+(b-a)*t;",'''const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),mix=(a,b,t)=>a+(b-a)*t;
// R147: prime both whole-body entrance poses while the exterior is on screen.
// The Luce panels stay painted even when outside the viewport during a swipe.
const luceWarmPages=new Map();
function makePage(url){
 const img=new Image(),entry={img,ready:false,failed:false,used:performance.now()};
 img.src=url.href;
 entry.done=img.decode().then(()=>{entry.ready=true;return true},()=>{entry.failed=true;return false});
 return entry;
}
export async function prepareLuceCrews(){
 const art=new URL('../r143-luce/art/',base);
 const entries=['crediti','energia'].map(id=>{
  const key='luce-'+id+'-0';let e=luceWarmPages.get(key);
  if(!e||e.failed){e=makePage(new URL(key+'.webp',art));luceWarmPages.set(key,e);}
  return e;
 });
 return (await Promise.all(entries.map(e=>e.done))).every(Boolean);
}''')
    s=edit(s,".luce-plant .luce-operatore{display:none!important}",'''.luce-plant .luce-operatore{display:none!important}
/* The animated canvas has its native 192:230 ratio at every frame. No
   scale/transform interpolation (or inherited transition) alters anatomy. */
.luce-plant .r134-central-worker,.luce-plant .r134-central-worker canvas{transition:none!important;animation:none!important}
.luce-plant .r134-central-worker canvas{object-fit:contain;transform:none!important}
.luce-plant .r134-crew-layer:not([data-r134-ready=true]) .r134-central-shadow{visibility:hidden}''')
    s=edit(s,"pendingBuild=null;\n function page(n)", "pendingBuild=null,entryPending=slug==='luce';\n function page(n)")
    s=edit(s,"if(!e){const img=new Image();img.src=new URL('art/'+key+'.webp',artBase).href;e={img,ready:false,failed:false,used:performance.now()};pageCache.set(key,e);img.decode().then(()=>{e.ready=true}).catch(()=>{e.failed=true;layer.dataset.r134AssetError=key});}",'''if(!e){
   e=slug==='luce'&&n===0?luceWarmPages.get(key):null;
   if(!e||e.failed)e=makePage(new URL('art/'+key+'.webp',artBase));
   pageCache.set(key,e);
   e.done.then(ok=>{if(!ok)layer.dataset.r134AssetError=key;});
  }''')
    s=edit(s,"  if(name!==lastClip||i!==lastFrame){ctx.clearRect(0,0,192,230);ctx.drawImage(im,(k%meta.columns)*192,Math.floor(k/meta.columns)*230,192,230,0,0,192,230);lastClip=name;lastFrame=i;}",'''  if(name!==lastClip||i!==lastFrame){
   let dx=0,dy=0;
   // Match original feet at the two endpoint poses. No limb or body
   // scaling: every cel is translated together, at native pixel size.
   if(slug==='luce'&&/^turn-(?:minus|plus)-3$/.test(name)){
    const left=name==='turn-minus-3',cut=left?5:rig==='mira'?12:13;
    const delta=rig==='mira'?(left?[-9,3]:[17,2]):(left?[-4,3]:[3,3]);
    const f=clamp(i/cut,0,1),t=f*f*(3-2*f);
    dx=Math.round(delta[0]*t);dy=Math.round(delta[1]*t);
   }
   ctx.clearRect(0,0,192,230);
   ctx.drawImage(im,(k%meta.columns)*192,Math.floor(k/meta.columns)*230,192,230,dx,dy,192,230);
   lastClip=name;lastFrame=i;
  }''')
    s=edit(s," function installRail(){",''' // R147 Luce aisle: start on the painted dry paving to the side of
 // the modules, rather than materialising on top of the selected machine.
 function entrySite(target){
  if(slug!=='luce')return target;
  const {r,v,width:W,height:H}=dimensions();
  const margin=Math.max(.026,target.h*H*(192/230)*.29/W);
  const left=clamp((v.left-r.left)/W+margin,.035,.94),right=clamp((v.right-r.left)/W-margin,.06,.965);
  const x=id==='crediti'?left:right;
  return {...target,x,slot:-1,kind:'idle',zone:'corridoio laterale'};
 }
 function installRail(){''')
    s=edit(s,"  if(!p)p={...target};\n  const toward", "  if(!p)p=entrySite(target);\n  const toward")
    s=edit(s,"  route=steps;segment=null;",'''  if(slug==='luce'&&entryPending){
   layer.dataset.r147Entry='aisle';
   steps.unshift({...action('idle',p,480),heading:facing});
  }
  route=steps;segment=null;''')
    s=edit(s,"  if(!p)p={...target};build=slot;mode='costruzione';\n  route=[move(target),action('tool',target),action('idle',target,500)];segment=null;",'''  if(!p)p=entrySite(target);build=slot;mode='costruzione';
  route=[move(target),action('tool',target),action('idle',target,500)];
  if(slug==='luce'&&entryPending)route.unshift({...action('idle',p,480),heading:facing});
  segment=null;''')
    s=edit(s," function turn(desired,next){\n  let delta",''' function turn(desired,next){
  if(slug==='luce'){
   // Match the END of each recorded turn to its actual facing, using the
   // intact original cels. The old yaw cutoff could land Mira facing front
   // before a jump to rear-view work. Reverse the same measured sequence
   // for the return turn; left/right reversals pass through facing 3.
   if(facing!==3&&desired!==3)desired=3;
   const side=facing===3?desired:facing,reverse=facing!==3;
   const name=side===2?'turn-minus-3':'turn-plus-3';
   const cut=side===2?5:rig==='mira'?12:13;
   route.unshift(next);
   segment={kind:'turn',name,desired,cut,reverse,duration:Math.max(300,Math.round(cut*65)),age:0,startPhase:0,from:{...p},to:{...p}};
   return true;
  }
  let delta''')
    s=edit(s,"  const desired=n.kind==='walk'?heading(to):3;","  const desired=n.heading??(n.kind==='walk'?heading(to):3);")
    s=edit(s,"  if(seg.kind==='turn')return {name:seg.name,index:Math.min(seg.cut,Math.floor(t*(seg.cut+1)))};",'''  if(seg.kind==='turn'){
   const i=Math.min(seg.cut,Math.floor(t*(seg.cut+1)));
   return {name:seg.name,index:seg.reverse?seg.cut-i:i};
  }''')
    s=edit(s,"  const on=enabled();layer.hidden=!on;\n  if(!on){lastActive=false;previous=0;frameDebt=0;schedule();return;}","""  const on=enabled(),mountedLuce=slug==='luce'&&dialog.open&&!document.hidden;
  layer.hidden=!on&&!mountedLuce;
  // Prepaint the second room while it is off-screen (not yet moving) so
  // the technician is present as the camera slides across; never re-spawn.
  if(mountedLuce&&!p){
   const b=desiredBuild(),target=geo(b??0,b!==null?'tool':'work');
   if(target){
    p=entrySite(target);facing=id==='crediti'?6:2;mode=level()>0?'deposito':'attesa';
    layer.dataset.r147Entry='aisle';paint('idle-'+facing,0,p,'idle');sequence();
   }
  }
  if(!on){
   if(mountedLuce&&p&&!lastClip)paint('idle-'+facing,0,p,'idle');
   lastActive=false;previous=0;frameDebt=0;schedule();return;
  }""")
    s=edit(s,"if(!lastActive){lastActive=true;previous=0;frameDebt=0;installRail();}","if(!lastActive){lastActive=true;previous=0;frameDebt=0;installRail();if(slug==='luce'){prewarm('stop-'+facing);prewarm('work');}}")
    s=edit(s,"if(geometryKey!==sz){geometryKey=sz;const keep=geo(p?.slot>=0?p.slot:0,p?.kind||'work');if(p&&keep){p={...p,y:keep.y,h:keep.h,zone:keep.zone};}route=[];segment=null;}","""if(geometryKey!==sz){
   geometryKey=sz;const keep=geo(p?.slot>=0?p.slot:0,p?.kind||'work');
   if(p&&keep){p={...p,y:keep.y,h:keep.h,zone:entryPending?'corridoio laterale':keep.zone};}
   route=[];segment=null;
  }""")
    s=edit(s,"  if(!p){p=geo(targetBuild??0,targetBuild!==null?'tool':'work');if(!p){schedule();return;}sequence();}",'''  if(!p){
   const target=geo(targetBuild??0,targetBuild!==null?'tool':'work');if(!target){schedule();return;}
   p=entrySite(target);if(slug==='luce')facing=id==='crediti'?6:2;
   sequence();
  }
  if(slug==='luce'&&entryPending&&!route.length&&!segment)sequence();''')
    s=edit(s,"    const target=geo(targetBuild??0,targetBuild!==null?'tool':'work');if(target){p=target;facing=3;mode=targetBuild===null?'deposito':'costruzione';paint('idle-3',0,p,'idle');}",'''    const target=geo(targetBuild??0,targetBuild!==null?'tool':'work');if(target){
     p=target;facing=3;mode=targetBuild===null?'deposito':'costruzione';entryPending=false;
     if(slug==='luce')layer.dataset.r147Entry='arrived';paint('idle-3',0,p,'idle');
    }''')
    s=edit(s,"  const loc=s.kind==='walk'?{...b,x:mix(a.x,b.x,progress),y:mix(a.y,b.y,progress),h:mix(a.h,b.h,t*t*(3-2*t)),slot:-1}:{...p};","""  const loc=s.kind==='walk'?{...b,x:mix(a.x,b.x,progress),y:mix(a.y,b.y,progress),h:slug==='luce'?a.h:mix(a.h,b.h,t*t*(3-2*t)),slot:-1}:{...p};
  if(slug==='luce'&&entryPending&&s.kind==='walk')layer.dataset.r147Entry='approach';""")
    s=edit(s,"   if(s.kind==='turn'){facing=s.desired;pendingPhase=s.startPhase;fromTurn=true;}\n   else if(s.kind==='walk'){p={...s.to};pendingPhase=0;}",'''   if(s.kind==='turn'){facing=s.desired;pendingPhase=s.startPhase;fromTurn=slug!=='luce';}
   else if(s.kind==='walk'){
    p={...s.to};pendingPhase=0;
    if(slug==='luce'&&entryPending){entryPending=false;layer.dataset.r147Entry='arrived';}
   }''')
    s=edit(s," page(0);prewarm('work');prewarm('tool');"," page(0);if(slug!=='luce'){prewarm('work');prewarm('tool');}")
    s=edit(s,"/* R134: stage-only regional plant technicians.","/* R134 + r147-luce-aisle: stage-only regional plant technicians.")
    return s
def patch_luce(s):
    if 'r147-luce-aisle' in s.lower(): return s
    s=edit(s,"const here=new URL('./',document.currentScript.src), plantId=['crediti','energia'];",'''const here=new URL('./',document.currentScript.src), plantId=['crediti','energia'];
// R147-luce-aisle: prepare both original first frames as the city loads.
// Modal entry is held until the two workers can be painted in their aisle.
let crewModule;
const warmCrew=()=>crewModule??=(import(new URL('../r134-crew.mjs',here).href)
 .then(async m=>{await m.prepareLuceCrews();return m;})
 .catch(error=>{crewModule=null;console.warn('Preparazione tecnici Luce',error);return null;}));
if(new URL(location.href).searchParams.get('c')==='luce')void warmCrew();''')
    s=edit(s," void import(new URL('../r134-crew.mjs',here).href).then(m=>m.mountRegionalCrews(dialog,views,'luce')).catch(error=>{dialog.dataset.r134CrewError=String(error);console.warn('Tecnici della Centrale delle Tre Lampade',error)});","")
    s=edit(s," try{draw();dialog.showModal();opened=true;machineAudio?.arm();frameHud();tick=setInterval(draw,1000);back.focus({preventScroll:true});return true;}\n catch{machineAudio?.close();releaseHud();dialog.remove();opened=false;return false;}",''' opened=true;
 const show=m=>{
  if(!dialog.isConnected){opened=false;return;}
  try{
   draw();m?.mountRegionalCrews(dialog,views,'luce');dialog.showModal();
   machineAudio?.arm();frameHud();tick=setInterval(draw,1000);back.focus({preventScroll:true});
  }catch(error){machineAudio?.close();releaseHud();dialog.remove();opened=false;onClose?.();console.warn('Apertura Centrale delle Tre Lampade',error);}
 };
 void warmCrew().then(show);
 return true;''')
    return s
def main():
    root=Path(sys.argv[1])
    for name,fn in [('campagna/centrali/r134-crew.mjs',patch_crew),('campagna/centrali/luce/luce.js',patch_luce)]:
        path=root/name;old=path.read_text();new=fn(old)
        if old!=new:path.write_text(new)
    print("R147 Luce aisle applied")
if __name__=='__main__':main()
