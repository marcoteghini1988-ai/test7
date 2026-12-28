// The approved front list is independent of recipe, ownership and acquisition.
const parts={
 "N00": [
  "Velo Risanestro",
  "FULMINE",
  "LIGHTNING",
  "Rigenerazione continua",
  "Continuous healing"
 ],
 "C01": [
  "Baluardo Eliovetro",
  "FUOCO",
  "FIRE",
  "Guardia finale",
  "Final guard"
 ],
 "C02": [
  "Prisma Silente",
  "ACQUA",
  "WATER",
  "Soppressione Trappole",
  "Trap suppression"
 ],
 "C03": [
  "Corvo Cartasonda",
  "OMBRA",
  "SHADOW",
  "Pescata mirata",
  "Targeted draw"
 ],
 "C04": [
  "Falce Spezzaterreni",
  "VENTO",
  "WIND",
  "Lama di vento",
  "Wind blade"
 ],
 "R01": [
  "Armeria Binaria",
  "METALLO",
  "METAL",
  "Doppia carica",
  "Double charge"
 ],
 "R02": [
  "Relè Ionico",
  "FULMINE",
  "LIGHTNING",
  "Raffreddamento rapido",
  "Rapid cooling"
 ],
 "E01": [
  "Scudo Nebuloso",
  "GHIACCIO",
  "ICE",
  "Protezione ambientale",
  "Terrain protection"
 ],
 "E03": [
  "Fenice Energetica",
  "FUOCO",
  "FIRE",
  "Conversione Energetica",
  "Energy conversion"
 ],
 "L01": [
  "Eclisse Sacrificale",
  "LUCE",
  "LIGHT",
  "Sacrificio volontario",
  "Voluntary sacrifice"
 ],
 "L02": [
  "Spina Gravitazionale",
  "GRAVITÀ",
  "GRAVITY",
  "Veleno reattivo",
  "Reactive poison"
 ],
 "L03": [
  "Mammut di Basalto",
  "TERRA",
  "EARTH",
  "Scarica alla distruzione",
  "Destruction discharge"
 ],
 "L04": [
  "Arca Condensatrice",
  "ACQUA",
  "WATER",
  "Accumulo e scarica di fulmini",
  "Lightning capacitor"
 ]
};
const pairs={
 "fusion-pair-n00-n00":["N00", "N00"],
 "fusion-pair-c01-n00":["N00", "C01"],
 "fusion-pair-c02-n00":["N00", "C02"],
 "fusion-pair-c03-n00":["N00", "C03"],
 "fusion-pair-c04-n00":["N00", "C04"],
 "fusion-pair-n00-r01":["N00", "R01"],
 "fusion-pair-n00-r02":["N00", "R02"],
 "fusion-pair-e01-n00":["N00", "E01"],
 "fusion-pair-e03-n00":["N00", "E03"],
 "fusion-pair-l01-n00":["N00", "L01"],
 "fusion-pair-l02-n00":["N00", "L02"],
 "fusion-pair-l03-n00":["N00", "L03"],
 "fusion-pair-l04-n00":["N00", "L04"],
 "fusion-pair-c01-c01":["C01", "C01"],
 "fusion-pair-c01-c02":["C01", "C02"],
 "fusion-pair-c01-c03":["C01", "C03"],
 "fusion-pair-c01-c04":["C01", "C04"],
 "fusion-pair-c01-r01":["C01", "R01"],
 "fusion-pair-c01-r02":["C01", "R02"],
 "fusion-pair-c01-e01":["C01", "E01"],
 "fusion-pair-c01-e03":["C01", "E03"],
 "fusion-pair-c01-l01":["C01", "L01"],
 "fusion-pair-c01-l02":["C01", "L02"],
 "fusion-pair-c01-l03":["C01", "L03"],
 "fusion-pair-c01-l04":["C01", "L04"],
 "fusion-pair-c02-c02":["C02", "C02"],
 "fusion-pair-c02-c03":["C02", "C03"],
 "fusion-pair-c02-c04":["C02", "C04"],
 "fusion-pair-c02-r01":["C02", "R01"],
 "fusion-pair-c02-r02":["C02", "R02"],
 "fusion-pair-c02-e01":["C02", "E01"],
 "fusion-pair-c02-e03":["C02", "E03"],
 "fusion-pair-c02-l01":["C02", "L01"],
 "fusion-pair-c02-l02":["C02", "L02"],
 "fusion-pair-c02-l03":["C02", "L03"],
 "fusion-pair-c02-l04":["C02", "L04"],
 "fusion-pair-c03-c03":["C03", "C03"],
 "fusion-pair-c03-c04":["C03", "C04"],
 "fusion-pair-c03-r01":["C03", "R01"],
 "fusion-pair-c03-r02":["C03", "R02"]
};
const approvedFusion120=new Set('c03-e01 c03-e03 c03-l01 c03-l02 c03-l03 c03-l04 c04-c04 c04-r01 c04-r02 c04-e01 c04-e03 c04-l01 c04-l02 c04-l03 c04-l04 r01-r01 r01-r02 e01-r01 e03-r01 l01-r01 l02-r01 l03-r01 l04-r01 r02-r02 e01-r02 e03-r02 l01-r02 l02-r02 l03-r02 l04-r02 e01-e01 e01-e03 e01-l01 e01-l02 e01-l03 e01-l04 e03-e03 e03-l01 e03-l02 e03-l03 e03-l04 l01-l01 l01-l02 l01-l03 l01-l04 l02-l02 l02-l03 l02-l04 l03-l03 l03-l04 l04-l04'.split(' '));
const addedFusion=id=>id.startsWith('fusion-pair-')&&approvedFusion120.has(id.slice(12));
const reversed=new Set('e01-r01 e03-r01 l01-r01 l02-r01 l03-r01 l04-r01 e01-r02 e03-r02 l01-r02 l02-r02 l03-r02 l04-r02'.split(' '));
const newPair=id=>{const key=id.slice(12),p=key.toUpperCase().split('-');return reversed.has(key)?p.reverse():p};
export const hasFusion40=id=>Object.hasOwn(pairs,id)||addedFusion(id);
export const fusion40Art=id=>addedFusion(id)?'https://raw.githubusercontent.com/marcoteghini1988-ai/test7/39cc97be414c4528af366305cf4884e9e1998b76/asset-sources/fusion-final51/'+id+'.webp':'https://raw.githubusercontent.com/marcoteghini1988-ai/test7/7865f88bf9539c200886816943e21549e6a8ef73/asset-sources/fusion40/'+id+'.webp';
export function fusion40Fields(id,locale){
 const it=locale==='it', [a,b]=(pairs[id]??newPair(id)).map(key=>parts[key]), i=it?1:2;
 const title=part=>!it&&part===parts.L03?'Basalt Mammoth':part[0];
 const name=title(a)+' + '+title(b),unit=[...new Set([a[i],b[i]])].join(' + ');
 const lines=it?['Con la coppia in mano, fondi il','Supporto Leggendario preparato.','HP invariati. Unisci gli elementi.']:['With this pair in hand, fuse your','prepared Legendary Support.','Keep HP and combine elements.'];
 lines.push(a[i+2],'+ '+b[i+2]);
 const primary=it?'GIOCA FUSIONE':'PLAY FUSION',accent='#84efda';
 return {locale,tier:3,fixed:true,name,primary,miniPrimary:it?'FUSIONE':'FUSION',unit,context:unit,lines,category:it?'MACCHINA FUSA':'FUSED SUPPORT',rarity:it?'LEGGENDARIA':'LEGENDARY',accent,labelColor:accent,glyph:'M2 32L21 10L32 22L43 10L62 32L43 54L32 42L21 54ZM10 32L21 19L28 26L22 32L28 38L21 45ZM36 26L43 19L54 32L43 45L36 38L42 32ZM28 32L32 27L36 32L32 37Z',description:[primary,...lines].join(' ')};
}
