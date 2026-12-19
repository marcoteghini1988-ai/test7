import {readFile,writeFile,copyFile,mkdir} from 'node:fs/promises';
import {resolve,join,basename,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const one=(s,a,b)=>{
 if(s.split(a).length!==2)throw new Error('Fulmine dialoghi: aggancio non univoco: '+String(a).slice(0,160));
 return s.replace(a,b);
};
export function patchHTML(src){
 if(!src.includes('data-stage="eclissi-officine"')||src.includes('dialoghi/scene.js'))throw Error('Serve la copia di collaudo di Fulmine');
 src=one(src,'</head>','<link rel="stylesheet" href="./dialoghi/scene.css"></head>');
 src=one(src,'<script src="./prova.js?ed=officina1" defer></script>','<script defer src="./dialoghi/scene.js"></script><script src="./prova.js?ed=dialoghi1" defer></script>');
 src=one(src,'<script src="./personaggi3d.js?ed=guardie2" defer></script>','');
 const priority=/<script>function isStreetBlocker\(parts,doors\)\{[\s\S]+?\}\)\(\);<\/script>/;
 if(!priority.test(src))throw Error('Non trovo il filtro dei personaggi sul sentiero');
 return src.replace(priority,'');
}
export function patchCity(src){
 const intro="const dialoghi=window.FulmineDialoghi;";
 src=one(src,'const ponte=window.CampagnaPonte;let sessionBossReward=false;',intro+'\nconst ponte=window.CampagnaPonte;let sessionBossReward=false;');
 src=one(src,"info:'Tre chiavi aprono tre botole. I contenuti non sono ancora decisi.'","info:'Tre stanze con i frammenti di Fulmine. Restaura la Centrale per accedere alla quarta.'");
 src=one(src,"info:'Nove vittorie distinte danno accesso al boss Soreno Nerqavol.'","info:'Qui ti attende Soreno Nerqavol. In collaudo puoi visitare senza duellare.'");
 src=one(src,'access.onclick=()=>scegli(id);','access.onclick=()=>toccaEdificio(id);');
 src=one(src,"const avatar=i=>art('avatar-'+String(i+1).padStart(2,'0')+'.webp');","const avatar=i=>dialoghi?.art('avatar',i)||art('avatar-'+String(i+1).padStart(2,'0')+'.webp');");
 src=one(src,"const schedaVolto=i=>art('ritratto-'+String(i+1).padStart(2,'0')+'.webp');","const schedaVolto=i=>dialoghi?.art('ritratto',i)||art('ritratto-'+String(i+1).padStart(2,'0')+'.webp');");
 src=one(src,'bt.onclick=()=>scegli(i);','bt.onclick=()=>dialoghi?dialoghi.talk(i):scegli(i);');
 src=one(src,"riga.onclick=()=>{registro.close();scegli(i);actions.querySelector('button:not(:disabled)')?.focus();};","riga.onclick=()=>{registro.close();if(dialoghi)dialoghi.talk(i);else{scegli(i);actions.querySelector('button:not(:disabled)')?.focus();}};");
 src=one(src,"if(scene==='citta'&&!e.target.closest('button,#azioni-pannello'))scegli(pick(e));","if(scene==='citta'&&!e.target.closest('button,#azioni-pannello'))toccaEdificio(pick(e));");
 src=one(src,'function entra(sc,id=sel)',`function toccaEdificio(id){
 if(id&&dialoghi?.deny(id,()=>{scegli(id);apriInternoDialoghi(id);}))return;
 scegli(id);
}
function entra(sc,id=sel)`);
 src=one(src,'function entraArenaFulmine(){',`function entraArenaFulmine(){
 if(dialoghi){
  // La fase narrativa non accede al ponte delle battaglie, né scrive vittorie o premi.
  return window.FulmineArena.open({
   progress:()=>({crossCity:false,tryout:false,dialogueTour:true,won:0,bossDefeated:dialoghi.after(),restored:stato.riparati.has('arena'),bossAvailable:false,tryBoss:false,available:[]}),
   challenge:()=>{},onClose:()=>{scegli('arena');jade.focus();}
  });
 }`);
 src=one(src,"if(!ponte?.active||!window.openCampaignMarket){jade.notice('Per usare lo Shop, entra in Fulmine dalla mappa del gioco.');return;}","if(!ponte?.active||!window.openCampaignMarket){jade.notice('Per usare lo Shop, entra in Fulmine dalla mappa del gioco.');return false;}");
 src=one(src," window.openCampaignMarket({city:", " return window.openCampaignMarket({city:");
 const raw=src.match(/buttons\.push\(\{kind:'enter',fire:\(\)=>((?:sel==='recupero'\?window\.FulmineDecisioni)[^\n]+)\}\);/);
 if(!raw)throw Error('Non trovo i sette interni originali');
 const expression=raw[1].replace(/sel===/g,'id===');
 src=one(src,raw[0],`buttons.push({kind:'enter',fire:()=>apriInternoDialoghi(sel)});`);
 src=one(src,'function entraMercato(){',`function apriInternoDialoghi(id){
 const open=()=>${expression};
 return dialoghi?dialoghi.enter(id,open):open();
}
function entraMercato(){`);
 src=one(src,"if(!done&&(stato.boss||(sel!=='arena'&&officinaStage?.staged))){","if(!done&&(stato.boss||(sel==='arena'&&dialoghi?.after())||(sel!=='arena'&&officinaStage?.staged))){");
 src=one(src,"stemma.querySelector('use').setAttribute('href',vinto?'#spunta':'#lame');riga.dataset.vinto=String(vinto);esito.textContent=vinto?'Vinto':'Da sfidare';","const libero=dialoghi?.after()===true;stemma.querySelector('use').setAttribute('href',vinto||libero?'#spunta':'#lame');riga.dataset.vinto=String(vinto);esito.textContent=libero?'Amichevole':vinto?'Vinto':'Da sfidare';");
 src=one(src,'\nrender();\nsetInterval','\nrender();\ndialoghi?.mount({app,people,select:scegli});\nsetInterval');
 return src;
}
export function patchArena(src){
 src=one(src," const can=f!=='rovina'&&eligible(p,s),canTry=f!=='rovina'&&!can&&trialEligible(p,s);"," const can=!s.dialogueTour&&f!=='rovina'&&eligible(p,s),canTry=!s.dialogueTour&&f!=='rovina'&&!can&&trialEligible(p,s);");
 src=one(src," action.hidden=f==='rovina'||(f==='aperta'&&p.id==='boss');"," action.hidden=s.dialogueTour||f==='rovina'||(f==='aperta'&&p.id==='boss');");
 src=one(src,"status.textContent=notice||(!paint?", "status.textContent=notice||(paint&&s.dialogueTour&&f!=='rovina'?'Collaudo dei dialoghi · Nessun duello.':!paint?");
 src=one(src,"p.id==='boss'?'Varco del boss':p.tier","p.id==='boss'?(s.dialogueTour&&s.bossDefeated?'Varco libero':'Varco del boss'):p.tier");
 src=one(src,"p.id==='boss'?'Varco del boss · '+p.name","p.id==='boss'?(s.dialogueTour&&s.bossDefeated?'Varco libero':'Varco del boss · '+p.name)");
 src=one(src,"opponent.textContent=f==='rovina'?'Arena da ricostruire':p.name;","opponent.textContent=f==='rovina'?'Arena da ricostruire':s.dialogueTour&&s.bossDefeated&&p.id==='boss'?'Varco libero':p.name;");
 src=one(src,"detail.textContent=f==='rovina'?'Torna a Città Fulmine per usare il comando di restauro.':p.note;","detail.textContent=f==='rovina'?'Torna a Città Fulmine per usare il comando di restauro.':s.dialogueTour&&s.bossDefeated&&p.id==='boss'?'Soreno ha lasciato l’Arena.':p.note;");
 src=one(src,"Per sfidare Soreno Nerqavol occorrono 9 vittorie distinte a Città Fulmine. Prima puoi provare soltanto la sfida del boss.","Nel gioco il varco di Soreno si apre dopo gli incontri richiesti. Non c’è un ordine obbligatorio.");
 src=one(src,"Le rivincite usano i mazzi e la battaglia del gioco. Le prove non danno premi o progressi.","In questo collaudo visiti l’Arena e provi i dialoghi. Non si combatte e non si assegnano premi.");
 return src;
}
export function patchSound(src){
 src=one(src,"'data-scena','data-centrale-attiva','data-selezione'","'data-scena','data-centrale-attiva','data-selezione','data-dialoghi','data-mercato-aperto'");
 src=one(src,"const presente=()=>app.dataset.salaFrammento","const presente=()=>!app.hasAttribute('data-mercato-aperto')&&app.dataset.salaFrammento");
 src=one(src,"env.gain.setTargetAtTime(scena==='citta'?.82:scena==='binocolo'?.57:scena==='torre'?.43:.22,t,.17);","env.gain.setTargetAtTime(app.dataset.dialoghi==='dopo'||!presente()?0:scena==='citta'?.82:scena==='binocolo'?.57:scena==='torre'?.43:.22,t,.58);");
 return one(src,'function tuono(id){','function tuono(id){\n if(app.dataset.dialoghi===\'dopo\')return;');
}
const folder=dirname(fileURLToPath(import.meta.url));
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const root=resolve(process.argv[2]||'.');
 if(!/stag|collaud/i.test(basename(root)))throw Error('Dialoghi Fulmine: ammesso solo il collaudo');
 const town=join(root,'fulmine');
 const patches=[['index.html',patchHTML],['prova.js',patchCity],['arena/scene.js',patchArena],['suono.js',patchSound]];
 const all=await Promise.all(patches.map(async([file,patch])=>[join(town,file),patch(await readFile(join(town,file),'utf8'))]));
 const comandi=await readFile(join(town,'comandi-home.css'),'utf8');
 const style=[...comandi.matchAll(/^:root \.f1-room button\.jade-key(?:\:not\(\:disabled\)\:active)?,[^{}]+\{[^{}]+\}/gm)].map(m=>m[0]);
 if(style.length!==2)throw Error('Pulsanti originali della Home non trovati');
 const skin=style.map(l=>l.replace(/^[^{]+/,'.fd-vignetta button.jade-key'+(l.includes(':not(:disabled):active')?':not(:disabled):active':'')+',#app .fd-stage button.jade-key'+(l.includes(':not(:disabled):active')?':not(:disabled):active':''))).join('\n');
 const out=join(town,'dialoghi');
 const images=['ritratto-guida.webp',...Array.from({length:9},(_,i)=>['avatar','ritratto'].map(kind=>kind+'-'+String(i+1).padStart(2,'0')+'.webp')).flat()];
 await Promise.all(images.map(im=>readFile(join(folder,'art',im))));
 await mkdir(join(out,'art'),{recursive:true});
 await Promise.all([
  ...all.map(([file,value])=>writeFile(file,value)),
  ...images.map(im=>copyFile(join(folder,'art',im),join(out,'art',im))),
  copyFile(join(folder,'scene.js'),join(out,'scene.js')),
  writeFile(join(out,'scene.css'),skin+'\n'+await readFile(join(folder,'scene.css'),'utf8')),
 ]);
 console.log('Fulmine collaudo: 9 personaggi illustrati, 7 prime visite, cambio fase, nessun accesso al motore dei duelli.');
}
