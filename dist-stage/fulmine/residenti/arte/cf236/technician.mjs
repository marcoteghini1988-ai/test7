/* R236 — independent original technician. No old character, rig, sprites,
   poses, route tables or motion clips. The room/economy remain native. */
import * as T from '../../../../valigia3d/three/build/three.module.js';
import {GLTFLoader} from './GLTFLoader.js';
const base=new URL('./',import.meta.url),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),smooth=t=>{t=clamp(t);return t*t*(3-2*t)},TAU=Math.PI*2;
const ASSETS=new URL('./',import.meta.url),STRIDE=.80,HEIGHT=1.842,SCALE_FLOOR=.141,SCALE_UPPER=.074;
const yawMix=(a,b,t)=>a+((b-a+Math.PI*3)%TAU-Math.PI)*t;
const style=(el,s)=>Object.assign(el.style,s);
const make=(d,tag,cls)=>Object.assign(d.createElement(tag),{className:cls});
async function model(){const paths=Array.from({length:6},(_,i)=>new URL('technician-'+String(i).padStart(2,'0')+'.bin',base));
 const bytes=await Promise.all(paths.map(async p=>{let response=await fetch(p);if(!response.ok)throw Error('Modello tecnico non disponibile');return new Uint8Array(await response.arrayBuffer())}));const all=new Uint8Array(bytes.reduce((n,b)=>n+b.length,0));let o=0;for(const b of bytes){all.set(b,o);o+=b.length}return await new Promise((ok,no)=>new GLTFLoader().parse(all.buffer,base.href,ok,no))}
