// The approved model silhouette determines its presentation, not rarity or element.
const AIRBORNE=Object.freeze({
 mother:Object.freeze(['C02','C03','R01','R02','R04','E01','E02','L04','L-GRAVITY']),
 support:Object.freeze(['N00','C03','E03'])
});
export function fleet3DMobility(kind,id){return AIRBORNE[kind]?.includes(id)||kind==='mother'&&['NPC-01-03','NPC-01-06','NPC-02-03','NPC-02-05','NPC-03-01','NPC-03-03','NPC-03-06','NPC-04-04','NPC-04-05','NPC-05-02','NPC-06-01','NPC-06-02','NPC-06-04','NPC-06-08','NPC-07-06','NPC-08-01','NPC-08-04','NPC-08-07','NPC-09-01','NPC-09-02','NPC-09-03','NPC-09-04','NPC-09-05','NPC-09-08','NPC-10-02','NPC-10-04','NPC-10-07','NPC-11-02','NPC-12-01','NPC-12-02','NPC-12-03','NPC-12-06','NPC-12-08'].includes(id)?'airborne':'grounded';}
