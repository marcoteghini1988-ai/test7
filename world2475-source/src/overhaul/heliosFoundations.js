import * as T from 'three';

import {foundationStone} from './heliosArchitecture.js';
const limestone = new T.MeshStandardMaterial({map:foundationStone.map,color:0x9e896a,roughness:.92,side:T.DoubleSide});
const curb = new T.MeshStandardMaterial({map:foundationStone.map,color:0xc9ae85,roughness:.85,side:T.DoubleSide});
const sizes = {command:[3.35,3.35,.015],hangar:[3.66,2.46,.075],arena:[3.80,2.92,.015],shop:[2.94,2.26,.075],challenges:[2.91,2.16,.33],museum:[3.26,3.26,.015]};

export function seatBuildings(sites, terrain) {
  limestone.map=curb.map=foundationStone.map;
  const ray = new T.Raycaster(), down = new T.Vector3(0,-1,0);
  function ground(x,z) {
    ray.set(new T.Vector3(x,12,z),down);
    return ray.intersectObject(terrain,false)[0].point.y;
  }
  for (const {root,id} of sites) {
    // Seat the museum stair on the upstream abutment of the pedestrian bridge.
    if (id === "museum") root.position.z -= 1.35;
    root.position.y = ground(root.position.x,root.position.z);
    root.updateMatrixWorld(true);
    const height = (x,z) => {
      const p = root.localToWorld(new T.Vector3(x,0,z));
      return (ground(p.x,p.z)-root.position.y)/root.scale.y;
    };
    function slab(outline,top,material) {
      const positions=[], indices=[];
      for (const [x,z] of outline) positions.push(x,top(x,z),z,x,height(x,z)-.15,z);
      for(let i=0;i<outline.length;i++) {
        const a=i*2,b=((i+1)%outline.length)*2;
        indices.push(a,b,a+1,b,b+1,a+1);
        if(i>0 && i<outline.length-1) indices.push(0,b,a);
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
      geo.setAttribute('uv',new T.Float32BufferAttribute(Array.from({length:positions.length/3},(_,i)=>[positions[i*3],positions[i*3+2]+positions[i*3+1]]).flat(),2));
      geo.setIndex(indices); geo.computeVertexNormals();
      const mesh=new T.Mesh(geo,material); mesh.receiveShadow=true; mesh.castShadow=true; root.add(mesh);return mesh;
    }
    const [w,d,y]=sizes[id];
    const outline=(w===d||id==='arena') ? Array.from({length:48},(_,i)=>[w*Math.cos(i*Math.PI/24),d*Math.sin(i*Math.PI/24)]) :
      [[-w+.35,-d],[w-.35,-d],[w,-d+.35],[w,d-.35],[w-.35,d],[-w+.35,d],[-w,d-.35],[-w,-d+.35]];
    const platform=slab(outline,()=>y,limestone);
    if(id==='hangar'||id==='shop')root.userData.fitPlatform=(minX,maxX,minZ,maxZ)=>{
      const position=platform.geometry.attributes.position;
      for(let i=0;i<outline.length;i++){
        const [u,v]=outline[i],x=minX+(u+w)/(2*w)*(maxX-minX),z=minZ+(v+d)/(2*d)*(maxZ-minZ);
        position.setXYZ(i*2,x,y,z);position.setXYZ(i*2+1,x,height(x,z)-.15,z);
      }
      position.needsUpdate=true;platform.geometry.computeVertexNormals();
      platform.geometry.computeBoundingSphere();
    };
    const {w:originalWidth,z,count}=root.userData.steps;
    const width=id==='museum'?originalWidth*.74:originalWidth;
    const end=z+(count-1)*.29+.18, half=(width+.08*(count-1))/2;
    slab([[-width/2,z-.18],[width/2,z-.18],[half,end],[-half,end]],()=>.021,limestone);
    const bend={hangar:1.35,arena:-1.1,shop:.88,challenges:-.95,command:0,museum:0}[id];
    for(let i=0;i<3;i++){
      const run=id==="museum"?.18:.40;
      const a=end+i*run,b=a+run-.006;
      const edge=(k,side)=>bend*k/3+side*(half*(1-k*.13));
      slab([[edge(i,-1),a],[edge(i,1),a],[edge(i+1,1),b],[edge(i+1,-1),b]],
        (x,z)=>{const t=Math.min(1,(z-end)/(3*run));return .036*(1-t)+(height(x,z)+.008)*t;},curb);
    }
  }
}
