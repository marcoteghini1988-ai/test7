import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Addetti Arena: aggancio non univoco: '+a.slice(0,100));return s.replace(a,b);};
const names=['normal','wagers','arenas','daily','elite'];
export function patchHome(s){
 return one(s,'outsideBattle&&<StageHomeGuide room={panel}/>','outsideBattle&&panel!==\'arena\'&&<StageHomeGuide room={panel}/>');
}
export function patchPanel(s){
 s="import {arenaAttendantArt,arenaAttendantRole} from './ArenaOrbit.jsx';\n"+s;
 s=one(s,' paused={!!page}/>',' paused={!!page} onAttendant={()=>show(\'rules\')} onDoor={()=>{if(playable)modeActions[mode]();}} doorEnabled={playable}/>');
 s=one(s,"    <button type=\"button\" className=\"jade-key\" onClick={()=>show('rules')}>{t.info}</button>\n", "");
 s=one(s,'   <header><strong>{t[mode]}</strong><button className="jade-key" onClick={()=>show(null)}>{t.close}</button></header>', `   <header className="arena-attendant-dialog"><img src={arenaAttendantArt[mode]} alt=""/><div><strong>{arenaAttendantRole(mode,t.lang)}</strong><small>{t[mode]}</small></div><button className="jade-key" onClick={()=>show(null)}>{t.close}</button></header>`);
 return s;
}
export function patchOrbit(s){
 const imports=names.map((p,i)=>"import worker"+i+" from './arena-attendants/"+p+".webp';").join('\n');
 s=one(s,'const entrances={normal,wagers,arenas,daily,elite};',`${imports}
 const entrances={normal,wagers,arenas,daily,elite};
 export const arenaAttendantArt={normal:worker0,wagers:worker1,arenas:worker2,daily:worker3,elite:worker4};
 const roleLabels={normal:'Allenatore del PvP normale',wagers:'Addetta alle puntate',arenas:'Maresciallo delle arene',daily:'Addetta alla sfida del giorno',elite:'Responsabile dell’Elite'};
 export const arenaAttendantRole=(mode,lang)=>lang==='it'?roleLabels[mode]:({en:'Arena attendant',fr:'Responsable de l’arène',de:'Arena-Aufseher',es:'Responsable de la arena',zh:'竞技场管理员'}[lang]??'Arena attendant');
 const actorOffsets={normal:464,wagers:154,arenas:451,daily:453,elite:444};`);
 s=one(s,'function renderer(canvas,stands,track,modes,crests,images){','function renderer(canvas,stands,track,modes,crests,images,workers,onPositions){');
 s=one(s,'  for(let x=0;x<w;x++){\n   const {bottom,entry,unit}', `  const actorBoxes=[],doorBoxes=[],current=wrap(Math.round(position),n);
  function merge(target,x,top,bottom){
   if(!target.length)target.push(x,top,x+1,bottom);
   else{target[1]=Math.min(target[1],top);target[2]=x+1;target[3]=Math.max(target[3],bottom);}
  }
  for(let x=0;x<w;x++){
   const {bottom,entry,unit}`);
 s=one(s,"   const gate=gates[wrap(index,n)];","   const gateIndex=wrap(index,n),gate=gates[gateIndex];");
 s=one(s,"   if(sourceX>=0&&sourceX<gate.width)ctx.drawImage(gate,sourceX,0,1,gate.height,x,bottom-429*unit,1,gate.height*unit);",`
   if(sourceX>=0&&sourceX<gate.width)ctx.drawImage(gate,sourceX,0,1,gate.height,x,bottom-429*unit,1,gate.height*unit);
   const person=workers[gateIndex],anchor=actorOffsets[modes[gateIndex]],floorY=bottom+12*unit;
   const height=108*unit,width=76,ratio=(sourceX-anchor+width/2)/width;
   if(person&&ratio>=0&&ratio<1){
    const shade=Math.max(0,1-((ratio-.5)*3.2)**2);if(shade){ctx.fillStyle='rgba(10,9,13,'+(.34*shade)+')';ctx.fillRect(x,floorY-2*unit,1,6*unit);}
    const src=Math.min(person.width-1,ratio*person.width);
    ctx.drawImage(person,src,0,1,person.height,x,floorY-height,1,height);
    if(gateIndex===current)merge(actorBoxes,x,floorY-height,floorY);
   }
   if(gateIndex===current&&sourceX>=232&&sourceX<=365)merge(doorBoxes,x,bottom-165*unit,bottom+7*unit);`);
 s=one(s,"  canvas.parentElement.style.setProperty('--vista'","  onPositions?.({actor:actorBoxes,door:doorBoxes});\n  canvas.parentElement.style.setProperty('--vista'");
 s=one(s,'{upperGallery,modes,mode,select,t,crests,status,paused}','{upperGallery,modes,mode,select,t,crests,status,paused,onAttendant,onDoor,doorEnabled}');
 s=one(s,' const n=modes.length;\n useEffect(()=>{',` const n=modes.length;
 const doorRef=useRef(null),actorRef=useRef(null),hit=useRef({actor:[],door:[]});
 function setPins(next){
  hit.current=next;
  for(const key of ['actor','door']){
   const node=key==='actor'?actorRef.current:doorRef.current,l=next[key],c=canvas.current;
   if(!node||!c)continue;
   node.hidden=!l.length;
   if(l.length)Object.assign(node.style,{left:l[0]/c.width*100+'%',top:l[1]/c.height*100+'%',width:(l[2]-l[0])/c.width*100+'%',height:(l[3]-l[1])/c.height*100+'%'});
  }
 }
 function hitAt(e){
  if(paused||Math.abs(position.current-target.current)>.09)return '';
  const c=canvas.current;if(!c)return '';
  const r=c.getBoundingClientRect(),x=(e.clientX-r.left)*c.width/r.width,y=(e.clientY-r.top)*c.height/r.height;
  const pad=7*c.width/r.width;
  const hitBox=(box,expand)=>box.length&&x>=box[0]-expand&&x<=box[2]+expand&&y>=box[1]-expand&&y<=box[3]+expand;
  return hitBox(hit.current.actor,pad)?'actor':hitBox(hit.current.door,0)&&doorEnabled?'door':'';
 }
 useEffect(()=>{`);
 s=one(s,"...modes.map(id=>entrances[id])].map(load)).then(([bank,visor,rig,box,upper,track,...images])=>{","...modes.map(id=>entrances[id])].map(load).concat(modes.map(id=>load(arenaAttendantArt[id]).catch(()=>null)))).then(([bank,visor,rig,box,upper,track,...art])=>{");
 s=one(s,'renderer(el,[bank,visor,rig,box,upper],track,modes,crests,images);','renderer(el,[bank,visor,rig,box,upper],track,modes,crests,art.slice(0,n),art.slice(n),setPins);');
 s=one(s,'  if(!d.horizontal)return;\n  cancelAnimationFrame(motion.current);',`  if(!d.horizontal){
   if(e.type==='pointerup'&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<9){
    const zone=hitAt(e);if(zone==='actor')onAttendant?.();else if(zone==='door')onDoor?.();
   }
   return;
  }
  cancelAnimationFrame(motion.current);`);
 s=one(s,"  const next={ArrowLeft", "  if(e.target!==e.currentTarget)return;\n  const next={ArrowLeft");
 s=one(s,'  <canvas ref={canvas} aria-hidden="true"/>',`  <canvas ref={canvas} aria-hidden="true"/>
  <button type="button" ref={actorRef} hidden className="arena-world-target" aria-label={arenaAttendantRole(mode,t.lang)+' · '+t[mode]} onClick={onAttendant}/>
  <button type="button" ref={doorRef} hidden className="arena-world-target" disabled={!doorEnabled} aria-label={t.enter+' · '+t[mode]} onClick={onDoor}/>`);
 return s;
}
export function patchCss(s){return s+`
.arena-room .arena-view>button.arena-world-target{position:absolute;appearance:none;-webkit-appearance:none;min-width:0!important;min-height:0!important;margin:0!important;padding:0!important;background:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;pointer-events:none!important;z-index:1}
.arena-room .arena-view>button.arena-world-target[hidden]{display:none!important}
.arena-room .arena-view>button.arena-world-target:not(:focus-visible){opacity:0!important}
.arena-room .arena-view>button.arena-world-target:focus-visible{opacity:1!important;outline:2px solid #e8c586;outline-offset:3px}
.arena-room dialog header.arena-attendant-dialog{min-height:62px;justify-content:start;padding:4px 0;gap:8px}
.arena-attendant-dialog img{width:53px;height:53px;object-fit:cover;object-position:center 10%;background:#10222b;border:1px solid #d6aa6840}
.arena-attendant-dialog strong,.arena-attendant-dialog small{display:block;color:#ffdf9f;font:700 clamp(12px,3.8vw,16px)/1.2 system-ui}
.arena-attendant-dialog small{color:#c3dfda;font-size:.81em;margin-top:3px}
.arena-attendant-dialog button{margin-left:auto}
`;}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 if(process.env.STAGE_NATIVE_UNLOCKS!=='1')throw Error('Solo nel collaudo.');
 const source=join(resolve(process.argv[2]||'.'),'src','overhaul');
 const fileMap={'ApprovedVillageHome.jsx':patchHome,'VillagePanels.jsx':patchPanel,'ArenaOrbit.jsx':patchOrbit,'ArenaRoom.css':patchCss};
 const result=await Promise.all(Object.entries(fileMap).map(async([rel,f])=>[join(source,rel),f(await readFile(join(source,rel),'utf8'))]));
 const dir=join(source,'arena-attendants');await mkdir(dir,{recursive:true});
 for(const name of names){const bytes=Buffer.from((await readFile(new URL(name+'.b64',import.meta.url),'utf8')).trim(),'base64');if(bytes.subarray(8,12).toString()!=='WEBP')throw Error('Art Arena non valido: '+name);await writeFile(join(dir,name+'.webp'),bytes);}
 await Promise.all(result.map(([file,value])=>writeFile(file,value)));
}

