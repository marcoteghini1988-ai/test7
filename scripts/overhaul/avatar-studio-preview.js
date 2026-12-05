import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {createWorldAvatar} from '../../src/overhaul/worldAvatar.js';
const q=new URLSearchParams(location.search),gender=q.get('gender')==='female'?'female':'male',view=q.get('view')||'front';
const avatar=createWorldAvatar(T,gender),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setSize(innerWidth,innerHeight,false);renderer.outputColorSpace=T.SRGBColorSpace;
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.13;document.getElementById('stage').append(renderer.domElement);
const scene=new T.Scene();scene.background=new T.Color('#182836');scene.environment=new T.PMREMGenerator(renderer).fromScene(new RoomEnvironment(),.04).texture;
scene.environmentIntensity=.8;scene.add(avatar.group);
const floor=new T.Mesh(new T.PlaneGeometry(12,12),new T.MeshStandardMaterial({color:'#304456',roughness:.85,metalness:.11}));floor.rotation.x=-Math.PI/2;floor.position.y=-.02;scene.add(floor);
scene.add(new T.HemisphereLight('#e4f3ff','#12202a',1.3));
for(const [c,i,p] of [['#fff0dc',3.5,[-3,5,4]],['#c9e7ff',1.9,[3,3,2]],['#8ecad4',2.1,[1,3,-4]]]){const l=new T.DirectionalLight(c,i);l.position.set(...p);scene.add(l);}
const camera=new T.PerspectiveCamera(35,innerWidth/innerHeight,.01,50);
const directions={front:[0,.14,1],rear:[0,.14,-1],three:[.55,.14,1],side:[1,.12,0],face:[0,.04,1],walk:[.4,.17,1]};
const dir=new T.Vector3(...(directions[view]||directions.front)).normalize(),target=new T.Vector3(0,view==='face'?1.60:.87,0),distance=view==='face'?.69:3.55;
camera.position.copy(target).addScaledVector(dir,distance);camera.lookAt(target);
function frame(t,moving=false){
 avatar.update(t,moving);renderer.render(scene,camera);
 document.body.dataset.calls=renderer.info.render.calls;document.body.dataset.triangles=renderer.info.render.triangles;
}
window.AVATAR_QA={avatar,frame,move:(time)=>{for(let i=0;i<=Math.round(time*50);i++)avatar.update(i*.02,true);renderer.render(scene,camera);}};
frame(0);document.body.dataset.ready='true';
