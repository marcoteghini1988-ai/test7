import React,{useEffect,useRef,useState,useId} from 'react';
import './StageHomePrismDialog.css';
export function useHomePrismConfirmation(label){
 const [offer,setOffer]=useState(null), pending=useRef(null), dialog=useRef(null), id=useId();
 const choose=ok=>{
  const current=pending.current;if(!current)return;
  pending.current=null;setOffer(null);
  current.resolve(ok?current.plan:false);
 };
 useEffect(()=>{
  if(!offer)return;
  const el=dialog.current;
  try {el.showModal();el.querySelector('button').focus();}catch {choose(false);}
  return ()=>{if(el.open)el.close();};
 },[offer]);
 useEffect(()=>()=>{pending.current?.resolve(false);pending.current=null;},[]);
 function request(qu){
  if(pending.current||!qu?.ok)return Promise.resolve(false);
  if(!qu.homeCreditPlan)return Promise.resolve(null);
  return new Promise(resolve=>{pending.current={resolve,plan:qu.homeCreditPlan};setOffer(qu.homeCreditPlan);});
 }
 const credits=offer?.territory?'Crediti della centrale'+(label?' '+label:''):'Crediti';
 const copy=offer?<dialog className="market-prism-confirm" ref={dialog} onKeyDown={e=>e.stopPropagation()}
  onCancel={e=>{e.preventDefault();choose(false);}} aria-labelledby={id+'-title'} aria-describedby={id+'-cost'}>
  <b id={id+'-title'}>Confermi il pagamento?</b>
  <div id={id+'-cost'}>
   <p>{offer.credits} {credits} + {offer.count} {offer.count===1?'Prisma':'Prismi'}</p>
   <small>Copri {offer.missing} {credits} mancanti. Prezzo totale: {offer.price} {credits}.</small>
   {!offer.territory&&<small>1 Prisma copre fino a 30 Crediti, senza resto.</small>}
  </div>
  <footer><button type="button" className="jade-key" onClick={()=>choose(false)}>Annulla</button>
   <button type="button" className="jade-key" onClick={()=>choose(true)}>Conferma</button></footer>
 </dialog>:null;
 return [request,copy];
}
