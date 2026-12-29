#!/usr/bin/env python3
from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def one(a,b):
 global s
 n=s.count(a)
 assert n==1,(a[:120],n)
 s=s.replace(a,b,1)
ID='weapon-rosa-maestrale-eye-l'
new='''const R171ID="weapon-rosa-maestrale-eye-l",R171KEY="rosa-pack-maestrale-20261229",R171CARD=Object.freeze({id:R171ID,name:"Mistral Eye",nome:"Occhio del Maestrale",categoria:"Supporto",category:"Robot Attack",sottotipo:"Robot Attack",kind:"support",rarita:"Leggendaria",rarity:"Leggendaria",elementId:"aerial",visualKey:"wind",playable:true,nativeFace:true,acquisitionPending:false,balancePending:false,unique:true,oneTime:true,acquisition:"rosa-pack",maxCopiesPerDeck:1,effectSpec:Object.freeze({type:"deployMachine",hp:1,power:0,damageMode:"energy-burst-shot",elementId:"aerial",baseDamage:110,extraDamage:40,maxExtraShots:1,durationTurns:1}),effectProposed:"110 HP, una raffica aggiuntiva da 40 HP se l’avversario ha una carta Energia attiva. 0 Energia, 1 turno."});const R171_ART=()=>"/test7/collaudo-gioco/campagna/vento-interni/arte/cards/"+R171ID+".webp",R171_FACE=()=>"/test7/collaudo-gioco/campagna/vento-interni/arte/cards/maestrale-face.webp";function R171FIELDS(e,t){const a=String(e).startsWith("it"),i=a?["+40 HP con una carta Energia","avversaria attiva (secondo colpo)."]:["+40 HP if an enemy Energy card","is active (second hit)." ];return{locale:a?"it":"en",name:a?"Occhio del Maestrale":"Mistral Eye",category:"ROBOT ATTACK",element:a?"VENTO":"WIND",rarity:a?"LEGGENDARIA":"LEGENDARY",tier:3,accent:"#ff594c",labelColor:"#ff9788",glyph:"robot",elementGlyph:t,elementColor:"#9de3d5",primary:"ATK 110 HP",unit:a?"un colpo":"one hit",lines:i,cost:a?"0 Energia":"0 Energy",duration:a?"1 turno":"1 turn",description:["ATK 110 HP",...i,a?"0 Energia · 1 turno":"0 Energy · 1 turn"].join(" ")}}function R171VALID(ids,card){return Array.isArray(ids)&&ids.length===7&&ids[6]===R171ID&&new Set(ids).size===7&&ids.every((id,i)=>card(id)?.elementId==="aerial"&&card(id)?.rarita===["Comune","Comune","Comune","Rara","Rara","Epica","Leggendaria"][i])}function R171ENERGY(pile){return (pile||[]).some(e=>{const id=typeof e==="string"?e:e?.id;return !!Os[id]&&(typeof e==="string"||(Array.isArray(e.types)?e.types.length>0:Number(e.remaining)>0))})}'''
one('const Gn="weapon-caveau-vault-press-l"',new+'const Gn="weapon-caveau-vault-press-l"')
one('xm=e=>e===Gn||','xm=e=>e===R171ID||e===Gn||')
one('function Td(e,t){if(e===Gn)','function Td(e,t){if(e===R171ID)return R171_ART();if(e===Gn)')
one('function mc(e,t){return e===Gn?','function mc(e,t){return e===R171ID?R171FIELDS(_a(t??bi()),VE("aerial")):e===Gn?')
one('return(e===Gn?TV:null)||','return(e===R171ID?R171CARD:null)||(e===Gn?TV:null)||')
one('if(e===Gn)return o0e();','if(e===R171ID)return R171_FACE();if(e===Gn)return o0e();')
one('return t?e===Gn||e===Dn||e===hr?1:','return t?e===R171ID||e===Gn||e===Dn||e===hr?1:')
one('&&(e===Gn||e===Dn||e===hr||!!oh[e]','&&(e===R171ID||e===Gn||e===Dn||e===hr||!!oh[e]')
one('O9=e=>e!==Gn&&','O9=e=>e!==R171ID&&e!==Gn&&')
one('e.id===Gn||e.id===Dn||e.id===hr||e.pool','e.id===R171ID||e.id===Gn||e.id===Dn||e.id===hr||e.pool')
one('function bH(e){if(e===Gn)','function bH(e){if(e===R171ID)return{kind:"rosa-pack",label:"Pacchetto esclusivo della Camera della Rosa dei Venti"};if(e===Gn)')
one('function fp(e){return e===Gn?','function fp(e){return e===R171ID?{kind:"rosa-pack",available:false}:e===Gn?')
one('OT=Object.freeze([...DV,IV,Dk,TV])','OT=Object.freeze([...DV,IV,Dk,TV,R171CARD])')
one('...FTe,...py,Dk,TV,IV].map','...FTe,...py,Dk,TV,IV,R171CARD].map')
one('Do=Object.freeze({...s$,...ZX,...Fme,..._me,...Ume})','Do=Object.freeze({...s$,...ZX,...Fme,..._me,...Ume,[R171ID]:R171CARD})')
one('T.id!==Gn&&T.id!==Dn&&T.id!==hr&&T.pool','T.id!==R171ID&&T.id!==Gn&&T.id!==Dn&&T.id!==hr&&T.pool')
one('u.id==="weapon-caveau-vault-press-l"||!r(u)','u.id===R171ID||u.id==="weapon-caveau-vault-press-l"||!r(u)')
one('const rimessaReceipt=e.rimessaPackCards;','R171VALID(e.rosaPackCards,ec)&&(o.rosaPackCards=[...e.rosaPackCards]);const rimessaReceipt=e.rimessaPackCards;')
one('const A=(n.energyPile||[]).filter(T=>th(T,f.weaponElementId)>0).length,g=f.damageMode==="energy-burst-shot"?','const A=f.sourceCardId===R171ID?Number(R171ENERGY(r.energyPile)):(n.energyPile||[]).filter(T=>th(T,f.weaponElementId)>0).length,g=f.damageMode==="energy-burst-shot"?')
one('HI=Object.freeze({"weapon-base-aerial-01":','HI=Object.freeze({[R171ID]:"maestral-eye","weapon-base-aerial-01":')
one('const one=Object.freeze({"air-shear":','const one=Object.freeze({"maestral-eye":{hz:1180,length:.52,texture:.39,pulses:1},"air-shear":')
one('const n=HRe[a.rarita]??0,r=["squall-pulse"','const n=HRe[a.rarita]??0,r=["maestral-eye","squall-pulse"')
one('o=i.slug==="pressure-collision"?1050:','o=i.slug==="maestral-eye"?1080:i.slug==="pressure-collision"?1050:')
one('else if(u===Ta["counter-vortex"]){for(const A of[-1,1])','else if(u===Ta["maestral-eye"]){const strength=(t.windImpactIndex||0)>0?.68:1;for(let j=0;j<4;j++){const r=12+j*4,ph=f*.6+j*1.57;Xu(e,Array.from({length:42},(_,k)=>{const a=k/41,angle=ph+a*ad*1.35;return[5-a*54+Math.cos(angle)*r*strength,Math.sin(angle)*r*strength*.85]}),j===0?2.2:1.2,.40-j*.05)}ou(e,-8,0,12*strength,17*strength,f*.1,0,ad,.55,2);Jc(e,-10,0,28*strength,.24)}else if(u===Ta["counter-vortex"]){for(const A of[-1,1])')
one('if(l===Ta["air-shear"])Xu(e,','if(l===Ta["maestral-eye"]){for(let j=0;j<3;j++)ou(e,0,0,c*(.18+o*.65+j*.17),c*(.14+o*.52+j*.12),i*.008+j,0,ad,.42*s,1.8)}else if(l===Ta["air-shear"])Xu(e,')
one('r=f=>{var A;return((A=ue(f))==null?void 0:A.elementId)===a.element&&fp(f).available===!0}','r=f=>{var A;return(t==="vento"&&f===R171ID)||((A=ue(f))==null?void 0:A.elementId)===a.element&&fp(f).available===!0}')
one('const f=l(rXe);return f.ok&&f.cards.push({id:"reserved-L",name:"Leggendaria da confermare",rarity:"Leggendaria",reserved:!0}),f},async claimCarico()', '''const f=l(rXe);return f.ok&&f.cards.push(t==="vento"?s(R171ID):{id:"reserved-L",name:"Leggendaria da confermare",rarity:"Leggendaria",reserved:!0}),f},async claimPack(){if(t!=="vento"||!n(i+'[data-room="2"][data-riscossione="pack"]')||!n(i+' .f1-unbox[data-stage="tray"] .slipcase[data-away="true"]'))return{ok:false,reason:"scope"};try{if(e.contentWindow.localStorage.getItem("eclissi.collaudo.vento.frammento-quarto.v1")!=="usato")return{ok:false,reason:"frammento"}}catch{return{ok:false,reason:"frammento"}}return sXe(()=>{const inv=Pt();if(inv.claimedRewards.includes(R171KEY))return R171VALID(inv.rosaPackCards,ue)?{ok:true,already:true,cards:inv.rosaPackCards.map(s)}:{ok:false,reason:"ricevuta"};const pack=l(rXe);if(!pack.ok)return pack;const ids=[...pack.cards.map(c=>c.id),R171ID];if(!R171VALID(ids,ue))return{ok:false,reason:"rarita"};const credit=mp(inv,R171KEY,0);if(!credit.ok)return credit;const owned={...credit.inventory.owned};for(const id of ids){const max=id===R171ID?1:cv(ue(id));owned[id]=Math.max(owned[id]||0,Math.min(max,(owned[id]||0)+1))}const saved=va({...credit.inventory,owned,rosaPackCards:ids});return saved?.claimedRewards?.includes(R171KEY)&&R171VALID(saved.rosaPackCards,ue)?{ok:true,cards:ids.map(s)}:{ok:false,reason:"storage"}})},async claimCarico()''')
p.write_text(s)
