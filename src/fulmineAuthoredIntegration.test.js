import test from 'node:test';
import assert from 'node:assert/strict';
import {CURRENT_WEAPON_CARDS} from './fleetNext/weaponRarityEvolutions.js';
import {card} from './fleetNext/rules.js';
import {localizedCardText} from './cardTextPresentation.js';
import {fullBleedFields} from './legendaryFronts.js';
import {fullBleedFields as originalPrint} from './fullBleedCard.js';
import {cardFrontLayout} from './cardFrontLayout.js';
import {fulmineAttack,FULMINE_ATTACKS} from './fulmineAttacks.js';
import {fulmineHullPose,fulmineVfx} from './fulmineAuthoredVfx.js';
import {weaponEffectProfile,fleetWeaponProjectiles} from './maglioBattleVisuals.js';
import {weaponLaunchOrigin} from './weaponKinematics.js';
import {createMaglioReviewBattle} from '../scripts/maglioReviewBattle.js';
import {resolvePreparedFleetTurn} from './fleetNext/combat.js';
const cards=CURRENT_WEAPON_CARDS.filter(c=>c.elementId==='ionic');
test('40 existing editions, 13 stable name and authored effect pairs, same figures and lower position in IT/EN',()=>{
 assert.equal(cards.length,40);assert.equal(Object.keys(FULMINE_ATTACKS).length,13);
 for(const c of CURRENT_WEAPON_CARDS){const a=fulmineAttack(c.id);assert.equal(!!a,c.elementId==='ionic');if(!a)continue;assert.equal(a,fulmineAttack(c.weaponFamilyId||c.id));for(const l of ['it','en']){const f=fullBleedFields(c.id,l),old=originalPrint(c.id,l),text=localizedCardText(card(c.id),l);assert.equal(f.attackName,a[l]);assert.equal(text.attackName,a[l]);assert.equal(f.name,old.name);for(const field of ['primary','cost','duration','rarity','unit'])assert.equal(f[field],old[field]);assert.equal(cardFrontLayout(f).find(x=>x.slot==='context')?.y,640);assert.equal(f.lines.length,old.lines.length);if(l==='it')assert.doesNotMatch(f.description,/\bcolpo\b/i);}}
});
test('Real Vega shots from bottom and top, with one contact and unchanged resolver',()=>{
 const id='weapon-base-ionic-01';let b=createMaglioReviewBattle({cardId:id,nowMs:0,supports:true});
 for(const who of ['A','B']){const r=resolvePreparedFleetTurn(b,who,{cards:[0],targetKind:'part',targetId:'weapons',partId:'weapons',pass:true},2000);assert.ok(r.ok,r.reason);const shot=fleetWeaponProjectiles(r.events).find(s=>s.cardId===id);assert.ok(shot&&shot.fires&&shot.actualDamage>0);assert.equal(weaponLaunchOrigin(shot).y,who==='A'?812:-12);assert.equal(fulmineVfx(shot.cardId),'branch');b=r.battle;}
});
test('Recoil follows actual damage; planted machines never lift; blocked and reduced motion are respected',()=>{
 for(const c of cards){const profile=weaponEffectProfile(c.id),shot={cardId:c.id,who:'A',fires:true,actualDamage:8};assert.ok(profile);const p=fulmineHullPose({profile,shot},90,{grounded:true});assert.equal(p.y,0);assert.equal(p.lift,0);assert.notEqual(p.x,0);assert.equal(fulmineHullPose({profile,shot:{...shot,defenseBlocked:true}},90).x,0);assert.equal(fulmineHullPose({profile,shot:{...shot,actualDamage:0}},90).x,0);assert.equal(fulmineHullPose({profile,shot},90,{reduced:true}).x,0);}
});
