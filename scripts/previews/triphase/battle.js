import {createMaglioReviewBattle} from '../../maglioReviewBattle.js';
import {triphaseProfile} from '../../../src/triphaseSpec.js';

export const variants = [
  'weapon-sequence-1', 'weapon-sequence-1-rarity-r', 'weapon-sequence-1-rarity-e', 'weapon-sequence-1-rarity-l',
  'weapon-sequence-2', 'weapon-sequence-2-rarity-e', 'weapon-sequence-2-rarity-l',
  'weapon-sequence-3', 'weapon-sequence-3-rarity-l'
];
export const chainCards = [variants[0], variants[4], variants[7]];

export function createTriphaseReview(id, combo = false) {
  if (!triphaseProfile(id)) throw Error('Carta Trifase sconosciuta');
  const battle = createMaglioReviewBattle({cardId: id, supports: true, supportCount: 2,
    shipA: 'N00', shipB: 'C01'});
  const energies = Array(25).fill('energy-ionic');
  const fronts = combo ? chainCards : [id];
  battle.sides.A.hand = [...fronts, ...energies.slice(0, 7 - fronts.length)];
  battle.sides.A.deck = [...energies];
  battle.sides.B.hand = energies.slice(0, 7);
  battle.sides.B.deck = [...energies];
  return battle;
}
