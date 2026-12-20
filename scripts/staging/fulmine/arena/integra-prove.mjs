import {readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
const one=(source,from,to)=>{
 if(source.split(from).length!==2)throw Error('Prova Arena di Fulmine: aggancio mancante o duplicato '+from.slice(0,100));
 return source.replace(from,to);
};
export function patchPractice(bridge,app,fleet){
 const receive="   if(cityBattles&&!suspended&&event.data?.type==='campagna2040:sfida')onCityBattle?.(active,event.data.opponent);";
 bridge=one(bridge,receive,receive+
 "\n   if(cityBattles&&!suspended&&active==='fulmine'&&globalThis.__eclissiStageStorage===true&&event.data?.type==='campagna2040:prova-arena-fulmine'&&['boss',9,3,1].includes(event.data.opponent))onCityBattle?.(active,event.data.opponent,true);");
 bridge=one(bridge,receive,receive+
 "\n   if(cityBattles&&!suspended&&active==='fulmine'&&globalThis.__eclissiStageStorage===true&&event.data?.type==='campagna2040:duello-soreno')onCityBattle?.(active,'boss',true,true);");
 app=one(app,'const openCityBattle=(city,opponent)=>{',
 'const openCityBattle=(city,opponent,practiceRequested=false,directSoreno=false)=>{\n    const practice=practiceRequested===true&&city===\'fulmine\'&&globalThis.__eclissiStageStorage===true&&[\'boss\',9,3,1].includes(opponent);\n    if(practiceRequested&&!practice)return;');
 app=one(app,"    if(city==='gravita'){","    if(directSoreno){if(practice&&city==='fulmine'&&opponent==='boss')launchSectorBattle(1,10,city,opponent,true,true);return;}\n    if(city==='gravita'){");
 app=one(app,'if(battle)setSelectedSectorForBriefing({...battle,city,opponent});','if(battle)setSelectedSectorForBriefing({...battle,city,opponent,practice});');
 app=one(app,'const launchSectorBattle = useCallback((planetNum, levelNum, city = null, opponent = null) => {',
 "const launchSectorBattle = useCallback((planetNum, levelNum, city = null, opponent = null, practiceRequested = false, directSoreno = false) => {\n    const practice=practiceRequested===true&&city==='fulmine'&&globalThis.__eclissiStageStorage===true&&['boss',9,3,1].includes(opponent);\n    if(practiceRequested&&!practice)return;");
 app=one(app,'  scannerSeconds = 60,','  arenaPractice=false,\n  scannerSeconds = 60,');
 const startBrief=app.indexOf('function CampaignLevelBriefingModal('),endBrief=app.indexOf('function EpicItemsHubScreen(',startBrief);
 const rawBrief=app.slice(startBrief,endBrief);
 let brief=one(rawBrief,'const canAfford = credits >= cost;','const canAfford = arenaPractice||credits >= cost;');
 brief=one(brief,'{!isBoss && reward && (','{!arenaPractice && !isBoss && reward && (');
 brief=one(brief,'{canAfford ? `CONFERMA & AVVIA',"{arenaPractice ? 'AVVIA LA PROVA · NESSUN PREMIO' : canAfford ? `CONFERMA & AVVIA");
 brief=one(brief,'{isBoss && (','{!arenaPractice && isBoss && relic && (');
 app=app.slice(0,startBrief)+brief+app.slice(endBrief);
 app=one(app,'          sectorStars={getSectorStars(selectedSectorForBriefing.',
 '          arenaPractice={selectedSectorForBriefing.practice===true}\n          sectorStars={getSectorStars(selectedSectorForBriefing.');
 const at=app.indexOf('const launchSectorBattle = useCallback('),end=app.indexOf('const handleQuickResumeRadar',at);
 const raw=app.slice(at,end);
 let a=one(raw,'    if(city){',"    if(directSoreno&&!(practice&&city==='fulmine'&&opponent==='boss'&&planetNum===1&&levelNum===10))return;\n    if(city&&!directSoreno){");
 a=one(a,'if (credits < cost) {','if (!practice && credits < cost) {');
 a=one(a,'setCredits(c => c - cost);','if(!practice)setCredits(c => c - cost);');
 a=one(a,'modifier, aiPower, city });','modifier, aiPower, city, practice });');
 app=app.slice(0,at)+a+app.slice(end);
 app=one(app,'selectedSectorForBriefing.city,selectedSectorForBriefing.opponent)}','selectedSectorForBriefing.city,selectedSectorForBriefing.opponent,selectedSectorForBriefing.practice)}');
 app=one(app,'          onEtherConsumed={(n) => setEther(e => Math.max(0, e - n))}',
 '          arenaPractice={activeAdventure?.practice===true&&gameMode===\'adventure\'}\n          onEtherConsumed={(n) => {if(!(activeAdventure?.practice===true&&gameMode===\'adventure\'))setEther(e => Math.max(0, e - n));}}');
 app=one(app,"            if(winner !== 'draw') handleGameEnd","            if(!(activeAdventure?.practice===true&&gameMode==='adventure')&&winner !== 'draw') handleGameEnd");
 fleet=one(fleet,'reviewAutoPlayer=false,gravityCity=false','reviewAutoPlayer=false,gravityCity=false,arenaPractice=false');
 fleet=one(fleet,"   const won=battle.winner==='A';\n   if(session.escalationContext)", "   const won=battle.winner==='A';\n   if(arenaPractice===true&&globalThis.__eclissiStageStorage===true&&gameMode==='adventure'&&bossPlanetId===1&&[1,5,9,10].includes(bossSectorLevel)){\n    onExit?.();return;\n   }\n   if(session.escalationContext)");
 return [bridge,app,fleet];
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo nel checkout temporaneo di collaudo.');
 const root=resolve(process.argv[2]||'.');
 const files=['src/overhaul/CampagnaCollaudo.jsx','src/App.tsx','src/OfficialFleetBattle3D.jsx'].map(f=>join(root,f));
 const result=patchPractice(...await Promise.all(files.map(f=>readFile(f,'utf8'))));
 await Promise.all(files.map((f,i)=>writeFile(f,result[i])));
 console.log('Arena di Fulmine: prove canoniche isolate senza premi, spesa o progressione.');
}
