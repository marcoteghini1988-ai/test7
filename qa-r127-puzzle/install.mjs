import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs';
import {resolve,join,dirname,basename} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(process.argv[2]||'dist-staging'),src=dirname(fileURLToPath(import.meta.url));
if(!/stag|collaud/i.test(basename(root)))throw Error('Solo collaudo');
const appPath=join(root,'assets','index-4C3M3Nce.js'),htmlPath=join(root,'index.html');
let s=readFileSync(appPath,'utf8'), h=readFileSync(htmlPath,'utf8');
const replace=(a,b)=>{if(s.includes(b))return;if(s.split(a).length!==2)throw Error('Anchor R127 assente/multiplo: '+a.slice(0,100));s=s.replace(a,b)};
const oldRingline='m.jsxs("div",{className:"inv53-ringline",role:"status",children:[e.ringAssembled?"Anello assemblato":e.ringFound?"Anello trovato":"Anello da trovare",m.jsxs("span",{children:[e.gems.filter(E=>E.clue).length," indizi"]})]})';
const newHint='m.jsxs("div",{className:"inv53-ringline r127-puzzle-compartment-hint",role:"status",children:["Ricomponi il mosaico",m.jsxs("span",{children:[e.gems.filter(E=>E.clue).length,"/10 indizi"]})]})';
// Gem artwork shared with the actual door sockets, not the full reward scene (and not special fourth-lock fragments).
const gems={
 fulmine:'campagna/anello-cripta/fulmine.webp',luce:'campagna/anello-cripta/luce.webp',
 acqua:'campagna/loggia/arte/altare.webp',ombra:'campagna/castello/arte/reperto.webp',
 metallo:'campagna/terminale-metallo/arte/contenitore-aperto.webp',ghiaccio:'campagna/ghiaccio-interni/landmark/arte/gemma.webp',
 vento:'campagna/vento-interni/arte/gemma.webp',fuoco:'campagna/braciere/arte/reperto.webp',
 gravita:'campagna/pendolo-due-cieli/arte/reperto.webp',terra:'campagna/terra-interiors/art/gemma-terra.webp'
};
for(const [id,path] of Object.entries(gems))replace('gem:"'+path+'"','gem:"r127-gems/'+id+'.webp"');
replace(oldRingline,newHint);
replace('return{...f,got:A,clue:g,clueText:', 'return{...f,got:A,clue:g,inserted:a.version===1&&Array.isArray(a.door?.gems)&&a.door.gems.includes(f.id),clueText:');
replace('"data-used":!!E.used,"aria-label":(v==="gem"?"Gemma ":"Frammento speciale ")+E.name+" · "+(E.used?"Utilizzato":E.got?"Raccolto":"Non raccolto")', '"data-used":!!E.used,"data-inserted":v==="gem"&&E.inserted,"aria-label":(v==="gem"?"Gemma ":"Frammento speciale ")+E.name+" · "+(v==="gem"&&E.inserted?"Inserita nella porta":E.used?"Utilizzato":E.got?"Raccolto":"Non raccolto")');
replace('v==="gem"&&E.clue&&m.jsx("span",{className:"inv53-clue","aria-label":"Indizio raccolto",children:"✦"})', 'v==="gem"&&E.clue&&m.jsx("span",{className:"inv53-clue","aria-label":"Indizio raccolto",children:"✦"}),v==="gem"&&E.inserted&&m.jsx("span",{className:"inv53-used","aria-label":"Inserita nella porta",children:"✓"})');
replace('p.used?"Frammento utilizzato":p.got?"Raccolto":"Non ancora raccolto"', 'a.type==="gem"&&p.inserted?"Inserita nella porta":p.used?"Frammento utilizzato":p.got?"Raccolto":"Non ancora raccolto"');
replace('children:"Indizio sull’anello"', 'children:"Indizio della Cripta"');
replace('p.clueText||"Indizio raccolto. Testo da definire; non è ancora disponibile una sequenza."', '"Frammento raccolto. Ricomponi il mosaico nello scomparto Indizi della Cripta."');
replace('E.clueText||"Indizio sull’anello raccolto."', '"Frammento del mosaico della Cripta raccolto."');
replace('+(T.ringFound?1:0),x=()=>{A||(l(null)', ',x=()=>{A||(l(null)');
const css='<link rel="stylesheet" data-r127-clue-puzzle href="./campagna/anello-cripta/puzzle-inventario.css">';
const js='<script defer data-r127-clue-puzzle src="./campagna/anello-cripta/puzzle-inventario.js"></script>';
if(!h.includes(css)){if(h.split('</head>').length!==2)throw Error('HTML head');h=h.replace('</head>',css+'\n</head>')}
if(!h.includes(js)){if(h.split('</body>').length!==2)throw Error('HTML body');h=h.replace('</body>',js+'\n</body>')}
writeFileSync(appPath,s);writeFileSync(htmlPath,h);
const dest=join(root,'campagna','anello-cripta');mkdirSync(dest,{recursive:true});
for(const f of ['puzzle-inventario.js','puzzle-inventario.css'])copyFileSync(join(src,f),join(dest,f));
console.log('R127: mosaico fisico da Indizi, immagini esistenti, stato canonico e porta (nessuna logica di premio o nuova chiave di memoria).');
