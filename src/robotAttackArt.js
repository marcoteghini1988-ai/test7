import {fullBleedArt} from './fullBleedCard.js';
import registry from './fleetNext/approvedWeaponIntegration.json' with {type:'json'};

const assetRoot = (import.meta.env?.VITE_ASSET_ROOT || '/assets').replace(/\/+$/, '');
const frontFolder = `${assetRoot}/fleet-weapon-fronts/robot-attack/`;
const uiFolder = `${assetRoot}/fleet-ui/`;

export const ROBOT_ATTACK_ICON = `${uiFolder}robot-attack.svg`;
export const ROBOT_ATTACK_FRONTS = Object.freeze(Object.fromEntries(
  registry.cards.filter(card => card.robotAttack).map(({id}) => [id, `${frontFolder}${id}.webp`])
));

export function robotAttackBasePath(id) {
  if (!Object.hasOwn(ROBOT_ATTACK_FRONTS, id)) return null;
  return `${frontFolder}${id}-text-base.webp`;
}

const previewIds = new Set(registry.cards.filter(card => card.robotAttack?.previewSha256).map(card => card.id));
export function robotAttackPreviewPath(id) {
  return fullBleedArt(id) || (previewIds.has(id) ? `${frontFolder}preview/${id}.webp` : null);
}

// Positions on the 3072 × 4608 original frames for earlier illustrated families.
const medallionCenters = {
  Comune: [384, 519],
  Rara: [383, 517],
  Epica: [383, 514],
  Leggendaria: [379, 519]
};
const existingFrontRarities = new Map(
  registry.cards.filter(card => !card.robotAttack).map(card => [card.id, card.rarity])
);

export function robotAttackMarks(id, printedLabel = false) {
  const rarity = existingFrontRarities.get(id);
  if (!rarity) return '';

  const [x, y] = medallionCenters[rarity];
  const icon = `<image href="${ROBOT_ATTACK_ICON}" x="${x - 153}" y="${y - 153}" width="306" height="306"/>`;
  if (!printedLabel) return icon;

  const plaque = `${uiFolder}robot-attack-${rarity.toLowerCase()}.png`;
  return `${icon}<image href="${plaque}" x="1090" y="2855" width="892" height="140"/>`;
}
