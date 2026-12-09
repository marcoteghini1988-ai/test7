export const lightContactMs={tracking:1140,fan:1280,engraving:1050,aperture:1260,solar:1340,reflection:1200,replica:990,projector:920,deflector:1010,weave:1220};
export const secondaryStart=220;
export const travelCharge=900;
export const travelDeflection=760;
export const travelThread=1020;
export const fractureMs=870;
export const counterTravel=1220;
export function lightDuration(a){
 if(a.phase==='copy')return 2820;
 if(a.phase==='shuffle')return 3100;
 if(a.phase==='absorb')return 1570;
 if(a.phase==='counter')return fractureMs+counterTravel+1030;
 const contact=lightContactMs[a.kind];
 if(a.veil)return contact+secondaryStart+travelThread+1240;
 if(a.energy)return contact+secondaryStart+travelCharge+(a.energy-1)*320+860;
 if(a.hits?.length>1)return contact+secondaryStart+travelDeflection+920;
 return contact+1050;
}
