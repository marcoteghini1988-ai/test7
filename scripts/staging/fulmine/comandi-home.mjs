import {readFile, writeFile} from 'node:fs/promises';
import {resolve, join, basename} from 'node:path';

const kit = {
 home: '.f1-room .f1-return,.fc-room .fc-return,.tf-room .tf-exit,.fa-room .fa-exit',
 left: '.f1-room .f1-nav-sin,.fc-room .fc-way-0',
 right: '.f1-room .f1-nav-des,.fc-room .fc-way-1',
 jade: '.f1-room button.jade-key,.fc-room button.fc-command,.tf-room button.tf-way,.tf-room button.tf-listen,.tf-room button.tf-zoom,.fa-room button.jade-key'
};
const scope = s => s.split(',').map(p => ':root '+p).join(',');
const extract = (css, prefix) => {
 const line = css.split('\n').findIndex(line => line.startsWith(prefix));
 if(line < 0) throw new Error('Stile ufficiale assente: '+prefix);
 return css.split('\n').slice(line).join('\n').match(/\{([^}]+)\}/)[1].trim();
};
function exact(source, match) {
 const result=source.match(match);
 if(!result)throw new Error('Icona ufficiale Home assente');
 return result[0];
}
function svg(source) {
 return source.replace(/strokeWidth/g,'stroke-width').replace(/strokeLinecap/g,'stroke-linecap')
  .replace(/strokeLinejoin/g,'stroke-linejoin').replace(/\s+transform=\{[^}]+\}/,'');
}
const stage=resolve(process.argv[2]||'.');
if(!/stag|collaud/i.test(basename(stage)))throw new Error('Comandi Home: ammessi solo nella copia di collaudo.');
const files=await Promise.all(['ArenaRoom.css','Hangar.css','ApprovedVillageHome.jsx','VillagePanels.jsx'].map(n=>readFile(resolve('src/overhaul',n),'utf8')));
const [arena,hangar,homeComponent,hangarComponent]=files;
const homeIcon=svg(exact(homeComponent,/<svg width="29" height="29"[^]*?<\/svg>/));
const arrow=svg(exact(hangarComponent,/<svg aria-hidden="true" width="16" height="24"[^]*?<\/svg>/));
const jade=extract(arena,':is(.arena-room,.arena-shortcut) button.jade-key,');
const press=extract(arena,':is(.arena-room,.arena-shortcut) button.jade-key:not(:disabled):active');
const exit=extract(hangar,'.approved-village-panel:has(.machine-bay)>.approved-village-panel-head button{');
const arr=extract(hangar,'.machine-bay button.bay-arrow{');
const arrowSel=kit.left+','+kit.right;
const css=`/* Grafiche originali di Arena e Hangar della Home. */
${scope(kit.jade)}{${jade};margin:0;box-sizing:border-box;cursor:pointer}
${scope(kit.jade.split(',').map(x=>x+':not(:disabled):active').join(','))}{${press}}
:root .fa-room button.jade-key[aria-pressed=true]{border-color:#ffdc95;box-shadow:inset 0 0 0 1px #ffefb99e,0 4px 0 #664820,0 6px 5px #0009}
:root .tf-room button.tf-listen,:root .tf-room button.tf-zoom{padding:0;min-width:46px;min-height:46px;border-radius:50%}
:root .tf-room button.tf-listen{top:auto;bottom:max(.8rem,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%)}
:root .tf-room button.tf-listen:active{transform:translate(-50%,4px)}
:root .tf-room .tf-speech{bottom:max(4.5rem,calc(env(safe-area-inset-bottom) + 3.75rem))}
${scope(kit.home)}{${exit};top:max(8px,env(safe-area-inset-top));left:max(9px,env(safe-area-inset-left));bottom:auto;box-sizing:border-box;filter:none;touch-action:manipulation}
${scope(kit.home.split(',').map(x=>x+' svg').join(','))}{width:29px;height:29px;border:0;filter:none;pointer-events:none}
${scope(arrowSel)}{${arr}}
${scope(arrowSel.split(',').map(x=>x+' svg').join(','))}{${extract(hangar,'.machine-bay .bay-arrow svg{')}}
${scope(kit.left.split(',').map(x=>x+' svg').join(','))}{transform:scaleX(-1)}
${scope(arrowSel.split(',').map(x=>x+':active svg').join(','))}{${extract(hangar,'.machine-bay .bay-arrow:active svg{')}}
${scope(arrowSel.split(',').map(x=>x+':focus-visible').join(','))}{${extract(hangar,'.machine-bay .bay-arrow:focus-visible{')}}
`;
const opts=JSON.stringify([[kit.home,homeIcon],[arrowSel,arrow]]);
const ui=`(()=>{const skins=${opts};
function apply(root){for(const [query,svg] of skins){
 for(const el of root.querySelectorAll(query))if(el.dataset.comandoHome!=='1'){
   el.dataset.comandoHome='1';el.innerHTML=svg;
 }
}}
apply(document);
new MutationObserver((changes)=>{for(const change of changes)for(const e of change.addedNodes)if(e instanceof HTMLDialogElement)apply(e);})
.observe(document.body,{childList:true});
})();\n`;
const town=join(stage,'fulmine');
const htmlPath=join(town,'index.html');
const html=await readFile(htmlPath,'utf8');
const workshopPath=join(stage,'collaudo/officine/index.html');
const workshop=await readFile(workshopPath,'utf8');
const workshopArrow=/<button id="exit"[^>]*><svg[^]*?<\/svg><\/button>/;
if(!workshopArrow.test(workshop))throw new Error('Officina collaudo: uscita originale non trovata.');
if(!html.includes('data-stage="eclissi-officine"')||html.includes('comandi-home.css'))throw new Error('Fulmine: copia non valida o comandi Home già applicati.');
await Promise.all([
 writeFile(workshopPath,workshop.replace(workshopArrow,original=>original.replace(/<svg[^]*?<\/svg>/,homeIcon))),
 writeFile(join(town,'comandi-home.css'),css),
 writeFile(join(town,'comandi-home.js'),ui),
 writeFile(htmlPath,html.replace('</head>','<link rel="stylesheet" href="./comandi-home.css"></head>')
  .replace('</body>','<script defer src="./comandi-home.js"></script></body>'))
]);
console.log('Fulmine collaudo: comandi riusati dall’Arena e dall’Hangar ufficiali della Home.');
