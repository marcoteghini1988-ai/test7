#!/usr/bin/env python3
"""Stage-only Acqua island chest wallet: actual unique rewards and native card faces."""
from pathlib import Path
import os,sys,hashlib
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1'
root=Path(sys.argv[1] if len(sys.argv)>1 else 'dist-staging');assert root.name in ('dist-stage','dist-staging','candidate')
p=root/'assets/index-4C3M3Nce.js'
s=p.read_text()
tag='/* R155 Rimessa actual island reward wallet; preserves one-time receipts. */'
if tag in s:
 print('R155 exact wallet already installed');sys.exit(0)
# Normalize the receipt inside the same canonical wallet record as its grant.
needle='const c=Array.isArray(e.deck)?e.deck:[];if(o.deck=[],'
replace='const rimessaReceipt=e.rimessaPackCards;r155RimessaReceiptValid(rimessaReceipt,ec)&&(o.rimessaPackCards=[...rimessaReceipt]);const c=Array.isArray(e.deck)?e.deck:[];if(o.deck=[],'
assert s.count(needle)==1,'R155 wallet schema drift'
s=s.replace(needle,replace)
needle='const vXe=Object.freeze([["Comune",3],["Rara",2],["Epica",1]]),s7='
assert s.count(needle)==1,'R155 receiver insertion drift'
bridge=r'''/* R155 Rimessa actual island reward wallet; preserves one-time receipts. */
function r155RimessaReceiptValid(ids,lookup){return Array.isArray(ids)&&ids.length===5&&new Set(ids).size===5&&ids.every((id,i)=>{const c=typeof id==="string"&&id.length<120?lookup(id):null;return!!c&&c.elementId==="refrigerant"&&c.rarita===["Comune","Comune","Rara","Rara","Epica"][i]})}
function r155InstallRimessaWallet(frame,city){
 if(city!=="acqua"||!yXe()||frame.rimessaWallet)return;
 const dialog='dialog.rimessa-acqua[open][data-luogo="isolotto"][data-blocco="aperto"]',prismReceipt="stage-acqua-rimessa:prismi10:v1",packReceipt="stage-acqua-rimessa:pack-2-2-1:v1",rarities=["Comune","Comune","Rara","Rara","Epica"];
 function scope(kind,index){try{if(frame.hidden||!frame.isConnected||!frame.contentDocument?.querySelector(dialog+'[data-r155-claim="'+kind+'"]'))return false;const st=JSON.parse(frame.contentWindow.localStorage.getItem("eclissi.collaudo.acqua.rimessa.v1")||"null");return st?.unlocked===true&&st.count===3&&st.islandChests?.[index]===true}catch{return false}}
 const eligible=id=>{try{const card=ue(id);return!!card&&card.elementId==="refrigerant"&&N9(id)&&!!mc(id,"en")&&!!Td(id,"en")}catch{return false}};
 const descriptor=id=>{const c=ue(id),detail=mc(id,"it");return{id,name:detail?.name||c?.nome||c?.name||id,rarity:c?.rarita,path:Td(id,"en")||Gf(id)||Hh(id)}};
 function receivePrisms(){
  const inv=Pt();
  if(inv.claimedRewards.includes(prismReceipt))return{ok:true,already:true,prisms:10,credited:0,unlimitedTrial:inv.village.specialCurrency===1e9&&ua()};
  const mark=mp(inv,prismReceipt,0);if(!mark.ok)return{ok:false,reason:mark.reason};
  const before=mark.inventory.village.specialCurrency,after=Math.min(1e9,before+10);
  // Stage storage deliberately replenishes Prisms to the sandbox cap. Still
  // record the authentic one-time award and show its receipt in that trial.
  const unlimitedTrial=before===1e9&&ua();
  if(after-before!==10&&!unlimitedTrial)return{ok:false,reason:"capienza"};
  const saved=va({...mark.inventory,village:{...mark.inventory.village,specialCurrency:after}});
  return saved.claimedRewards.includes(prismReceipt)&&saved.village.specialCurrency===after?{ok:true,already:false,prisms:10,credited:after-before,unlimitedTrial}:{ok:false,reason:"salvataggio"};
 }
 function receivePack(){
  const inv=Pt();
  if(inv.claimedRewards.includes(packReceipt)){const ids=inv.rimessaPackCards;return r155RimessaReceiptValid(ids,ue)?{ok:true,already:true,cards:ids.map(descriptor)}:{ok:false,reason:"ricevuta"}}
  const picked=[],owned={...inv.owned};
  for(const rarity of rarities){
   const pool=ys.filter(c=>c.elementId==="refrigerant"&&c.rarita===rarity&&eligible(c.id)&&!picked.includes(c.id)&&(owned[c.id]||0)<cv(c));
   if(!pool.length)return{ok:false,reason:"catalogo"};
   const id=pool[Math.floor(Math.random()*pool.length)].id;picked.push(id);owned[id]=(owned[id]||0)+1;
  }
  if(!r155RimessaReceiptValid(picked,ue))return{ok:false,reason:"rarita"};
  const mark=mp(inv,packReceipt,0);if(!mark.ok)return{ok:false,reason:mark.reason};
  const saved=va({...mark.inventory,owned,rimessaPackCards:picked});
  if(!saved.claimedRewards.includes(packReceipt)||!r155RimessaReceiptValid(saved.rimessaPackCards,ue)||!picked.every(id=>saved.owned[id]===owned[id]))return{ok:false,reason:"salvataggio"};
  return{ok:true,already:false,cards:saved.rimessaPackCards.map(descriptor)};
 }
 const mounted=new Map();
 function canFace(id){const inv=Pt();return inv.claimedRewards.includes(packReceipt)&&inv.rimessaPackCards?.includes(id)&&!!ue(id)&&!!mc(id,"en")}
 class RimessaCardGuard extends ni.Component{constructor(p){super(p);this.state={failed:false}}static getDerivedStateFromError(){return{failed:true}}render(){return this.state.failed?this.props.fallback:this.props.children}}
 function mountFace(host,id,path){
  const doc=frame.contentDocument;if(!doc||host?.ownerDocument!==doc||frame.hidden||!frame.isConnected||!doc.querySelector(dialog)||!canFace(id))return false;
  if(!doc.getElementById("r155-rimessa-native-card-style")){
   const css=doc.createElement("style");css.id="r155-rimessa-native-card-style";css.textContent=qz+"\n"+Pz;doc.head.append(css);
   const watcher=new MutationObserver(()=>{for(const [el,root] of mounted)if(!el.isConnected){mounted.delete(el);root.unmount()}});
   watcher.observe(doc.body,{childList:true,subtree:true});doc.defaultView?.addEventListener("pagehide",()=>{watcher.disconnect();for(const root of mounted.values())root.unmount();mounted.clear()},{once:true})
  }
  if(mounted.has(host))return true;
  queueMicrotask(()=>{if(!host.isConnected||frame.hidden||!frame.isConnected||mounted.has(host))return;try{const root=mv.createRoot(host),fallback=ni.createElement("img",{src:path||descriptor(id).path,alt:""});mounted.set(host,root);root.render(ni.createElement(RimessaCardGuard,{fallback},ni.createElement(kl,{cardId:id,language:"en",fallback})))}catch{const img=doc.createElement("img");img.src=path||descriptor(id).path;img.alt="";host.replaceChildren(img)}});return true;
 }
 frame.rimessaWallet=Object.freeze({
  canFace,mountFace,
  async claimPrisms(){if(!scope("prisms",0))return{ok:false,reason:"scope"};try{return await yP(()=>scope("prisms",0)?receivePrisms():{ok:false,reason:"scope"})}catch{return{ok:false,reason:"salvataggio"}}},
  async claimPack(){if(!scope("pack",1))return{ok:false,reason:"scope"};try{return await yP(()=>scope("pack",1)?receivePack():{ok:false,reason:"scope"})}catch{return{ok:false,reason:"salvataggio"}}}
 });
}
'''
s=s.replace(needle,bridge+needle)
old='DXe(B,z),IXe(B,z),EXe(B,z),AXe(B,z),fXe(B,z),lXe(B,z)'
new='DXe(B,z),IXe(B,z),EXe(B,z),r155InstallRimessaWallet(B,z),AXe(B,z),fXe(B,z),lXe(B,z)'
assert s.count(old)==1,'R155 frame ref drift'
s=s.replace(old,new)
p.write_text(s)
print('R155 wallet',hashlib.sha256(p.read_bytes()).hexdigest())
