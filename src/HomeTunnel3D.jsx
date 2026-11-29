import React, {useEffect, useRef, useState} from 'react';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import './homeTunnel3D.css';

const STATIONS = [
  {name:'Campagna',subtitle:'Avventura',side:-1,z:-15,color:'#55caff'},
  {name:'Hangar',subtitle:'Assetto flotta',side:1,z:-31,color:'#ffb75b'},
  {name:'Shop',subtitle:'Bazar',side:-1,z:-47,color:'#c778f5'},
  {name:'Duello 1v1',subtitle:'PvP',side:1,z:-63,color:'#ee655d'},
  {name:'Missioni',subtitle:'Contratti',side:-1,z:-79,color:'#79d9a7'},
  {name:'Scommesse',subtitle:'Banco PvE',side:1,z:-95,color:'#f3d060'},
];

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const ASSET_BASE = import.meta.env.VITE_ASSET_ROOT
  ? `${import.meta.env.VITE_ASSET_ROOT.replace(/\/$/,'')}/home-hub/`
  : `${import.meta.env.BASE_URL}assets/home-hub/`;

export default function HomeTunnel3D({onOpenAdventure,onOpenLoadout,onOpenShop,onOpenPvP,onOpenBounties,onOpenBetting}) {
  const mount = useRef(null);
  const input = useRef({x:0,y:0,keys:new Set()});
  const sceneApi = useRef(null);
  const [status,setStatus] = useState('Caricamento del tunnel 3D…');
  const [webglUnavailable,setWebglUnavailable] = useState(false);
  const [visible,setVisible] = useState([]);
  const [selected,setSelected] = useState(null);
  const [near,setNear] = useState(null);
  const [stick,setStick] = useState({x:0,y:0});
  const joystick = useRef(null);
  const movePointer = useRef(null);

  useEffect(() => {
    const host=mount.current;
    const scene=new THREE.Scene();
    scene.background=new THREE.Color(0x070e17);
    scene.fog=new THREE.FogExp2(0x070e17,.012);
    const camera=new THREE.PerspectiveCamera(65,1,.08,160);
    camera.position.set(0,-2.35,6.4);
    let renderer;
    try {
      renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
    } catch {
      setWebglUnavailable(true);
      setStatus('Il 3D richiede WebGL: apri la prova in un browser con accelerazione grafica attiva.');
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.55));
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.55;
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    host.appendChild(renderer.domElement);
    renderer.domElement.setAttribute('aria-label','Tunnel 3D esplorabile; tocca le raffigurazioni nelle pareti');

    scene.add(new THREE.HemisphereLight(0xd0eaff,0x252128,2.4));
    const light=new THREE.DirectionalLight(0xe3efff,3.1);
    light.position.set(-2,4,4);scene.add(light);
    const shoulder=new THREE.PointLight(0xa9e7ff,48,17,1.4);
    scene.add(shoulder);
    const glowColors=[0x43aaff,0xffab52,0xb872ee,0xee554c,0x5cc699,0xe4bb43];
    for(let i=0;i<STATIONS.length;i++){
      const s=STATIONS[i];
      const glow=new THREE.PointLight(glowColors[i],22,10,1.7);
      glow.position.set(s.side*5.6,-2.9,s.z);scene.add(glow);
    }

    const player=new THREE.Group();
    player.position.set(0,-5.38,0);scene.add(player);
    const targets=STATIONS.map((s,i)=>{
      const box=new THREE.Mesh(new THREE.BoxGeometry(2.6,4.8,7.2),new THREE.MeshBasicMaterial({visible:false}));
      box.position.set(s.side*6.15,-2.75,s.z);
      box.userData.station=i;
      scene.add(box);return box;
    });
    const raycaster=new THREE.Raycaster();
    const pointer=new THREE.Vector2();
    const loader=new GLTFLoader();
    let steps=null,pilotLoaded=false,tunnelLoaded=false;
    function loaded(){if(pilotLoaded&&tunnelLoaded)setStatus('')}
    loader.load(ASSET_BASE+'tunnel.glb',g=>{
      g.scene.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true}});
      scene.add(g.scene);tunnelLoaded=true;loaded();
    },undefined,()=>setStatus('Errore nel caricamento del modello del tunnel'));
    loader.load(ASSET_BASE+'pilot.glb',g=>{
      g.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
      player.add(g.scene);
      steps={leftArm:g.scene.getObjectByName('LeftArmPivot'),rightArm:g.scene.getObjectByName('RightArmPivot'),leftLeg:g.scene.getObjectByName('LeftLegPivot'),rightLeg:g.scene.getObjectByName('RightLegPivot')};
      pilotLoaded=true;loaded();
    },undefined,()=>setStatus('Errore nel caricamento del modello del personaggio'));

    const resize=new ResizeObserver(()=>{
      const rect=host.getBoundingClientRect();
      renderer.setSize(rect.width,rect.height,false);
      camera.aspect=rect.width/Math.max(1,rect.height);
      camera.updateProjectionMatrix();
    });resize.observe(host);

    const keys=input.current.keys;
    const down=e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD'].includes(e.code)){
      e.preventDefault();keys.add(e.code)
    }};
    const up=e=>keys.delete(e.code);
    window.addEventListener('keydown',down);window.addEventListener('keyup',up);
    const blur=()=>keys.clear();window.addEventListener('blur',blur);
    const canvasDown=e=>{const box=renderer.domElement.getBoundingClientRect();
      pointer.set(((e.clientX-box.left)/box.width)*2-1,-((e.clientY-box.top)/box.height)*2+1);
      raycaster.setFromCamera(pointer,camera);
      const hits=raycaster.intersectObjects(targets,false);
      if(hits.length){setSelected(STATIONS[hits[0].object.userData.station])}
    };
    renderer.domElement.addEventListener('pointerup',canvasDown);

    let raf=0,last=performance.now(),walk=0,lastHud=0;
    const modelPosition=new THREE.Vector3();
    function tick(now){
      const dt=Math.min(.06,(now-last)/1000);last=now;
      let x=input.current.x,y=input.current.y;
      if(keys.has('KeyA')||keys.has('ArrowLeft'))x-=1;
      if(keys.has('KeyD')||keys.has('ArrowRight'))x+=1;
      if(keys.has('KeyW')||keys.has('ArrowUp'))y-=1;
      if(keys.has('KeyS')||keys.has('ArrowDown'))y+=1;
      const length=Math.hypot(x,y),speed=Math.min(1,length);
      if(length>1){x/=length;y/=length}
      player.position.x=clamp(player.position.x+x*dt*4.9,-3.72,3.72);
      player.position.z=clamp(player.position.z+y*dt*7.1,-101,3);
      player.rotation.y=THREE.MathUtils.damp(player.rotation.y,-x*.22,9,dt);
      if(speed>.04)walk+=dt*10*speed;
      if(steps){const swing=Math.sin(walk)*.46*speed;
        if(steps.leftLeg)steps.leftLeg.rotation.x=swing;
        if(steps.rightLeg)steps.rightLeg.rotation.x=-swing;
        if(steps.leftArm)steps.leftArm.rotation.x=-swing*.75;
        if(steps.rightArm)steps.rightArm.rotation.x=swing*.75;
        player.position.y=-5.38+Math.abs(Math.sin(walk))*.026*speed;
      }
      modelPosition.set(player.position.x*.62,-2.22,player.position.z+6.1);
      camera.position.lerp(modelPosition,1-Math.exp(-5*dt));
      const closest=STATIONS.reduce((best,s,i)=>{
        const d=Math.abs(player.position.z-s.z);
        return d<best.distance?{index:i,distance:d}:best;
      },{index:0,distance:Infinity});
      const station=STATIONS[closest.index];
      const attention=clamp((13-closest.distance)/9,0,1)*
        clamp((player.position.x*station.side-.6)/2.4,0,1);
      camera.lookAt(player.position.x*.63+station.side*8.0*attention,
        -3.55,player.position.z-9.5);
      shoulder.position.set(camera.position.x,camera.position.y+1,camera.position.z-1);
      if(now-lastHud>120){
        lastHud=now;
        const rect=host.getBoundingClientRect();
        const markers=[];
        let nearest=null,distance=1e9;
        STATIONS.forEach((s,i)=>{
          const dz=Math.abs(player.position.z-s.z);
          if(dz<distance){distance=dz;nearest=i}
          const anchor=new THREE.Vector3(s.side*6.05,-2.28,s.z).project(camera);
          if(anchor.z>-1&&anchor.z<1&&dz<27){
            const px=(anchor.x*.5+.5)*rect.width;
            const py=(-anchor.y*.5+.5)*rect.height;
            if(px>-35&&px<rect.width+35&&py>120&&py<rect.height-105)
              markers.push({i,x:px,y:py,opacity:clamp(1-dz/36,.27,1)})
          }
        });
        setVisible(markers);
        setNear(distance<7&&player.position.x*STATIONS[nearest].side>1.1?nearest:null);
      }
      renderer.render(scene,camera);
      raf=requestAnimationFrame(tick);
    }
    raf=requestAnimationFrame(tick);
    sceneApi.current={player};
    return ()=>{
      cancelAnimationFrame(raf);resize.disconnect();window.removeEventListener('keydown',down);
      window.removeEventListener('keyup',up);window.removeEventListener('blur',blur);
      renderer.domElement.removeEventListener('pointerup',canvasDown);
      renderer.dispose();host.removeChild(renderer.domElement);
      sceneApi.current=null;
    };
  },[]);

  const movement=e=>{
    if(movePointer.current!==e.pointerId)return;
    const rect=joystick.current.getBoundingClientRect();
    const dx=(e.clientX-(rect.left+rect.width/2))/(rect.width*.38);
    const dy=(e.clientY-(rect.top+rect.height/2))/(rect.height*.38);
    const len=Math.max(1,Math.hypot(dx,dy));
    input.current.x=dx/len;input.current.y=dy/len;
    setStick({x:input.current.x,y:input.current.y});
  };
  const end=e=>{if(e.pointerId!==movePointer.current)return;movePointer.current=null;
    input.current.x=0;input.current.y=0;setStick({x:0,y:0});
  };
  const open=()=>{
    const handlers={'Campagna':onOpenAdventure,'Hangar':onOpenLoadout,'Shop':onOpenShop,
      'Duello 1v1':onOpenPvP,'Missioni':onOpenBounties,'Scommesse':onOpenBetting};
    const action=handlers[selected?.name];
    setSelected(null);
    if(typeof action==='function')action();
  };
  const hasDestination={
    'Campagna':onOpenAdventure,'Hangar':onOpenLoadout,'Shop':onOpenShop,
    'Duello 1v1':onOpenPvP,'Missioni':onOpenBounties,'Scommesse':onOpenBetting,
  }[selected?.name];

  return <main className={`hub-3d${webglUnavailable?' hub-3d-fallback':''}`}
    style={webglUnavailable?{backgroundImage:`url(${ASSET_BASE}preview.png)`}:undefined}>
    <div className="hub-viewport" ref={mount}/>
    <div className="hub-vignette" aria-hidden="true"/>
    <header className="hub-head"><div><small>Rotte interne</small><strong>HOME · TUNNEL 3D</strong></div><span>BOZZA ESPLORABILE</span></header>
    {status&&<div className="hub-loading">{status}</div>}
    {visible.map(m=><button key={m.i} className="hub-marker" style={{left:m.x,top:m.y,opacity:m.opacity,'--marker-color':STATIONS[m.i].color}}
      onClick={()=>setSelected(STATIONS[m.i])}>{STATIONS[m.i].name}</button>)}
    {near!=null&&<button className="hub-near" onClick={()=>setSelected(STATIONS[near])}>ENTRA · {STATIONS[near].name}</button>}
    {!webglUnavailable&&<div className="hub-controls">
      <div className="hub-stick" ref={joystick} role="group" aria-label="Muovi il personaggio" onPointerDown={e=>{
        e.preventDefault();movePointer.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId);movement(e)
      }} onPointerMove={movement} onPointerUp={end} onPointerCancel={end}>
        <div className="hub-stick-pad" style={{transform:`translate(${stick.x*32}px,${stick.y*32}px)`}}/>
      </div><p>Trascina per camminare<br/><span>Tocca le raffigurazioni nelle pareti</span></p>
    </div>}
    {selected&&<div className="hub-dialog" role="dialog" aria-modal="true" aria-label={selected.name}>
      <section><button className="hub-close" onClick={()=>setSelected(null)} aria-label="Chiudi">×</button>
        <small>ACCESSO NELLA PARETE</small><h2>{selected.name}</h2><p>{selected.subtitle}</p>
        <button className="hub-enter" onClick={open}>{hasDestination ? `Apri ${selected.name}` : 'Torna al tunnel'}</button>
        {!hasDestination&&<span>Prova indipendente del percorso: gli accessi si collegano alle schermate nel gioco.</span>}
      </section>
    </div>}
  </main>;
}
