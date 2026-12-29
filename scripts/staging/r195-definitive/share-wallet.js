 // R195 sharing keys: one persistent wallet for every city in this profile.
 // Social earning will be server-verified later; no fake share is generated.
 // Unlimited is an explicit collaudo entitlement, not credited social keys.
 const shareKeyStorage='eclissi.campagna.chiavi-condivisione.v1';
 const shareCities=new Set(['fulmine','luce','acqua','ombra','metallo','ghiaccio','vento','gravita','fuoco','terra']);
 const validShareReceipt=id=>typeof id==='string'&&/^letter:[a-z]+:[1-3]$/.test(id)&&shareCities.has(id.split(':')[1]);
 const shareRead=()=>{try{
   const raw=JSON.parse(local.getItem(shareKeyStorage)||'{}');
   const receipts=Object.fromEntries(Object.entries(raw.receipts||{}).filter(([id,cost])=>validShareReceipt(id)&&cost===10));
   const balance=Number.isSafeInteger(raw.balance)&&raw.balance>=0?raw.balance:0;
   return {schema:1,balance,receipts,spent:Object.values(receipts).reduce((a,b)=>a+b,0)};
  }catch{return{schema:1,balance:0,receipts:{},spent:0}}};
 const shareUnlimited=()=>window.__eclissiStageStorage===true;
 const shareSnapshot=()=>{const r=shareRead();return{balance:r.balance,unlimited:shareUnlimited(),spent:r.spent}};
 const shareWallet=Object.freeze({
  snapshot:shareSnapshot,
  claimed:id=>validShareReceipt(id)&&Object.hasOwn(shareRead().receipts,id),
  spend(id,cost=10){
   if(!validShareReceipt(id)||cost!==10)return {ok:false,reason:'invalid'};
   const r=shareRead();if(Object.hasOwn(r.receipts,id))return{ok:true,already:true};
   if(!shareUnlimited()&&r.balance<cost)return{ok:false,reason:'keys'};
   const next={schema:1,balance:shareUnlimited()?r.balance:r.balance-cost,receipts:{...r.receipts,[id]:cost}};
   try{
    local.setItem(shareKeyStorage,JSON.stringify(next));
    window.dispatchEvent(new Event('eclissi:share-keys-changed'));
    if(parent!==window)try{parent.dispatchEvent(new Event('eclissi:share-keys-changed'))}catch{}
    return {ok:true,already:false};
   }catch{return {ok:false,reason:'storage'};}
  }
 });
 Object.defineProperty(window,'EclissiShareKeys',{value:shareWallet,enumerable:false});
