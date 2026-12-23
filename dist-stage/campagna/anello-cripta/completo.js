(()=>{
'use strict';
if(window.__eclissiStageStorage!==true)return;
const key='eclissi.campagna.chiave-cripta.v1';
const elements=Object.freeze(['fulmine','fuoco','acqua','ombra','metallo','ghiaccio','vento','luce','terra','gravita']);
// A clue can be earned and tracked before its final narrative and visual are authored.
const rewards=Object.freeze({
 fulmine:Object.freeze({fragment:'Frammento di Fulmine',source:'torre-vetta',clue:Object.freeze({id:'anello-indizio-fulmine',title:'Indizio sull’anello',content:null})}),
 acqua:Object.freeze({fragment:'Gemma Acqua',source:'loggia-delle-maree',clue:Object.freeze({id:'anello-indizio-acqua',title:'Indizio sull’anello',content:'Cerca il segno della corrente dove l’acqua passa sotto la pietra.'})}),
 luce:Object.freeze({fragment:'Frammento di Luce',source:'casa-degli-specchi',clue:Object.freeze({id:'anello-indizio-luce',title:'Indizio sull’anello',content:null})}),
 ombra:Object.freeze({fragment:'Gemma Ombra',source:'castello',clue:Object.freeze({id:'anello-indizio-ombra',title:'Indizio sull’anello',content:null})}),
 metallo:Object.freeze({fragment:'Gemma Metallo',source:'terminale-merci',clue:Object.freeze({id:'anello-indizio-metallo',title:'Indizio sull’anello',content:null})}),
 ghiaccio:Object.freeze({fragment:'Gemma Ghiaccio',source:'belvedere-del-prisma',clue:Object.freeze({id:'anello-indizio-ghiaccio',title:'Indizio sull’anello',content:null})}),
 vento:Object.freeze({fragment:'Gemma Vento',source:'belvedere-delle-arpe-eolie',clue:Object.freeze({id:'anello-indizio-vento',title:'Indizio sull’anello',content:null})}),
 fuoco:Object.freeze({fragment:'Gemma Fuoco',source:'braciere-delle-sette-fiamme',clue:Object.freeze({id:'anello-indizio-fuoco',title:'Indizio sull’anello',content:null})}),
 terra:Object.freeze({fragment:'Gemma Terra',source:'gallerie-della-vena-nera',clue:Object.freeze({id:'anello-indizio-terra',title:'Indizio sull’anello',content:null})}),
 gravita:Object.freeze({fragment:'Gemma Gravità',source:'pendolo-dei-due-cieli',clue:Object.freeze({id:'anello-indizio-gravita',title:'Indizio sull’anello',content:null})})
});
const fresh=()=>({version:1,fragments:Object.fromEntries(elements.map(id=>[id,false])),clues:{},ring:{found:false,assembled:false}});
let volatileState=fresh(), storageFailed=false;
function read(){
 if(storageFailed)return volatileState;
 const state=fresh();
 try{
  const saved=JSON.parse(localStorage.getItem(key));
  if(saved?.version!==1)return state;
  for(const id of elements)state.fragments[id]=saved.fragments?.[id]===true;
  for(const id of Object.keys(rewards)){
   const clue=rewards[id].clue.id;
   if(state.fragments[id]&&saved.clues?.[clue]===true)state.clues[clue]=true;
  }
  state.ring.found=saved.ring?.found===true;
  state.ring.assembled=state.ring.found&&Object.values(state.fragments).every(Boolean)&&saved.ring?.assembled===true;
  return state;
 }catch{return state;}
}
function collect(element){
 if(!Object.hasOwn(rewards,element))return null;
 const state=read(),reward=rewards[element],first=!state.fragments[element]||state.clues[reward.clue.id]!==true;
 if(first){
  state.fragments[element]=true;state.clues[reward.clue.id]=true;
  try{localStorage.setItem(key,JSON.stringify(state));}
  catch{storageFailed=true;volatileState=state;}
  window.dispatchEvent(new CustomEvent('eclissi:anello-frammento',{detail:{element}}));
 }
 return {...reward,first};
}
window.EclissiAnelloCripta=Object.freeze({read,collect,rewards});
})();
