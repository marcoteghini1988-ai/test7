import {presentationAge} from './fleetNext/robotPresentationClock.js';
import {namedElementalEffect as namedElemental,preloadElement,drawNamedElementalShot,drawNamedActivation} from './namedElementalVfx.js';
import React, { useLayoutEffect, useRef } from 'react';
import { combatTargetElement, boardHullPoint } from './chainWeaponCanvas.js';
import { weaponLaunchOrigin } from './weaponKinematics.js';
import { cardFacePath } from './fleetNext/rules.js';
import { gravityTimings, gravityFamily, gravityDescriptor } from './gravityBattleSequence.js';
import { clip, soft, opticalSurface } from './gravityArtwork.js';
import { hammer, twins, catenary, axial } from './gravityShots.js';
import { ballast, well, blanket, pressure, singularity, darkness } from './gravityFields.js';
import {playGravityAction,preloadElementalAudio,playElementalCue,cancelElementalAudio} from './audio.js';
import {requestWeaponHaptic,cancelWeaponHaptics} from './weaponHaptics.js';
import './GravityBattleEffects.css';
const pigments = ['#dcad83', '#a9cbea', '#ceafe6', '#ecd395'];
const painters = [null, hammer, twins, catenary, axial, pressure, singularity, darkness, darkness];
function context(canvas) {
  const c = canvas.getContext('2d');
  c.setTransform(2, 0, 0, 2, 0, 0);
  return c;
}
function geometry(root, a, ply) {
  const rect = root.getBoundingClientRect(),
    to = combatTargetElement(root, a),
    origin = weaponLaunchOrigin({
      ...a,
      launchPly: ply
    });
  const target = to ? boardHullPoint(to, rect) : {
    x: 225,
    y: a.who === 'A' ? 125 : 449,
    radius: 30
  };
  const visual = to?.querySelector('.f3d-escort-hull,.f3d-craft-hover') || null;
  const pile = root.querySelector('.fleet-card-pile--discard')?.getBoundingClientRect();
  const A = pile ? {
    x: (pile.x + pile.width / 2 - rect.x) * 450 / rect.width,
    y: (pile.y + pile.height / 2 - rect.y) * 800 / rect.height
  } : {
    x: 81,
    y: 547
  };
  const aperture = {
    x: 170 + Math.min(1, a.machineSlot || 0) * 103,
    y: a.who === 'A' ? 405 : 198
  };
  return {
    origin,
    grounded:to?.dataset.machineMobility==='grounded',
    allyOrigin:a.absorbedCardId?weaponLaunchOrigin({...a,cardId:a.absorbedCardId,machineSlot:a.allySlot??(a.machineSlot===0?1:0),launchPly:ply}):null,
    target,
    visual,
    tier: a.tier,
    action: a,
    well: aperture,
    piles: {
      A,
      B: {
        x: 80,
        y: 176
      }
    }
  };
}
export default function GravityBattleEffects({
  fx,
  ply
}) {
  const host = useRef(null);
  useLayoutEffect(() => {
    const el = host.current,
      root = el.closest('.f3d-approved-layout');
    const canvas = el.querySelector('canvas'),
      ctx = context(canvas),
      label = el.querySelector('.gravity-impact-label');
    const actions = fx.gravityActions;for(const a of actions){for(const id of [a.cardId,a.shownId])if(id){preloadElement(id);preloadElementalAudio(id);}}
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const texture = actions.some(a=>[3,4,6].includes(a.family))?opticalSurface(root):null;
    const layers = actions.map(a => {
      const s = geometry(root, a, ply);
      s.texture = texture;
      if (a.type === 'amplify' || a.type === 'field') {
        const r = root.getBoundingClientRect();
        s.covered = [...root.querySelectorAll('.live-slot--occupied')].map(el => {
          const b = el.getBoundingClientRect();
          return {
            x: (b.x + b.width / 2 - r.x) * 450 / r.width,
            y: (b.y + b.height / 2 - r.y) * 800 / r.height,
            w: b.width * 450 / r.width,
            h: b.height * 800 / r.height,
            stage: {
              personaggio: 1,
              difesa: 1,
              trappola: 2,
              attacco: 2,
              energia: 3
            }[el.dataset.slotRole] || 3
          };
        });
      }
      if (a.type === 'amplify') {
        const top = a.discards.B.at(-1),
          src = top && (cardFacePath(top) || '/assets/special-cards/module-card-planet_char_1.png');
        if (src) {
          s.discardFace = new Image();
          s.discardFace.src = src;
        }
      }
      return s;
    });
    let last = -1,
      frame = 0,
      stopAudio = null,
      vibrated = false,contactCue=false;
    let attached = true;
    if (texture) Promise.resolve().then(async () => {
      const bg = new Image();
      bg.src = root.querySelector('.live-background')?.style.backgroundImage.match(/url\(["']?(.*?)["']?\)/)?.[1] || '';
      await bg.decode().catch(() => {});
      if (attached) {
        const ready = opticalSurface(root);
        layers.forEach(s => s.texture = ready);
      }
    });
    function resetVisual(i) {
      const v = layers[i]?.visual;
      if (v) {
        v.style.removeProperty('scale');
        v.style.removeProperty('translate');
        v.style.removeProperty('filter');
      }
    }
    const pacedCue=(id,phase,pan)=>playElementalCue(id,phase,pan,fx.pace>1?.30:undefined);
  function draw(time) {
      let ms = time - (fx.gravityOffset || 0);
      ctx.clearRect(0, 0, 450, 800);
      if (ms < 0) {
        el.style.visibility = 'hidden';
        return;
      }
      el.style.visibility = 'visible';
      let index = 0;
      while (index < actions.length - 1 && ms >= actions[index].duration) {
        ms -= actions[index].duration;
        index++;
      }
      if(ms>=actions[index].duration){el.style.visibility='hidden';resetVisual(index);return;}
      const a = actions[index],
        s = layers[index];
      if (index !== last) {
        resetVisual(last);
        last = index;
        vibrated = false;contactCue=false;
        el.style.setProperty('--gravity-ink', pigments[a.tier]);
        stopAudio?.();
        if(namedElemental(a)){const type=['shot','release','pressure'].includes(a.type)?'fire':'activation';pacedCue(a.type==='amplify'?(a.shownId||a.cardId):a.cardId,type,(s.origin.x-225)/225);}else stopAudio = playGravityAction(a);
      }
      const u = clip((ms - gravityTimings.reveal) / gravityTimings.flight),
        hit = gravityTimings.hit,
        retire = soft((ms - a.duration + 260) / 260);
      el.dataset.action = a.type;
      if (ms >= gravityTimings.reveal) {
        ctx.save();
        ctx.globalAlpha *= 1 - retire;
        const painted = reduced ? u < hit ? Math.min(u, .61) : u : u;
        const contactAt=gravityTimings.reveal+gravityTimings.flight*hit;
        const validHit=a.actualDamage!=null&&['shot','pressure','release','field','amplify'].includes(a.type);
        let drawn=false;
        if(namedElemental(a)&&validHit&&['shot','release'].includes(a.type)){
          const from=a.type==='release'?s.well:s.origin;
          drawn=drawNamedElementalShot(ctx,{shot:{...a,cardId:a.cardId,fires:true},profile:{tier:a.tier,flightMs:contactAt,impactMs:Math.max(300,a.duration-contactAt)},from,to:s.target,start:0},ms,{reduced});
        }
        if(!drawn){painters[a.family](ctx,s,painted);
          if(namedElemental(a)){
            if(validHit&&['pressure','field','amplify'].includes(a.type)&&ms>=contactAt)drawNamedElementalShot(ctx,{shot:{...a,cardId:a.cardId,fires:true},profile:{tier:a.tier,flightMs:0,impactMs:a.duration-contactAt},from:s.target,to:s.target,start:0},ms-contactAt,{reduced});
            if(['lock','hold','open','absorb','field'].includes(a.type))drawNamedActivation(ctx,a.cardId,['lock','hold'].includes(a.type)?s.target:s.well,ms,a.duration,{reduced});
            if(a.type==='amplify'&&a.shownId&&a.shownId!==a.cardId)drawNamedActivation(ctx,a.shownId,s.piles.A,ms,a.duration,{reduced});
          }
        }
        ctx.restore();
      }
      const hitPhase = (u - hit) / (1 - hit),
        onHit = hitPhase >= 0 && a.actualDamage != null && (namedElemental(a)?['shot','pressure','release','field','amplify'].includes(a.type):a.type!=='lock'&&a.type!=='absorb');
      if(onHit&&namedElemental(a)&&!contactCue){contactCue=true;pacedCue(a.cardId,a.defenseBlocked?'block':a.actualDamage>0?'impact':'contact',(s.target.x-225)/225);}
      label.hidden = !onHit;
      if (onHit) {
        label.textContent = a.actualDamage > 0 ? '−' + a.actualDamage + ' HP' : a.defenseBlocked ? 'PARATO' : '0 HP';
        label.style.left = clip(s.target.x, 47, 403) + 'px';
        label.style.top = clip(s.target.y - (s.target.radius || 25) - 11 - 4 * soft(hitPhase), 65, 573) + 'px';
        label.style.opacity = (1 - retire) * (.58 + .42 * soft(hitPhase * 8));
      }
      if (s.visual) {
        let squeeze = 0,
          shake = 0;
        const compression = ['pressure', 'release'].includes(a.type) || a.family === 4 || a.family === 3;
        if (compression && (!namedElemental(a)||(!a.defenseBlocked&&(a.actualDamage>0||a.type==='lock'||a.type==='hold'))) && u > .50 && u < hit) squeeze = Math.sin(Math.PI * clip((u - .50) / .32)) * (a.family === 3 ? .08 : .13);
        if (onHit && a.actualDamage > 0) {
          shake = Math.sin(hitPhase * 18) * Math.exp(-hitPhase * 8) * (a.family === 1 ? 4 : 2);
          if (!vibrated) {
            vibrated = true;
            if (!reduced) requestWeaponHaptic('gravity-attack','impact',a.tier);
          }
        }
        if (!reduced) {
          s.visual.style.scale = 1 + squeeze * .45 + ' ' + (1 - squeeze);
          s.visual.style.translate = `${shake}px ${namedElemental(a)&&s.grounded?0:Math.abs(shake) * .4}px`;
          s.visual.style.filter = onHit && a.actualDamage > 0 && hitPhase < .62 ? 'brightness(' + (1 + .36 * Math.exp(-hitPhase * 6)) + ') drop-shadow(0 0 ' + (3 + 3 * (1 - hitPhase)) + 'px ' + pigments[a.tier] + ')' : '';
        }
      }
    }
    const tick = () => {
      draw(presentationAge(fx.clock,performance.now(),fx.startedAt,fx.pace||1));
      frame=requestAnimationFrame(tick);
    };
    const silence=()=>{if(document.visibilityState==='hidden'){stopAudio?.();cancelElementalAudio();cancelWeaponHaptics();}};
    document.addEventListener('visibilitychange',silence);
    tick();
    return () => {
      document.removeEventListener('visibilitychange',silence);
      attached = false;
      stopAudio?.();cancelElementalAudio();
      cancelAnimationFrame(frame);
      resetVisual(last);
    };
  }, [fx, ply]);
  return <div ref={host} className="gravity-vfx" aria-label="Effetto di battaglia Gravità"><canvas width="900" height="1600" aria-hidden="true" /><div className="gravity-impact-label" hidden /></div>;
}
export function GravityResidue({
  battle,
  active
}) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const canvas = ref.current,
      root = canvas.closest('.f3d-approved-layout'),
      ctx = context(canvas);
    ctx.clearRect(0, 0, 450, 800);
    if (!battle) return;
    const fields = [];
    for (const who of ['A', 'B']) for (const m of battle.sides[who].machines || []) {
      const id = m.sourceCardId,
        f = gravityFamily(id);
      if (f < 5 || f > 7 || m.destroyed || m.hp <= 0 || m.untilPly <= battle.ply || active?.some(a => a.cardId === id && a.who === who)) continue;
      const tier = gravityDescriptor(id).tier;
      const mine = {
        cardId: id,
        who,
        tier,
        machineSlot: m.slot,
        targetKind: m.nextMassTarget === 'mother' ? 'part' : 'escort',
        targetId: m.nextMassTarget
      };
      const g = geometry(root, mine, battle.ply);
      if (f === 5 && m.nextMassTarget) ballast(ctx, g.target, tier, 0);
      if (f === 6) well(ctx, g.well, 13 + tier, 0, tier, .78);
      if (f === 7) fields.push({
        percent: Math.min(100, (Math.floor(Math.max(0, battle.ply - m.deployedPly - 1) / 2) + 1) * 33),
        tier
      });
    }
    if (fields.length) {
      const f = fields.sort((a, b) => b.percent - a.percent)[0];
      ctx.save();
      ctx.globalAlpha = .53;
      blanket(ctx, f.percent, 1, 0, f.tier);
      ctx.restore();
    }
  }, [battle, active]);
  return <div className="gravity-residue" aria-hidden="true"><canvas ref={ref} width="900" height="1600" /></div>;
}
