export const CRYPT_COSTS=Object.freeze([0,45,60,80,110,140,180,225,280,350]);
const ELEMENTS=Object.freeze({ionic:'Fulmine',plasma:'Fuoco',refrigerant:'Acqua',void:'Ombra',metallic:'Metallo',cryogenic:'Ghiaccio',aerial:'Vento',radiant:'Luce',mineral:'Terra',gravity:'Gravità'});
export const cryptCreditElement=element=>Object.hasOwn(ELEMENTS,element)?ELEMENTS[element]:null;
const valid=n=>Number.isSafeInteger(n)&&n>=0;
let loading;
export function loadCryptWallet(){
 if(globalThis.CampagnaEconomia?.create)return Promise.resolve();
 if(!loading)loading=new Promise((resolve,reject)=>{
  const tag=document.createElement('script');
  tag.src=(import.meta.env.BASE_URL||'/').replace(/\/?$/,'/')+'campagna/economia.js?ed=mercati1';
  const failure=()=>{tag.remove();reject(new Error('Deposito della centrale non disponibile'));};
  tag.onload=()=>globalThis.CampagnaEconomia?.create?resolve():failure();
  tag.onerror=failure;
  document.head.append(tag);
 }).catch(e=>{loading=null;throw e;});
 return loading;
}
export function findCryptWallet(element,registry=globalThis.CampagnaEconomia){
 const paymentElement=cryptCreditElement(element);
 return paymentElement?registry?.create(paymentElement,{register:false})?.crypt:null;
}
export function cryptCreditPlan(price,element,available,prisms){
 if(!valid(price)||price>350||!valid(available)||!valid(prisms)||!cryptCreditElement(element))return null;
 const credits=Math.min(price,available),missing=price-credits,count=Math.ceil(missing/2);
 return {price,element,creditLabel:'Crediti '+cryptCreditElement(element),credits,missing,count,payable:count<=prisms};
}
export function payCryptCredit({price,element,wallet,accepted,prisms,save}){
 const plan=cryptCreditPlan(price,element,price===0?0:wallet?.balance(),prisms);
 if(!plan)return {ok:false,reason:'central_unavailable'};
 if(!plan.payable)return {ok:false,reason:'prisms'};
 if((plan.count>0)!==!!accepted||accepted&&['price','element','credits','count'].some(k=>accepted[k]!==plan[k]))return {ok:false,reason:'quote'};
 const apply=()=>save(plan);
 return plan.credits?wallet.purchase(plan.credits,apply):apply();
}
