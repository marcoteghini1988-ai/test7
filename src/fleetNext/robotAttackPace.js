// Presentation time only: never alter resolved events, attack damage, turns,
// or the real strategic clock. Protected/mixed sequences retain their clock.
import {preservesOriginalRobotShot,preservesOriginalComboEffect} from '../robotAttackComboVisualPolicy.js';
import {namedElementalEffect} from '../namedElementalVfx.js';
import {fulmineVfx} from '../fulmineAuthoredVfx.js';
import {fleetWeaponProjectiles} from '../maglioBattleVisuals.js';
const family=id=>String(id||'').replace(/-rarity-[rel]$/,'');
const approved=x=>!!(namedElementalEffect(x)||fulmineVfx(x));
const compatibleKinds=new Set([
 'machine-deploy','elemental-matchup','impact','support-draw','card',
 'weapon-base-shot','weapon-designed-shot','weapon-provisional-shot','next-weapon-shot','weapon-multi-shot',
 'next-weapon-character','weapon-slot-frozen','next-weapon-eclipse-hidden','weapon-burn',
 'weapon-hand-freeze','next-weapon-command-acceleration','next-weapon-mass','block','pierce',
 'weapon-break-defense','weapon-cascade','weapon-self-cost','weapon-heal','weapon-enemy-recharge',
 'next-weapon-recoil','weapon-core-expired'
]);
const isRobotEvent=e=>typeof e?.kind==='string'&&(/^(?:next-)?weapon-/.test(e.kind));
export function robotAttackPace(events=[],selected=[],flow={},hasCounterPhases=false){
 if(events.some(e=>e.standaloneCombo))return 1; // already authored at native rapid clock
 if(hasCounterPhases||flow.counterActions?.length||events.some(e=>(!compatibleKinds.has(e.kind)&&!isRobotEvent(e))||preservesOriginalRobotShot(e)||e.weaponContributors?.some(preservesOriginalComboEffect)))return 1;
 const shots=fleetWeaponProjectiles(flow.ordinaryEvents||events);
 const special=[...(flow.lightActions||[]),...(flow.gravityActions||[]),...(flow.shadow||[])];
 const active=[...shots.filter(s=>s.fires||s.defenseBlocked),...special.filter(a=>a.hits?.length||a.actualDamage!=null&&a.action!=='heal'&&a.action!=='hide')];
 if(!active.length)return 1;
 const all=[...shots,...special];
 if(all.some(s=>!approved(s)||preservesOriginalRobotShot(s)))return 1;
 const families=new Set(all.map(s=>family(s.cardId)));
 if(families.size!==1||selected.some(c=>!families.has(family(typeof c==='string'?c:c?.id))))return 1;
 if(events.some(e=>(e.weaponContributors||[]).some(id=>!families.has(family(id)))||
  (isRobotEvent(e)||e.kind==='machine-deploy')&&e.cardId&&!families.has(family(e.cardId))))return 1;
 const count=active.reduce((n,a)=>n+Math.max(1,a.hits?.length||0),0);
 // Aim below the end-user ceiling to leave rendering overhead and clean audio tails.
 const target=count>1?2450:1650;
 return Math.max(1,Math.min(2.65,(flow.durationMs||target)/target));
}
