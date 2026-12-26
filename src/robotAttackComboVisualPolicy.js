// The owner has explicitly deferred the effects of cards that combine with
// another Robot Attack. Keep their original visual and audio pathways in all rarities.
export const DEFERRED_ROBOT_ATTACK_FAMILIES=Object.freeze([
 'weapon-new-cryogenic-03','weapon-new-cryogenic-05',
 'weapon-designed-plasma-sistema-binario','weapon-designed-plasma-accoppiatore-termofagico',
 'weapon-designed-refrigerant-bassa-marea','weapon-designed-refrigerant-alta-marea',
 'weapon-designed-metallic-ganasce-magnetiche','weapon-designed-metallic-collassatore-lega',
 'weapon-designed-ionic-sonda-ionica','weapon-designed-ionic-martello-tuono',
 'weapon-sequence-1','weapon-sequence-2','weapon-sequence-3',
 'weapon-design-20261126-mineral-macigni-tettonici','weapon-design-20261126-mineral-collettore-frammenti',
 'weapon-design-20261126-aerial-boato-cosmico','weapon-design-20261126-aerial-convertitore-cinetico',
 'weapon-design-20261126-radiant-replicatore-olografico','weapon-design-20261126-radiant-proiettore-olografico',
 'weapon-design-20261126-void-drone-parassita','weapon-design-20261126-void-estrattore-materia-oscura',
 'weapon-design-20261126-gravity-implosore-singolarita','weapon-design-20261126-gravity-oscurita-gravitazionale','weapon-design-20261126-gravity-tenebre-infinite'
]);
const ids=new Set(DEFERRED_ROBOT_ATTACK_FAMILIES);
export const preservesOriginalComboEffect=id=>ids.has(String(id).replace(/-rarity-[rel]$/,''));

// A resolved common impact may include several independently contributed cards.
export const preservesOriginalRobotShot=shot=>typeof shot==='string'?preservesOriginalComboEffect(shot):!!shot&&(
 preservesOriginalComboEffect(shot.cardId)||preservesOriginalComboEffect(shot.shownId)||
 preservesOriginalComboEffect(shot.absorbedCardId)||shot.contributors?.some(preservesOriginalComboEffect)||
 shot.triphaseFeeds?.some(feed=>preservesOriginalComboEffect(feed.cardId))||!!shot.jawCombo||!!shot.comboTriggered||
 shot.comboActualDamage>0
);
