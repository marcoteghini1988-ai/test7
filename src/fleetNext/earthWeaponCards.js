import {FLEET_ELEMENTS} from './elementalAffinities.js';
import {MOTHER_RARITY_SCALING} from './motherBalance.js';
import {scaleObject} from './weaponBalanceCalibration.js';

// The two Earth families start at Rare. Evolved damage follows the same HP ratio
// as the original weapon families. Character bonuses await a compatible card.
const designs = [
  {slug: 'stratal-clamp', name: 'Morsa degli Strati', turns: 2, damage: {baseDamage: 24, secondDamage: 16}},
  {slug: 'quartz-fault-loom', name: 'Trama delle Faglie di Quarzo', turns: 1, damage: {baseDamage: 28}},
];
const rarities = ['Rara', 'Epica', 'Leggendaria'];
const suffixes = ['', '-rarity-e', '-rarity-l'];

export const EARTH_WEAPON_FAMILIES = Object.freeze(Object.fromEntries(designs.map(design => {
  const familyId = 'weapon-design-20261202-mineral-' + design.slug;
  const variants = rarities.map((rarita, i) => {
    const factor = MOTHER_RARITY_SCALING[i + 1].hp / MOTHER_RARITY_SCALING[1].hp;
    const damage = i ? scaleObject(design.damage, factor) : design.damage;
    const profile = Object.freeze({pattern: 'next-' + design.slug, nextBalanced: true, finalNominal: false,
      familyId, slug: design.slug, rarita, durationTurns: design.turns, ...damage});
    const description = design.turns === 2
      ? `Due lastre comprimono un bersaglio per ${damage.baseDamage} HP. Al turno proprio successivo stringono lo stesso bersaglio per ${damage.secondDamage} HP se è ancora vivo.`
      : `Una vena di quarzo attraversa lo scafo di un bersaglio e infligge ${damage.baseDamage} HP.`;
    return Object.freeze({id: familyId + suffixes[i], weaponFamilyId: familyId,
      evolutionOf: i ? familyId + suffixes[i - 1] : undefined, originRarity: 'Rara',
      evolutionStage: i, isWeaponEvolution: i > 0, name: design.name, nome: design.name,
      rarity: rarita, rarita, kind: 'support', category: 'Robot Attack', categoria: 'Supporto',
      sottotipo: 'Robot Attack', elementId: 'mineral', visualKey: FLEET_ELEMENTS.mineral.vfx, visualSymbol: FLEET_ELEMENTS.mineral.symbol, nativeFace: true,
      visualPending: false, playable: true, acquisitionPending: false, maxCopiesPerDeck: 4 - i,
      balancePending: true, characterSynergyPending: true, weaponValuesNearFinal: false,
      balanceStatus: 'PROVISIONAL_PVP_VALIDATION_PENDING', effectProposed: description,
      effectSpec: Object.freeze({type: 'deployMachine', hp: 1, power: 0, damageMode: 'designed-shot',
        elementId: 'mineral', durationTurns: design.turns, weaponProfile: profile})});
  });
  return [familyId, Object.freeze(variants)];
})));
export const EARTH_WEAPONS = Object.freeze(Object.values(EARTH_WEAPON_FAMILIES).flat());
export const EARTH_WEAPONS_BY_ID = Object.freeze(Object.fromEntries(EARTH_WEAPONS.map(c => [c.id, c])));
