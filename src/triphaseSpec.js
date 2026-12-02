import {WEAPON_NEAR_FINAL_BY_ID} from './fleetNext/weaponRarityEvolutions.js';

const stages = [
  {kind: 'triphase-inductor', chargeMs: 650, flightMs: 1200, impactMs: 700,
    motifs: ['leader', 'twist', 'armature', 'filament-wings']},
  {kind: 'triphase-rails', chargeMs: 810, flightMs: 1310, impactMs: 800,
    motifs: [null, 'ladder', 'crossweave', 'winged-switch']},
  {kind: 'triphase-crown', chargeMs: 960, flightMs: 1420, impactMs: 1020,
    motifs: [null, null, 'three-lobes', 'aurora-crown']}
];
const tiers = {Comune: 0, Rara: 1, Epica: 2, Leggendaria: 3};
const profiles = new Map();
for (const def of Object.values(WEAPON_NEAR_FINAL_BY_ID)) {
  if (def.effectSpec?.damageMode !== 'sequence' || def.elementId !== 'ionic') continue;
  const stage = def.effectSpec.sequenceStage, tier = tiers[def.rarita];
  const {kind, chargeMs, flightMs, impactMs, motifs} = stages[stage - 1];
  profiles.set(def.id, Object.freeze({cardId: def.id, familyId: def.weaponFamilyId || def.id,
    rarity: def.rarita, elementId: def.elementId, kind, stage, tier, sequence: motifs[tier],
    chargeMs, flightMs, impactMs, approved: true, sound: null}));
}
export const triphaseProfile = id => profiles.get(id) || null;

export function triphaseContributions(event, earlierEvents) {
  const sources = [...(event.weaponChargeContributions || [])].filter(c => triphaseProfile(c.cardId));
  for (const id of event.weaponContributors || []) {
    if (!triphaseProfile(id) || sources.some(c => c.cardId === id)) continue;
    // A previous replay can carry only card IDs in its impact event.
    const charge = earlierEvents.findLast(e => e.who === event.who && e.cardId === id && e.kind === 'weapon-sequence');
    sources.push({cardId: id, machineSlot: charge?.machineSlot, machineId: charge?.machineId, charge});
  }
  return sources.map(c => ({cardId: c.cardId, machineSlot: c.machineSlot, machineId: c.machineId,
    chained: c.charge?.chained === true}));
}
