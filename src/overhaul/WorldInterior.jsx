import React,{useCallback,useMemo,useState,useRef} from 'react';
import {WorldStage} from './worldStage.jsx';
import {createWorldAvatar} from './worldAvatar.js';
import {worldRoute} from './worldNavigation.js';
const pavement='/assets/village-warm/pavement-muted.webp',ground='/assets/village-warm/ground-muted.webp';
import './WorldInterior.css';

const ROOMS={
 shop:{title:'Mercato delle Carte',subtitle:'Pacchetti e mazzi',palette:'#d4a05a',stations:[{id:'shop',label:'Bancone pacchetti',x:0,z:-5.5,walkX:0,walkZ:-3.3},{id:'shop-decks',label:'Mazzi speciali',x:-5.4,z:-.8,walkX:-3.2,walkZ:-.8}]},
 command:{title:'Centro Comando',subtitle:'Campagna e classifiche',palette:'#6caeae',stations:[{id:'command',label:'Mappa obiettivi',x:0,z:-5.4,walkX:0,walkZ:-3.2},{id:'command-ranking',label:'Classifiche',x:5.4,z:-.8,walkX:3.2,walkZ:-.8}]},
 challenges:{title:'Sala delle Sfide',subtitle:'Contratti e ricompense',palette:'#9eb87b',stations:[{id:'challenges',label:'Bacheca missioni',x:0,z:-5.4,walkX:0,walkZ:-3.2},{id:'challenges-reward',label:'Banco ricompense',x:5.4,z:-.8,walkX:3.2,walkZ:-.8}]},
 arena:{title:'Arena dei Duelli',subtitle:'Scegli l’incontro',palette:'#c17671',stations:[{id:'arena-weekly',label:'Duelli settimanali',x:-4.8,z:-4.6,walkX:-4.8,walkZ:-2.5},{id:'arena-daily',label:'Sfida giornaliera',x:4.8,z:-4.6,walkX:4.8,walkZ:-2.5}]},
};
const bounds={minX:-7.1,maxX:7.1,minZ:-6.4,maxZ:8.2};
function layoutRoom(T,type,room){
 const group=new T.Group(),owned=new Set(),materials=new Set(),textures=new Set(),moving=[],characters=[];
 const geo={box:new T.BoxGeometry(1,1,1),cyl:new T.CylinderGeometry(1,1,1,32),sphere:new T.SphereGeometry(1,16,10),torus:new T.TorusGeometry(1,.04,8,40)};Object.values(geo).forEach(g=>owned.add(g));
 const m=(color,opts={})=>{const a=new T.MeshStandardMaterial({color,roughness:.72,metalness:.13,...opts});materials.add(a);return a;};
 const tex=(url,x,y)=>{const t=new T.TextureLoader().load(url);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(x,y);t.anisotropy=4;textures.add(t);return t;};
 const oak=m('#886f57',{map:tex('/assets/village-warm/wood.webp',2,2),roughness:.8}),iron=m('#344346',{roughness:.45,metalness:.6}),copper=m('#a57a44',{roughness:.36,metalness:.7}),sandstone=m('#c9b99c',{map:tex('/assets/village-warm/sandstone.webp',3,3),roughness:.9}),trim=m('#594e3e'),ivory=m('#e4dbc2'),dark=m('#192d2c'),glow=m(room.palette,{emissive:room.palette,emissiveIntensity:.45}),glass=m('#5faeaa',{metalness:.28,roughness:.25,emissive:'#326c68',emissiveIntensity:.35}),stone=m('#dad7cf',{map:tex(pavement,7,8),roughness:1}),yard=m('#c4c7bb',{map:tex(ground,12,12),roughness:1});
 function make(g,mat,x,y,z,sx=1,sy=1,sz=1,ry=0,parent=group){const a=new T.Mesh(g,mat);a.position.set(x,y,z);a.scale.set(sx,sy,sz);a.rotation.y=ry;a.castShadow=true;a.receiveShadow=true;parent.add(a);return a;}
 const b=(mat,x,y,z,sx,sy,sz,ry=0,parent)=>make(geo.box,mat,x,y,z,sx,sy,sz,ry,parent);
 const c=(mat,x,y,z,sx,sy,sz,ry=0,parent)=>make(geo.cyl,mat,x,y,z,sx,sy,sz,ry,parent);
 function plane(mat,x,y,z,sx,sz){const g=new T.PlaneGeometry(sx,sz);owned.add(g);const a=make(g,mat,x,y,z);a.rotation.x=-Math.PI/2;a.castShadow=false;return a;}
 plane(yard,0,-.18,0,48,52);b(trim,0,-.13,0,16,.35,20);plane(stone,0,.055,0,16,20);
 // Cutaway walls preserve camera and traversal. Masonry joints, arches, copper rails.
 b(sandstone,0,2.15,-9.6,15.8,4.3,.55);b(trim,0,.25,-9.3,16,.5,.24);b(copper,0,4.28,-9.3,16,.18,.28);
 for(let x=-7.5;x<=7.5;x+=3){b(trim,x,2.1,-9.23,.35,4.2,.4);b(copper,x,3.82,-8.99,.5,.11,.26);b(copper,x,.33,-8.98,.5,.14,.25);}
 for(const x of [-7.85,7.85]){b(sandstone,x,1.36,0,.4,2.7,19.2);b(copper,x,2.72,0,.47,.15,19.3);for(const z of [-7,-1,5]){b(trim,x,1.2,z,.56,2.45,.45);b(glow,x*.975,1.9,z,.09,.28,.21);}}
 for(let x=-6;x<=6;x+=3){b(iron,x,2.6,-9.16,1.72,1.63,.15);b(glass,x,2.6,-9.04,1.47,1.38,.08);b(copper,x,2.6,-8.98,.06,1.38,.07);b(copper,x,2.6,-8.98,1.47,.06,.07);}
 // Warm lamps with sculpted bracket and bead, fine metalwork.
 const lamp=(x,z)=>{c(iron,x,.08,z,.29,.18,.29);c(copper,x,.88,z,.065,1.6,.065);c(iron,x,1.7,z,.22,.1,.22);make(geo.sphere,glow,x,1.92,z,.17,.24,.17);for(let i=0;i<4;i++){const a=i*Math.PI/2;c(iron,x+.19*Math.cos(a),1.93,z+.19*Math.sin(a),.018,.44,.018);}c(copper,x,2.19,z,.25,.1,.25);const l=new T.PointLight(room.palette,8,5,2);l.position.set(x,1.9,z);group.add(l);};
 for(const x of [-6.8,6.8])for(const z of [-6.8,5.7])lamp(x,z);
 for(const x of [-2.9,2.9]){b(sandstone,x,1.25,9.3,.65,2.5,.65);b(copper,x,2.55,9.3,.75,.17,.75);}
 b(copper,0,.1,9.3,5.2,.13,.17);
 // Furnish the side aisles without obstructing the player routes.
 const plantMat=m('#5b7341',{roughness:.96}),leafMat=m('#789353',{roughness:.9}),cloth=m('#365a53',{roughness:.98}),paper=m('#d4c5a8',{roughness:.94});
 for(const x of [-6.55,6.55]){
  for(const z of [1.7,6.2]){
   c(copper,x,.105,z,.49,.19,.49);c(trim,x,.36,z,.42,.51,.42);c(copper,x,.62,z,.48,.13,.48);
   for(let i=0;i<7;i++){const a=i*Math.PI*2/7;const leaf=make(geo.sphere,i%2?plantMat:leafMat,x+.23*Math.cos(a),.88+(i%3)*.11,z+.23*Math.sin(a),.14,.36,.105,a);leaf.rotation.z=(i%2?1:-1)*.4;}
  }
  b(oak,x,.42,4.09,.77,.16,1.42);for(const z of [3.54,4.64])b(iron,x,.23,z,.65,.36,.14);b(copper,x,.53,4.09,.76,.05,1.38);
 }
 // Inlaid central aisle, decorative bronze medallion and runner.
 const rug=m('#987357',{roughness:.97});b(rug,0,.076,4.25,2.5,.018,3.0);b(cloth,0,.091,4.25,2.29,.015,2.78);b(copper,0,.104,4.25,2.12,.008,.04);
 for(const x of [-1.01,1.01])b(copper,x,.103,4.25,.04,.009,2.52);
 for(const z of [3.1,5.4]){b(paper,0,.106,z,1.98,.009,.055);for(const x of [-.75,0,.75])b(copper,x,.108,z,.14,.009,.14,Math.PI/4);}
 const crest=make(geo.torus,copper,0,.115,4.25,.49,.49,.49);crest.rotation.x=Math.PI/2;
 function counter(s){
  const wide=s.id==='shop'||s.id==='command'||s.id==='challenges',width=wide?4.2:2.35,x=s.x,z=s.z;
  b(trim,x,.51,z,width,.96,1.34);b(oak,x,.61,z+.68,width-.13,.8,.07);b(copper,x,1.04,z,width+.18,.18,1.51);b(oak,x,1.15,z,width+.1,.07,1.33);
  for(let j=0;j<Math.ceil(width/.57);j++){const xx=x-width/2+.28+j*.57;b(copper,xx,.63,z+.73,.054,.69,.06);b(iron,xx,.42,z+.76,.22,.04,.035);}
  b(iron,x,1.52,z-.34,.82,.62,.09);b(glass,x,1.52,z-.26,.69,.51,.07);b(glow,x,1.51,z-.20,.48,.05,.045);
  for(const side of [-1,1]){b(copper,x+side*(width/2-.28),1.21,z,.26,.14,.3);b(ivory,x+side*(width/2-.28),1.29,z,.19,.025,.22);}
  if(type==='shop'){for(let i=0;i<6;i++){const colors=[room.palette,'#89adbe','#9ca678','#b38273','#82b6b0','#d1b67e'];const pack=m(colors[i],{metalness:.3,roughness:.46});b(pack,x+(i%3-.95)*.37,1.22+Math.floor(i/3)*.12,z+.23,.24,.11,.36,(i%2-.5)*.11);b(copper,x+(i%3-.95)*.37,1.281+Math.floor(i/3)*.12,z+.23,.08,.012,.35);}}
 }
 room.stations.forEach(counter);
 // Real articulated character staffs the primary counter; visible face and idle motion.
 for(const [i,s] of room.stations.entries()){
  const attendant=createWorldAvatar(T,(i+type.length)%2?'female':'male');attendant.group.position.set(s.x,.08,s.z-1.2);attendant.group.rotation.y=0;attendant.group.scale.setScalar(.91);group.add(attendant.group);characters.push(attendant);moving.push(t=>attendant.update(t,false));
 }
 // Wall plaques are actual textured geometry with room-specific ornament, not detached menus.
 const cv=document.createElement('canvas');cv.width=512;cv.height=160;const ctx=cv.getContext('2d');ctx.fillStyle='#253a35';ctx.fillRect(0,0,512,160);ctx.strokeStyle='#baa570';ctx.lineWidth=6;ctx.strokeRect(9,9,494,142);ctx.font='bold 34px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#e9cf99';ctx.fillText(room.title.toUpperCase(),256,80);const sign=new T.CanvasTexture(cv);sign.colorSpace=T.SRGBColorSpace;textures.add(sign);const signmat=m('#ffffff',{map:sign,metalness:.1,roughness:.7});const signgeo=new T.PlaneGeometry(4.55,1.42);owned.add(signgeo);make(signgeo,signmat,0,3.55,-8.91);
 
 // Clearly different room landmarks: shelves of packaged cards, command projection table, challenge board, arena dais.
 if(type==='shop'){
   for(const x of [-5.7,5.7]){b(oak,x,1.58,-7.7,2.4,3.1,.6);for(let j=0;j<4;j++){const y=.53+j*.79;b(copper,x,y,-7.33,2.48,.09,.43);for(let i=0;i<5;i++){const p=m(['#a18250','#569994','#b08066','#647f9a','#8e8056'][i],{roughness:.55});b(p,x+(i-2)*.39,y+.24,-7.28,.29,.4,.1,(i%2-.5)*.14);}}}
 }else if(type==='command'){
   c(iron,0,.17,.9,2.2,.24,2.2);c(copper,0,.31,.9,2,.12,2);const globe=make(geo.sphere,glass,0,1.15,.9,.78,.78,.78);const hoop=make(geo.torus,glow,0,1.15,.9,1.13,1.13,1.13);hoop.rotation.x=Math.PI/2.5;moving.push(t=>{globe.rotation.y=t*.25;hoop.rotation.z=t*.15});
 }else if(type==='challenges'){b(oak,0,2.42,-8.73,4.3,1.7,.22);b(copper,0,3.31,-8.6,4.6,.17,.13);for(let i=0;i<6;i++){b(ivory,-1.5+i%3*1.5,2.15+Math.floor(i/3)*.75,-8.56,.83,.58,.035,(i%2-.5)*.08);b(trim,-1.5+i%3*1.5,2.15+Math.floor(i/3)*.75,-8.53,.51,.035,.01);}}
 else if(type==='arena'){c(iron,0,.08,-2.1,2.15,.12,2.15);const hoop=make(geo.torus,glow,0,.15,-2.1,2.02,2.02,2.02);hoop.rotation.x=Math.PI/2;for(const x of [-1,1]){b(copper,x,1.3,-7.9,.11,2.5,.11);b(glow,x,2.1,-7.8,.9,.7,.08);}}
 return{group,update:t=>moving.forEach(f=>f(t)),dispose(){owned.forEach(g=>g.dispose());materials.forEach(v=>v.dispose());textures.forEach(t=>t.dispose());characters.forEach(c=>c.dispose());}};
}
export default function WorldInterior({type,avatar='male',onBack,onInteract,paused=false}){
 const room=ROOMS[type]||ROOMS.shop;
 const [near,setNear]=useState(null),[request,setRequest]=useState(null),[selected,setSelected]=useState(null);const exiting=useRef(false);
 const destinations=useMemo(()=>[...room.stations.map(x=>({...x,accent:room.palette,labelY:1.95,radius:1.5})),{id:'exit',label:'Uscita',x:0,z:8.2,walkX:0,walkZ:8.15,labelY:.8,radius:.65,accent:'#dfcb9b'}],[room]);
 const create=useCallback(T=>layoutRoom(T,type,room),[type,room]);
 const walkable=useCallback((x,z)=>x>=bounds.minX&&x<=bounds.maxX&&z>=bounds.minZ&&z<=bounds.maxZ&&!(Math.abs(x)>6.05&&[1.7,4.09,6.2].some(v=>Math.abs(z-v)<.85))&&!room.stations.some(s=>Math.abs(x-s.x)<(s.x===0?2.3:1.5)&&Math.abs(z-s.z)<.93)&&!(type==='command'&&Math.hypot(x,z-.9)<2.28),[room,type]);
 const route=useCallback((a,b)=>worldRoute(a,b,walkable,bounds),[walkable]);
 const active=destinations.find(s=>s.id===near);
 const choose=id=>{setSelected(id);setRequest({id,nonce:Date.now()});};
 const onNearby=id=>{setNear(id);if(id==='exit'&&!paused&&!exiting.current){exiting.current=true;onBack?.();}};
 return <section className="world3d world3d-immersive world-interior" aria-label={room.title}><div className="world3d-frame"><WorldStage worldKey={'interior-'+type} createWorld={create} avatar={avatar} destinations={destinations} start={{x:0,z:6}} bounds={bounds} walkable={walkable} routeFor={route} onDestination={choose} selectedId={selected} travelRequest={request} onNearby={onNearby} paused={paused} sky="#52615c" light="#fff0d8" cameraScale={1.33}/></div>
 <header className="world3d-header"><div><small>{room.subtitle}</small><h1>{room.title}</h1></div><div className="world3d-header-actions"><button onClick={()=>choose('exit')}>Uscita</button></div></header>
 <div className="world3d-tip">Raggiungi il bancone o il terminale</div>
 {active&&active.id!=='exit'&&<div className="world3d-proximity"><strong>{active.label}</strong><button onClick={()=>onInteract?.(active.id)}>Interagisci</button></div>}
 </section>;
}
