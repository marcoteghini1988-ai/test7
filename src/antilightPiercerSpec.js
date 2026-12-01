import {shadowVariant} from './shadowBatchSpec.js';
import {WEAPON_NEAR_FINAL_BY_ID} from './fleetNext/weaponRarityEvolutions.js';
export const ANTILIGHT_ID = 'weapon-base-void-01';
export const ANTILIGHT_KIND = 'antilight-needle';

export const ANTILIGHT_VARIANTS = [
  {slug: 'common', suffix: '', frame: 'comune', motif: 'silhouette-needle'},
  {slug: 'rare', suffix: '-rarity-r', frame: 'rara', motif: 'double-veil-needle'},
  {slug: 'epic', suffix: '-rarity-e', frame: 'epica', motif: 'pleated-umbra-needle'},
  {slug: 'legendary', suffix: '-rarity-l', frame: 'leggendaria', motif: 'prismatic-umbra-needle'}
].map((variant, tier) => Object.freeze({...variant, tier, id: ANTILIGHT_ID + variant.suffix}));

const variants = new Map(ANTILIGHT_VARIANTS.map(variant => [variant.id, variant]));
export const antilightVariant = id => variants.get(id);

// The approved Shadow base shots use the printed nominal in strategic battles.
export function shadowBaseMachine(machine, strategic) {
  const id=machine?.sourceCardId, variant=shadowVariant(id);
  if (!strategic || !(variants.has(id) || (variant && !variant.profile.nextBalanced))) return machine;
  const damage=WEAPON_NEAR_FINAL_BY_ID[id].effectSpec.baseDamage;
  return {...machine, baseDamage:damage, weaponProfile:{...machine.weaponProfile, finalNominal:true}};
}
export function antilightEffectProfile(id) {
  const variant = variants.get(id);
  if (!variant) return null;
  const {tier, motif} = variant;
  const cue = phase => 'antilight_' + phase + '_' + tier;
  return {kind: ANTILIGHT_KIND, tier, approved: true, sequence: motif,
    glow: '#a99bc9', core: '#0a0614', secondary: '#8e81b4',
    chargeMs: 350 + 35 * tier, flightMs: 980 + 65 * tier, impactMs: 740 + 60 * tier,
    sound: {charge: cue('charge'), fire: cue('fire'), impact: cue('impact'), block: cue('block')}};
}
