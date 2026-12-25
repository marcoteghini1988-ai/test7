import React,{useState} from 'react';
import Fleet3DModelSlot from './Fleet3DModelSlot.jsx';
import FleetGroundedSprite from './FleetGroundedSprite.jsx';
import {machineWearRatio} from './machineGroundPresentation.js';
export default function FleetSprite25D({kind,id,rarity,side,name,sprite,hp=1,maxHp=1,detail=false}){
 const [failed,setFailed]=useState(false);
 if(failed)return <Fleet3DModelSlot kind={kind} id={id} rarity={rarity} side={side} detail={detail} name={name} art={sprite.art} alive={hp>0} wear={detail?null:machineWearRatio(hp,maxHp)}/>;
 return <FleetGroundedSprite {...{kind,id,rarity,side,name,sprite,hp,maxHp,detail}} onError={()=>setFailed(true)}/>;
}
