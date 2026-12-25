import {campaignEncounterMotherById} from './overhaul/campaignEncounterMothers.js';
import React,{useEffect,useRef,useState} from 'react';
import {fleetIdleMotion} from './fleet3dMotion.js';
import {machineVisualMobility,machineWearStageFromRatio} from './machineGroundPresentation.js';
import FleetGroundedSprite from './FleetGroundedSprite.jsx';
import {registerFleet3DSlot} from './fleet3dSharedRenderer.js';
import './Fleet3DModelSlot.css';
export default function Fleet3DModelSlot({kind,id,rarity,side,art,name,pulse,fusionPartner=null,wear=null,detail=false,alive=true}){
 const profile=kind==='mother'&&campaignEncounterMotherById(id);
 const ref=useRef(null),api=useRef(null),[ready,setReady]=useState(false),[failed,setFailed]=useState(false);
 const canRender=alive||wear===1;const mobility=machineVisualMobility(kind,id);
 useEffect(()=>{if(!canRender)return;setReady(false);setFailed(false);const el=ref.current;if(!el)return;const entry=registerFleet3DSlot(el,{kind,id:profile?.modelId||id,rarity:profile?.modelRarity||rarity,side,fusionPartner,detail,onReady:()=>setReady(true),onError:()=>{setReady(false);setFailed(true)}});api.current=entry;return()=>{api.current=null;entry.dispose()};},[kind,id,rarity,side,fusionPartner,detail,canRender]);
 useEffect(()=>{if(pulse!=null)api.current?.pulse()},[pulse]);
 return <span className={'fleet3d-model-slot fleet3d-model-slot--'+kind+(detail?' fleet3d-model-slot--detail':'')+(ready?' fleet3d-model-slot--ready':'')}
  data-hull-wear={wear??undefined} data-fusion-partner={fusionPartner||undefined} data-idle-motion={fleetIdleMotion(kind,profile?.modelId||id).name} data-model-mobility={mobility} data-machine-wear={wear==null?'100':machineWearStageFromRatio(wear)} data-model-kind={kind} data-model-id={id} data-model-rarity={rarity} data-model-side={side} data-model3d={ready?'ready':failed?'fallback':'loading'} role="img" aria-label={name+' · modello 3D'}>
   {(!ready||!canRender)&&art&&<FleetGroundedSprite fallback {...{kind,id,rarity,side,name,detail,wear}} sprite={{art,mobility}}/>}
   <canvas className="fleet3d-render-canvas" ref={ref} aria-hidden="true"/>
  </span>;
}
