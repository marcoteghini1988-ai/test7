import {characterList} from '../src/fleetNext/launchCharacters.js';
// Fonte verificabile dei progressi grafici: nessuno stato basato sulle chat.
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {describeEffect,SIMPLE_RULES_REVISION} from '../src/fleetNext/simpleEffects.js';
import {BOSS_CARDS} from '../src/fleetNext/bossCards.js';
const ROOT=resolve(fileURLToPath(new URL('..',import.meta.url)));
const cards=[
 ...JSON.parse(readFileSync(resolve(ROOT,'src/fleetNext/catalogGeneral.json'),'utf8')).carte,
 ...JSON.parse(readFileSync(resolve(ROOT,'src/fleetNext/catalogExclusive.json'),'utf8')).cards
].filter(c=>c.nativeFace!==true);
const faces=resolve(ROOT,'public/assets/fleet-next-cards');
const illustrations=resolve(ROOT,'public/assets/fleet-card-illustrations');
const fail=m=>{throw new Error('[CARTE] '+m)};
const decode=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,'&');
function checkEffect(svg,card,grade=1){
 const expected=describeEffect(card,grade);
 const group=svg.match(new RegExp('<g data-current-effect="'+card.id+'"[^>]*>([\\s\\S]*?)<\\/g>'));
 if(!group)fail('Testo regole visibile mancante '+card.id+' grado '+grade);
 const visible=[...group[1].matchAll(/<text\b[^>]*>(.*?)<\/text>/g)].map(m=>decode(m[1])).join(' ');
 if(visible!==expected)fail('Testo troncato o diverso dal motore '+card.id+' grado '+grade);
 if(!group[0].includes('data-effect-grade="'+grade+'"'))fail('Grado del testo incoerente '+card.id);
 if(grade===1&&expected!==(card.effetto||card.effectProposed))fail('Testo catalogo diverso dal motore '+card.id);
 return svg.indexOf(group[0]);
}
// Le 45 vecchie immagini approvate appartenevano al catalogo ritirato.
// Non devono tornare nel repository operativo.
if(existsSync(resolve(ROOT,'public/assets/fleet-approved-fronts')))
 fail('Archivio immagini delle carte ritirate ancora presente');

function kind(c){
 const cat=c.categoria||c.category||'',sub=c.sottotipo||'';
 return sub==='Terreno'?'terrain':sub==='Personaggio'||/Personaggio/i.test(cat)?'character':
  sub==='Difesa'||/Difesa/i.test(cat)?'defense':
  cat==='Attacco'||/Combo|Fusione/i.test(cat)?'attack':
  /Controllo/i.test(cat)?'control':
  /Supporto|Scudiera|Tattica|Strategia/i.test(cat)?'support':'attack';
}
const src=new Set(cards.map(c=>c.id));
if(cards.length!==12||src.size!==12)fail('Fronti illustrati dei Personaggi fuori sincronizzazione');
const faceIds=readdirSync(faces).filter(x=>x.endsWith('.svg')).map(x=>x.slice(0,-4));
if(faceIds.length!==12||faceIds.some(x=>!src.has(x)))fail('Fronte SVG attivo mancante');
const assets=existsSync(illustrations)?readdirSync(illustrations).filter(x=>x.endsWith('.webp')):[];
const perFunction={},hdIds=[],missing=[];
for(const c of cards){
 const id=c.id,svg=readFileSync(resolve(faces,id+'.svg'),'utf8'),type=kind(c);
 const currentTextStart=checkEffect(svg,c);
 if(!svg.includes('width="512" height="768"')||!svg.includes('viewBox="0 0 512 768"'))fail('Formato non 2:3 '+id);
 if(svg.includes('ECLISSI STELLARE'))fail('Marchio non consentito sulla carta '+id);
 const file=resolve(illustrations,id+'.webp'),hd=existsSync(file);
 const role=perFunction[type]??{total:0,hd:0,pending:0};
 role.total++;
 if(hd){
  const m=svg.match(/href="data:image\/webp;base64,([A-Za-z0-9+/=]+)"/);
  if(!svg.includes('data-hd-art="'+id+'"')||!m)fail('Immagine HD non incorporata '+id);
  if(!Buffer.from(m[1],'base64').equals(readFileSync(file)))fail('WebP/SVG non sincronizzati '+id);
  hdIds.push(id);role.hd++;
 }else{
  if(svg.includes('data-hd-art="'+id+'"'))fail('Fronte HD senza sorgente '+id);
  missing.push({id,name:c.nome||c.name,rarity:c.rarita||c.rarityDraft,kind:type});
  role.pending++;
 }

 perFunction[type]=role;
}
const upgrades=resolve(ROOT,'public/assets/fleet-next-card-upgrades');
const exclusive=cards.filter(c=>c.shipId);
const upgradeFiles=existsSync(upgrades)?readdirSync(upgrades).filter(f=>f.endsWith('.svg')):[];
if(upgradeFiles.length!==exclusive.length*2)fail('Varianti di grado mancanti o extra');
for(const card of exclusive)for(const grade of [2,3]){
 const filename=resolve(upgrades,card.id+'-g'+grade+'.svg');
 if(!existsSync(filename))fail('Variante di grado mancante '+card.id+' grado '+grade);
 const svg=readFileSync(filename,'utf8');checkEffect(svg,card,grade);
 const original=resolve(illustrations,card.id+'.webp');
 if(existsSync(original)){
  const embedded=svg.match(/href="data:image\/webp;base64,([A-Za-z0-9+/=]+)"/);
  if(!embedded||!Buffer.from(embedded[1],'base64').equals(readFileSync(original)))fail('Arte diversa nella variante '+card.id);
 }
}
const bossRoot=resolve(ROOT,'public/assets/fleet-next-boss-cards');
const bossCards=Object.values(BOSS_CARDS);
if(bossCards.length!==12)fail('Catalogo Personaggi Boss incompleto');
if(existsSync(bossRoot)||existsSync(resolve(ROOT,'public/assets/boss-characters')))
 fail('Fronti Personaggio Boss provvisori ancora presenti');
if(assets.some(f=>!src.has(f.slice(0,-5))))fail('WebP orfana');
if(hdIds.length!==assets.length)fail('Conteggio HD divergente');
for(const c of characterList)for(const suffix of ['','-en','-it']){
 const name=String(c.n).padStart(2,'0')+suffix+'.webp';
 if(!existsSync(resolve(ROOT,'public/assets/launch-characters',name)))fail('Personaggio mancante '+name);
}
const state={total:cards.length,hd:hdIds.length,approved:0,pending:missing.length,upgradeFaces:upgradeFiles.length,characterFaces:26,bossFaces:bossCards.length,bossArtworkPending:0,rulesChecked:cards.length+upgradeFiles.length,perFunction,
 next:missing.slice(0,15),updatedFrom:'repository'};
if(process.argv.includes('--json'))console.log(JSON.stringify(state,null,2));
else console.log('CARTE: '+state.hd+'/'+state.total+' HD, '+state.pending+' ancora vettoriali; '+Object.entries(perFunction).map(([k,v])=>k+':'+v.hd+'/'+v.total).join(' | '));
