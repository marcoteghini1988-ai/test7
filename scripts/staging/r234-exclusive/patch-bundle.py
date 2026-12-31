#!/usr/bin/env python3
"""Apply approved R234 fire exclusive to the exact R233 game runtime. No deployment."""
from pathlib import Path
import sys
p=Path(sys.argv[1]);out=Path(sys.argv[2]) if len(sys.argv)>2 else p
s=p.read_text()
def one(a,b):
 global s
 n=s.count(a);assert n==1,(a[:160],n)
 s=s.replace(a,b,1)
card='''/* R234: Ultima Brace is a one-copy standalone Legendary and never a Shop drop. */
const R234PACK_RARITIES=Object.freeze(["Comune","Comune","Comune","Rara","Rara","Epica","Leggendaria"]);
const R234ID="weapon-dischi-last-ember-l",R234KEY="stage-fuoco-dischi:last-ember-pack:v1",R234CARD=Object.freeze({id:R234ID,name:"Last Ember",nome:"Ultima Brace",categoria:"Supporto",category:"Robot Attack",sottotipo:"Robot Attack",kind:"support",rarita:"Leggendaria",rarity:"Leggendaria",elementId:"plasma",visualKey:"element-fire",playable:true,nativeFace:true,acquisitionPending:false,balancePending:false,unique:true,oneTime:true,acquisition:"dischi-rame-pack",maxCopiesPerDeck:1,effectSpec:Object.freeze({type:"deployMachine",hp:1,power:0,damageMode:"base-shot",elementId:"plasma",baseDamage:90,durationTurns:1}),effectProposed:"Un solo colpo da 90 HP, o 145 HP se la propria Madre ha al massimo il 50% degli HP massimi. 0 Energia, 1 turno. Difese e affinità normali."});
const R234_ART=()=>"/test7/collaudo-gioco/campagna/dischi-rame/art/cards/"+R234ID+".webp",R234_FACE=()=>"/test7/collaudo-gioco/campagna/dischi-rame/art/cards/last-ember-face.webp";
function R234FIELDS(e,t){const it=String(e).startsWith("it"),lines=it?["145 HP se la tua Madre ha il 50%","degli HP massimi o meno (un colpo)."]:["145 HP if your Mother has 50%","max HP or less (one hit)."];return{locale:it?"it":"en",name:it?"Ultima Brace":"Last Ember",category:"ROBOT ATTACK",element:it?"FUOCO":"FIRE",rarity:it?"LEGGENDARIA":"LEGENDARY",tier:3,accent:"#ff594c",labelColor:"#ff9788",glyph:"robot",elementGlyph:t,elementColor:"#ffb26d",primary:"ATK 90 HP",unit:it?"un colpo":"one hit",lines,cost:it?"0 Energia":"0 Energy",duration:it?"1 turno":"1 turn",description:["ATK 90 HP",...lines,it?"0 Energia · 1 turno":"0 Energy · 1 turn"].join(" ")}}
function R234EmberPower(side,base=90){const mother=side?.ships?.[0],hp=Number(mother?.hp),max=Number(mother?.maxHp);return base+(Number.isFinite(hp)&&Number.isFinite(max)&&max>0&&hp>0&&hp<=max*.5?55:0)}
'''
one('const R230ID="weapon-cassaforte-faultheart-l"',card+'const R230ID="weapon-cassaforte-faultheart-l"')
one('[R230ID]:R230CARD}),$me=', '[R230ID]:R230CARD,[R234ID]:R234CARD}),$me=')
one('xm=e=>e===R230ID||','xm=e=>e===R234ID||e===R230ID||')
one('function Td(e,t){if(e===R230ID)','function Td(e,t){if(e===R234ID)return R234_ART();if(e===R230ID)')
one('function mc(e,t){return e===R230ID?','function mc(e,t){return e===R234ID?R234FIELDS(_a(t??bi()),VE("plasma")):e===R230ID?')
one('return(e===R230ID?R230CARD:null)||','return(e===R234ID?R234CARD:null)||(e===R230ID?R230CARD:null)||')
one('if(e===R230ID)return R230_FACE();','if(e===R234ID)return R234_FACE();if(e===R230ID)return R230_FACE();')
one('return t?e===R230ID||','return t?e===R234ID||e===R230ID||')
one('OT=Object.freeze([...DV,IV,Dk,TV,R171CARD,R172CARD,R230CARD])','OT=Object.freeze([...DV,IV,Dk,TV,R171CARD,R172CARD,R230CARD,R234CARD])')
one('&&(e===R230ID||e===R172ID||','&&(e===R234ID||e===R230ID||e===R172ID||')
one('O9=e=>e!==R230ID&&','O9=e=>e!==R234ID&&e!==R230ID&&')
one('...FTe,...py,Dk,TV,IV,R171CARD,R172CARD,R230CARD].map','...FTe,...py,Dk,TV,IV,R171CARD,R172CARD,R230CARD,R234CARD].map')
one('e.id===R230ID||e.id===R172ID||','e.id===R234ID||e.id===R230ID||e.id===R172ID||')
one('function bH(e){if(e===R230ID)','function bH(e){if(e===R234ID)return{kind:"dischi-rame-pack",label:"Pacchetto esclusivo della Camera dei Dischi di Rame"};if(e===R230ID)')
one('function fp(e){return e===R230ID?','function fp(e){return e===R234ID?{kind:"dischi-rame-pack",available:false}:e===R230ID?')
one('const cv=e=>e.id===R230ID?1:', 'const cv=e=>e.id===R234ID||e.id===R230ID?1:')
one('u.id===R230ID||u.id===R172ID||','u.id===R234ID||u.id===R230ID||u.id===R172ID||')
one('T.id!==R230ID&&T.id!==R172ID&&','T.id!==R234ID&&T.id!==R230ID&&T.id!==R172ID&&')
one('R223TerraPackValid(e.terraFaultPackCards,ec)&&(o.terraFaultPackCards=[...e.terraFaultPackCards]);','R223TerraPackValid(e.terraFaultPackCards,ec)&&(o.terraFaultPackCards=[...e.terraFaultPackCards]);R234EmberPackValid(e.fuocoEmberPackCards,ec)&&(o.fuocoEmberPackCards=[...e.fuocoEmberPackCards]);')
one('M=y.sourceCardId===R230ID?R230FaultPower(r,x):','M=y.sourceCardId===R234ID?R234EmberPower(n,x):y.sourceCardId===R230ID?R230FaultPower(r,x):')
# Fire-themed visual profile. It is not marked as externally visually approved:
# draw through the existing generic contact/flight path with a unique ember bolt.
one('function ki(e,t){var g,y,E,v;if(e===R172ID)','''function ki(e,t){var g,y,E,v;if(e===R234ID){const boost=Number(t?.nominalDamage)>=145;return Object.freeze({cardId:e,familyId:e,elementId:"plasma",rarity:"Leggendaria",kind:"last-ember",approved:false,tier:3,flightMs:890,impactMs:840,chargeMs:0,boost,core:"#fff1c9",glow:"#ff551f",secondary:"#ffb245",impactCore:"#fff3cc",impactGlow:"#ff451e",impactSecondary:"#ffbc57",scale:boost?1.35:1,impactScale:boost?1.18:1,trailBands:3,impactRings:3,sound:null})}if(e===R172ID)''')
one('function AFe(){return m.jsxs(m.Fragment,','''function AFe({profile:e}={}){if(e?.kind==="last-ember")return m.jsxs(m.Fragment,{children:[m.jsx("ellipse",{rx:13,ry:19,fill:"#ff5417",opacity:.20}),m.jsx("path",{d:"M-9 5Q-16 -4 -5 -18Q-1 -8 2 -20Q10 -15 12 -3Q15 7 5 15Q-7 19 -9 5Z",fill:"#ff6428",stroke:"#ffbd50",strokeWidth:1.2}),m.jsx("path",{d:"M-7 5Q-6 -5 1 -11Q4 -4 7 1Q9 8 2 11Q-6 13 -7 5Z",fill:"#fff0c1"}),m.jsx("circle",{cx:-8,cy:18,r:1.8,fill:"#ffdd8a"}),m.jsx("circle",{cx:6,cy:22,r:1.3,fill:"#ff8b38"}),m.jsx("circle",{cx:1,cy:30,r:1.1,fill:"#ffb659"})]});return m.jsxs(m.Fragment,''')
# Single-shot VFX is emitted even when an actual projectile reaches a blocked defense.
one('(I.cardId===Gn||I.cardId===Dn||Y0(I.cardId)||xs(I.cardId)||sd(I.cardId))&&I.projectileEmitted','(I.cardId===R234ID||I.cardId===Gn||I.cardId===Dn||Y0(I.cardId)||xs(I.cardId)||sd(I.cardId))&&I.projectileEmitted')
# Same atomic one-time semantics as the established Earth exclusive; preserve any earned/reloaded special fragment.
claim='''/* R234: authoritative Fire pack, no placeholder. */
function R234EmberPackValid(ids,lookup){return Array.isArray(ids)&&ids.length===7&&new Set(ids).size===7&&ids.every((id,i)=>{const c=typeof id==="string"&&id.length<120?lookup(id):null;return!!c&&c.elementId==="plasma"&&c.rarita===R234PACK_RARITIES[i]&&(i!==6||c.category==="Robot Attack"&&id===R234ID)})}
function R234EmberLegendaryAvailable(){try{const c=ue(R234ID);return !!c&&c.elementId==="plasma"&&c.rarita==="Leggendaria"&&c.category==="Robot Attack"&&c.playable!==false&&!c.archiveOnly&&!!Td(R234ID,"en")&&!!mc(R234ID,"en")}catch{return false}}
function R234EmberClaim(scope,eligible,describe){
 if(!scope())return {ok:false,reason:"scope"};
 return sXe(()=>{
  if(!scope())return {ok:false,reason:"scope"};
  const inv=Pt();
  if(inv.claimedRewards.includes(R234KEY))return R234EmberPackValid(inv.fuocoEmberPackCards,ue)?{ok:true,already:true,cards:inv.fuocoEmberPackCards.map(describe)}:{ok:false,reason:"ricevuta"};
  if(!R234EmberLegendaryAvailable())return{ok:false,reason:"legendary_pending"};
  const owned={...inv.owned},ids=[];
  if((owned[R234ID]||0)>=1)return{ok:false,reason:"inventory_limit"};
  for(const rarity of R234PACK_RARITIES.slice(0,6)){
   const pool=ys.filter(c=>c.elementId==="plasma"&&c.rarita===rarity&&eligible(c.id)&&!ids.includes(c.id)&&(owned[c.id]||0)<cv(c));
   if(!pool.length)return{ok:false,reason:"catalogo"};
   const id=pool[Math.floor(Math.random()*pool.length)].id;ids.push(id);owned[id]=(owned[id]||0)+1;
  }
  ids.push(R234ID);owned[R234ID]=1;
  if(!R234EmberPackValid(ids,ue))return{ok:false,reason:"rarita"};
  const marked=mp(inv,R234KEY,0);if(!marked.ok)return marked;
  const saved=va({...marked.inventory,owned,fuocoEmberPackCards:ids});
  return saved?.claimedRewards?.includes(R234KEY)&&R234EmberPackValid(saved.fuocoEmberPackCards,ue)&&ids.every(id=>saved.owned[id]===owned[id])?{ok:true,already:false,cards:saved.fuocoEmberPackCards.map(describe)}:{ok:false,reason:"salvataggio"};
 });
}
'''
one('function lXe(e,t){const a=nXe[t];',claim+'function lXe(e,t){const a=nXe[t];')
one('return(t==="terra"&&f===R230ID)||','return(t==="fuoco"&&f===R234ID)||(t==="terra"&&f===R230ID)||')
one('packAvailable(){return t!=="terra"||R223TerraLegendaryAvailable()||!!Pt().claimedRewards.includes(R223TERRA_RECEIPT)}','packAvailable(){return t==="fuoco"?R234EmberLegendaryAvailable()||!!Pt().claimedRewards.includes(R234KEY):t!=="terra"||R223TerraLegendaryAvailable()||!!Pt().claimedRewards.includes(R223TERRA_RECEIPT)}')
one('f.cards.push(t==="gravita"?s(R172ID):','f.cards.push(t==="fuoco"&&R234EmberLegendaryAvailable()?s(R234ID):t==="gravita"?s(R172ID):')
one('async claimPack(){if(t==="terra"){','''async claimPack(){if(t==="fuoco"){
 const scope=()=>{try{const d=e.contentDocument?.querySelector(i+'[data-room="2"][data-riscossione="pack"][data-r160-settling="true"]');return !e.hidden&&e.isConnected&&!!d&&!!d.querySelector('.f1-unbox[data-stage="tray"] .slipcase[data-away="true"]')&&e.contentWindow.localStorage.getItem('eclissi.collaudo.fuoco.frammento-quarto.v1')==='usato'&&JSON.parse(e.contentWindow.localStorage.getItem('eclissi.collaudo.fuoco.dischi.v1')||'null')?.[1]===3}catch{return false}};return R234EmberClaim(scope,o,s);
 }if(t==="terra"){''')
out.write_text(s)
print('R234 bundle patched',out)
