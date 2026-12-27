// R107 original model refs, identical to the official workshop resolver.
const root='https://raw.githubusercontent.com/marcoteghini1988-ai/test7/3eba50c514bfe0c212ac690123667e8730fe7da0/public/world2475/assets/';
const sets=Object.freeze({N00:'voltillery-ram',C01:'lince-to3d',C02:'vespa-to3d',C03:'corvo-to3d',R01:'falco-to3d',E01:'nefelarca-to3d',E02:'vortiluce-to3d','L-GRAVITY':'event-horizon-approved',L01:'mother-art-compact',L03:'mother-art-compact'});
export const motherModel=id=>{if(!sets[id])throw Error('Modello Madre non ufficiale '+id);return root+sets[id]+'/'+id+'-Leggendaria.glb';};
export const airborne=id=>['C02','C03','R01','E01','E02','L-GRAVITY'].includes(id);
export function groupLayout(w,h){return {x:w*.5,y:h*.64,height:Math.min(h*.17,w*.30,165)}}
