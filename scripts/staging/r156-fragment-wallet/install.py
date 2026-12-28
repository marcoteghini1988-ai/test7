#!/usr/bin/env python3
"""Stage-only nine-city extension of the two Acqua fragment-room rewards."""
from pathlib import Path
import os,sys,hashlib
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1'
root=Path(sys.argv[1] if len(sys.argv)>1 else 'dist-staging');assert root.name in ('dist-stage','dist-staging','candidate')
p=root/'assets/index-4C3M3Nce.js';s=p.read_text()
tag='/* R156 fragment room final custody rewards; never shares Acqua receipt namespace. */'
if tag in s:print('R156 already installed');sys.exit(0)
old='const rimessaReceipt=e.rimessaPackCards;r155RimessaReceiptValid(rimessaReceipt,ec)&&(o.rimessaPackCards=[...rimessaReceipt]);const c=Array.isArray(e.deck)?e.deck:[];'
new='const rimessaReceipt=e.rimessaPackCards;r155RimessaReceiptValid(rimessaReceipt,ec)&&(o.rimessaPackCards=[...rimessaReceipt]);o.fragmentPackCards=Object.fromEntries(Object.entries(e.fragmentPackCards||{}).filter(([city,ids])=>r156FragmentValid(city,ids,ec)).map(([city,ids])=>[city,[...ids]]));const c=Array.isArray(e.deck)?e.deck:[];'
assert s.count(old)==1,'R156 requires R155 schema receipt'
s=s.replace(old,new)
anchor='const vXe=Object.freeze([["Comune",3],["Rara",2],["Epica",1]]),s7='
assert s.count(anchor)==1
bridge=r'''/* R156 fragment room final custody rewards; never shares Acqua receipt namespace. */
function r156FragmentElement(city){return ({fulmine:"ionic",luce:"radiant",ombra:"void",metallo:"metallic",ghiaccio:"cryogenic",vento:"aerial",fuoco:"plasma",terra:"mineral",gravita:"gravity"})[city]||null}
function r156FragmentValid(city,ids,lookup){const element=r156FragmentElement(city);return !!element&&Array.isArray(ids)&&ids.length===5&&new Set(ids).size===5&&ids.every((id,i)=>{const c=typeof id==="string"&&id.length<120?lookup(id):null;return!!c&&c.elementId===element&&c.rarita===["Comune","Comune","Rara","Rara","Epica"][i]})}
function r156InstallFragmentWallet(frame,city){
 const element=r156FragmentElement(city);if(!element||!yXe()||frame.fragmentWallet)return;
 const gates={
  fulmine:{dialog:'dialog.fd-room[open][data-cellar="open"]',key:"eclissi.collaudo.fulmine.decisioni.amici.v1",session:true,count:3,flag:"unlocked"},
  luce:{dialog:'dialog.lsc-room[open][data-cellar="open"]',key:"eclissi.collaudo.luce.decisioni.amici.v1",session:true,count:3,flag:"unlocked"},
  ombra:{dialog:'dialog.ombra-custode[open][data-mode="lower"][data-unlocked="true"]',key:"eclissi.collaudo.ombra.custode.v1",count:5,flag:"unlocked"},
  metallo:{dialog:'dialog#cantiere-del-rottame[open][data-mode="lower"][data-unlocked="true"]',key:"eclissi.collaudo.metallo.cantiere.v1",count:5,flag:"unlocked"},
  ghiaccio:{dialog:'dialog#rimessa-delle-turbine[open][data-mode="lower"][data-unlocked="true"]',key:"eclissi.collaudo.ghiaccio.custode.v1",count:5,flag:"unlocked"},
  vento:{dialog:'dialog#rimessa-delle-pale[open][data-mode="lower"][data-unlocked="true"]',key:"eclissi.collaudo.vento.rimessa.v1",count:5,flag:"unlocked"},
  fuoco:{dialog:'dialog.fuoco-cantiere[open][data-mode="lower"][data-unlocked="true"]',key:"eclissi.collaudo.fuoco.cantiere.v1",count:5,flag:"unlocked"},
  terra:{dialog:'dialog.terra-room#pozzo-recuperi[open][data-floor="lower"]',key:"eclissi.collaudo.terra.pozzo.v1",count:5,flag:"open"},
  gravita:{dialog:'dialog.gravita-cantiere#cantiere-masse-erranti[open][data-mode="lower"][data-unlocked="true"]',key:"eclissi.collaudo.gravita.cantiere.v1",count:5,flag:"unlocked"}
 },gate=gates[city],prismReceipt="stage-"+city+"-fragment:prismi10:v1",packReceipt="stage-"+city+"-fragment:pack-2-2-1:v1",rarities=["Comune","Comune","Rara","Rara","Epica"],mounted=new Map();
 function scope(kind){try{
  if(frame.hidden||!frame.isConnected)return false;const doc=frame.contentDocument,marker='[data-r156-fragment-rewards="'+city+'"]';
  const el=doc?.querySelector(marker),host=el?.closest(gate.dialog);if(!el||!host||el.closest('[hidden]')||!el.getClientRects().length)return false;
  if(kind&&el.dataset.r156Claim!==kind&&host.dataset.r156Claim!==kind)return false;
  const store=gate.session?frame.contentWindow.sessionStorage:frame.contentWindow.localStorage,st=JSON.parse(store.getItem(gate.key)||"null");
  return st?.count===gate.count&&st[gate.flag]===true
 }catch{return false}}
 const eligible=id=>{try{const card=ue(id);return!!card&&card.elementId===element&&N9(id)&&!!mc(id,"en")&&!!Td(id,"en")}catch{return false}};
 const descriptor=id=>{const c=ue(id),detail=mc(id,"it");return{id,name:detail?.name||c?.nome||c?.name||id,rarity:c?.rarita,path:Td(id,"en")||Gf(id)||Hh(id)}};
 function receivePrisms(){
  const inv=Pt();if(inv.claimedRewards.includes(prismReceipt))return{ok:true,already:true,prisms:10,credited:0,unlimitedTrial:inv.village.specialCurrency===1e9&&ua()};const mark=mp(inv,prismReceipt,0);if(!mark.ok)return{ok:false,reason:mark.reason};
  const before=mark.inventory.village.specialCurrency,after=Math.min(1e9,before+10),unlimitedTrial=before===1e9&&ua();if(after-before!==10&&!unlimitedTrial)return{ok:false,reason:"capienza"};
  const saved=va({...mark.inventory,village:{...mark.inventory.village,specialCurrency:after}});
  return saved.claimedRewards.includes(prismReceipt)&&saved.village.specialCurrency===after?{ok:true,already:false,prisms:10,credited:after-before,unlimitedTrial}:{ok:false,reason:"salvataggio"};
 }
 function receivePack(){
  const inv=Pt();if(inv.claimedRewards.includes(packReceipt)){const ids=inv.fragmentPackCards?.[city];return r156FragmentValid(city,ids,ue)?{ok:true,already:true,cards:ids.map(descriptor)}:{ok:false,reason:"ricevuta"}}
  const picked=[],owned={...inv.owned};for(const rarity of rarities){
   const pool=ys.filter(c=>c.elementId===element&&c.rarita===rarity&&eligible(c.id)&&!picked.includes(c.id)&&(owned[c.id]||0)<cv(c));if(!pool.length)return{ok:false,reason:"catalogo"};
   const id=pool[Math.floor(Math.random()*pool.length)].id;picked.push(id);owned[id]=(owned[id]||0)+1;
  }
  if(!r156FragmentValid(city,picked,ue))return{ok:false,reason:"rarita"};const mark=mp(inv,packReceipt,0);if(!mark.ok)return{ok:false,reason:mark.reason};
  const saved=va({...mark.inventory,owned,fragmentPackCards:{...inv.fragmentPackCards,[city]:picked}});
  return saved.claimedRewards.includes(packReceipt)&&r156FragmentValid(city,saved.fragmentPackCards?.[city],ue)&&picked.every(id=>saved.owned[id]===owned[id])?{ok:true,already:false,cards:saved.fragmentPackCards[city].map(descriptor)}:{ok:false,reason:"salvataggio"};
 }
 function canFace(id){const inv=Pt();return scope()&&inv.claimedRewards.includes(packReceipt)&&inv.fragmentPackCards?.[city]?.includes(id)&&!!ue(id)&&!!mc(id,"en")}
 class FragmentCardGuard extends ni.Component{constructor(p){super(p);this.state={failed:false}}static getDerivedStateFromError(){return{failed:true}}render(){return this.state.failed?this.props.fallback:this.props.children}}
 function mountFace(host,id,path){
  const doc=frame.contentDocument;if(!doc||host?.ownerDocument!==doc||!canFace(id))return false;
  if(!doc.getElementById("r156-fragment-native-card-style")){
   const css=doc.createElement("style");css.id="r156-fragment-native-card-style";css.textContent=qz+"\n"+Pz;doc.head.append(css);
   const watcher=new MutationObserver(()=>{for(const [el,root] of mounted)if(!el.isConnected){mounted.delete(el);root.unmount()}});
   watcher.observe(doc.body,{childList:true,subtree:true});doc.defaultView?.addEventListener("pagehide",()=>{watcher.disconnect();for(const root of mounted.values())root.unmount();mounted.clear()},{once:true})
  }
  if(mounted.has(host))return true;queueMicrotask(()=>{if(!host.isConnected||!scope()||mounted.has(host))return;try{const root=mv.createRoot(host),fallback=ni.createElement("img",{src:path||descriptor(id).path,alt:""});mounted.set(host,root);root.render(ni.createElement(FragmentCardGuard,{fallback},ni.createElement(kl,{cardId:id,language:"en",fallback})))}catch{const img=doc.createElement("img");img.src=path||descriptor(id).path;img.alt="";host.replaceChildren(img)}});return true;
 }
 frame.fragmentWallet=Object.freeze({canFace,mountFace,
  async claimPrisms(){if(!scope("prisms"))return{ok:false,reason:"scope"};try{return await yP(()=>scope("prisms")?receivePrisms():{ok:false,reason:"scope"})}catch{return{ok:false,reason:"salvataggio"}}},
  async claimPack(){if(!scope("pack"))return{ok:false,reason:"scope"};try{return await yP(()=>scope("pack")?receivePack():{ok:false,reason:"scope"})}catch{return{ok:false,reason:"salvataggio"}}}
 });
}
'''
s=s.replace(anchor,bridge+anchor)
old='EXe(B,z),r155InstallRimessaWallet(B,z),AXe(B,z),fXe(B,z),lXe(B,z)'
new='EXe(B,z),r155InstallRimessaWallet(B,z),r156InstallFragmentWallet(B,z),AXe(B,z),fXe(B,z),lXe(B,z)'
assert s.count(old)==1;s=s.replace(old,new);p.write_text(s)
print('R156 fragment wallet',hashlib.sha256(p.read_bytes()).hexdigest())
