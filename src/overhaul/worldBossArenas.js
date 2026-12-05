// Boss environments remain an independent visual scene. Their static battle
// backdrops originate from actual PBR world geometry, with no Terrain effects
// or battle rule changes.
import {createBossArenaWorld as createBaseBossArenaWorld} from './worldGeometry.js';
import {upgradeRegionVisuals} from './regionVisualUpgrade.js';
export function createBossArenaWorld(THREE,planetId){
 return upgradeRegionVisuals(THREE,createBaseBossArenaWorld(THREE,planetId),planetId,{arena:true});
}
export {WORLD_REGIONS,worldRegion} from './worldCatalog.js';
