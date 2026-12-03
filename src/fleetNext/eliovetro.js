const tiers = Object.freeze({
 Comune: ['common',8,80], Rara: ['rare',10,100],
 Epica: ['epic',12,120], Leggendaria: ['legendary',15,150]
});
export function lastGuard(rarity){
 const [grade,rate,cap]=Object.hasOwn(tiers,rarity)?tiers[rarity]:tiers.Comune;
 return {grade,rate,cap};
}
export const eliovetroArt=(rarity,view,root='/assets')=>
 root+'/support-machines/eliovetro/'+lastGuard(rarity).grade+'-'+view+'.webp';
