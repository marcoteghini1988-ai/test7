import {fireOverloadTimeline} from './fireOverloadSpec.js';
import {synthesizeCoreAudio} from './coreThunderAudio.js';
export function fireOverloadCue(kind,phase,tier=3){
 const voice=(wave,from,to,duration,gain,delay=0)=>({wave,from,to,duration,gain,delay});
 if(phase==='cost')return{haptic:[5,25,5],voices:[voice('sine',210,560,.35,.024),voice('noise',900,2200,.25,.017)]};
 if(phase==='charge')return{haptic:[5,12,8],voices:[voice('sine',340,1200,.5,.032),voice('triangle',170,600,.4,.016)]};
 if(phase==='heal')return{haptic:[4],voices:[voice('sine',660,1040,.32,.025),voice('sine',990,1560,.35,.014,.06)]};
 if(phase==='block')return{haptic:[7,18,7],voices:[voice('noise',5600,1200,.18,.075),voice('sine',1550,550,.18,.032)]};
 if(phase==='contact')return{haptic:[3],voices:[voice('sine',300,160,.08,.014)]};
 if(kind==='binary')return phase==='fire'?{haptic:[10,14,10],voices:[voice('sawtooth',190,850,.38,.026),voice('triangle',285,1275,.4,.022),voice('noise',1400,4800,1.18,.034)]}:
  {haptic:[24,15,9],voices:[voice('noise',3200,230,.4,.11),voice('sine',135,35,.42,.075),voice('triangle',730,190,.25,.025)]};
 if(kind==='coupler')return phase==='fire'?{haptic:tier===3?[7,10,5]:[7],voices:[voice('triangle',700+tier*80,2200,.3,.028),voice('noise',4200,7100,.5,.023),voice('sine',920,1600,.42,.017)]}:
  {haptic:[10+tier*2],voices:[voice('noise',6100,2100,.24,.07),voice('sine',340,110,.22,.036)]};
 return phase==='fire'?{haptic:[14+tier*3],voices:[voice('noise',540,130,.24,.085),voice('sine',82+tier*9,33,.34,.072),voice('noise',1400,4700,1.2,.014+tier*.003)]}:
  {haptic:[22+tier*4,14,6],voices:[voice('noise',3400,180,.38+tier*.025,.12),voice('sine',105+tier*8,28,.46,.08),voice('noise',7200,3200,.34,.023+tier*.004,.08)]};
}
export function fireOverloadAudioCues(sequence){
 return fireOverloadTimeline(sequence).flatMap(({plan,start})=>{
  const cues=[],add=(kind,phase,tier,at)=>cues.push({kind,phase,at:(start+at)/1000,pan:sequence.who==='A'?-.14:.14,...fireOverloadCue(kind,phase,tier)});
  for(const e of plan.costs)add('binary','cost',3,e.at);
  for(const h of plan.hits){add(h.kind,'fire',h.tier,h.launchAt);add(h.kind,h.blocked?'block':h.actualDamage>0?'impact':'contact',h.tier,h.impactAt);}
  for(const e of plan.returns)add('coupler',e.type,sequence.rarity==='Leggendaria'?3:2,e.at);
  return cues;
 });
}
export const synthesizeFireOverloadAudio=synthesizeCoreAudio;
