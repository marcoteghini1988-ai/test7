(()=>{
'use strict';
if(window.__eclissiStageStorage!==true)return;
const base=new URL('./',document.currentScript.src),art=p=>new URL('arte/'+p+'.webp',base).href;
const card=(id,name,rarity,file)=>({id,name,rarity,path:art(file)});
const ordinary=[
 card('weapon-confirmed-refrigerant-compression','Cannone a Compressione Abissale','Comune','c-compressione'),
 card('energy-refrigerant','Energia Acqua','Comune','c-energia'),
 card('ET-REFRIGERANT-ATT-C','Correnti Impetuose','Comune','c-correnti'),
 card('weapon-designed-refrigerant-bassa-marea','Bassa Marea','Rara','r-marea'),
 card('energy-refrigerant-r','Energia Acqua','Rara','r-energia'),
 card('weapon-designed-refrigerant-alta-marea','Alta Marea','Epica','e-marea'),
];
const trailing=card('weapon-conchiglia-idrante-l','Idrante','Leggendaria','idrante-face');
window.ConchigliaPremi=Object.freeze({async open(i,eco){
 if(i===0)return {ok:true,cards:[ordinary[3]],note:'Anteprima di una carta Acqua rara. Nessuna carta accreditata nel collaudo.'};
 if(i===1){
  const result=await window.frameElement?.conchigliaWallet?.claimPack();
  if(!result?.ok)return {ok:false,reason:result?.reason||'portafoglio'};
  return {ok:true,cards:[...ordinary,trailing],already:result.already===true,note:'Idrante: carta esclusiva del baule, accreditata una sola volta.'};
 }
 if(i!==2&&i!==3)return {ok:false};
 const result=eco?.market?.creditAcquaCamera(i===2?'carico':'chiusa');
 if(!result?.ok)return result??{ok:false};
 if(i===2){
  const wallet=await window.frameElement?.conchigliaWallet?.claimCarico();
  if(!wallet?.ok)return {ok:false,reason:'portafoglio'};
  return {...result,repairs:wallet.repairs,normal:wallet.normal,note:result.credit<result.nominalCredits?'Il deposito Acqua ha raggiunto la capienza.':'Premi accreditati nel collaudo.'};
 }
 return {...result,note:result.credit<30||result.energy<30?'Sono state accreditate le risorse che entrano nei depositi disponibili.':'Risorse accreditate nei depositi della Centrale Acqua.'};
}});
})();
