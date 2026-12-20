import {readFile,mkdir,copyFile,writeFile} from 'node:fs/promises';
import {basename,join,resolve} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {buildArenaEncounter} from './compila-incontro.mjs';
const fileNames=['index.html','prova.js','suono.js'];
const one=(source,from,to)=>{
 if(source.split(from).length!==2)throw Error('Arena di Fulmine: aggancio mancante o duplicato '+from.slice(0,100));
 return source.replace(from,to);
};
export function compileOrbit(jsx,bowl){
 const a=jsx.indexOf('const wrap='),b=jsx.indexOf('export default function ArenaOrbit(');
 if(a<0||b<=a||!bowl.includes('export function arenaBowl('))throw Error('Sorgente ArenaOrbit ufficiale non riconosciuto');
 // Exact Home projection; Fulmine swaps the raster atlas and omits the
 // procedural Home light and crest embellishments in favour of authored art.
 const source=jsx.slice(a,b).replace(/function entrance\(image\)\{[\s\S]*?\n\}\n\n(?=function renderer)/,'')
  .replace('const gates=images.map(entrance);','const gates=images;')
  .replace('const sourceX=300+','const sourceX=gate.width/2+')
  .replace(/ for\(const id of modes\)\{[\s\S]*?\n \}\n const project/,'\n const project');
 const geometry=bowl.replace(/function lights\(truss\)\{[\s\S]*?\n\}\n\n(?=export function arenaBowl)/,'')
  .replace('const lamps=lights(truss);','const lamps=truss;').replaceAll('surface(','bowlSurface(');
 return geometry+'\n'+source+`
export async function nativeOrbit(canvas,base){
 const pull=async file=>{const im=new Image();im.src=new URL(file,base).href;await im.decode();return im;};
 const [seats,edge,rail,floor,...gates]=await Promise.all(
  ['gradinate.webp','anello.webp','traliccio.webp','pista.webp','arena-boss.webp','arena-interceptors.webp','arena-bastions.webp','arena-aerie.webp'].map(pull)
 );
 return renderer(canvas,[seats,edge,rail,null,null],floor,['boss','facile','media','difficile'],{},gates);
}
`;
}
const cityEntry="buttons.push({kind:'enter',fire:()=>";
const opening=`const arenaRipristinoKey='eclissi-fulmine-arena-restored-v1';
function conservaArenaRipristinata(){
 if(window.__eclissiStageStorage!==true||ponte?.active!==true||stato.boss!==true||!stato.riparati.has('arena'))return;
 try{localStorage.setItem(arenaRipristinoKey,'1');}catch{}
}
function caricaArenaRipristinata(){
 if(window.__eclissiStageStorage!==true||ponte?.active!==true||stato.boss!==true)return;
 try{if(localStorage.getItem(arenaRipristinoKey)==='1')stato.riparati.add('arena');}catch{}
}
function entraArenaFulmine(){
 const progress=()=>({
  crossCity:ponte?.active===true,
  tryout:window.__eclissiStageStorage===true,
  won:stato.wins.size,
  bossDefeated:stato.boss===true,
  restored:stato.riparati.has('arena'),
  bossAvailable:R.arenaAperta(stato)&&ponte?.available('boss')===true,
  tryBoss:ponte?.available('boss')===true,
  available:[9,3,1].filter(id=>ponte?.available(id)===true)
 });
 return window.FulmineArena.open({progress,challenge:id=>ponte?.challenge(id),trial:id=>parent.postMessage({type:'campagna2040:prova-arena-fulmine',opponent:id},location.origin),onClose:()=>{scegli('arena');jade.focus();}});
}
`;
export function integrate(html,source,sound){
 if(!html.includes('data-stage="eclissi-officine"'))throw Error('Solo nel gioco di collaudo Fulmine');
 html=one(one(html,'</head>','<link rel="stylesheet" href="./arena/scene.css"></head>'),'</body>',
  '<script defer src="./arena/scene.js"></script></body>');
 source=one(source,'function entraMercato(){',opening+'function entraMercato(){');
 source=one(source,"(sel==='arena'&&!locked)","(sel==='arena'&&(!locked||window.__eclissiStageStorage===true))");
 source=one(source,cityEntry,cityEntry+"sel==='arena'?entraArenaFulmine():");
 const current='  stato.boss=snapshot.bossDefeated;';
 if(source.includes("if(!done&&(stato.boss||officinaStage?.staged)){"))
  source=one(source,"if(!done&&(stato.boss||officinaStage?.staged)){","if(!done&&(stato.boss||(sel!=='arena'&&officinaStage?.staged))){");
 source=one(source,"render();suonaEdificio(id,true);jade.focus();","if(id==='arena')conservaArenaRipristinata();render();suonaEdificio(id,true);jade.focus();");
 source=one(source,current,current+"\n  caricaArenaRipristinata();\n  app.dispatchEvent(new Event('fulmine:arena-progress'));");
 // An independent scene must not restart the town layer under the battle.
 const audible="app.dataset.presente!=='false'&&!document.hidden&&app.dataset.scena!=='home'";
 sound=one(sound,audible,"app.dataset.arenaInterno!=='aperto'&&"+audible);
 return {html,source,sound};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const pack=resolve(process.argv[2]||'.');if(!/stag|collaud/i.test(basename(pack)))throw Error('Solo staging');
 const town=join(pack,'fulmine'), room=join(town,'arena');
 const next=integrate(...await Promise.all(fileNames.map(name=>readFile(join(town,name),'utf8'))));
 await mkdir(room,{recursive:true});
 for(const name of ['scene.js','scene.css'])await copyFile(new URL('./'+name,import.meta.url),join(room,name));
 const home=resolve(process.argv[3]||'.','src/overhaul');
 const [jsx,bowl]=await Promise.all(['ArenaOrbit.jsx','arenaBowl.js'].map(name=>readFile(join(home,name),'utf8')));
 await writeFile(join(room,'orbit.js'),compileOrbit(jsx,bowl));
 for(const name of ['gradinate.webp','anello.webp','traliccio.webp','pista.webp','cielo.webp','volta.webp','arena-boss.webp','arena-interceptors.webp','arena-bastions.webp','arena-aerie.webp'])
  await copyFile(new URL('./arte/'+name,import.meta.url),join(room,name));
 const assets=resolve(process.argv[3]||'.','public/world2475/assets');
 await Promise.all([
  copyFile(new URL('./arte/soreno.webp',import.meta.url),join(room,'soreno.webp')),
  copyFile(join(assets,'character-art-compact/boss-character-1.glb'),join(room,'soreno.glb')),
  copyFile(join(assets,'voltillery-2475/N00-Leggendaria.glb'),join(room,'voltillery.glb')),
  buildArenaEncounter(fileURLToPath(new URL('./encounter3d.src.js',import.meta.url)),join(room,'encounter3d.js'))
 ]);
 await Promise.all(fileNames.map((name,i)=>writeFile(join(town,name),[next.html,next.source,next.sound][i])));
 console.log('Fulmine stage: Arena di Voltillery con proiezione ArenaOrbit, boss canonico e tre ingressi dopo il restauro. Nessuna nuova ricompensa.');
}
