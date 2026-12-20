import {readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
if(process.env.STAGE_NATIVE_UNLOCKS!=='1')throw Error('Solo nel gioco di collaudo.');
const p=resolve(process.argv[2]||'.','src/overhaul/progressionCatalog.js');
let s=await readFile(p,'utf8');
const one=(before,after)=>{if(s.split(before).length!==2)throw Error('Catalogo cambiato: '+before);s=s.replace(before,after);};
one('const starterSet=new Set(STARTER_CARD_IDS);', "const starterSet=new Set(STARTER_CARD_IDS);\nconst VOLTERA_EXCLUSIVE='weapon-designed-ionic-giudizio-temporale';");
one("const allocated=new Set(OFFICIAL_CARD_CATALOG.filter(c=>c.pool==='boss'||c.acquisition==='boss_victory').map(c=>c.id));","const allocated=new Set([VOLTERA_EXCLUSIVE,...OFFICIAL_CARD_CATALOG.filter(c=>c.pool==='boss'||c.acquisition==='boss_victory').map(c=>c.id)]);");
one(" const c=OFFICIAL_CARD_BY_ID[id];if(!c)return null;"," const c=OFFICIAL_CARD_BY_ID[id];if(!c)return null;\n if(id===VOLTERA_EXCLUSIVE)return {kind:'voltera-fourth-chest',label:'Pacchetto del quarto baule di Voltèra'};");
one(' if(isApprovedReservedPrebuiltCard(id)||ROBOT_COMBO_BY_ID[id])'," if(id===VOLTERA_EXCLUSIVE)return {kind:'voltera-fourth-chest',available:false};\n if(isApprovedReservedPrebuiltCard(id)||ROBOT_COMBO_BY_ID[id])");
await writeFile(p,s);

const seedPath=resolve(process.argv[2]||'.','src/overhaul/stagingCollection.js');
const seed=await readFile(seedPath,'utf8');
const candidate="  if(!eligible(c)||!canSelectNewGeneric(c.id)||cardCopyLimit(c.id)<=0)continue;";
if(seed.split(candidate).length!==2)throw Error('Seed collezione cambiato.');
await writeFile(seedPath,seed.replace(candidate,"  if(c.id==='weapon-designed-ionic-giudizio-temporale')continue;\n"+candidate));
