import {readFile,writeFile,copyFile} from 'node:fs/promises';
import {basename,join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const one=(s,a,b)=>{
 if(s.split(a).length!==2)throw Error('Voltèra interfaccia: '+a.slice(0,125));
 return s.replace(a,b);
};
const rename=s=>s.replace(/Città Fulmine/g,'Voltèra');
const svg=s=>s.replace(/strokeWidth/g,'stroke-width').replace(/strokeLinecap/g,'stroke-linecap').replace(/strokeLinejoin/g,'stroke-linejoin');
export function patchHTML(src,homeIcon){
 if(!src.includes('data-stage="eclissi-officine"')||!src.includes('./dialoghi/scene.js'))throw Error('Serve il collaudo Fulmine con dialoghi');
 src=rename(src);
 src=one(src,'<main id="app"','<main id="app" data-voltera');
 src=one(src,'</head>','<link rel="stylesheet" href="./dialoghi/strada-voltera.css"></head>');
 src=src.replace(/<button type="button" id="apri-home"[^>]*>[^<]+<\/button>/, '<button type="button" id="apri-home" aria-label="Torna alla mappa">'+homeIcon+'</button>');
 if(!src.includes('id="apri-home" aria-label="Torna alla mappa"'))throw Error('Manca il comando di ritorno');
 src=src.replace(/<p class="registro-legenda">[^<]+<\/p>/,'<p class="registro-legenda">Tocca un ritratto per parlare.</p>');
 return src;
}
export function patchCity(src){
 return one(rename(src),"dialoghi?.deny(id,()=>{scegli(id);apriInternoDialoghi(id);})","dialoghi?.deny(id)");
}
export function patchDialog(src,icon){
 src=rename(src).replace("Ren · Abitante di Fulmine","Ren · Abitante di Voltèra");
 src=one(src,"i,actions=[],close='Chiudi',onClose","i,actions=[],close='Chiudi',onClose,rows=[],tool=false");
 src=one(src,"d.id='fulmine-vignetta';","d.id='fulmine-vignetta';if(tool)d.dataset.strumento='';");
 src=one(src,"data.append(node('p','fd-capitolo',title),who,quote,controls);frame.append(portrait,data);d.append(frame);",`data.append(node('p','fd-capitolo',title),who,quote);
 if(rows.length){
  const wallet=node('dl','vt-risorse');
  for(const [label,value] of rows){const row=node('div','');row.append(node('dt','',label),node('dd','',value));wallet.append(row);}
  data.append(wallet);
 }
 data.append(controls);if(!tool)frame.append(portrait);frame.append(data);d.append(frame);`);
 const guardStart=src.indexOf('function deny(id,visit){'),guardEnd=src.indexOf('function enter(id,open){',guardStart);
 if(guardStart<0||guardEnd<0)throw Error('Manca il presidio degli edifici.');
 src=src.slice(0,guardStart)+`function deny(id){
 const p=lines[id],state=vt()?.snapshot();
 if(!p||after||state?.boss||state?.wins?.[p.i+1]?.stars>0||state?.restored?.includes(id))return false;
 talk(p.i);
 return true;
}
`+src.slice(guardEnd);
 src=one(src,"speak({name:guide,text:lines[id].guide,title:'Prima visita'","speak({name:id==='recupero'?roster[lines[id].i][0]:guide,i:id==='recupero'?lines[id].i:undefined,text:lines[id].guide,title:'Prima visita'");
 src=one(src," const opened=open();\n if(seen['room:'+id]"," const opened=open();\n if(id==='torre')return opened; // The ground-floor keeper opens with his own vignette.\n if(seen['room:'+id]");
 const duelStart=src.indexOf('function talk(i){');
 const duelEnd=src.indexOf('function deny(id){',duelStart);
 if(duelStart<0||duelEnd<0)throw Error('Manca il dialogo degli incontri.');
 src=src.slice(0,duelStart)+`const vt=()=>window.VolteraEconomia;
const fmt=n=>new Intl.NumberFormat('it-IT').format(n);
function talk(i){
 const p=cast[i];if(!p)return;
 speak({name:roster[i][0],text:after||vt()?.snapshot()?.boss?p.after:(p.door||p.ask),title:'',i,
  actions:[{label:'Sfida',run:()=>matchPreview(i)}]});
}
function matchPreview(i){
 const recorded=vt()?.snapshot()?.wins?.[i+1]?.stars||0;
 speak({name:roster[i][0],i,title:'Esito di prova',text:recorded?'Stelle ottenute: '+recorded+'/3. Scegli un esito senza giocare il duello.':'Scegli un esito per provare le ricompense, senza giocare il duello.',
 actions:[1,2,3].map(n=>({label:n===1?'1 stella':n+' stelle',secondary:n<3,run:()=>settlePreview(i,n)}))});
}
function settlePreview(i,stars){
 const res=vt()?.simulate(i+1,stars),r=res?.reward;
 const parts=[];
 if(r?.normal)parts.push('+'+r.normal+' Crediti normali');
 if(r?.fragment)parts.push('Frammento Fulmine '+r.fragment);
 if(r?.prisms)parts.push('+'+r.prisms+' Prismi');
 if(r?.card)parts.push('Carta Comune dal mazzo dello sfidante. Controlla la collezione.');
 speak({name:roster[i][0],i,title:'Risultato',text:parts.length?parts.join(' · '):res?.ok?'Nessun nuovo premio. Le ricompense già ricevute non si ripetono.':'Non ho potuto registrare l’esito.'});
}
function rush(id,quote,onConfirm){
 const label={centrale:'Centrale',shop:'Shop',hangar:'Officina',serrature:'Edificio delle serrature',recupero:'Stanza delle decisioni',torre:'Torre',arena:'Arena'}[id]||id;
 speak({name:label,title:'',tool:true,text:'Usa '+quote.cost+' '+(quote.cost===1?'Prisma':'Prismi')+' per completare subito il restauro.',
  actions:[{label:'Conferma',run:onConfirm}]});
}
`+src.slice(duelEnd);
 src=one(src,"bar.querySelector('[data-fd-phase]').textContent=next?'Dopo Soreno':'Prima di Soreno';","bar.dataset.fase=next?'dopo':'prima';");
 const settingsStart=src.indexOf('function settings(){'),settingsEnd=src.indexOf('function arrival(){',settingsStart);
 if(settingsStart<0||settingsEnd<0)throw Error('Mancano le opzioni narrative');
 src=src.slice(0,settingsStart)+`function dotazioni(){
 const r=vt()?.snapshot(), pools=window.CampagnaEconomia?.snapshots?.({official:true})||[];
 let kit={};try{kit=JSON.parse(localStorage.getItem('eclissi_fleet_collection_v2')||'{}')||{};}catch{}
 const f=pools.find(x=>x.element==='Fulmine');
 const rows=[
  ['Crediti normali',fmt(r?.normal??0)+' / '+fmt(r?.normalCapacity??20000)],
  ['Prismi',fmt(r?.prisms??0)],
  ['Materiali da costruzione',fmt(kit.buildingMaterials??0)],
  ['Minerale',fmt(kit.minerals??0)],
  ...pools.flatMap(p=>[
   ['Crediti '+p.element,fmt(p.marketCredits||0)+' / '+fmt(p.marketCapacity||0)],
   ['Energia '+p.element,fmt(p.element==='Fulmine'?(r?.energy??p.energy??0):(p.energy||0))+' / '+fmt(p.capacity||0)]
  ])
 ];
 if(!f)rows.push(['Crediti Fulmine','0'],['Energia Fulmine',fmt(r?.energy??0)]);
 speak({name:'Dotazioni',title:'Risorse',text:'',tool:true,rows});
}
function settings(){
 speak({name:'Voltèra',title:'',text:'',tool:true,actions:[
  {label:'Dotazioni',run:dotazioni},
  {label:'Incontri',run:()=>city.querySelector('#registro-sfidanti')?.showModal(),secondary:true},
  {label:'Prima di Soreno',run:()=>phase(false),secondary:!after},
  {label:'Dopo Soreno',run:()=>phase(true),secondary:after},
  {label:'Esito di Soreno',secondary:true,run:()=>{
    const r=vt()?.simulate('boss',3);
    if(r?.ok){if(after)speak({name:'Soreno Nerqavol',title:'Esito di prova',text:'La simulazione ha sbloccato il restauro dell’Arena.',tool:true});else phase(true);}
    else speak({name:'Soreno Nerqavol',title:'Esito di prova',text:'Prima registra una vittoria per ogni sfidante.',tool:true});
  }},
  {label:'Tempo di prova',secondary:true,run:()=>speak({name:'Tempo di prova',title:'',text:'Fai trascorrere il tempo del gioco per collaudare restauri e produzione. Non spendi risorse.',tool:true,actions:[30,60,180,360,720].map(m=>({label:m>=60?'+'+(m/60)+' h':'+30 min',run:()=>vt()?.advance(m)}))})},
  {label:'Rivedi introduzioni',secondary:true,run:()=>{seen=fresh();try{localStorage.removeItem(key);}catch{}if(!after)arrival();}},
 ]});
}
`+src.slice(settingsEnd);
 const a=src.indexOf(" const switcher=action('',settings)"),b=src.indexOf(' requestAnimationFrame(arrival);',a);
 if(a<0||b<0)throw Error('Manca il comando di fase');
 src=src.slice(0,a)+` const switcher=action('',settings);switcher.innerHTML=${JSON.stringify(icon)};
 switcher.setAttribute('aria-haspopup','dialog');switcher.setAttribute('aria-label','Opzioni di prova');
 bar.append(switcher);city.append(bar);
 if(vt()?.snapshot()?.boss){after=true;phase(true);}
`+src.slice(b);
 return one(src,'{mount,deny,talk,enter,art,after:()=>after}','{mount,deny,talk,enter,art,rush,after:()=>after}');
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const pack=resolve(process.argv[2]||'.');
 if(!/stag|collaud/i.test(basename(pack)))throw Error('Solo pacchetto di collaudo');
 const shell=await readFile(resolve('src/overhaul/ApprovedVillageHome.jsx'),'utf8');
 const marks=await readFile(resolve('src/overhaul/HomePilotMark.jsx'),'utf8');
 const home=svg(shell.match(/<svg width="29" height="29"[^]*?<\/svg>/)?.[0]||'');
 const gear=marks.match(/<g transform="translate\(355 27\)"[^]*?<\/g>/)?.[0]||'';
 if(!home||!gear)throw Error('Mancano le icone ufficiali');
 const icons='<svg aria-hidden="true" viewBox="-17 -15 34 30">'+svg(gear.replace(/transform="translate\(355 27\)"\s*/,'').replace(/filter="url\(#filo-shadow\)"\s*/,'').replaceAll('url(#filo-metal)','#eaca92'))+'</svg>';
 const paths={html:join(pack,'fulmine/index.html'),city:join(pack,'fulmine/prova.js'),dialog:join(pack,'fulmine/dialoghi/scene.js')};
 const [h,c,d]=await Promise.all(Object.values(paths).map(p=>readFile(p,'utf8')));
 await Promise.all([
  writeFile(paths.html,patchHTML(h,home)), writeFile(paths.city,patchCity(c)),
  writeFile(paths.dialog,patchDialog(d,icons)),
  copyFile(new URL('./strada.css',import.meta.url),join(pack,'fulmine/dialoghi/strada-voltera.css'))
 ]);
}
