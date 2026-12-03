const variants = Object.freeze({
 Comune: ['common', .06], Rara: ['rare', .10],
 Epica: ['epic', .15], Leggendaria: ['legendary', .20]
});
const variant = rarity => Object.hasOwn(variants, rarity) ? variants[rarity] : variants.Comune;
export const risanestroGrade = rarity => variant(rarity)[0];
export const risanestroRate = rarity => variant(rarity)[1];
export const escortRarity = e => e?.fused ? 'Leggendaria' : e?.supportRarity || e?.rarita;
export const risanestroArt = (rarity, view, root='/assets') =>
 root+'/support-machines/risanestro/'+risanestroGrade(rarity)+'-'+view+'.webp';
