import React,{useId,useSyncExternalStore} from 'react';
import {cardTextName} from './cardTextPresentation.js';
import {getCardTextLocale,subscribeCardTextLocale} from './cardTextLocale.js';
import {SUIT_SIGNS,newVessel} from './fleetNext/shipCore.js';
import {weaponMount,weaponMuzzleCount} from './mathFleetGeometry.js';
import MotherMachineCardFront from './MotherMachineCardFront.jsx';
import {motherMachineBattleArt,motherMachineModel,motherPresentationRarity} from './motherMachineArt.js';

export const ASSET_ROOT=(import.meta.env.VITE_ASSET_ROOT||'/assets').replace(/\/+$/,'');
export const SHIP_GLOW={N00:'#48cfff',C01:'#ff4059',C02:'#3ecfff',C03:'#5dff61',R01:'#ffb269',R02:'#63ffce',R04:'#9dffd4',E01:'#b097ff',E02:'#8cff83',L01:'#ffca63',L03:'#ff914e',L04:'#9df4ff'};
function RoyalGroundArt({side,src,onLoad}){
 const id='royal-'+useId().replace(/[^a-z0-9_-]/gi,'');
 const rear=side==='player';
 const paws=rear?[[237,861,151],[763,861,151],[151,756,78],[849,756,78]]
  :[[186,818,145],[814,818,145],[340,723,82],[660,723,82]];
 return <>
  <defs>
   <radialGradient id={id}><stop stopColor="#060410"/><stop offset=".62" stopColor="#070410" stopOpacity=".85"/><stop offset="1" stopOpacity="0"/></radialGradient>
   <radialGradient id={id+'-flare'}><stop stopColor="#fffceb"/><stop offset=".19" stopColor={rear?'#ffe17e':'#eb7dff'}/><stop offset="1" stopColor={rear?'#f90':'#8c33ff'} stopOpacity="0"/></radialGradient>
  </defs>
  <g fill={'url(#'+id+')'}>
   <ellipse cx="500" cy={rear?774:752} rx="455" ry="113" opacity=".79"/>
   {paws.map(([x,y,r])=><ellipse key={x} cx={x} cy={y} rx={r} ry="43"/>)}
  </g>
  <image href={src} width="1000" height="1000" onLoad={onLoad}/>
  <g transform={rear?'translate(501 379)':'translate(501 528)'} className="royal-engine">
   {rear&&<g className="royal-iris">{Array.from({length:8},(_,i)=>
    <path key={i} d="M0 -42 Q16 -41 27 -32 L11 -26 Q8 -34 0 -42" transform={'rotate('+i*45+')'} fill="#e79a32" stroke="#ffd990" strokeWidth="1.5"/>
   )}</g>}
   <circle className="royal-flare" r={rear?76:47} fill={'url(#'+id+'-flare)'}/>
  </g>
 </>;
}

function TitanGroundArt({side,src,onLoad}){
 const id='titan-'+useId().replace(/[^a-z0-9_-]/gi,'');
 const rear=side==='player';
 return <>
  <defs><radialGradient id={id}><stop stopColor="#080713"/><stop offset=".65" stopColor="#080713" stopOpacity=".78"/><stop offset="1" stopColor="#080713" stopOpacity="0"/></radialGradient></defs>
  <g fill={'url(#'+id+')'}>
   <ellipse cx="500" cy="734" rx="474" ry="117" opacity=".8"/>
   {[150,850].map(x=><ellipse key={x} cx={x} cy={rear?838:819} rx="144" ry="45"/>)}
  </g>
  <image id={id+'-body'} href={src} width="1000" height="1000" onLoad={onLoad}/>
  {rear&&[326,674].map((x,i)=><g key={x}>
   <clipPath id={id+x}><circle cx={x} cy="454" r="56"/></clipPath>
   <g clipPath={'url(#'+id+x+')'}>
    <use href={'#'+id+'-body'} className="titan-turbine"
     style={{transformOrigin:x+'px 454px', animationDirection:i?'reverse':'normal'}}/>
   </g>
  </g>)}
 </>;
}

export function ShipArtwork({side,vessel,onLoad,...props}){
 const rarity=motherPresentationRarity(vessel.id,vessel.rarita||vessel.rarity);
 const machineArt=motherMachineBattleArt(vessel.id,rarity,side,ASSET_ROOT);
 if(!machineArt)return null;
 return <g {...props}>
  {vessel.id==='L03'?<TitanGroundArt side={side} src={machineArt} onLoad={onLoad}/>:vessel.id==='L01'?<RoyalGroundArt side={side} src={machineArt} onLoad={onLoad}/>:
   <image href={machineArt} width="1000" height="1000" onLoad={onLoad}/>}
 </g>;

}

