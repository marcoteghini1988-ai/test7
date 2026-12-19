import {readFile,writeFile} from 'node:fs/promises';
import {basename,join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const artRoot='https://raw.githubusercontent.com/marcoteghini1988-ai/test7/670afd7da63172e978d949e2efce75ba16313506/public/assets/';
// These are release-catalog IDs only (officialMotherIds/supportModelRegistry).
// Existing fixture-set defaults already cover the other ordinary models.
// The starter Trailforge only has its approved GLB, not a workshop portrait.
export const choices=Object.freeze({
 fulmine:{
  mother:[['R02','Manta Ionica','Rara','mother-machines/manta-ionica/rare-front.png']],
  support:[['support-model-r02','Relè Ionico','Rara','support-machines/ion-relay/rare-front.webp']]
 },
 acqua:{
  mother:[['L04','Arca Astrale','Leggendaria','mother-machines/arca-astrale/legendary-front.png']],
  support:[['support-model-l04','Arca Condensatrice','Leggendaria','support-machines/capacitor-ark/legendary-front.webp']]
 },
 ombra:{mother:[['R04','Squalo del Vuoto','Rara','mother-machines/squalo-del-vuoto/rare-front.png']]},
 fuoco:{support:[['support-model-e03','Fenice Energetica','Epica','support-machines/energy-phoenix/epic-front.webp']]}
});
const once=(text,old,next)=>{
 const first=text.indexOf(old);
 if(first<0||text.indexOf(old,first+old.length)>=0)throw Error('Staging workshop marker changed: '+old);
 return text.slice(0,first)+next+text.slice(first+old.length);
};
export function patchOfficine(src){
 if(!src.includes('eclissi.staging.officine-github.collaudo.v1')||!src.includes('∞ crediti di collaudo'))throw Error('Refusing to edit a workshop without the staging balance/storage patch.');
 const code=`
const workshopExtraArtwork=${JSON.stringify(artRoot)};
const workshopAlternates=${JSON.stringify(choices)};
function workshopChoices(side){
 const current=C().machines[side];
 if(!current||current.locked)return [];
 return [{...current,modelKey:'original'},...(workshopAlternates[id]?.[side]||[]).map(([modelKey,name,rarity,file])=>
  ({modelKey,name,rarity,art:workshopExtraArtwork+file,locked:false,officialAlternate:true}))];
}
function machine(side){
 const d=D(), model=d[side]?.stage==='empty'?d.models?.[side]:d[side]?.model;
 const options=workshopChoices(side);
 return options.find(row=>row.modelKey===model)||options[0]||C().machines[side];
}
function rememberedModel(side,model){
 if(D()[side].stage!=='empty'||!workshopChoices(side).some(row=>row.modelKey===model))return;
 D().models={...D().models,[side]:model};save();draw(true);
 $('controls').querySelector?.('select')?.focus({preventScroll:true});
}
function workshopChooseMachine(side,main){
 const options=workshopChoices(side);
 if(options.length<=1)return null;
 const sel=document.createElement('select');
 sel.dataset.machineChoice=side;
 sel.setAttribute('aria-label',side==='mother'?'Scegli macchina Madre':'Scegli macchina Supporto');
 for(const card of options){
  const o=document.createElement('option');o.value=card.modelKey;o.textContent=card.name+(card.rarity?' · '+card.rarity:'');sel.append(o);
 }
 sel.value=main.modelKey||'original';sel.onchange=()=>rememberedModel(side,sel.value);
 return sel;
}
function refreshWorkshopModel(side,cell,button,card){
 const image=button.querySelector('img');
 if(card?.art&&image.getAttribute('src')!==card.art){image.referrerPolicy='no-referrer';image.src=card.art;}
 if(!card?.art&&image.getAttribute('src'))image.removeAttribute('src');
 // Fulmine's authored discharge points were calibrated for Voltillery and
 // Velo only. Alternate machines retain the full room FX/audio instead.
 const effect=card?.officialAlternate?'':C().modelsFx?.[side]||'';
 const fx=button.querySelector('.local-model-fx');
 if(fx.dataset.model!==String(card?.modelKey||'original')){
  fx.dataset.model=String(card?.modelKey||'original');fx.innerHTML=effect;
 }
 cell.dataset.alternateModel=String(!!card?.officialAlternate);
}
`;
 src=once(src,'const machine=k=>C().machines[k];',code);
 src=once(src,"d[k]={...blank(),stage:'docked'};","d[k]={...blank(),stage:'docked',model:machine(k).modelKey||'original'};");
 src=once(src,"d[k]={stage:'working',job:picked,due:t+j.ms};","d[k]={stage:'working',job:picked,due:t+j.ms,model:bay.model||machine(k).modelKey||'original'};");
 src=once(src,"   m.querySelector('img').hidden=empty||!card.art;","   refreshWorkshopModel(k,cell,m,card);\n   m.querySelector('img').hidden=empty||!card.art;");
 src=once(src,"else if(expanded&&p==='empty'){description.textContent='Scegli la macchina da lasciare.';c.append(make('Posiziona '+main.name,()=>action('deposit')));}","else if(expanded&&p==='empty'){description.textContent='Scegli la macchina da lasciare.';const modelChoice=workshopChooseMachine(active,main);if(modelChoice)c.append(modelChoice);c.append(make('Posiziona '+main.name,()=>action('deposit')));}");
 return src.replace('</style>',`
#inside .bay-dock [data-machine-choice]{pointer-events:auto;min-height:44px;max-width:100%;padding:5px 10px}
#inside .bay-cell[data-alternate-model=true][data-dock-mode] .bay-machine[data-empty=false]{top:var(--machine-y);transform:translate(-50%,-88%);width:min(var(--machine-w),52%)}
</style>`);
}

if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const root=resolve(process.argv[2]||'.');
 if(!/stag|collaud/i.test(basename(root)))throw Error('Use staging output only');
 const output=join(root,'collaudo/officine/index.html');
 await writeFile(output,patchOfficine(await readFile(output,'utf8')));
 console.log('Six release models added to local workshop choices only (preview).');
}
