import React,{useState} from 'react';
import {footprintForMachineArt,machineFootprintVars,machineWearStage,machineWearStageFromRatio} from './machineGroundPresentation.js';
import './FleetSprite25D.css';

// The body and its cast shadow share the same exact alpha geometry, but only
// the airborne body lifts. The shadow remains on the floor, growing/fading
// in phase with height. No baked shadow asset or re-drawn machine is needed.
export default function FleetGroundedSprite({kind,id,rarity,side,name,sprite,hp=1,maxHp=1,wear=null,detail=false,onReady,onError,fallback=false,className=''}){
 const [status,setStatus]=useState('loading'),[aspect,setAspect]=useState(1);
 const stage=wear==null?machineWearStage(hp,maxHp):machineWearStageFromRatio(wear);
 const footprint=footprintForMachineArt(sprite.art,sprite.anchor,aspect);
 if(status==='error')return null;
 const vars={...machineFootprintVars(footprint),'--sprite-mask':`url("${sprite.art}")`};
 return <span className={'fleet25d-slot fleet25d-slot--'+kind+(detail?' fleet25d-slot--detail':'')+(fallback?' fleet3d-model-fallback':'')+(className?' '+className:'')} data-sprite25d={fallback?undefined:status} data-machine-sprite={status} data-sprite-side={side} data-sprite-view={sprite.view} data-sprite-model={id} data-sprite-rarity={rarity} data-sprite-mobility={sprite.mobility} data-sprite-wear={stage}
  data-shadow-mode={footprint.transparent?'silhouette':'footprint'} style={vars} role="img" aria-label={name+' · 2.5D'}>
  <span className="fleet25d-ground" aria-hidden="true"><i/></span>
  <span className="fleet25d-body"><img src={sprite.art} alt="" draggable={false} onLoad={e=>{setAspect(e.currentTarget.naturalWidth/e.currentTarget.naturalHeight||1);setStatus('ready');onReady?.()}} onError={()=>{setStatus('error');onError?.()}}/></span>
 </span>;
}
