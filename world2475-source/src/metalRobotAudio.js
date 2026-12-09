import {IMPACTOR, RIVET, SHELL, SHELL_FLIGHT_MS, SHELL_SPLIT, isMetalRobotKind} from './metalRobotSpec.js';

export function metalRobotHaptic(kind, phase, tier, boost = 0) {
  if (phase === 'block') return [10, 24, 6];
  if (phase === 'contact') return [6];
  if (phase === 'charge') return kind === IMPACTOR && boost ? [12, 90, 14 + 6 * boost] : [7];
  if (phase === 'fire') return [kind === RIVET ? 8 : kind === SHELL ? 17 : 23 + 3 * boost];
  if (phase !== 'impact') return [];
  if (kind === RIVET) return [13 + 2 * tier];
  if (kind === SHELL) return [23 + tier, 15, 7];
  return [36 + tier * 3 + 7 * boost];
}

// All layers use the battle SFX bus, including its pan, mute and level.
export function metalRobotSoundPlan(type) {
  const [family, phase, rarity, charge] = String(type).split('_');
  if (!isMetalRobotKind(family)) return null;
  const tier = Number(rarity), boost = Number(charge), layers = [];
  const add = (wave, from, to, duration, gain, delay = 0, attack = .003, q = .85) =>
    layers.push({wave, from, to, duration, gain, delay, attack, q});
  // Inharmonic pairs produce the short ring of struck steel.
  const ring = (hz, gain, length, delay = 0) => {
    add('sine', hz, hz * .95, length, gain, delay);
    add('sine', hz * 2.71, hz * 2.69, length * .52, gain * .48, delay);
  };
  if (phase === 'block' || phase === 'contact') {
    ring(1250 + tier * 54, .052, .48);
    if (phase === 'block') add('noise', 2900, 720, .33, .08);
  } else if (family === RIVET) {
    if (phase === 'charge') {
      add('triangle', 180, 510 + tier * 44, .26, .065, 0, .085);
    } else if (phase === 'fire') {
      add('sine', 430 + tier * 36, 124, .14, .11);
      add('noise', 2400, 800, .19, .09);
      add('noise', 1550, 480, .66, .04, .12, .21, 4.2);
    } else if (phase === 'impact') {
      add('triangle', 228, 90, .185, .11);
      ring(950 - 44 * tier, .085, .42);
      add('noise', 7600, 900, .1, .1);
    }
  } else if (family === SHELL) {
    if (phase === 'charge') {
      add('noise', 460, 1160, .34, .067, 0, .12);
      ring(690 + 82 * tier, .032, .22, .05);
    } else if (phase === 'fire') {
      add('sine', 176, 48, .42, .2);
      add('noise', 1320, 170, .48, .15);
      const opening = SHELL_FLIGHT_MS * SHELL_SPLIT / 1000;
      add('noise', 520, 1800, .7, .051, .12, .25, 3);
      ring(1450 + 72 * tier, .048, .35, opening);
      add('noise', 5100, 940, .58, .082, opening, .08, 1.55);
    } else if (phase === 'impact') {
      add('noise', 3900, 260, .53, .17);
      add('sine', 162, 58, .36, .112);
      for (let i = 0; i < tier + 4; i++) {
        ring(660 + (i * 571 % 1223), .026, .26, .009 * i * i);
      }
    }
  } else if (phase === 'charge') {
    add('triangle', 77, 221 + 10 * tier, .59, .095, 0, .25);
    for (let i = 0; i < boost; i++) ring(590 + 240 * i, .065, .34, .09 + .18 * i);
  } else if (phase === 'fire') {
    add('triangle', 180 + 19 * tier, 60, .32, .142);
    add('noise', 1950, 165, .38, .105);
    add('noise', 290, 1140 + 225 * boost, .95, .075, .12, .41, 1.6);
  } else if (phase === 'impact') {
    add('sine', 155, 41, .62, .21);
    add('noise', 3220, 150, .41, .132);
    ring(355 - 26 * tier, .076, .78);
    add('noise', 680 + 130 * boost, 93, .74, .084, .07, .022, 2.2);
  }
  return layers.length ? {family, phase, tier, layers} : null;
}
