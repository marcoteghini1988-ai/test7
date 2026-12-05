import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import * as THREE from 'three';
import Village3D from '../../src/overhaul/Village3D.jsx';
import Region3D from '../../src/overhaul/Region3D.jsx';
import BossArena3DBackdrop from '../../src/overhaul/BossArena3DBackdrop.jsx';
import {createBossArenaWorld} from '../../src/overhaul/worldBossArenas.js';
const params=new URLSearchParams(location.search),mode=params.get('mode')||'village',planetId=Number(params.get('planetId')||1),wide=params.get('wide')!=='0';
window.WORLD_QA_EVENTS=[];
if(mode==='arena-render'){
 const scene=new THREE.Scene(),world=createBossArenaWorld(THREE,planetId);scene.add(world.group);
 scene.background=new THREE.Color(world.sky);scene.fog=new THREE.Fog(world.sky,36,90);
 const hemi=new THREE.HemisphereLight('#d8e5f8','#162338',1.8);scene.add(hemi);
 const sun=new THREE.DirectionalLight('#fef1d1',2.5);sun.position.set(-10,18,9);scene.add(sun);
 const rim=new THREE.DirectionalLight(world.accent,1.6);rim.position.set(12,8,-13);scene.add(rim);
 const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.92;
 renderer.setSize(innerWidth,innerHeight,false);renderer.domElement.style.cssText='display:block;width:100%;height:100%;max-width:none';document.getElementById('root').append(renderer.domElement);
 const camera=new THREE.PerspectiveCamera(wide?41:43,innerWidth/innerHeight,.1,160);
 camera.position.set(0,wide?16.8:22,wide?25:30);camera.lookAt(0,1.5,-2.5);
 world.update(2.3);renderer.render(scene,camera);
 document.body.dataset.ready='true';document.body.dataset.drawcalls=renderer.info.render.calls;document.body.dataset.triangles=renderer.info.render.triangles;
}else{
 const log=(event,payload)=>{window.WORLD_QA_EVENTS.push({event,payload});};
 const launch=createRoot(document.getElementById('root'));
 function Demo(){
  const [avatar,setAvatar]=useState('male'),[planet,setPlanet]=useState(mode==='region'?planetId:null),[claimed,setClaimed]=useState({});
  if(mode==='arena')return <div style={{position:'relative',width:'100%',height:'100%',maxWidth:'none'}}><BossArena3DBackdrop planetId={planetId} wide={wide}/><div style={{position:'absolute',inset:'40% 20%',display:'grid',placeContent:'center',background:'#101c2cbb',border:'1px solid #88a8bc',color:'white',font:'700 25px system-ui'}}>BOSS · {planetId}</div></div>;
  if(planet!=null)return <Region3D reviewMode={params.get('review')==='1'} planetId={planet} avatar={avatar} unlockedLevel={params.get('locked')==='1'?1:11} stars={params.get('stars')==='1'?{['P'+planet+'_L3']:[true,false,true]}:{}} starCelebration={params.get('celebrate')==='1'?{planetId:planet,sectorLevel:3,newStars:[false,false,true],nonce:'qa-star-3'}:null} starObjectives={params.get('stars')==='1'?()=>['Obiettivo QA 1','Obiettivo QA 2','Obiettivo QA 3']:null} isChestClaimed={s=>Boolean(claimed[s.globalSector])} onBattle={s=>log('battle',s)} onOpenChest={s=>{log('chest',s);setClaimed(c=>({...c,[s.globalSector]:true}));}} onBack={()=>{log('back',planet);setPlanet(null);}}/>;
  return <Village3D reviewMode={params.get('review')==='1'} avatar={avatar} onAvatarChange={a=>{setAvatar(a);log('avatar',a);}} maxUnlockedPlanet={params.get('all')==='1'?20:1} unlockedPlanetIds={params.has('unlocked')?params.get('unlocked').split(',').map(Number):null} onNavigate={id=>log('building',id)} onEnterRegion={id=>{log('region',id);setPlanet(id);}}/>;
 }
 launch.render(<Demo/>);
}
