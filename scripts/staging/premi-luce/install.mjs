import {readFile,writeFile,copyFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo nel gioco di collaudo.');
const root=resolve(process.argv[2]||'.'),src=join(root,'src','overhaul');
const file=join(src,'CampagnaCollaudo.jsx'),routes=join(root,'src','cityCampaignRoutes.js');
const one=(source,from,to)=>{
 if(source.split(from).length!==2)throw Error('Premi Luce: aggancio sorgente non univoco: '+from);
 return source.replace(from,()=>to);
};
let [s,r]=await Promise.all([readFile(file,'utf8'),readFile(routes,'utf8')]);
s="import {bindLuceRoomPrizes} from './stagedLucePrismBridge.js';\n"+one(s,'bindFulmineRoomPrizes(node,id);','bindFulmineRoomPrizes(node,id);bindLuceRoomPrizes(node,id);');
r=one(r,' const bossDefeated=max===11||exactWin(10);',` const starsByOpponent=city==='luce'?Object.fromEntries(route.encounters.map(({sector,opponent})=>{
  const earned=stars?.['P'+planet+'_L'+sector];
  return [opponent,Array.isArray(earned)?earned.slice(0,3).filter(mark=>mark===true).length:0];
 })):undefined;
 const bossDefeated=max===11||exactWin(10);`);
r=one(r,'bossDefeated};\n}',"bossDefeated,...(starsByOpponent?{stars:starsByOpponent}:{})};\n}");
await Promise.all([writeFile(file,s),writeFile(routes,r),copyFile(new URL('./core.mjs',import.meta.url),join(src,'stagedLucePrismCore.mjs')),copyFile(new URL('./bridge.js',import.meta.url),join(src,'stagedLucePrismBridge.js'))]);
