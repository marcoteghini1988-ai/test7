import {writeFileSync} from 'node:fs';
import {robotPlan,ROBOT_CATALOG,robotBalanceSummary,robotCardTiming} from '../../src/overhaul/robotBalance.js';
import {robotVfxProfile,robotSoundPlan,robotHapticPlan} from '../../src/overhaul/robotVfx.js';
const result={summary:robotBalanceSummary(),cards:ROBOT_CATALOG.map(c=>({
 ...robotPlan(c.id),it:robotCardTiming(c.id,'it'),en:robotCardTiming(c.id,'en'),
 vfx:robotVfxProfile(c.id),audio:robotSoundPlan(c.id,'impact'),haptics:robotHapticPlan(c.id,'impact')
}))};
writeFileSync('docs/overhaul-robot-catalog.json',JSON.stringify(result,null,2)+'\n');
console.log(result.summary);
