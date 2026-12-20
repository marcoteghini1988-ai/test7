import {readFile,mkdir,copyFile,writeFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const src=n=>fileURLToPath(new URL(n,import.meta.url));
const part=await readFile(src('./economy.part.js'),'utf8');
function one(s,a,b){
 if(s.split(a).length!==2)throw Error('Tre Lampade: aggancio non univoco: '+a.slice(0,145));
 return s.replace(a,()=>b);
}
export function economy(raw){
 const cut=raw.indexOf(' function create(element,options={})');
 if(cut<0||!raw.includes('const creditFillMs=96'))throw Error('Serve economia stage, dopo le 96 ore.');
 const pre=raw.slice(0,cut);let s=raw.slice(cut);
 s=one(s,'  function read(){',part+'\n  function read(){');
 s=one(s,'safeInt(saved.level)&&LEVELS[saved.level]','safeInt(saved.level)&&(isLuce?saved.level<=4:!!LEVELS[saved.level])');
 s=one(s,'   const rates=LEVELS[record.level], current=','   if(isLuce)return settleLuce(record,Math.max(record.last,clock()));\n   const rates=LEVELS[record.level], current=');
 s=s.replaceAll('LEVELS[s.level].creditCapacity','ratesFor(s).creditCapacity')
   .replaceAll('rates=LEVELS[s.level]','rates=ratesFor(s)');
 s=one(s,"  function activate(){const s=read();if(s.level)return result(false,'owned');return write({...s,level:1})",
         "  function activate(){const s=read();if(s.level)return result(false,'owned');return write({...s,level:1,...(isLuce?{luceEnergyLevel:1}:{})})");
 s=one(s,'  function quoteUpgrade(s=read()){','  function quoteUpgrade(s=read()){\n   if(isLuce)return luceQuote(\'crediti\',s);');
 s=one(s,'  function upgrade(accepted){','  function upgrade(accepted){\n   if(isLuce)return luceStart(accepted?.id??\'crediti\',accepted);');
 s=one(s,'return Object.freeze({status,crypt:','return Object.freeze({status,lucePlant,crypt:');
 s=one(s,"credits:STAGE_FUNDS,energy:STAGE_FUNDS+(safeInt(s.stageTreasureEnergy)?s.stageTreasureEnergy:0)", "credits:isLuce?m.credits:STAGE_FUNDS,energy:isLuce?Math.floor(s.energy):STAGE_FUNDS+(safeInt(s.stageTreasureEnergy)?s.stageTreasureEnergy:0)");
 s=one(s,'...rates,unlimited:true,','...rates,unlimited:!isLuce,');
 return pre+s;
}
export function scene(s){
 const a=' if(!supported.has(slug)||!eco?.crypt?.balance'; 
 return one(s,a,
  ' if(slug===\'luce\'&&eco?.lucePlant&&window.CentraleTreLampade?.open)return window.CentraleTreLampade.open({slug,element,title,description,eco,onClose,onUpdate,payment:stagePaymentSteps});\n'+a);
}
export function city(s){
 s=one(s,'if(central&&done&&resource.nextUpgrade!==null){','if(central&&done&&slug!==\'luce\'&&resource.nextUpgrade!==null){');
 s=one(s,"'livello '+resource.level+' di 3'","'livello '+resource.level+' di '+(slug==='luce'?4:3)");
 // Keep Home-style exterior and route all upgrade choices through their actual deposit.
 s=one(s,'actions.append(progressioneCentrale(resource.level),box);','if(slug===\'luce\')actions.append(box);else actions.append(progressioneCentrale(resource.level),box);');
 return s;
}
export function html(s){
 return one(s,'<script defer src="./centrali/scene.js"></script>',
  '<script defer src="./centrali/scene.js"></script><link rel="stylesheet" href="./centrali/luce/luce.css"><script defer src="./centrali/luce/luce.js"></script>');
}
export async function integrate(pack){
 if(process.env.ECLISSI_STAGE_ONLY!=='1'||basename(pack)!=='dist-staging')throw Error('Solo nel gioco di collaudo.');
 const dest=join(pack,'campagna'), folder=join(dest,'centrali','luce');
 const patches=[['economia.js',economy],['territorio.js',city],['territorio.html',html],['centrali/scene.js',scene]];
 const outputs=await Promise.all(patches.map(async([n,fn])=>{const f=join(dest,n);return [f,fn(await readFile(f,'utf8'))];}));
 await mkdir(folder,{recursive:true});
 for(const n of ['luce.js','luce.css','crediti.webp','energia.webp','crediti-luce.webp','energia-luce.webp','operatori.webp'])await copyFile(src('./'+n),join(folder,n));
 await Promise.all(outputs.map(([p,s])=>writeFile(p,s)));
 console.log('Tre Lampade: depositi Luce separati, timer e portafogli nativi; solo collaudo.');
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url)await integrate(resolve(process.argv[2]||'.'));
