import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import territory from './territorio13.json' with {type:'json'};
import { paths, houses } from './village-layout.js';

export const points = Object.freeze({
  entrance: {x:6,z:-266}, workshop:{x:-9,z:-301}, outside:{x:-9,z:-297.5},
  archive:{x:30,z:-338}, council:{x:78,z:-383}, court:{x:97,z:-376}
});
const residents = territory.inhabitants.map((r,i)=>({
  ...r, pos:[[-11,-302],[32,-340],[98,-379]][i],
  machinePos:[[-11.25,-305],[32.6,-343],[100,-379]][i]
}));
const key = p => p.join(',');
const nodes = new Map();
for (const path of Object.values(paths)) {
  for (let i=0;i<path.length;i++) {
    const p=path[i], id=key(p);
    if (!nodes.has(id)) nodes.set(id,{p,edges:new Map()});
    const edges=nodes.get(id).edges;
    for(const q of [path[i-1],path[i+1]].filter(Boolean))
      edges.set(key(q), Math.hypot(q[0]-p[0],q[1]-p[1]));
  }
}
function nearestNode(p) {
  let best=null, cost=Infinity;
  for(const [id,{p:[x,z]}] of nodes) {
    const d=Math.hypot(p.x-x,p.z-z);
    if(d<cost){best=id;cost=d;}
  }
  return best;
}
function graphRoute(from,to) {
  const start=nearestNode(from), end=nearestNode(to);
  const queue=new Set([start]), dist=new Map([[start,0]]), back=new Map();
  while(queue.size){
    let id=null;
    for(const k of queue)if(id===null||dist.get(k)<dist.get(id))id=k;
    if(id===end)break;
    queue.delete(id);
    for(const [k,d] of nodes.get(id).edges){
      const score=dist.get(id)+d;
      if(score<(dist.get(k)??Infinity)){dist.set(k,score);back.set(k,id);queue.add(k);}
    }
  }
  if(!dist.has(end))return [];
  const out=[{x:to.x,z:to.z}];
  for(let id=end;id;id=back.get(id)){
    const [x,z]=nodes.get(id).p;out.push({x,z});
  }
  return out.reverse();
}
export function createRegion(T,control={},frame={}) {
  const group=new T.Group();
  group.name='VillaggioNascosto';
  group.position.y=Number.isFinite(frame.height)?frame.height:0;
  const floors=[],doors=new Map(),roofs=new Map();
  group.userData.walkSurfaces=floors;
  const ray=new T.Raycaster(),origin=new T.Vector3(),dir=new T.Vector3(),hit=new T.Vector3();
  let closed=false,loaded=false,lastTime=null;
  function release(root){
    const geos=new Set(),mats=new Set(),tex=new Set();
    root.traverse(o=>{if(o.geometry)geos.add(o.geometry);for(const m of [].concat(o.material||[])){mats.add(m);if(m.map)tex.add(m.map);}});
    for(const item of [...tex,...mats,...geos]) item.dispose();
  }
  const url=frame.url??'/assets/regions2475/13/villaggio.glb';
  const ready=Promise.resolve().then(()=>frame.loadGLB?frame.loadGLB(url):new GLTFLoader().loadAsync(url)).then(g=>{
    const root=g.scene??g;
    if(closed){release(root);return;}
    group.add(root);
    root.traverse(o=>{
      if(o.name.startsWith('Walk_'))o.traverse(c=>{if(c.isMesh&&!floors.includes(c))floors.push(c);});
      if(o.name.startsWith('Roof_'))roofs.set(o.name.slice(5),o);
      if(o.name.startsWith('Door_')){
        const [,house,side]=o.name.split('_');
        if(!doors.has(house))doors.set(house,{open:0,leaves:[]});
        doors.get(house).leaves.push([o,Number(side),o.position.x]);
      }
    });
    return Promise.all(residents.map(async resident=>{
      const asset='/assets/support-art-compact/'+resident.machine+'.glb';
      const source=await (frame.loadSupport?frame.loadSupport(asset):new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(asset));
      const object=source.scene??source;
      if(closed){release(object);return;}
      const bounds=new T.Box3().setFromObject(object), size=bounds.getSize(new T.Vector3());
      const scale=1.4/Math.max(size.x,size.y,size.z,.001);
      const center=bounds.getCenter(new T.Vector3()),[x,z]=resident.machinePos;
      const stand=new T.Group();stand.name=resident.machine;stand.add(object);
      stand.scale.setScalar(scale);stand.position.set(x-center.x*scale,-bounds.min.y*scale,z-center.z*scale);
      group.add(stand);
    })).then(()=>{if(!closed){group.updateWorldMatrix(true,true);loaded=true;}});

  });
  function blocked(x,z,includeDoors=true){
    if(residents.some(r=>Math.hypot(x-r.pos[0],z-r.pos[1])<.48||Math.hypot(x-r.machinePos[0],z-r.machinePos[1])<.78))return true;
    for(const [name,cx,cz,w,d] of houses){
      const dx=Math.abs(x-cx),dz=z-cz;
      if(dx>w/2+.34||Math.abs(dz)>d/2+.34)continue;
      if(dx>w/2-.37||dz< -d/2+.37)return true;
      if(Math.abs(dz-d/2)<.37 && (dx>.9||(includeDoors&&(doors.get(name)?.open??0)<.87)))return true;
      if(dx>w/2-1.25 && Math.abs(dz)<d*.32+.14)return true;
    }
    for(let i=0;i<12;i++){
      const a=(-190+i*22)*Math.PI/180;
      const dx=x-97-7.5*Math.cos(a),dz=z+376-7.5*Math.sin(a);
      if(Math.abs(dx*Math.cos(a)+dz*Math.sin(a))<.85&&Math.abs(-dx*Math.sin(a)+dz*Math.cos(a))<1.25)return true;
    }
    return false;
  }
  function ground(x,z,includeDoors=true){
    if(!loaded||!Number.isFinite(x)||!Number.isFinite(z)||blocked(x,z,includeDoors))return null;
    group.updateWorldMatrix(true,false);
    origin.set(x,4,z).applyMatrix4(group.matrixWorld);
    dir.set(0,-1,0).transformDirection(group.matrixWorld);ray.set(origin,dir);
    for(const f of floors)f.updateWorldMatrix(true,false);
    const hits=ray.intersectObjects(floors,false);
    if(!hits.length)return null;
    hit.copy(hits[0].point);group.worldToLocal(hit);return hit.y+group.position.y;
  }
  function update(time,pos) {
    if(!pos||!loaded)return;
    const dt=lastTime===null?0:Math.min(.5,Math.max(0,time-lastTime));lastTime=time;
    for(const [name,cx,cz,w,d] of houses){
      const door=doors.get(name),front=cz+d/2;
      if(door){
        const near=Math.hypot(pos.x-cx,pos.z-front)<3.65;
        door.open=Math.max(0,Math.min(1,door.open+(near?1:-1)*dt*2.7));
        for(const [leaf,sign,x] of door.leaves)leaf.position.x=x+sign*door.open*1.04;
      }
      const inside=Math.abs(pos.x-cx)<w/2&&Math.abs(pos.z-cz)<d/2;
      if(roofs.has(name))roofs.get(name).visible=!inside;
    }
  }
  return {group,ready,points,update,authoritativeHeightAt:ground,walkable:(x,z)=>ground(x,z)!==null,
    route(from,to){return ground(from.x,from.z,false)===null||ground(to.x,to.z,false)===null?[]:graphRoute(from,to);},
    interact(pos,language='it'){
      if(!loaded||!pos)return null;
      const npc=residents.find(r=>Math.hypot(pos.x-r.pos[0],pos.z-r.pos[1])<=2.45);
      return npc?{role:npc.role,machine:npc.machine,text:npc[language==='en'?'en':'it']}:null;
    },
    getState(){return {loaded,doors:Object.fromEntries([...doors].map(([n,d])=>[n,d.open]))};},
    dispose(){closed=true;loaded=false;release(group);group.clear();group.removeFromParent();floors.length=0;}
  };
}
