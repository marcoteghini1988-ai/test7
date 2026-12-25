import {test} from 'node:test';
import assert from 'node:assert/strict';
import {CITY_CAMPAIGN_ROUTES,LEGACY_SIDE_ROUTES,cityLegacyProgress,resolveCityLegacyBattle} from './cityCampaignRoutes.js';
import {officialBossMotherShip} from './officialBossMotherShips.js';
import {officialCampaignSectorNumber} from './officialCampaignRouting.js';

test('legacy cities preserve the approved boss and exact historical spot',()=>{
 assert.deepEqual(Object.values(CITY_CAMPAIGN_ROUTES).map(r=>r.planet?.id??null),[1,2,3,6,7,11,14,17,19,null]);
 assert.deepEqual(LEGACY_SIDE_ROUTES.map(p=>p.id),[8,9,20]);
 for(const route of Object.values(CITY_CAMPAIGN_ROUTES)){
  assert.equal(new Set(route.encounters.map(e=>e.opponent)).size,9);
  assert.equal(new Set(route.encounters.map(e=>e.approvedId)).size,9);
  if(!route.planet)continue;
  assert.equal(officialBossMotherShip(route.planet.id),route.guardian.motherId);
  const old=resolveCityLegacyBattle(route.city,'boss',{maxPlanet:20,unlockedLevels:{[route.planet.id]:10}});
  assert.equal(officialCampaignSectorNumber({gameMode:'adventure',bossPlanetId:old.planetNum,bossSectorLevel:old.levelNum}),route.planet.order*10);
 }
});
test('Fulmine begins at the tower without changing actor identity',()=>{
 const first={maxPlanet:1,unlockedLevels:{1:1},stars:{}};
 assert.deepEqual(resolveCityLegacyBattle('fulmine',9,first),{planetNum:1,levelNum:1});
 assert.equal(resolveCityLegacyBattle('fulmine',1,first),null);
 assert.equal(resolveCityLegacyBattle('fulmine','boss',first),null);
 assert.equal(resolveCityLegacyBattle('fuoco',1,first),null);
});
test('nine distinct saved victories open arena; a loss, repeat, and synthetic star shapes do not',()=>{
 const history=Object.freeze({maxPlanet:3,unlockedLevels:Object.freeze({3:9}),stars:Object.freeze({P3_L9:[false,true,true]})});
 assert.equal(cityLegacyProgress('acqua',history).won.length,8);
 assert.equal(resolveCityLegacyBattle('acqua','boss',history),null);
 const win={...history,stars:{...history.stars,P3_L9:[true,false,false]}};
 assert.deepEqual(resolveCityLegacyBattle('acqua','boss',win),{planetNum:3,levelNum:10});
 assert.equal(cityLegacyProgress('acqua',win).bossDefeated,false);
 assert.equal(cityLegacyProgress('acqua',{...win,unlockedLevels:{3:11}}).bossDefeated,true);
 assert.equal(history.unlockedLevels[3],9);
});
test('no URL, town, numeric-string or fake Gravity boss route is inferred',()=>{
 const saved={maxPlanet:20,unlockedLevels:{1:11,20:11}};
 for(const town of ['__proto__','giove','http://foo','gravita'])assert.equal(resolveCityLegacyBattle(town,'boss',saved),null);
 for(const id of ['9',0,10,{},null])assert.equal(resolveCityLegacyBattle('fulmine',id,saved),null);
});
test('main city order skips reserved legacy content while leaving IDs and saves unchanged',async()=>{
 const {nextLegacyCityPlanet}=await import('./cityCampaignRoutes.js');
 assert.deepEqual([1,2,3,6,7,11,14,17,19].map(nextLegacyCityPlanet),[2,3,6,7,11,14,17,19,null]);
 assert.equal(nextLegacyCityPlanet(8),null);
});
test('Gravity uses its nine official native encounters; Event Horizon opens after nine wins',async()=>{
 const {gravityCityProgress,resolveGravityCityBattle,readLegacyCityHistory}=await import('./cityCampaignRoutes.js');
 const fromSave=readLegacyCityHistory({getItem:key=>({'eclissi_max_planet':'19','eclissi_unlocked_levels':'{"19":11}'})[key]});
 const all=Object.fromEntries(CITY_CAMPAIGN_ROUTES.gravita.encounters.map(e=>[e.approvedId,1]));
 assert.equal(resolveGravityCityBattle(1,{maxPlanet:19,unlockedLevels:{19:10}},{}),null);
 assert.equal(resolveGravityCityBattle(1,fromSave,{}),'TEN-GRAVITY-01');
 const progress=gravityCityProgress(fromSave,{approvedEncounterBestStars:all});
 assert.equal(progress.won.length,9);assert.equal(progress.bossPending,false);assert.equal(progress.bossAvailable,true);
 assert.equal(resolveGravityCityBattle('boss',fromSave,{approvedEncounterBestStars:all}),'TEN-BOSS-GRAVITY');
});

test('a save parked on a reserved planet continues at the next matching city without earning new stars',()=>{
 for(const old of [8,9]){
  const stored={maxPlanet:old,unlockedLevels:{7:11,8:2}};
  assert.deepEqual(resolveCityLegacyBattle('ghiaccio',1,stored),{planetNum:11,levelNum:1});
  assert.equal(resolveCityLegacyBattle('ghiaccio','boss',stored),null);
  assert.deepEqual(cityLegacyProgress('ghiaccio',stored).won,[]);
 }
 assert.equal(resolveCityLegacyBattle('ghiaccio',1,{maxPlanet:7,unlockedLevels:{7:10}}),null);
});
