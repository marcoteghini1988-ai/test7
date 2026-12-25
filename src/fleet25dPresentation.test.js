import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {replacementArt,replacementFields,hasReplacementFace} from './replacementFaces.js';
import {createHash} from 'node:crypto';
import {APPROVED_CAMPAIGN_SUPPORTS_BY_ELEMENT,SUPPORT_MODEL_BY_SHIP_ID,RESERVED_CAMPAIGN_SUPPORT_MODELS} from './fleetNext/supportModelRegistry.js';
import {SHIP_RARITIES} from './fleetNext/shipRarity.js';
import {PREBOSS_CARDS} from './overhaul/prebossCatalog.js';
import {CAMPAIGN_ENCOUNTER_MOTHERS} from './overhaul/campaignEncounterMothers.js';
import {approvedSpriteSupport,supportSprite25D,escortSprite25D,prebossSprite25D,spriteWearStage} from './fleet25dPresentation.js';
const side=['enemy','player'];const unique=new Set();
function validate(profile,expectedModel,expectedSide){assert.ok(profile);const url=profile.art;assert.equal(url.includes('rear'),expectedSide==='player');if(expectedModel)assert.ok(url.includes(expectedModel));assert.ok(['grounded','airborne'].includes(profile.mobility));const data=readFileSync('public'+url);assert.equal(data.toString('ascii',0,4),'RIFF');assert.equal(data.toString('ascii',8,12),'WEBP');const sha=createHash('sha256').update(data).digest('hex');assert.ok(!unique.has(sha),url);unique.add(sha);}
for(const id of Object.values(APPROVED_CAMPAIGN_SUPPORTS_BY_ELEMENT)){
 const native=SHIP_RARITIES.indexOf(SUPPORT_MODEL_BY_SHIP_ID[id].rarita);
 for(const [i,r] of SHIP_RARITIES.entries())test(`Support ${id}/${r}: exact allowed rarity, paths and legacy exclusion`,()=>{
  const canonical='support-model-'+id.toLowerCase();assert.equal(approvedSpriteSupport(id,r,canonical),i>=native);
  assert.ok(!supportSprite25D(id,r,'support-'+id.toLowerCase()+'-01','enemy'));
  if(i>=native){for(const s of side)validate(supportSprite25D(id,r,canonical,s),null,s);
   const e={shipModelId:id,supportRarity:r,catalogSupportId:canonical};assert.ok(escortSprite25D(e,'enemy'));for(const flags of [{fused:true},{fusionPairCardId:'FUSION'},{counterClone:true}])assert.equal(escortSprite25D({...e,...flags},'enemy'),null);
  }
 });
}
for(const card of PREBOSS_CARDS)test(`Pre-boss ${card.id}: exact ${card.rarity}, both distinct views`,()=>{
 for(const s of side)validate(prebossSprite25D(card.id,card.rarity,s),card.modelId,s);
 for(const r of SHIP_RARITIES.filter(x=>x!==card.rarity))assert.equal(prebossSprite25D(card.id,r,'enemy'),null);
});
test('All 116 distinct approved WebP files',()=>assert.equal(unique.size,116));
test('All 108 historic encounter routes use the approved 30 card identities; Guardian ids untouched',()=>{
 for(const e of CAMPAIGN_ENCOUNTER_MOTHERS){const c=PREBOSS_CARDS.find(x=>x.id===e.cardId);assert.ok(c);for(const s of side)assert.equal(prebossSprite25D(e.id,e.rarity,s)?.art,prebossSprite25D(c.id,c.rarity,s)?.art)}
 for(const m of ['N00','C01','C02','C03','R01','E01','E02','L01','L03','L-GRAVITY'])assert.equal(prebossSprite25D(m,'Comune','enemy'),null);
 for(const id of RESERVED_CAMPAIGN_SUPPORT_MODELS)for(const r of SHIP_RARITIES)assert.equal(supportSprite25D(id,r,'support-model-'+id.toLowerCase(),'enemy'),null);
});
test('Wear is presentation-only and clamps at 100/75/25/0',()=>{for(const [hp,expected] of [[100,'100'],[76,'100'],[75,'75'],[26,'75'],[25,'25'],[1,'25'],[0,'0'],[-2,'0']])assert.equal(spriteWearStage(hp,100),expected);assert.equal(spriteWearStage(100,0),'100')});

test('Scudo Nebuloso legendary uses the one exact bundled approved art; all other 112 replacement faces remain available',()=>{
 const faces=readdirSync('asset-sources/reworked113').filter(n=>n.endsWith('.webp')).map(n=>n.slice(0,-5));assert.equal(faces.length,113);
 for(const id of faces){assert.ok(hasReplacementFace(id),id);assert.ok(replacementArt(id),id);for(const locale of ['it','en'])assert.ok(replacementFields(id,locale)?.name,id+' '+locale)}
 const art=replacementArt('support-E01-3');assert.ok(art.endsWith('/asset-sources/reworked113/support-E01-3.webp'));assert.equal(createHash('sha256').update(readFileSync(new URL(art))).digest('hex'),'3b0c2cad9c39c92b383175b46583bc391887b6df63854748d6eb1c5decb7ca67');
 for(const [id,locale,rarity] of [['support-E01-3','it','LEGGENDARIA'],['support-E01-3','en','LEGENDARY']]){const f=replacementFields(id,locale);assert.ok(f.description.includes('HP 204'));assert.equal(f.rarity,rarity)}
 const pinned='https://raw.githubusercontent.com/marcoteghini1988-ai/test7/55772a08687ef13271196b8c06cd4b294a1e02dc/asset-sources/reworked113/';for(const id of ['support-E01-2','character-general-01','PB-01-04'])assert.equal(replacementArt(id),pinned+id+'.webp');
});
