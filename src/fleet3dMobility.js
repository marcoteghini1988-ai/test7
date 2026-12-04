// The approved model silhouette determines its presentation, not rarity or element.
const AIRBORNE=Object.freeze({
 mother:Object.freeze(['N00','C02','C03','R01','R02','R04','E01','E02','L04']),
 support:Object.freeze(['N00','C03','E03'])
});
export function fleet3DMobility(kind,id){return AIRBORNE[kind]?.includes(id)?'airborne':'grounded';}
