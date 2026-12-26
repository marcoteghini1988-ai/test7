// A short frame stall must not teleport a projectile from launch to aftermath.
// This clock is local to one rapid visual phase. It never advances game time.
export function createRobotPresentationClock(pace,start){
 let previous=start,elapsed=0;
 const cues=new Set(),listeners=new Set();
 return {
  get elapsed(){return elapsed;},
  advance(now,visible=true){
   const delta=Math.max(0,now-previous);previous=Math.max(previous,now);
   elapsed+=Math.min(delta,visible?100:Infinity)*pace;
   const due=[...cues].filter(c=>c.at<=elapsed).sort((a,b)=>a.at-b.at);
   for(const cue of due){if(!cues.delete(cue))continue;try{cue.fn();}catch(e){queueMicrotask(()=>{throw e;});}}
   for(const fn of listeners)fn();
   return elapsed;
  },
  schedule(at,fn){const cue={at,fn};cues.add(cue);return ()=>cues.delete(cue);},
  subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn);}
 };
}
export const presentationAge=(clock,now,startedAt,pace=1)=>clock?clock.elapsed:(now-startedAt)*pace;
export function schedulePresentation(clock,at,callback,startedAt,pace=1){
 if(clock)return clock.schedule(at,callback);
 const id=window.setTimeout(callback,Math.max(0,at/pace-(performance.now()-startedAt)));
 return ()=>window.clearTimeout(id);
}