export const WEAPON_COLORS={H:'#ff576b',D:'#58e6ff',C:'#4aff9b',S:'#c176ff','*':'#ecfcff'};
export const WEAPON_SIGNS={...SUIT_SIGNS,'*':'◎'};
export const CARD_SUIT_COLORS={'♥':'#ff727d','♦':'#68d6ff','♠':'#c47dff','♣':'#74eacb'};
export function comboLabel(weapon){
 const [codes,limit]=weapon.combo.split('@'),symbols=codes.split('+').map(s=>WEAPON_SIGNS[s]).join(' + ');
 return limit?`Memoria ${symbols} · entro ${limit} calcoli`:`Combo ${symbols}`;
}
function WeaponMount({side,vessel,weapon,registerGunRef,index,effect,muzzleIndex=0}){
 useSyncExternalStore(subscribeCardTextLocale,getCardTextLocale,getCardTextLocale);
 const mount=weaponMount(side,vessel.id,weapon.id,muzzleIndex);
 if(!mount)return null;
 const event=effect?.side===side?effect.volleys.find(s=>s.escortSlot==null&&s.vesselIndex===index&&s.weaponId===weapon.id):null;
 const salvo=effect?.side===side?effect.salvos.find(s=>s.shot.escortSlot==null&&s.shot.vesselIndex===index&&s.shot.weaponId===weapon.id):null;
 const rounds=salvo?.rounds.filter(r=>r.muzzleIndex===muzzleIndex)||[];
 const accumulating=weapon.tipo==='Accumulo',charge=accumulating?Math.min(1,(event?.charge??weapon.charge??0)/weapon.soglia_munizioni):0;
 const color=WEAPON_COLORS[weapon.seme_trigger]||'#e8ffff';
 return <span key={event?.animationKey} className={`weapon-mount integrated-mount mount-${mount.profile}${accumulating?' charging':''}${rounds.length?' firing':''}${event?.charging?' charge-received':''}`} data-weapon={weapon.id} data-muzzle-index={muzzleIndex} data-charge={Math.round(charge*100)}
  style={{left:`${mount.point[0]*100}%`,top:`${mount.point[1]*100}%`,width:`${mount.width*100}%`,height:`${mount.length*100}%`,'--gun':color,
   ...(rounds.length?{'--recoil-delay':`${rounds[0].launchMs}ms`,'--recoil-duration':`${Math.max(24,(rounds.at(-1).launchMs-rounds[0].launchMs)/Math.max(1,rounds.length-1))}ms`,'--recoil-count':rounds.length}:{})}}
  title={`${cardTextName(weapon)}: ${WEAPON_SIGNS[weapon.seme_trigger]||'◎'} · ${weapon.tipo} · ${weapon.damage} danni/proiettile${accumulating?` · Carica ${event?.charge??weapon.charge??0}/${weapon.soglia_munizioni}`:''}${weapon.combo?` · ${comboLabel(weapon)}`:''}`}>
  <span ref={node=>registerGunRef?.(side,index,`${weapon.id}${muzzleIndex?`/${muzzleIndex}`:''}`,node)} className="weapon-tip muzzle-anchor"/>
 </span>;
}
export function MountedWeapons({side,vessel,index,effect,registerGunRef}){
 return <span className="ship-hardpoints" style={{visibility:"hidden"}} aria-hidden="true">{vessel.weapons.flatMap(weapon=>
  Array.from({length:weaponMuzzleCount(weapon.id)},(_,muzzleIndex)=><WeaponMount key={`${weapon.id}/${muzzleIndex}`}
   side={side} vessel={vessel} weapon={weapon} index={index} effect={effect} muzzleIndex={muzzleIndex} registerGunRef={registerGunRef}/>))}</span>;
}

export function ShipCard({shipId,level,rarita=null,vessel=newVessel(shipId,level),selected,onSelect,status,disabled}){
 const Tag=onSelect?'button':'article';
 const interactive=onSelect?{type:'button','aria-pressed':selected,onClick:onSelect,disabled}:{};
 rarita=motherPresentationRarity(vessel.id,rarita||vessel.rarita||vessel.rarity);
 const model=motherMachineModel(vessel.id,rarita);
 if(!model)return null;
 return <Tag
  className={`ship-card mother-machine-card${selected?' on':''}`}
  data-ship-card={vessel.id} data-rarity={rarita}
  data-element-id={model.elementId} {...interactive}>
  <MotherMachineCardFront shipId={vessel.id} rarita={rarita}/>
  {onSelect&&<span className="ship-card-selection" aria-hidden="true">{selected?'✓':'+'}</span>}
  {status&&<span className="ship-card-status">{status}</span>}
 </Tag>;
}
