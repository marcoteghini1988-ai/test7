// Only combat events decide how many objects arrive, where and at what power.
export const RIVET = 'magnetic-rivet';
export const SHELL = 'shrapnel-seed';
export const IMPACTOR = 'arqevrasto-impactor';

const families = {
  'weapon-designed-metallic-rivetti-magnetici': RIVET,
  'weapon-designed-metallic-obice-pioggia-schegge': SHELL,
  'weapon-designed-metallic-impatto-comandante': IMPACTOR
};
export const METAL_MOTIFS = {
  [RIVET]: ['forged-rivet', 'ribbed-rivet', 'clamped-rivet', 'turbine-rivet'],
  [SHELL]: ['split-husk', 'brass-petals', 'nested-petals', 'gilded-calyx'],
  [IMPACTOR]: [null, 'crested-ram', 'ivory-ram', 'armoured-standard']
};
export const RIVET_GAP_MS = 365;
export const SHELL_FLIGHT_MS = 1590;
export const SHELL_SPLIT = .58;
const familiesByKind = {
  [RIVET]: {chargeMs: 270, flightMs: 990, impactMs: 780, glow: '#70e8ff'},
  [SHELL]: {chargeMs: 350, flightMs: SHELL_FLIGHT_MS, impactMs: 1020, glow: '#ffc46c'},
  [IMPACTOR]: {chargeMs: 620, flightMs: 1200, impactMs: 1100, glow: '#ff865e'}
};
export const metalRobotKind = id => families[id?.replace(/-rarity-[rel]$/, '')];
export const isMetalRobotKind = kind => Object.hasOwn(familiesByKind, kind);

export function metalRobotEffect(definition, tier, shot) {
  const kind = metalRobotKind(definition.id);
  if (!kind) return null;
  const rules = definition.effectSpec.weaponProfile;
  // Old replays only store nominal damage. Never infer a bonus from net HP,
  // which can be modified by armour, elemental bonuses and overkill.
  const boost = kind === IMPACTOR && shot?.pattern === 'character-health'
    ? Math.max(0, rules.damages.indexOf(shot.nominalDamage)) : 0;
  const sound = {};
  for (const phase of ['charge', 'fire', 'impact', 'block', 'contact']) {
    sound[phase] = [kind, phase, tier, boost].join('_');
  }
  const timing = familiesByKind[kind];
  return {
    ...timing, approved: true, kind, tier, boost, sequence: METAL_MOTIFS[kind][tier],
    chargeMs: shot?.impactIndex > 0 ? 0 : timing.chargeMs,
    core: '#f4faff', secondary: '#d6aa69', sound
  };
}

export function metalRobotHullFrame(profile, shot, age, reduced) {
  const pose = {x: 0, y: 0, lift: 0, roll: 0, pitch: 0, light: 0, thrust: 0};
  if (age < 0 || age >= profile.impactMs || shot.defenseBlocked || !shot.fires) return pose;
  const kick = (1 - Math.exp(-age / 16)) * Math.exp(-age / 165);
  pose.light = (reduced ? .2 : .82) * Math.exp(-age / 128);
  if (reduced || !shot.actualDamage) return pose;
  const direction = shot.who === 'A' ? -1 : 1;
  const power = kick * (1 + .05 * profile.tier);
  pose.thrust = power * .5;
  if (profile.kind === RIVET) {
    pose.y = 6 * power * direction;
    pose.roll = (shot.impactIndex % 2 ? 5 : -5) * Math.cos(age * .015) * power;
  } else if (profile.kind === SHELL) {
    pose.lift = 8 * power;
    pose.pitch = -10 * power;
    pose.roll = 4 * Math.sin(age * .022) * power;
  } else {
    pose.y = direction * (15 + 3 * profile.boost) * power;
    pose.pitch = direction * 11 * power;
    pose.x = 2 * Math.sin(age * .043) * power;
  }
  return pose;
}
