import {readFile, writeFile, copyFile, mkdir} from 'node:fs/promises';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const here=dirname(fileURLToPath(import.meta.url));
const one=(source,from,to)=>{
 if(source.split(from).length!==2)throw new Error('Aggancio centrale assente o ambiguo: '+from.slice(0,125));
 return source.replace(from,to);
};
export async function install(root){
 const city=join(root,'campagna'), read=p=>readFile(join(city,p),'utf8'), write=(p,s)=>writeFile(join(city,p),s);
 let e=await read('economia.js');
 if(!e.includes('const centralTracks = true;')){
 const replacements=[
  ["const isLuce=label==='Luce';","const isLuce=label==='Luce';\n  const centralTracks = true;"],
  ['if(!isLuce)return LEVELS[s.level];','if(!centralTracks)return LEVELS[s.level];'],
  ['if(!isLuce||!Object.hasOwn(luceCosts,id))','if(!centralTracks||!Object.hasOwn(luceCosts,id))'],
  ["const lucePlant=isLuce?Object.freeze({","const plantDeposits=centralTracks?Object.freeze({"],
  ['(isLuce?saved.level<=4:!!LEVELS[saved.level])','(centralTracks?saved.level<=4:!!LEVELS[saved.level])'],
  ['if(isLuce)return settleLuce','if(centralTracks)return settleLuce'],
  ['credits:isLuce?m.credits:STAGE_FUNDS,energy:isLuce?Math.floor(s.energy):STAGE_FUNDS+(safeInt(s.stageTreasureEnergy)?s.stageTreasureEnergy:0)','credits:m.credits,energy:Math.floor(s.energy)'],
  ['...rates,unlimited:!isLuce,','...rates,unlimited:false,'],
  ['...(isLuce?{luceEnergyLevel:1}:{})','...(centralTracks?{luceEnergyLevel:1}:{})'],
  ["if(isLuce)return luceQuote('crediti',s);","if(centralTracks)return luceQuote('crediti',s);"],
  ["if(isLuce)return luceStart(accepted?.id??'crediti',accepted);","if(centralTracks)return luceStart(accepted?.id??'crediti',accepted);"],
  ['const rates=LEVELS[read().level];set(Math.min(rates.creditCapacity,get()+amount));','const rates=ratesFor(read());set(Math.min(rates.creditCapacity,get()+amount));'],
  ['{status,lucePlant,crypt:','{status,plantDeposits,lucePlant:isLuce?plantDeposits:undefined,crypt:'],
  ['maxLevel:LEVELS.length-1','maxLevel:centralPlantRules.capacities.length']
 ];
 for(const [a,b] of replacements){
  if(a==="if(!isLuce||!Object.hasOwn(luceCosts,id))"){
   if(e.split(a).length!==3)throw new Error('Quote attese: inizio e accelera');
   e=e.replaceAll(a,b);
  }else e=one(e,a,b);
 }
 await write('economia.js',e);
 }
 let territory=await read('territorio.js');
 if(!territory.includes('const centraleADueDepositi=')){
  territory=one(territory,"const luceCentral=central&&slug==='luce',scelte=","const centraleADueDepositi=central&&!!eco.plantDeposits;\n     const luceCentral=central&&(slug==='luce'||centraleADueDepositi),scelte=");
  territory=one(territory,"if(central&&done&&slug!=='luce'&&resource.nextUpgrade!==null)","if(central&&done&&!luceCentral&&resource.nextUpgrade!==null)");
  territory=one(territory,'Object.values(eco.lucePlant?.snapshot()?.deposits??{})','Object.values(eco.plantDeposits?.snapshot()?.deposits??{})');
  territory=one(territory,"if(open&&(!luceCentral||done))buttons.push({kind:arena||scelte","if(open&&(!luceCentral||done))buttons.push({kind:luceCentral||arena||scelte");
  territory=one(territory,'level:central&&!luceCentral?resource.level:null,busy:','level:central&&!luceCentral?resource.level:null,centralStyle:centraleADueDepositi,busy:');
  await write('territorio.js',territory);
 }
 let buildings=await read('edifici.js');
 if(!buildings.includes('centralStyle=false')){
  buildings=one(buildings,'busy=false,depositAllAtMax=false})','busy=false,depositAllAtMax=false,centralStyle=false})');
  buildings=one(buildings,'const luceBuilding=city==="luce"&&id==="production";','const luceBuilding=(centralStyle||city==="luce")&&id==="production";');
  await write('edifici.js',buildings);
 }
 let html=await read('territorio.html');
 if(!html.includes('centrali/depositi-territori.js')){
  html=one(html,'</head>','<link rel="stylesheet" href="./centrali/depositi-territori.css">\n</head>');
  html=one(html,'</body>','<script defer src="./centrali/depositi-territori.js"></script>\n</body>');
  await write('territorio.html',html);
 }
 let generic=await read('centrali/scene.js');
 if(!generic.includes('CentraleDepositiTerritori?.open')){
  const marker=" if(!supported.has(slug)||!eco?.crypt?.balance";
  generic=one(generic,marker," if(slug!=='luce'&&eco?.plantDeposits&&window.CentraleDepositiTerritori?.open)return window.CentraleDepositiTerritori.open({slug,element,title,description,eco,onClose,onUpdate,payment:stagePaymentSteps});\n"+marker);
  await write('centrali/scene.js',generic);
 }
 await mkdir(join(city,'centrali'),{recursive:true});
 for(const name of ['depositi-territori.js','depositi-territori.css'])await copyFile(join(here,name),join(city,'centrali',name));
 await mkdir(join(city,'centrali','arte'),{recursive:true});
 for(const name of ['acqua-crediti.webp','acqua-energia.webp','acqua-crediti-verticale.webp','acqua-energia-verticale.webp','acqua-flusso.webp'])await copyFile(join(here,'arte',name),join(city,'centrali','arte',name));
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 if(!process.argv[2])throw new Error('Uso: install.mjs <dist-stage>');
 await install(resolve(process.argv[2]));
}
