import {strategicComponentDurations} from './fleetNext/componentTimerPacing.js';
import {generatorProfileForMother} from './fleetNext/motherGeneratorBalance.js';
const order=['bridge','weapons','command'];
export function motherPanelData(shipId,locale='en'){
 const it=locale==='it', timers=strategicComponentDurations(shipId),profile=generatorProfileForMother(shipId);
 const labels=it?['Plancia','Arsenale','Centralina']:['Bridge','Arsenal','Control Unit'];
 const attacks=it?['Colpo rapido','Colpo caricato']:['Quick shot','Charged shot'];
 return {
  components:order.map((id,i)=>({id,label:labels[i],value:timers[id]+' s'})),
  shots:['quick','heavy'].filter(id=>profile?.[id]).map((id,i)=>({id,label:attacks[i],cost:profile[id].physicalCards+(it?' carte Energia':' Energy cards')}))
 };
}
