import {APPROVED_TEN_GUARDIAN_ROSTER as roster} from '../officialBossMotherShips.js';
import {motherMachineModel} from '../motherMachineArt.js';
import {nativeMotherRarity} from '../fleetNext/shipRarity.js';

// Use the same ink as the approved Mother. No stand-in for pending designs.
export const inks=roster.map(g=>g.designPending?null:
 motherMachineModel(g.motherId,nativeMotherRarity(g.motherId))?.elementInk);
export const energized=s=>!!(s.motherPlaced&&!s.guardian.designPending);

// Side fittings in metres. The orthographic fallback projects these same parts.
export function fittings(index,part){
 const element=roster[index].element;
 for(const s of [-1,1]){
  const fit=(m,x,y,w,h,d=.32,angle=0,depth=0)=>part(m,s*x,y,w,h,d,angle*s,depth);
  switch(element){
   case 'ionic': // copper collectors with banks of ceramic insulators
    for(const x of [3.95,4.78]){
     fit('copper',x,5,.2,5.6);
     for(const y of [3.4,5.9]){
      for(let k=0;k<5;k++)fit('ivory',x,y+k*.24,.64-.05*k,.13,.55);
      fit('brass',x,y-.22,.51,.18,.5);
     }
     fit('copper',x-.34,8.08,.22,1.15,.3,.72);
    }
    break;
   case 'plasma': // hood, refractory bricks and furnace louvres
    fit('slate',4.42,4.9,1.7,5.4);
    fit('copper',4,8,1.64,.54,.83,.67);
    for(let k=0;k<7;k++){
     fit('copper',4.42,3+k*.61,1.35,.25,.47,.19,.25);
     fit('stone',5.39,3+k*.61,.45,.56,.8);
    }
    break;
   case 'refrigerant': // descending stone spillways
    for(let k=0;k<4;k++){
     const x=4.9-k*.38,y=7.1-k*1.28;
     fit('steel',x,y+.53,.55,1.06);
     fit('stone',x,y,1.55,.44,.82,.16);
     fit('slate',x,y+.15,1.41,.13,.25,.16,.36);
     fit('brass',x-.46,y-.29,.23,.4,.5);
    }
    break;
   case 'void': // overlapping light baffles
    for(let k=0;k<6;k++){
     fit('slate',3.58+k*.37,5,.31,6-k*.59,.74,.19,k*.08);
     fit('steel',3.5+k*.37,5,.055,6-k*.59,.12,.19,.39+k*.08);
    }
    break;
   case 'metallic':
    for(const x of [3.63,5.12])fit('steel',x,5,.29,6.1,.78);
    for(let k=0;k<4;k++){
     fit('steel',4.37,2.8+k*1.47,.31,2.12,.4,k%2?.79:-.79);
     for(const x of [3.63,5.12])fit('brass',x,2.08+k*1.47,.21,.21,.28,0,.4);
    }
    break;
   case 'cryogenic':
    for(let k=0;k<5;k++){
     fit('steel',3.48+k*.44,7.9,.39,.6,.56);
     fit('ivory',3.48+k*.44,7.5-(k%3)*.53,.22,2.6+(k%3)*1.06,.26,-.14);
     fit('slate',3.66+k*.44,3.28,.38,3.95-k*.46,.63,.18);
    }
    break;
   case 'aerial': // duct impeller
    for(let k=0;k<12;k++){
     const a=k*Math.PI/6;
     fit('steel',4.7+1.05*Math.cos(a),5.27+1.05*Math.sin(a),1.42,.35,.22,a+.46);
    }
    fit('bronze',4.7,5.27,.92,.92,.64,.78);
    fit('brass',4.7,5.27,.38,.38,.8);
    break;
   case 'radiant':
    for(let k=-3;k<=3;k++){
     fit('brass',3.87+1.05*Math.cos(k*.39),5.4+1.05*Math.sin(k*.39),2.14,.14,.48,k*.39);
    }
    fit('ivory',3.89,5.4,.83,.83,.66,.785);
    break;
   case 'mineral':
    for(let k=0;k<5;k++){
     const h=[2.7,4.8,6.3,4.2,3.3][k];
     fit('slate',3.45+k*.54,1.4+h/2,.53,h,.7,.04,k*.09);
     fit('stone',3.45+k*.54,1.4+h,.53,.38,.74,.04,k*.09);
    }
    break;
   case 'gravity': // gravity well, paired suspended counterweights
    for(const x of [3.89,5.04]){
     const y=x<4?3.7:5.76;
     fit('brass',x,(8+y)/2,.09,8-y);
     fit('bronze',x,8,.75,.75,.5,.785);
     fit('steel',x,y,.89,2.25,.75);
     for(const dy of [-.9,.9])fit('brass',x,y+dy,1,.16,.85);
    }
  }
 }
}