export function mountTechnician({dialog,pane,name,description,seen,markSeen}){
 const doc=pane.ownerDocument,win=doc.defaultView,reduced=win.matchMedia('(prefers-reduced-motion: reduce)');let dead=false,active=false,ready=false,raf=0,last=0,renderer,camera,modelScene,mixer,actions={},current,shadow,actor,groundY=.93,triangles=0,clickPause=false,introShown=seen();
 const host=make(doc,'div','r236-resident-stage');style(host,{position:'absolute',inset:'0',pointerEvents:'none',zIndex:'9',overflow:'hidden'});
 actor=make(doc,'button','r236-actor');actor.type='button';actor.setAttribute('aria-label',name+', tecnico dei depositi');actor.title=name;
 style(actor,{position:'absolute',padding:'0',margin:'0',border:'0',background:'transparent',outline:'none',boxShadow:'none',pointerEvents:'auto',touchAction:'manipulation',aspectRatio:'260/340',display:'none'});
 shadow=make(doc,'div','r236-contact-shadow');style(shadow,{position:'absolute',left:'50%',bottom:'8%',width:'58%',height:'8%',transform:'translateX(-50%)',borderRadius:'50%',background:'radial-gradient(ellipse, #120e0b82 0%, #120e0b48 35%, transparent 72%)',pointerEvents:'none'});actor.append(shadow);host.append(actor);
 const rail=make(doc,'img','r236-rail-occluder');rail.src=new URL('upper-rail.webp',base).href;rail.alt='';rail.draggable=false;style(rail,{position:'absolute',inset:'0',width:'100%',height:'100%',objectFit:'fill',pointerEvents:'none',zIndex:'10',display:'none'});pane.append(host,rail);
 const partial=make(doc,'img','r236-deposit-under-construction');partial.src=new URL('../../../centrale/modulo-crediti.webp',base).href;partial.alt='';partial.draggable=false;style(partial,{position:'absolute',zIndex:'2',pointerEvents:'none',objectFit:'fill',display:'none',transform:'translate(-50%,-100%)'});pane.append(partial);
 const bubble=make(doc,'section','vt-resident-layer vt-centrale-dialogue');bubble.hidden=true;bubble.setAttribute('aria-label','Dialogo con '+name);const sheet=make(doc,'div','vt-resident-speech'),portrait=make(doc,'img','vt-resident-portrait'),copy=make(doc,'div','vt-resident-copy'),title=make(doc,'h3',''),line=make(doc,'p',''),close=make(doc,'button','vt-resident-next jade-key');title.textContent=name;line.textContent=description;portrait.src=new URL('portrait.webp',base).href;portrait.alt='';close.type='button';close.textContent='Continua';copy.append(title,line,close);sheet.append(portrait,copy);bubble.append(sheet);dialog.append(bubble);
 function speak(){if(dead||!active||!ready)return;clickPause=true;bubble.hidden=false;actor.setAttribute('aria-expanded','true');markSeen();introShown=true}function silence(){clickPause=false;bubble.hidden=true;actor.setAttribute('aria-expanded','false')}actor.addEventListener('click',speak);close.addEventListener('click',silence);
 let pos={x:-.055,y:.769,h:SCALE_FLOOR,zone:'floor',yaw:Math.PI/2},queue=[],segment=null,age=0,distance=0,idleTime=0,workSlot=0,cycles=0,lastA='Idle';
 const props=()=>[...pane.querySelectorAll('.fc-prop')];
 const level=()=>Math.min(3,Math.max(0,Number(pane.dataset.miglioramento)||0));const building=()=>pane.hasAttribute('data-in-lavorazione');
 const slotX=i=>{const n=props()[i];let x=parseFloat(n?.style.getPropertyValue('--x'))/100;return Number.isFinite(x)?x:[.199,.402,.602,.806][i]};
 const target=()=>building()?Math.min(3,level()+1):level();
 function addMove(x,y,zone,atSpeed=.78){queue.push({kind:'move',to:{x,y,h:zone==='upper'?SCALE_UPPER:SCALE_FLOOR,zone},speed:atSpeed})}
 function addTurn(yaw){queue.push({kind:'turn',yaw,duration:.85})}
 function setAt(x,y,zone,yaw){queue.push({kind:'reposition',to:{x,y,h:zone==='upper'?SCALE_UPPER:SCALE_FLOOR,zone,yaw}})}
 function planWork(){workSlot=target();let x=slotX(workSlot);let side=x>.70?-1:1;let at=x+side*.052;let yaw=side>0?-Math.PI*.73:Math.PI*.73;
  if(pos.zone!=='floor')return;let dir=at>=pos.x?Math.PI/2:-Math.PI/2;
  addTurn(dir);addMove(at,.758,'floor');addTurn(yaw);queue.push({kind:'inspect',duration:building()?5.8:6.0,build:building(),slot:workSlot});
 }
 function planCircuit(){
  // The actual room has side passages behind the architecture, not a way
  // through the deposit cabinets. Walk beyond the right edge, then enter
  // the upper corridor from its right-hand opening behind the foreground rail.
  addTurn(Math.PI/2);addMove(1.055,.775,'floor',.86);queue.push({kind:'offscreen',duration:1.75});setAt(.795,.475,'upper',-Math.PI/2);addMove(.210,.475,'upper',.90);queue.push({kind:'offscreen',duration:1.7});setAt(-.055,.769,'floor',Math.PI/2);cycles++;
 }
 function initial(){workSlot=target();let x=slotX(workSlot),side=x>.70?-1:1;addMove(x+side*.052,.758,'floor',.78);addTurn(side>0?-Math.PI*.73:Math.PI*.73);queue.push({kind:'inspect',duration:building()?5.8:6,build:building(),slot:workSlot,intro:true});}
 function syncPartial(){const n=props()[Math.min(3,level()+1)];if(!building()||!n||level()>=3){partial.style.display='none';return}const progress=clamp(Number(pane.dataset.cf75Progress)||0);for(const [k,v] of [['left','--x'],['top','--y'],['width','--w'],['height','--h']])partial.style[k]=n.style.getPropertyValue(v);partial.style.clipPath=`inset(${Math.round((1-(.34+.63*progress))*100)}% 0 0 0)`;partial.style.display='block';}
 function next(){let q=queue.shift();if(!q){planWork();q=queue.shift()||{kind:'idle',duration:1};}if(q.kind==='reposition'){pos={...q.to};distance=0;segment=null;return next()}
  segment=q;age=0;q.start={...pos};if(q.kind==='move'){
   const r=pane.getBoundingClientRect(),width=r.width,height=r.height;const screenDistance=Math.hypot((q.to.x-pos.x)*width,(q.to.y-pos.y)*height);const m=screenDistance/(height*pos.h/HEIGHT);q.meters=m;q.duration=Math.max(.35,m/q.speed+.26);q.yaw=q.to.x>=pos.x?Math.PI/2:-Math.PI/2;
  }if(q.kind==='inspect'){workSlot=q.slot;pane.dataset.r236WorkSlot=String(workSlot);if(q.intro&&!introShown)speak();}
 }
 function position(){let r=pane.getBoundingClientRect();const h=r.height*pos.h*2.15/HEIGHT, w=h*260/340;style(actor,{left:(pos.x*100)+'%',top:(pos.y*100)+'%',height:h+'px',width:w+'px',transform:`translate(-50%,-${groundY*100}%)`,display:segment?.kind==='offscreen'?'none':'block'});shadow.style.bottom=(1-groundY)*100+'%';host.style.clipPath=pos.zone==='upper'?'inset(0 25.5% 0 27%)':'none';rail.style.display=pos.zone==='upper'?'block':'none';
  pane.dataset.r236Zone=pos.zone;pane.dataset.r236X=pos.x.toFixed(4);pane.dataset.r236Y=pos.y.toFixed(4);pane.dataset.r236Yaw=pos.yaw.toFixed(4);pane.dataset.r236Action=lastA;}
 function pose(weights,times){for(const [n,a] of Object.entries(actions)){const w=weights[n]||0;a.enabled=true;a.setEffectiveWeight(w);a.paused=true;if(times[n]!==undefined)a.time=Math.min(a.getClip().duration-.000001,Math.max(0,times[n]));}modelScene.rotation.y=pos.yaw;mixer.update(0);renderer.render(current,camera);if(win.__r236QA){let on={};for(const n of ['foot.L','foot.R','hand.L','hand.R','head']){let b=modelScene.getObjectByName(n);if(!b)modelScene.traverse(x=>{if(x.isBone&&x.name.replace(/[^a-zA-Z0-9]/g,'').toLowerCase()===n.replace(/[^a-zA-Z0-9]/g,'').toLowerCase())b=x});if(b){const world=b.getWorldPosition(new T.Vector3()),v=world.clone().project(camera);on[n]=[(v.x+1)*.5,(1-v.y)*.5,world.y]}}pane.__r236Pose=on;}}
 function step(now){raf=0;if(!active||!ready||dead)return;let dt=last?Math.min(.10,Math.max(0,(now-last)/1000)):0;last=now;if(document.hidden){last=0;raf=win.requestAnimationFrame(step);return}idleTime+=dt;syncPartial();
  if(!segment)next();if(clickPause||reduced.matches){lastA='Idle';pose({Idle:1},{Idle:idleTime%2.4});position();raf=win.requestAnimationFrame(step);return;}
  let q=segment;age+=dt;let t=clamp(age/(q.duration||1)),w={Idle:1},tm={Idle:idleTime%2.4};
  if(q.kind==='move'){
   // Acceleration/deceleration based on distances, phase follows actual root displacement.
   const ramp=Math.min(.13, .22/q.duration),progress=t<ramp?t*t/(2*ramp*(1-ramp)):t>1-ramp?1-(1-t)*(1-t)/(2*ramp*(1-ramp)):(t-ramp/2)/(1-ramp);
   let x=q.start.x+(q.to.x-q.start.x)*progress,y=q.start.y+(q.to.y-q.start.y)*progress;const r=pane.getBoundingClientRect();distance+=Math.hypot((x-pos.x)*r.width,(y-pos.y)*r.height)/(r.height*pos.h/HEIGHT);pos.x=x;pos.y=y;pos.h=q.to.h;pos.zone=q.to.zone;pos.yaw=q.yaw;const wt=smooth(t/ramp)*(1-smooth((t-1+ramp)/ramp));w={Walk:wt,Idle:1-wt};tm.Walk=(distance/STRIDE%1)*actions.Walk.getClip().duration;lastA='Walk';pane.dataset.r236Phase=(distance/STRIDE%1).toFixed(4);
  }else if(q.kind==='turn'){pos.yaw=yawMix(q.start.yaw,q.yaw,smooth(t));const wt=Math.sin(Math.PI*t)**.6;w={Pivot:wt,Idle:1-wt};tm.Pivot=t*actions.Pivot.getClip().duration;lastA='Pivot';}
  else if(q.kind==='inspect'){const n=q.build?'Build':'Inspect';w={[n]:1};tm[n]=t*actions[n].getClip().duration;lastA=n;pane.dataset.r236WorkSlot=String(q.slot);pane.dataset.r236Contact= t>.12&&t<.88?'deposit':'idle';}
  else{lastA='Idle';delete pane.dataset.r236Contact;}
  pose(w,tm);position();if(t>=1){const ended=q.kind;segment=null;if(ended==='inspect'){
    const newTarget=target();if(newTarget!==workSlot||building()&& !q.build){planWork();}else if(queue.length===0){planCircuit();}
  }if(ended==='offscreen'&&queue.length===0)planWork();}
  raf=win.requestAnimationFrame(step);
 }
 const assets=Promise.all([model(),portrait.decode(),rail.decode(),partial.decode()]).then(([g])=>{
  if(dead)return;const s=new T.Scene();renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});renderer.setClearColor(0x000000,0);renderer.setPixelRatio(1);renderer.setSize(300,392,false);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.NoToneMapping;style(renderer.domElement,{position:'absolute',inset:'0',width:'100%',height:'100%',display:'block',pointerEvents:'none'});renderer.domElement.setAttribute('aria-hidden','true');actor.append(renderer.domElement);
  const half=2.15*.5,asp=300/392;camera=new T.OrthographicCamera(-half*asp,half*asp,half,-half,.1,20);camera.position.set(0,1.42,5);camera.lookAt(0,.92,0);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);groundY=(1-new T.Vector3(0,0,0).project(camera).y)*.5;
  s.add(new T.HemisphereLight(0xffebd5,0xb0becb,3.0));let key=new T.DirectionalLight(0xffdeb4,2.9);key.position.set(-2,3,4);s.add(key);let rim=new T.DirectionalLight(0x67d2ee,.76);rim.position.set(2,2,-3);s.add(rim);let fill=new T.DirectionalLight(0xf7eee3,1.3);fill.position.set(2,.8,4);s.add(fill);
  modelScene=g.scene;s.add(modelScene);current=s;modelScene.traverse(o=>{if(o.isMesh){o.frustumCulled=false;triangles+=o.geometry.index?o.geometry.index.count/3:o.geometry.attributes.position.count/3;}});mixer=new T.AnimationMixer(modelScene);for(const clip of g.animations){let a=mixer.clipAction(clip);a.play();a.paused=true;a.setEffectiveWeight(0);actions[clip.name]=a}for(const n of ['Idle','Walk','Pivot','Inspect','Build'])if(!actions[n])throw Error('Animazione originale mancante: '+n);
  ready=true;pane.dataset.r236Ready='true';pane.dataset.r236Triangles=String(triangles);pane.dataset.r236Model='original-from-empty-blender';initial();if(active){last=0;raf=win.requestAnimationFrame(step)}
 }).catch(e=>{if(!dead){pane.dataset.r236Error=String(e);console.error('Tecnico originale R236',e)}});
 return {update(on){if(dead||active===on)return;active=on;if(!on){silence();win.cancelAnimationFrame(raf);raf=0;actor.style.display='none';rail.style.display='none';partial.style.display='none';last=0;}else if(ready){last=0;raf=win.requestAnimationFrame(step);}},dispose(){dead=true;win.cancelAnimationFrame(raf);renderer?.dispose();modelScene?.traverse(o=>{if(o.isMesh){o.geometry?.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material]){m?.map?.dispose();m?.dispose()}}});host.remove();rail.remove();partial.remove();bubble.remove();delete pane.dataset.r236Ready;},whenReady:()=>assets};
}
