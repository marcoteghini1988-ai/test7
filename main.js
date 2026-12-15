import './style.css';
import {T} from './assets/common.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {terrain,height,lots} from './assets/terrain.js';
import {arena} from './assets/arena.js';
import {torre} from './assets/torre.js';
import {officina} from './assets/officina.js';
import {deposito} from './assets/deposito.js';
import {people,avatarBase} from './assets/personaggi.js';
import {encounters,initial,simulateWin,restore,isOpen} from './state.js';

const $=s=>document.querySelector(s), view=$('#view'), canvas=$('#canvas'), markers=$('#markers');
const actors=[];
let state=initial(), selected=null, mode='citta', renderer, scene, camera, gate, ruined, repaired, buildings={}, markerPositions=[], pixelW=1,pixelH=1, shadowKey='';
const labels={torre:'Torre',officina:'Officina',deposito:'Deposito',arena:'Arena'};
const extended={torre:'Torre d’osservazione',officina:'Officina elementale',deposito:'Deposito della valle',arena:'Arena di Voltillery'};
const lightBackground=0xb3bfba;
function select(id){mode='citta';selected=id;refresh();}
function enter(id){mode=id;selected=null;refresh();}
function action(title,fn,secondary=false,disabled=false){const b=document.createElement('button');b.type='button';b.textContent=title;b.className='action'+(secondary?' secondary':'');b.disabled=disabled;b.onclick=fn;$('#actions').append(b);}
function refresh(){
 $('#score').textContent=state.wins.size+'/9';$('#actions').replaceChildren();markers.hidden=mode!=='citta';$('#inside').hidden=!['torre','binocolo'].includes(mode);$('#inside').classList.toggle('binocolo',mode==='binocolo');
 $('#scene-caption').textContent={torre:'VETRATA · TORRE D’OSSERVAZIONE',binocolo:'BINOCOLO · STESSA VALLATA',arena:'ARENA · MODALITÀ COLLAUDO',deposito:'DEPOSITO · VISTA RAVVICINATA',officina:'OFFICINA · VISTA RAVVICINATA'}[mode]||'';
 $('#section-name').textContent='TERRITORIO 01 · FULMINE';
 let title='La vallata dopo la tempesta',desc='Tocca un edificio o uno sfidante nella città.';
 if(mode==='torre'){title='Sala d’osservazione';desc='Dalla finestra si riconoscono i tetti della vallata e l’anello dell’arena.';action('Usa il binocolo',()=>enter('binocolo'));action('Torna in città',()=>select('torre'),true);}
 else if(mode==='binocolo'){title='Binocolo';desc='Vista ravvicinata della stessa vallata. Nessun indizio definitivo in questa prova.';action('Torna alla finestra',()=>enter('torre'));action('Torna in città',()=>select('torre'),true);}
 else if(mode==='arena'){title='Soreno Nerqavol / Voltillery';desc='Ingresso aperto nel collaudo. Battaglia, premio e salvataggio non sono collegati.';action('Torna in città',()=>select('arena'));}
 else if(mode==='deposito'||mode==='officina'){title=extended[mode];desc=mode==='deposito'?'L’edificio è intatto. Gli abitanti lo usano per tenere al riparo le scorte.':'Travi e copertura sono state ricostruite sullo stesso lotto. Il servizio non è ancora collegato.';action('Torna in città',()=>select(mode));}
 else if(typeof selected==='number'){const [n,name,line]=people[selected],id=encounters[selected];title=name;desc=line;$('#section-name').textContent='INCONTRO '+String(n).padStart(2,'0')+' / 09 · '+(selected<7?'ROVER DI BRUGHIERA':selected===7?'SEME ORBITALE':'PORTA SERRA');
 if(state.wins.has(id))action('Vittoria già simulata',()=>{},true,true);
 else action('Simula vittoria',()=>{state=simulateWin(state,id);refresh();});
 action('Chiudi',()=>select(null),true);}
 else if(selected){title=extended[selected];
 if(selected==='torre'){desc='Sulla collina, sopra i lotti della città. La sala guarda verso l’arena a valle.';action('Entra',()=>enter('torre'));}
 if(selected==='deposito'){desc='Integro e accessibile dal sentiero alto.';action('Visita',()=>enter('deposito'));}
 if(selected==='officina'){desc=state.restored?'Restaurata: tetto, portale e serranda sono tornati al loro posto.':'Il tetto è crollato e l’ingresso è ingombro. Il restauro qui è simulato.';
 if(state.restored){action('Visita',()=>enter('officina'));action('Rivedi la rovina',()=>{state={...state,restored:false};refresh()},true);}
 else action('Restaura · simulazione',()=>{state=restore(state);refresh()});}
 if(selected==='arena'){desc=isOpen(state)?'Cancello aperto: il collaudo conta 9 incontri distinti.':'Ingresso chiuso. Servono 9 vittorie distinte; un restauro non conta.';
 if(isOpen(state))action('Entra nell’arena',()=>enter('arena'));else action('Ingresso chiuso',()=>{},true,true);}
 action('Chiudi',()=>select(null),true);}
 $('#title').textContent=title;$('#description').textContent=desc;view.dataset.mode=mode;view.dataset.restored=String(state.restored);view.dataset.arena=String(isOpen(state));
 if(ruined){ruined.visible=!state.restored;repaired.visible=state.restored;gate.position.y=isOpen(state)?3.2:.61;buildings.torre.visible=!['torre','binocolo'].includes(mode);
 const nextShadow=String(state.restored)+String(isOpen(state))+String(buildings.torre.visible);if(nextShadow!==shadowKey){shadowKey=nextShadow;renderer.shadowMap.needsUpdate=true;}
 for(const [id,g] of Object.entries(buildings))g.position.y=lots[id].y+(selected===id?.46:0);
 for(const {node,id} of markerPositions){node.dataset.active=String(id===selected);if(typeof id==='number')node.dataset.won=String(state.wins.has(encounters[id]));}
 fit();}
}
$('#reset').onclick=()=>{state=initial();select(null)};
window.addEventListener('keydown',e=>{if(e.key==='Escape'){if(mode==='binocolo') enter('torre');else select(null);}});
function addMarker(id,pos,{person=false}={}){
 const b=document.createElement('button');b.type='button';b.className='marker '+(person?'person':'location');b.dataset.point=id;b.setAttribute('aria-label',person?'Incontro '+(id+1)+': '+people[id][1]:extended[id]);if(person){b.textContent=String(id+1);b.title=people[id][1];}else{const s=document.createElement('span');s.textContent=id==='arena'?'◈':id==='torre'?'⌂':id==='officina'?'◇':'·';b.append(s,labels[id]);}b.addEventListener('click',()=>select(id));markers.append(b);markerPositions.push({id,node:b,pos});
}
const V=(x,y,z)=>new T.Vector3(x,y,z);
function fit(){
 if(!renderer)return;
 const w=Math.max(1,view.clientWidth),h=Math.max(1,view.clientHeight);
 if(w!==pixelW||h!==pixelH){pixelW=w;pixelH=h;renderer.setSize(pixelW,pixelH,false)}
 const aspect=pixelW/pixelH;
 let ww=Math.max(86,50*aspect),hh=ww/aspect;
 if(mode==='citta'){camera.position.set(6,40,107); camera.lookAt(0,7.5,-2);if(aspect<.85)camera.position.addScaledVector(camera.getWorldDirection(V(0,0,0)),-36);}
 scene.fog.near=mode==='citta'&&aspect<.85?138:102;scene.fog.far=mode==='citta'&&aspect<.85?274:238;
 if(mode==='torre'||mode==='binocolo'){camera.position.set(-20,15.2,-11.2);camera.lookAt(19,5.3,14);ww=(mode==='binocolo'?31:57)*Math.max(1,aspect/1.65);hh=ww/aspect;}
 if(mode==='arena'){camera.position.set(28,15,45);camera.lookAt(24,5,14);ww=37*Math.max(1,aspect/1.55);hh=ww/aspect;}
 if(mode==='officina'){camera.position.set(-.7,10,26);camera.lookAt(-11,3.8,7);ww=20*Math.max(1,aspect/1.55);hh=ww/aspect;}
 if(mode==='deposito'){camera.position.set(-21,11,26);camera.lookAt(-31,4,10);ww=19*Math.max(1,aspect/1.55);hh=ww/aspect;}
 camera.left=-ww/2;camera.right=ww/2;camera.top=hh/2;camera.bottom=-hh/2;camera.updateProjectionMatrix();camera.updateMatrixWorld();
 if(mode==='citta'){
  const p=new T.Vector3();for(const {node,pos,id} of markerPositions){p.copy(pos).project(camera);const off=pixelW<480?({deposito:[0,-10],officina:[-4,-10],0:[-3,1],1:[4,-6],2:[-1,4],5:[7,-2],6:[7,7],7:[-6,-10],8:[3,8]}[id]??[0,0]):[0,0];node.style.left=((p.x+1)*pixelW/2+off[0])+'px';node.style.top=((1-p.y)*pixelH/2+off[1])+'px';node.hidden=Math.abs(p.x)>.98||Math.abs(p.y)>.96}
 }
 render();
}
function render(){if(!renderer)return;renderer.render(scene,camera);}
function init(){
 scene=new T.Scene();scene.fog=new T.Fog(lightBackground,102,238);camera=new T.OrthographicCamera(-1,1,1,-1,.1,320);
 renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.7));renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.37;renderer.setClearColor(0x000000,0);renderer.domElement.setAttribute('aria-label','Scena tridimensionale di Fulmine');canvas.append(renderer.domElement);
 scene.add(new T.HemisphereLight(0xc3deed,0x676044,1.55));
 const sun=new T.DirectionalLight(0xffe6c6,2.38);sun.position.set(-32,53,24);sun.target.position.set(5,2,-1);sun.castShadow=true;const shadowSize=window.innerWidth<650?1024:1536;sun.shadow.mapSize.set(shadowSize,shadowSize);Object.assign(sun.shadow.camera,{left:-63,right:63,top:61,bottom:-61,near:1,far:177});sun.shadow.normalBias=.105;sun.shadow.bias=-.00015;scene.add(sun,sun.target);
 const ground=new T.Group();scene.add(ground);terrain(ground);
 for(const [id,l] of Object.entries(lots)){const g=new T.Group();g.name=id;g.position.set(l.x,l.y,l.z);buildings[id]=g;scene.add(g);}
 torre(buildings.torre);deposito(buildings.deposito);gate=arena(buildings.arena);
 ruined=new T.Group();repaired=new T.Group();buildings.officina.add(ruined,repaired);officina(ruined,false);officina(repaired,true);
 for(const [id,l] of Object.entries(lots)){const a={torre:[0,14.4,1],officina:[0,5.2,.7],deposito:[0,5.2,.4],arena:[0,10.4,2]}[id];addMarker(id,V(l.x+a[0],l.y+a[1],l.z+a[2]));}
 const gltf=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);people.forEach(([n,, ,x,z],i)=>{
  const y=height(x,z);addMarker(i,V(x,y+3.03,z),{person:true});
  const file='character-general-'+String(n).padStart(2,'0')+'.glb';gltf.load(globalThis.__FULMINE_AVATARS__?.[file]??avatarBase+file,({scene:model})=>{const b=new T.Box3().setFromObject(model),s=b.getSize(V(0,0,0));if(!Number.isFinite(s.y)||s.y<.01)return;const c=b.getCenter(V(0,0,0)),f=2.1/s.y;const actor=new T.Group();model.scale.multiplyScalar(f);model.position.set(-c.x*f,-b.min.y*f,-c.z*f);actor.position.set(x,y+.08,z);actor.rotation.y=(i%3-1)*.43;actor.add(model);actor.userData.encounter=i;scene.add(actor);actors.push(actor);model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});view.dataset.avatars=String(Number(view.dataset.avatars??0)+1);renderer.shadowMap.needsUpdate=true;render();},undefined,()=>{view.dataset.avatarFailures=String(Number(view.dataset.avatarFailures??0)+1);});
 });
 const ray=new T.Raycaster(),ptr=new T.Vector2();
 renderer.domElement.addEventListener('pointerup',e=>{if(mode!=='citta'||e.button>0)return;const b=renderer.domElement.getBoundingClientRect();ptr.set((e.clientX-b.left)/b.width*2-1,-((e.clientY-b.top)/b.height)*2+1);ray.setFromCamera(ptr,camera);
  const hits=ray.intersectObjects([...Object.values(buildings),...actors],true).filter(hit=>{let o=hit.object;while(o){if(!o.visible)return false;o=o.parent;}return true;});
  let o=hits[0]?.object;while(o&&!Object.values(buildings).includes(o)&&!Number.isInteger(o.userData.encounter))o=o.parent;if(o)select(o.userData.encounter??o.name);else select(null);
 });
 new ResizeObserver(fit).observe(view);
 $('#loading').hidden=true;view.dataset.ready='true';refresh();
}
try{init();}catch(e){console.error(e);$('#loading').textContent='La grafica 3D non si è avviata. Apri l’anteprima in una scheda con WebGL attivo.';view.dataset.ready='false';}
