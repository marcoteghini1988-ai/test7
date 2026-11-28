import {fireOverloadTimeline} from './fireOverloadSpec.js';
import {synthesizeCoreAudio} from './coreThunderAudio.js';
export function fireOverloadCue(kind,phase,tier=3){
 const voice=(wave,from,to,duration,gain,delay=0)=>({wave,from,to,duration,gain,delay});
 if(phase==='cost')return{haptic:[5,25,5],voices:[voice('sine',210,560,.35,.024),voice('noise',900,2200,.25,.017)]};
 if(phase==='charge')return{haptic:tier===3?[4,15,4,15,7]:[5,20,8],voices:[voice('sine',290,1500,.52,.025),voice('noise',2600,700,.36,.012),...(tier===3?[voice('triangle',580,3000,.46,.012,.06)]:[])]};
 if(phase==='heal')return{haptic:[4],voices:[voice('sine',660,1040,.32,.025),voice('sine',990,1560,.35,.014,.06)]};
 if(phase==='block')return{haptic:[7,18,7],voices:[voice('noise',5600,1200,.18,.075),voice('sine',1550,550,.18,.032)]};
 if(phase==='contact')return{haptic:[3],voices:[voice('sine',300,160,.08,.014)]};
 if(kind==='binary')return phase==='fire'?{haptic:[12,22,12],voices:[voice('sawtooth',95,260,.7,.029),voice('triangle',143,390,.7,.027),voice('noise',600,4200,1.05,.028),voice('sine',190,95,.15,.02,.13)]}:
  {haptic:[28,18,14],voices:[voice('noise',2800,170,.5,.095),voice('sine',105,28,.58,.078),voice('triangle',420,110,.34,.022)]};
 if(kind==='coupler')return phase==='fire'?{haptic:tier===3?[5,10,4]:[5],voices:[voice('sawtooth',2400,820,.11,.021),voice('noise',8000,3400,.15,.03),...(tier===3?[voice('triangle',1200,2600,.2,.012,.045)]:[])]}:
  {haptic:tier===3?[8,12,4]:[8],voices:[voice('noise',9000,2400,.095,.045),voice('sine',2400,680,.13,.023)]};
 return phase==='fire'?{haptic:[16+tier*3],voices:[voice('noise',480,110,.18,.065),voice('sine',76,31,.25,.065),voice('triangle',1400,490,.7,.016,.35)]}:
  {haptic:[25+tier*4,24,8],voices:[voice('noise',2100,130,.48+tier*.025,.095),voice('sine',88+tier*6,24,.62,.078),voice('noise',6500,2200,.18,.02+tier*.003,.11)]};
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
