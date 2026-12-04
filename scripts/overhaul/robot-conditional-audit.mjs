import {readFileSync,writeFileSync} from 'node:fs';
import {robotConditionalScenario,robotConditionalSummary} from '../../src/overhaul/robotConditionalScenarios.js';
const first=JSON.parse(readFileSync('docs/overhaul-robot-vfx-audit.json','utf8')).rows.filter(x=>!x.jobs);
const rows=first.map(r=>robotConditionalSummary(robotConditionalScenario(r.id)));
writeFileSync('docs/overhaul-robot-conditional-audit.json',JSON.stringify({rows},null,2)+'\n');
for(const r of rows)console.log(r.ok?'PASS':'FAIL',r.id,r.jobs,r.hitEvents.join(','),r.error||'');
