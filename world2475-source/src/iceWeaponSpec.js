// Approved Ice families; visual events follow the real battle packets.
import iceCards from './fleetNext/iceWeaponCards20261201.json' with {type:'json'};
export const ICE_WEAPON_CARD_IDS=Object.freeze(iceCards.map(card=>card.id));
const families=Object.freeze([
 ['weapon-confirmed-cryogenic-obice-polare','ice-howitzer','shattering-polar-shell'],
 ['weapon-confirmed-cryogenic-pistoni','ice-piston','glacial-piston-strike'],
 ['weapon-confirmed-cryogenic-scarica-brina','ice-rime','rime-current'],
 ['weapon-designed-cryogenic-acceleratore-boreale','ice-boreal','converging-boreal-rails'],
 ['weapon-designed-cryogenic-ago-inverno-nero','ice-needle','black-winter-needle'],
 ['weapon-designed-cryogenic-batteria-dardi-polari','ice-darts','polar-dart-volley'],
 ['weapon-designed-cryogenic-cannone-condensazione','ice-condensation','condensation-crystal'],
 ['weapon-designed-cryogenic-compressore-impulso','ice-compressor','compressed-ice-disc'],
 ['weapon-new-cryogenic-03','ice-mist','frozen-mist-ballista'],
 ['weapon-new-cryogenic-05','ice-inverse','inverse-rime-darter']
]);
export const iceWeaponVariant=id=>families.find(row=>id===row[0]||id?.startsWith(row[0]+'-rarity-'))||null;
export const isIceWeaponKind=kind=>families.some(row=>row[1]===kind);
export const ICE_MOTIFS=Object.fromEntries(families.map(row=>[row[1],row[2]]));
export const ICE_KINDS=Object.freeze(families.map(row=>row[1]));
export function iceWeaponEffectProfile(id,rarityTier=0){
 const row=iceWeaponVariant(id);if(!row)return null;
 const tier=rarityTier;
 const heavy=['ice-howitzer','ice-piston','ice-compressor'].includes(row[1]);
 return {kind:row[1],approved:true,visualReviewPending:false,effectRevision:1,
  tier,chargeMs:heavy?320:220,flightMs:heavy?1000:930,impactMs:heavy?1180:1050,
  core:'#e9ffff',glow:'#91efff',secondary:'#4aa8d8',impactCore:'#efffff',impactGlow:'#a1ecff',
  impactSecondary:'#94cce9',sequence:row[2],scale:1,impactScale:1,
  sound:{charge:'ice_'+row[1]+'_charge',fire:'ice_'+row[1]+'_fire',impact:'ice_'+row[1]+'_impact'}};
}
export function iceWeaponHullFrame(p,s,age,{reduced=false}={}){
 const zero={x:0,y:0,roll:0,pitch:0,lift:0,light:0,thrust:0};
 if(age<0||age>=p.impactMs||!s.fires||s.defenseBlocked||s.actualDamage<=0)return zero;
 const heavy=['ice-howitzer','ice-piston','ice-compressor'].includes(p.kind);
 const kick=(1-Math.exp(-age/14))*Math.exp(-age/(heavy?300:235));
 const direction=s.who==='A'?-1:1,scale=(s.salvoCount>1&&!s.salvoLast)?.72:1;
 return {...zero,x:reduced?0:Math.sin(age*.035)*2.6*kick*scale,
  y:reduced?0:direction*(heavy?19:13)*kick*scale,
  roll:reduced?0:Math.sin(age*.025)*(heavy?7:9)*kick*scale,
  pitch:reduced?0:-direction*(heavy?12:8)*kick*scale,
  lift:reduced?0:-3*Math.sin(Math.min(1,age/550)*Math.PI)*kick,
  light:Math.exp(-age/280)*(reduced?.12:.95),thrust:reduced?0:kick*(heavy?1.35:.9)*scale};
}
