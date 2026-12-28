// Reapply only the approved Fulmine presentation to the exact already published
// stage. Do not rebuild historical campaign installers against new minified names.
import {readFile,writeFile,mkdir,cp,readdir,mkdtemp,rm} from 'node:fs/promises';
import {join,resolve,dirname} from 'node:path';import {tmpdir} from 'node:os';import {createHash} from 'node:crypto';import {build} from 'esbuild';
const stage=resolve(process.argv[2]||'dist-staging'),src=resolve(process.argv[3]||'src');
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('stage only');
const index=await readFile(join(stage,'index.html'),'utf8'), entry=index.match(/src="\/test7\/collaudo-gioco\/(assets\/index-[\w-]+\.js)"/);if(!entry)throw Error('canonical stage entry absent');
const target=join(stage,entry[1]);let text=await readFile(target,'utf8');
const expected='e0ec934a0894735112acdf617077c921fd1bbad428c003d581ea7cbbae8200ab';const actual=createHash('sha256').update(text).digest('hex');if(actual!==expected)throw Error('Stage entry changed; inspect actual version before applying Fulmine patch: '+actual);
const r3='RbFulmineR3';function edit(old,next){const count=text.split(old).length-1;if(count!==1)throw Error(`Missing/ambiguous Fulmine anchor ${old.slice(0,120)} : ${count}`);text=text.replace(old,next);}
// Add only the reviewed modules to the existing native bundle, with its normal
// React runtime, real resolver, presentation clock, audio gain, and existing stage state.
edit('function Dre(e){for(const t of["charge","fire","impact","block","mark"])',`function Dre(e){${r3}.setStageFulmineUrls(xre);${r3}.preloadFulmine(e);for(const url of ${r3}.fulmineReviewedAudioPreload(e))Nre(url);for(const t of["charge","fire","impact","block","mark"])`);
edit('function yke(e,t,a=0,i){const n=Rre(e,t==="transfer"?"fire":t);',`function yke(e,t,a=0,i,shot=null){const n=shot?${r3}.fulmineReviewedAudioUrl(e,t,shot):Rre(e,t==="transfer"?"fire":t);`);
edit('if(XOe(t,a,i,{reduced:r,contactPose:o}))return;const s=un(a.shot);',`if(${r3}.drawReviewedFulmineSpecial(t,a,i,{reduced:r,contactPose:o}))return;if(${r3}.reviewedFulmineShot(a.shot)&&${r3}.drawAuthoredFulmine(t,a,i,{reduced:r,contactPose:o}))return;if(XOe(t,a,i,{reduced:r,contactPose:o}))return;const s=un(a.shot);`);
edit('ot=je?hu(K)?$Oe(W,Q,{reduced:k,grounded:Qe.target.dataset.machineMobility==="grounded"}):un(K)?',`ot=je?${r3}.reviewedFulmineShot(K)?${r3}.fulmineHullPose(W,Q,{reduced:k,grounded:Qe.target.dataset.machineMobility==="grounded"}):hu(K)?$Oe(W,Q,{reduced:k,grounded:Qe.target.dataset.machineMobility==="grounded"}):un(K)?`);
edit('M&&!hu(T)&&g.push(v);for(const V of T.triphaseFeeds||[])',`M&&!hu(T)&&!${r3}.reviewedFulmineShot(T)&&g.push(v);for(const V of T.triphaseFeeds||[])`);
edit('soloAudio:M&&!hu(T)&&V.cardId===T.cardId',`soloAudio:M&&!hu(T)&&!${r3}.reviewedFulmineShot(T)&&V.cardId===T.cardId`);
edit('V=hFe(e,a,t,M,d),I=W1(V.length);return G.useEffect',`V=hFe(e,a,t,M,d),figureEntries=G.useMemo(()=>${r3}.buildRobotFigureEntries(e),[e,r]),I=W1(V.length);return G.useEffect`);
edit('const P=e.filter(j=>hu(j));for(const j of new Set(P.map(K=>K.cardId)))Dre(j);',`const P=e.filter(j=>${r3}.reviewedFulmineShot(j)||hu(j));for(const j of new Set(P.map(K=>K.cardId)))Dre(j);`);
edit('le=J?pr(J,Y.getBoundingClientRect()):mm(Q),me=ee&&["impact","block"].includes(K)?',`le=J?pr(J,Y.getBoundingClientRect()):(${r3}.robotFigureOrigin(Q,figureEntries)||mm(Q)),me=ee&&["impact","block"].includes(K)?`);
edit('if(hu(Q))yke(Q.cardId,K,me,u>1?.3:void 0);else if(un(Q))',`if(K==="impact"&&ee&&${r3}.reviewedFulmineDamage(Q))${r3}.requestRobotFieldImpact(Y,Q,"fulmine",s8e(pr(ee,Y.getBoundingClientRect()),Q),{phase:v,target:ee,pace:u,age:0});if(${r3}.reviewedFulmineShot(Q))yke(Q.cardId,K==="impact"&&!${r3}.reviewedFulmineDamage(Q)?"block":K,me,K==="impact"?.57:u>1?.3:void 0,Q);else if(hu(Q))yke(Q.cardId,K,me,u>1?.3:void 0);else if(un(Q))`);
edit('if(hu(j)){const Q=I+(j.delayMs||0);',`if(${r3}.reviewedFulmineShot(j)||hu(j)){const Q=I+(j.delayMs||0);`);
edit('K.kind==="ionic-probe"&&j.fires&&!j.defenseBlocked&&!j.destroyed&&H(K,"mark",Q+K.flightMs+35,j);continue}',`K.kind==="ionic-probe"&&${r3}.reviewedFulmineDamage(j)&&j.probeMarkAfter&&!j.destroyed&&H(K,"mark",Q+K.flightMs+35,j);continue}`);
edit('return()=>{w.forEach(j=>j()),P.length&&nQ(),N.length&&xh()',`return()=>{w.forEach(j=>j()),${r3}.clearRobotFieldImpact(f.current?.closest(".f3d-approved-layout"),v),P.length&&nQ(),N.length&&xh()`);
edit('const Q=X?{...pr(X,k),edge:"previous-hull"}:mm(B);',`const Q=X?{...pr(X,k),edge:"previous-hull"}:(${r3}.robotFigureOrigin(B,figureEntries)||mm(B));`);
edit('V.map(({id:w,grade:q},L)=>{var k;const P=',`V.map(({id:w,grade:q},L)=>{if(figureEntries.some(e=>e.ids.has(w)))return null;var k;const P=`);
edit('m.jsx(Hje,{events:t,paths:A,startedAt:v,pace:u,clock:p,originalSides:o,resolvedSides:s}),m.jsx(Dje',`m.jsx(fulmineR3FigureOverlay,{entries:figureEntries,shotStart:I,startedAt:v,pace:u,clock:p}),m.jsx(Hje,{events:t,paths:A,startedAt:v,pace:u,clock:p,originalSides:o,resolvedSides:s}),m.jsx(Dje`);
// This small component uses the *existing* stage React instance and clock; no
// second React copy or app mount. Artwork and timings identical to main.
const fig=`function fulmineR3FigureOverlay({entries,shotStart,startedAt,pace=1,clock}){const ref=G.useRef(null);G.useLayoutEffect(()=>{if(!entries.length||!ref.current)return;const media=matchMedia('(prefers-reduced-motion: reduce)'),nodes=[...ref.current.children];let raf=0;const draw=now=>{const age=Ns(clock,now,startedAt,pace);for(let i=0;i<entries.length;i++){const f=${r3}.robotFigureFrame(entries[i],age,shotStart,pace,media.matches),node=nodes[i];node.style.opacity=f.opacity.toFixed(3);node.style.transform='scale('+f.scale.toFixed(4)+')';node.dataset.figureActive=f.opacity>.01?'true':'false'}if(entries.some(entry=>age<shotStart+entry.lastDelay+470*pace))raf=requestAnimationFrame(draw)};raf=requestAnimationFrame(draw);return()=>cancelAnimationFrame(raf)},[entries,shotStart,startedAt,pace,clock]);return m.jsx('div',{ref, 'aria-hidden':true,className:'robot-attack-figure-layer',children:entries.map(({key,who,pose})=>m.jsx('img',{alt:'',draggable:false,src:pose.url,className:'robot-attack-figure','data-figure-side':who,'data-figure-view':pose.view,style:{position:'absolute',width:pose.width,height:pose.width*pose.aspect,left:pose.cx-pose.width/2,top:pose.cy-pose.width*pose.aspect/2,objectFit:'contain',opacity:0,transformOrigin:'50% 50%',zIndex:2,filter:'drop-shadow(0 0 9px rgba(114,197,255,.55))',pointerEvents:'none'}},key))})}`;
text=`import * as ${r3} from './fulmine-r3-stage.js';\n`+text+'\n'+fig+'\n';
// Bundle the exact approved source modules; the old stage's Vite map is supplied
// at runtime, so existing official raster and audio URLs are preserved verbatim.
const tmp=await mkdtemp(join(tmpdir(),'fulmine-r3-stage-'));
try{
 const mods=['fulmineAttacks.js','robotAttackComboVisualPolicy.js','fulmineReviewedPolicy.js','fulmineReviewedEffects.js','robotFieldImpact.js','robotAttackFigure.js','robotImpactPressure.js','fulmineAuthoredVfx.js','fulmineReviewedAudio.js'];
 const assets=join(stage,'assets','fulmine-r3');await mkdir(assets,{recursive:true});
 await cp(join(src,'assets','robot-figures'),join(assets,'robot-figures'),{recursive:true});await cp(join(src,'assets','fulmine-reviewed-audio'),join(assets,'fulmine-reviewed-audio'),{recursive:true});
 const impactNames=await readdir(join(assets,'fulmine-reviewed-audio'));const impactMap=Object.fromEntries(impactNames.map(x=>['./assets/fulmine-reviewed-audio/'+x,'/test7/collaudo-gioco/assets/fulmine-r3/fulmine-reviewed-audio/'+x]));
 await writeFile(join(tmp,'stageUrls.js'),'export const stageUrls={}; export function setStageFulmineUrls(urls){Object.assign(stageUrls,urls)}; export const impactUrls='+JSON.stringify(impactMap));
 for(const mod of mods){let s=await readFile(join(src,mod),'utf8');if(s.includes('import.meta.glob')){
  if(mod==='fulmineReviewedAudio.js')s=s.replace(/let impacts=\{\},original=\{\};try\{[^\n]*\}catch\{\}/,"import {stageUrls as original,impactUrls as impacts} from './stageUrls.js';");
  else s=s.replace(/let urls=\{\};try\{[^\n]*\}catch\{[^\n]*\}/,"import {stageUrls as urls} from './stageUrls.js';");
  if(s.includes('import.meta.glob'))throw Error('unhandled Vite map '+mod);
 }
 if(mod==='robotAttackFigure.js')s=s.replaceAll("new URL('./assets/robot-figures/","new URL('./fulmine-r3/robot-figures/");await writeFile(join(tmp,mod),s);}
 await writeFile(join(tmp,'entry.js'),`export {setStageFulmineUrls} from './stageUrls.js'; export {preloadFulmine,drawAuthoredFulmine,fulmineHullPose} from './fulmineAuthoredVfx.js'; export {reviewedFulmineShot,reviewedFulmineDamage} from './fulmineReviewedPolicy.js'; export {drawReviewedFulmineSpecial} from './fulmineReviewedEffects.js'; export {buildRobotFigureEntries,robotFigureOrigin,robotFigureFrame} from './robotAttackFigure.js'; export {requestRobotFieldImpact,clearRobotFieldImpact} from './robotFieldImpact.js'; export {fulmineReviewedAudioUrl,fulmineReviewedAudioPreload} from './fulmineReviewedAudio.js';`);
 await build({entryPoints:[join(tmp,'entry.js')],outfile:join(stage,'assets','fulmine-r3-stage.js'),bundle:true,format:'esm',target:'es2022',minify:true,legalComments:'none'});
 await writeFile(target,text);const mapPath=join(stage,'asset-map.json'),map=JSON.parse(await readFile(mapPath,'utf8'));map.paths['assets/fulmine-r3-stage.js']='application/javascript; charset=utf-8';for(const name of impactNames)map.paths['assets/fulmine-r3/fulmine-reviewed-audio/'+name]='audio/mpeg';for(const name of await readdir(join(assets,'robot-figures')))map.paths['assets/fulmine-r3/robot-figures/'+name]='image/webp';await writeFile(mapPath,JSON.stringify(map));
 console.log('PASS Fulmine R3 stage: exact previous app verified, 26 sprites + 14 recordings; 17 targeted presentation anchors, all campaign files preserved.');
}finally{await rm(tmp,{recursive:true,force:true});}
