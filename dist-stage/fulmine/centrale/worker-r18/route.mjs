/* Native shared worker state. No resource or save mutations. */
export function createCentralPlan({meta,projection,RIGHT,THREE,slots,workY,makeWalkway}){
 const W=512,energySlots=[.183,.395,.609,.823],energyScale=1.025,energyY=.676*768+11.7,rear={x:.817,y:.547*768+7,scale:.71};
 let room=null,queue=[],seg=null,elapsed=0,position=null,currentSlot=null,requested=null,entrySeen=false,firstWork=false,lastFrame=null,workRepeats=0;
 function pos(r,slot=0){return r==='crediti'?{x:slots[slot],y:workY,scale:1}:{x:energySlots[slot],y:energyY,scale:energyScale};}
 function displacement(name,scale,heading=0){const d=new THREE.Vector3(...meta[name].delta).applyAxisAngle(new THREE.Vector3(0,1,0),heading);return projection([d.x,d.y,d.z],scale);}
 function endOf(name,start,heading=0){const d=displacement(name,start.scale,heading);return{x:start.x+d.x/W,y:start.y+d.y,scale:start.scale};}
 function anchorTo(name,end,heading=0){const d=displacement(name,end.scale,heading);return{x:end.x-d.x/W,y:end.y-d.y,scale:end.scale};}
 function add(name,start,phase,slot=null,options={}){const c=meta[name];queue.push({name,start,phase,slot,room,heading:options.heading??0,upper:!!options.upper,upperOnly:!!options.upperOnly,visible:options.visible!==false,duration:c.duration,end:options.end??endOf(name,start,options.heading),toSlot:options.toSlot,frames:options.frames??null});return endOf(name,start,options.heading);}
 function pause(start,seconds){queue.push({name:'work',start,phase:'transito',slot:null,room,heading:0,upper:false,visible:false,duration:seconds,end:start});}
 function entrance(r,slot=0,initial=false){room=r;position=null;currentSlot=null;const p=pos(r,slot),name=initial&&r==='crediti'&&!entrySeen&&slot===0?'entry-live':'return-west';if(name==='entry-live')entrySeen=true;const start=anchorTo(name,p);add(name,start,'ingresso',slot,{toSlot:slot,end:p});firstWork=name==='entry-live';}
 function work(slot,build=false,lower=false){const p=position??pos(room,slot);const name=lower&&meta['energy-low-work']?'energy-low-work':firstWork?'work-first':'work';firstWork=false;add(name,p,build?'costruzione':lower?'controllo celle':'lavoro deposito',slot,{toSlot:slot,end:p});}
 function goto(slot){const p=pos(room,slot);if(currentSlot===slot&&position)return;
  if(currentSlot!==null&&position&&slot>currentSlot){let q=position;for(let i=currentSlot+1;i<=slot;i++){const clip='transfer-'+(i+1);q=add(clip,q,'spostamento deposito '+(i+1),i,{toSlot:i});}if(Math.abs(q.x-p.x)*W<15)return;queue=[];}
  if(position){const end=add('exit-east',position,'uscita tecnica',null);pause(end,.65);}
  add('return-west',anchorTo('return-west',p),'ingresso',slot,{toSlot:slot,end:p});
 }
 function creditTour(){const p=position??pos(room,currentSlot??0),out=add('exit-east',p,'uscita pianerottolo');pause(out,.8);const f=makeWalkway();queue.push({name:'shared-walk-cycle',start:{x:f[0].x,y:f[0].y,scale:f[0].scale},phase:'passaggio pianerottolo',room,slot:null,heading:f[0].heading,upper:true,upperOnly:true,visible:true,duration:f.length/30,end:out,frames:f});pause(out,.8);const target=pos(room,0);add('return-west',anchorTo('return-west',target),'ritorno deposito',0,{toSlot:0,end:target});}
 function energyTour(){const p=position??pos(room,0);if(currentSlot!==0){goto(0);workRepeats=2;return;}add('energy-to-rear',p,'percorso al macchinario energia',null,{end:rear});add('work',rear,'controllo macchinario energia',null,{end:rear,heading:Math.PI/2});const target=pos(room,0);add('energy-from-rear',rear,'ritorno alle celle',0,{toSlot:0,end:target});}

 function resetTo(r,slot,initial=false){queue=[];seg=null;elapsed=0;room=r;position=null;currentSlot=null;workRepeats=0;entrance(r,slot,initial);}
 function next(state){if(queue.length){seg=queue.shift();elapsed=0;return;}if(state.building===room){if(currentSlot!==state.target){goto(state.target);if(queue.length){seg=queue.shift();elapsed=0;return;}}work(state.target,true,room==='risorsa');}else{if(currentSlot===null){entrance(room,0,false);}else if(workRepeats<2){work(currentSlot,false,room==='risorsa');workRepeats++;}else{workRepeats=0;room==='crediti'?creditTour():energyTour();}}seg=queue.shift()??null;elapsed=0;}
 function advance(state,dt){const desired=state.building??state.visible;if(room===null){resetTo(desired,state.building?state.target:0,true);requested=state.building?`${state.building}:${state.target}`:null;}else if(room!==desired){resetTo(desired,state.building?state.target:0,false);requested=state.building?`${state.building}:${state.target}`:null;}
 const req=state.building?`${state.building}:${state.target}`:null;if(req!==requested){requested=req;queue=[];workRepeats=0;if(!seg&&req)goto(state.target);}
 if(!seg)next(state);if(!seg)return lastFrame;elapsed+=dt;if(elapsed>=seg.duration){position=seg.end;if(seg.toSlot!==undefined)currentSlot=seg.toSlot;else if(seg.phase.includes('uscita')||seg.phase==='transito'||seg.phase.includes('corridoio'))currentSlot=null;seg=null;next(state);if(!seg)return lastFrame;}
 if(seg.frames){const tick=Math.min(seg.frames.length-1,Math.floor(elapsed*30));const f=seg.frames[tick];return lastFrame={...f,t:f.t+elapsed-tick/30,room:seg.room,phase:seg.phase,slot:null};}
 const t=seg.visible?Math.min(elapsed,meta[seg.name].duration):0;return lastFrame={clip:seg.name,t,f:Math.floor(t*30),x:seg.start.x,y:seg.start.y,scale:seg.start.scale,heading:seg.heading,upper:seg.upper,upperOnly:seg.upperOnly,visible:seg.visible,phase:seg.phase,slot:seg.slot,room:seg.room};}
 return{advance};
}
