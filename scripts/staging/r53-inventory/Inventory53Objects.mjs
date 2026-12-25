/* A read-only adapter for the existing stage-world and campaign save. Never grants,
   consumes, resets or migrates an object. The visible chamber previews are not loot. */
export const ELEMENTS=Object.freeze([
 {id:'fulmine',name:'Fulmine',native:'ionic',color:'#f8d560',gem:'campagna/anello-cripta/fulmine.webp',key:'fulmine/frammento/quarta-frammento.webp',source:'Torre di Voltèra'},
 {id:'luce',name:'Luce',native:'radiant',color:'#ffeab5',gem:'campagna/anello-cripta/luce.webp',key:'campagna/prismi/prisma-speciale.svg',source:'Casa degli Specchi'},
 {id:'acqua',name:'Acqua',native:'refrigerant',color:'#4ee0de',gem:'campagna/loggia/arte/altare.webp',key:'campagna/conchiglia/arte/gemma-speciale.webp',source:'Loggia delle Maree'},
 {id:'ombra',name:'Ombra',native:'void',color:'#c38ee9',gem:'campagna/castello/arte/reperto.webp',key:'campagna/custode-ombra/arte/gemma-speciale.webp',source:'Castello della Soglia'},
 {id:'metallo',name:'Metallo',native:'metallic',color:'#b8ccd2',gem:'campagna/terminale-metallo/arte/contenitore-aperto.webp',key:'campagna/cantiere-metallo/arte/gemma-speciale.webp',source:'Terminale Merci'},
 {id:'ghiaccio',name:'Ghiaccio',native:'cryogenic',color:'#a7deff',gem:'campagna/ghiaccio-interni/landmark/arte/gemma.webp',key:'campagna/ghiaccio-interni/salvage/arte/gemma-speciale.webp',source:'Belvedere del Prisma'},
 {id:'vento',name:'Vento',native:'aerial',color:'#a9e3b2',gem:'campagna/vento-interni/arte/gemma.webp',key:'campagna/vento-interni/arte/frammento-speciale.webp',source:'Belvedere delle Arpe Eolie'},
 {id:'fuoco',name:'Fuoco',native:'plasma',color:'#f09a52',gem:'campagna/braciere/arte/reperto.webp',key:'campagna/cantiere-fuoco/arte/gemma-speciale.webp',source:'Braciere delle Sette Fiamme'},
 {id:'gravita',name:'Gravità',native:'gravity',color:'#b3a5ff',gem:'campagna/pendolo-due-cieli/arte/reperto.webp',key:'campagna/cantiere-masse-erranti/arte/gemma-speciale.webp',source:'Pendolo dei Due Cieli'},
 {id:'terra',name:'Terra',native:'mineral',color:'#e4ba83',gem:'campagna/terra-interiors/art/gemma-terra.webp',key:'campagna/terra-interiors/art/frammento-speciale.webp',source:'Gallerie della Vena Nera'}
]);
const get=(store,k)=>{try{return store?.getItem(k)??null}catch{return null}};
const json=(store,k)=>{try{return JSON.parse(get(store,k))||{}}catch{return {}}};
const lockKeys=['sinistra','centro','destra','quarta'];
const lockStatus=(s,id)=>s?.[id];
export function readObjects(store,shipCollection={}){
 const ring=json(store,'eclissi.campagna.chiave-cripta.v1');
 const voltera=json(store,'eclissi.collaudo.voltera.v1'),luceLocks=json(store,'eclissi.collaudo.luce.prismi-locks.v1');
 const stars=shipCollection?.approvedEncounterBestStars||{};
 const gemList=ELEMENTS.map(e=>{
  const got=ring.version===1&&ring.fragments?.[e.id]===true;
  const clue=got&&ring.clues?.['anello-indizio-'+e.id]===true;
  return {...e,got,clue,clueText:clue&&e.id==='acqua'?'Cerca il segno della corrente dove l’acqua passa sotto la pietra.':null};
 });
 const fragmentList=ELEMENTS.map(e=>{
  const raw=get(store,'eclissi.collaudo.'+e.id+'.frammento-'+(e.id==='acqua'?'speciale':'quarto')+'.v1');
  const used=raw==='usato'||(e.id==='fulmine'&&lockStatus(voltera?.locks,'quarta')==='speciale')||(e.id==='luce'&&lockStatus(luceLocks,'quarta')==='speciale');
  return {...e,got:raw==='trovato'||raw==='usato'||used,used};
 });
 const fulmine=Math.max(0,new Set((Array.isArray(voltera.fragments)?voltera.fragments:[]).filter(n=>[1,2,3].includes(n))).size-lockKeys.slice(0,3).filter(k=>voltera.locks?.[k]==='comune').length);
 const luce=Math.max(0,[1,2,3].filter(i=>Number(stars['TEN-RADIANT-0'+i]||0)>=3).length-Object.values(luceLocks||{}).filter(x=>x==='comune').length);
 const ringFound=ring.version===1&&ring.ring?.found===true;
 return {gems:gemList,fragments:fragmentList,ringFound,ringAssembled:ringFound&&gemList.every(e=>e.got)&&ring.ring?.assembled===true,common:{fulmine,luce}};
}
