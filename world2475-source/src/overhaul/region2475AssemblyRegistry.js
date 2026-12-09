// Parent-owned staging assembly boundary: independent region modules are lazy-loaded;
// no unready or failed module can silently become walkable.
import {expectedRegionContract} from './region2475Contract.js';
const ids=Object.freeze(Array.from({length:13},(_,i)=>i+1));
export const REGION_ASSEMBLY_IDS=ids;
export const regionModuleKey=i=>i===13?'region13/index.js':`region${String(i).padStart(2,'0')}/world.js`;
export const REGION_MODULE_KEYS=Object.freeze(Object.fromEntries(ids.map(i=>[i,regionModuleKey(i)])));
export function createAssemblyRegistry({loadModule,controlFor,frameFor,attach,detach,canEnter,isWanted}){
 for(const key of ['loadModule','controlFor','frameFor','attach','detach','canEnter','isWanted']){
  if(typeof ({loadModule,controlFor,frameFor,attach,detach,canEnter,isWanted})[key]!=='function')throw Error('Missing region assembly contract '+key);
 }
 const mounted=new Map(),pending=new Map(),errors=new Map(),generations=new Map();let disposed=false;
 function state(index){return mounted.has(index)?'ready':pending.has(index)?'loading':errors.has(index)?'failed':'unloaded';}
 function ensure(T,index){
  if(disposed||!ids.includes(index)||!canEnter(index))return Promise.resolve(null);
  if(mounted.has(index))return Promise.resolve(mounted.get(index));
  if(pending.has(index))return pending.get(index);
  errors.delete(index);
  const generation=(generations.get(index)||0)+1;generations.set(index,generation);
  const task=Promise.resolve().then(()=>loadModule(index,REGION_MODULE_KEYS[index])).then(async mod=>{
   if(disposed||generations.get(index)!==generation||!canEnter(index)||!isWanted(index))return null;
   if(typeof mod?.createRegion!=='function')throw Error('Module lacks createRegion: '+index);
   const result=mod.createRegion(T,controlFor(index,expectedRegionContract(index)),frameFor(index));
   if(!result?.group||typeof result.update!=='function'||typeof result.dispose!=='function')throw Error('Incomplete region runtime: '+index);
   try{
    await (result.ready||result.group.userData?.ready||Promise.resolve());
    if(disposed||generations.get(index)!==generation||!canEnter(index)||!isWanted(index)){result.dispose();return null;}
    attach(index,result);mounted.set(index,result);return result;
   }catch(error){result.dispose();throw error;}
  }).catch(error=>{errors.set(index,String(error?.message||error));return null;}).finally(()=>{if(pending.get(index)===task)pending.delete(index);});
  pending.set(index,task);return task;
 }
 function release(index){generations.set(index,(generations.get(index)||0)+1);const region=mounted.get(index);if(region){mounted.delete(index);detach(index,region);region.dispose();}}
 return {
  ensure,release,state,result:index=>mounted.get(index)||null,error:index=>errors.get(index)||null,
  canWalk:(index,x,z)=>{const r=mounted.get(index);if(!r||!canEnter(index))return false;if(typeof r.walkable==='function')return r.walkable(x,z)===true;if(typeof r.group.userData?.physicalCollisionAt==='function')return r.group.userData.physicalCollisionAt(x,z)===true;return false;},
  loaded:()=>[...mounted.keys()],pending:()=>[...pending.keys()],
  dispose(){disposed=true;for(const i of ids)release(i);},
 };
}
