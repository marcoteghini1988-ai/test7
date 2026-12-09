import { card } from './fleetNext/rules.js';
const special = ['massa-inerziale', 'implosore-singolarita', 'oscurita-gravitazionale', 'tenebre-infinite'];
const ranks = ['Comune', 'Rara', 'Epica', 'Leggendaria'];
export const gravityEffectKinds = ["folded-mass-hammer", "twin-orbit-fusion", "distortion-catenary", "axial-compression", "inertial-mass", "singularity-imploder", "gravitational-darkness", "discard-shadow-amplifier"];
const names = ['Martello a Massa Piegata', 'Cannone Fusore a Orbite Gemelle', 'Emettitore a Catenaria di Distorsione', 'Obice a Compressione Assiale', 'Generatore di Massa Inerziale', 'Implosore a Singolarità', 'Generatore di Oscurità Gravitazionale', 'Amplificatore Ombriscarto'];
export function gravityFamily(id = '') {
  const m = /^weapon-base-gravity-0([1-4])(?:-rarity-[rel])?$/.exec(id);
  if (m) return Number(m[1]);
  const index = special.findIndex(slug => id === 'weapon-design-20261126-gravity-' + slug || ['r', 'e', 'l'].some(r => id === 'weapon-design-20261126-gravity-' + slug + '-rarity-' + r));
  return index < 0 ? 0 : 5 + index;
}
export function hasGravityField(battle){
 return Object.values(battle.sides).some(side=>side.machines.some(m=>{
  const family=gravityFamily(m.sourceCardId);return family>=5&&family<=7&&!m.destroyed&&m.hp>0&&m.untilPly>battle.ply;
 }));
}
export function gravityDescriptor(id) {
  const family = gravityFamily(id);
  return {
    family,
    name: names[family - 1],
    tier: Math.max(0, ranks.indexOf(card(id)?.rarita)),
    rarity: card(id)?.rarita
  };
}
export const gravityTimings = {
  reveal: 0,
  flight: 2470,
  hit: .77,
  tail: 630
};
export function gravitySequence(events = [], sides = {}, turn = null, result = null, ply = null) {
  const actions = [],
    used = new Set(),
    absorbed = new Set();
  function add(e, type, more = {}) {
    const shownId = more.partnerCardId || e.partnerCardId || e.cardId;
    const a = {
      ...e,
      ...more,
      type,
      shownId,
      ...gravityDescriptor(shownId)
    };
    a.duration = ['field', 'amplify', 'absorb', 'release', 'pressure'].includes(type) ? 3460 : 3060;
    actions.push(a);
    used.add(e.cardId);
    if (a.partnerCardId) used.add(a.partnerCardId);
  }
  for (const e of events) {
    const f = gravityFamily(e.cardId);
    if (!f) continue;
    if (e.kind === 'weapon-base-shot' && f <= 4) {
      used.add(e.cardId);
      if (e.projectileEmitted) add(e, 'shot');
      continue;
    }
    if (e.kind === 'machine-deploy' && f === 6 && !events.some(shot => shot.kind === 'next-weapon-absorb' && shot.machineId === e.machineId)) add(e, 'open');
    if (e.kind === 'next-weapon-mass' && e.targetId) {
      const dst = sides[e.who === 'A' ? 'B' : 'A'];
      const kind = e.targetId === 'mother' ? 'part' : dst?.escorts?.some(x => x.id === e.targetId) ? 'escort' : 'machine';
      add(e, 'lock', {
        targetKind: kind
      });
    }
    if (e.kind === 'next-weapon-absorb') {
      absorbed.add(e.absorbedCardId);
      add(e, 'absorb', {absorbedElement:card(e.absorbedCardId)?.elementId,allySlot:events.find(shot=>shot.cardId===e.absorbedCardId&&shot.who===e.who&&Number.isInteger(shot.machineSlot))?.machineSlot});
    }
    if (e.kind === 'next-weapon-shadow') {
      const shot = events.find(s => s.kind === 'next-weapon-shot' && s.machineId === e.machineId && s.cardId === e.cardId);
      const hit = shot?.impacts?.[0] || {};
      add(e, e.partnerCardId ? 'amplify' : 'field', {
        ...hit,
        stage: shot?.stage || Math.round(e.coveragePercent / 33),
        fieldCards: e.fieldCards,
        discards: {
          A: sides.A?.discard || [],
          B: sides.B?.discard || []
        }
      });
    }
    if (e.kind === 'next-weapon-shot' && [5, 6].includes(f) && e.impacts?.length) {
      add(e, f === 5 ? 'pressure' : 'release', e.impacts[0]);
    }
  }
  if (turn && result && Array.isArray(result.battle?.sides?.[turn]?.lastPlayed) && !result.battle.sides[turn].lastPlayed.length) {
    const owner = turn === 'A' ? 'B' : 'A';
    for (const m of sides[owner]?.machines || []) {
      if (gravityFamily(m.sourceCardId) !== 5 || m.nextMassReactionPly !== ply || !m.nextMassTarget || m.destroyed || m.hp <= 0 || actions.some(a => a.machineId === m.id && a.type === 'pressure')) continue;
      const targetKind = m.nextMassTarget === 'mother' ? 'part' : sides[turn]?.escorts?.some(x => x.id === m.nextMassTarget) ? 'escort' : 'machine';
      add({
        who: owner,
        cardId: m.sourceCardId,
        machineId: m.id,
        machineSlot: m.slot,
        targetId: m.nextMassTarget,
        targetKind,
        stage: Math.floor((ply - 1 - m.deployedPly) / 2) + 1
      }, 'hold');
    }
  }
  return {
    actions,
    used,
    absorbed,
    duration: actions.reduce((s, a) => s + a.duration, 0)
  };
}
