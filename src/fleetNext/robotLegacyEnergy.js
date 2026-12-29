// Reviewed cost overlay, deliberately limited to the exact 92 owned catalog IDs.
// No new art, no changed damage, no changed duration, no changes to legacy combinations.
import plan from './robotLegacyEnergyPlan.json' with {type:'json'};
export const LEGACY_ROBOT_PLACEMENT_COSTS=Object.freeze(Object.fromEntries(Object.entries(plan).map(([id,row])=>[id,Object.freeze(row)])));
export const legacyRobotEnergyCost=id=>LEGACY_ROBOT_PLACEMENT_COSTS[id]||null;
// The separate test build opts in explicitly, so an ongoing battle or normal
// build is not silently rebalanced. Future official activation has its own gate.
export function reviewedLegacyPlacement(def,battle){
 return battle?.robotEnergyReview===true&&def?.effectSpec?.type==='deployMachine'?legacyRobotEnergyCost(def.id):null;
}
const it={ionic:'Fulmine',plasma:'Fuoco',refrigerant:'Acqua',cryogenic:'Ghiaccio',aerial:'Vento',mineral:'Terra',metallic:'Metallo',radiant:'Luce',void:'Ombra',gravity:'Gravità'};
const en={ionic:'Lightning',plasma:'Fire',refrigerant:'Water',cryogenic:'Ice',aerial:'Wind',mineral:'Earth',metallic:'Metal',radiant:'Light',void:'Shadow',gravity:'Gravity'};
export function reviewedRobotCostText(id,fields,locale){
 const cost=legacyRobotEnergyCost(id);if(!cost||!fields)return fields;
 const italian=(locale||fields.locale||'it')!=='en';
 const label=cost.amount+(italian?' Energia':' Energy');
 const note=italian?`Consuma ${cost.amount} ${cost.amount===1?'carica':'cariche'} Energia ${it[cost.elementId]} alla posa, una sola volta.`:`Spend ${cost.amount} ${en[cost.elementId]} Energy ${cost.amount===1?'charge':'charges'} on placement, once.`;
 let description=String(fields.description||'').replace(/0\s+(?:Energia|Energy)(?:\s+(?:alla posa|on placement))?/gi,label);
 description=description.replace(/(?:\.\s*)?(?:Nessun consumo di Energia|No Energy consumed|Non consuma Energia|Does not consume Energy)\.?/gi,'');
 if(!description.includes(note))description=description.trim()+(description.trim().endsWith('.')?' ':'. ')+note;
 const lines=fields.lines?.map(line=>line.replace(/0\s+(?:Energia|Energy)/gi,label))??fields.lines;
 return {...fields,cost:label,description,lines};
}
