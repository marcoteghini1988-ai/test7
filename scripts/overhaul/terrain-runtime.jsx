import React,{useState,useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import Terrain3D from '../../src/overhaul/Terrain3D.jsx';
import {TERRAIN_OVERHAUL_PROFILES} from '../../src/overhaul/terrainOverhaul.js';
function App(){
 const [id,setId]=useState(null),[sound,setSound]=useState(false);
 useEffect(()=>{window.setTerrainPreview=setId;window.terrainRuntimeReady=true;},[]);
 return <div id="arena">
  <Terrain3D terrainId={id} audioEnabled={sound} hapticsEnabled={false}/>
  <div className="hud">
   {['a','b','c','d','e','f'].map((v,i)=><div className={'unit '+v+' '+(i<3?'enemy':'player')} key={v}>{i===1||i===4?'MOTHER':'SUPPORT'}</div>)}
   <div className="center-label">{id||'NEUTRAL ARENA'}</div>
  </div>
  <div id="select"><select aria-label="Terrain" value={id||''} onChange={e=>setId(e.target.value||null)}><option value="">Neutral</option>{TERRAIN_OVERHAUL_PROFILES.map(p=><option key={p.key} value={p.key+'-L'}>{p.nameEn}</option>)}</select><button onClick={()=>setSound(!sound)}>Sound {sound?'ON':'OFF'}</button></div>
 </div>
}
createRoot(document.getElementById('root')).render(<App/>);
