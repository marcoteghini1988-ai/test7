import {robotCardFieldsOverride} from './overhaul/robotCardText.js';
import {batchWeaponVariant} from './weaponBatchSpec.js';
import {fireOverloadVariant} from './fireOverloadSpec.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {card,ENERGY_CARDS} from './fleetNext/rules.js';
import {WEAPON_NEAR_FINAL_BY_ID} from './fleetNext/weaponRarityEvolutions.js';
import {LOCALIZED_WEAPON_CARD_IDS,cardTextFields,cardTextSvgContents,cardTextBasePath,localizedCardText} from './cardTextPresentation.js';
import {getCardTextLocale,setCardTextLocale,subscribeCardTextLocale} from './cardTextLocale.js';
import {stormCapacitorVariant} from './stormCapacitorSpec.js';
import {CORE_FAMILY} from './coreThunderSpec.js';
import metrics from './fleetNext/cardTextFontMetrics.json' with {type:'json'};

test('English is the default for every core text, including name, full effect and rarity',()=>{
 setCardTextLocale('en');assert.equal(getCardTextLocale(),'en');
 for(const id of LOCALIZED_WEAPON_CARD_IDS.filter(id=>id.startsWith(CORE_FAMILY))){
  const fields=cardTextFields(id),text=localizedCardText(card(id));
  assert.deepEqual(fields.slice(0,2).map(f=>f.text),['GROWING THUNDER','CORE CANNON']);
  assert.equal(text.name,'Growing Thunder Core Cannon');assert.match(text.description,/play a new Lightning Energy card/);
  assert.equal(fields[2].text,'ROBOT ATTACK');assert.equal(fields[5].text,'LIGHTNING');
  assert.equal(fields[10].text,WEAPON_NEAR_FINAL_BY_ID[id].effectSpec.weaponProfile.damageStages.join(' / '));
 }
});
test('Locale switching preserves artwork paths and the exact real card/charge/damage definitions',()=>{
 const snapshot=JSON.stringify(LOCALIZED_WEAPON_CARD_IDS.map(card));let called=0;
 const unsubscribe=subscribeCardTextLocale(()=>called++);
 const paths=LOCALIZED_WEAPON_CARD_IDS.map(cardTextBasePath);
 setCardTextLocale('it');assert.equal(called,1);assert.equal(cardTextFields(LOCALIZED_WEAPON_CARD_IDS[0])[0].text,'CANNONE A NUCLEO');
 setCardTextLocale('it');assert.equal(called,1);
 assert.deepEqual(LOCALIZED_WEAPON_CARD_IDS.map(cardTextBasePath),paths);
 assert.equal(JSON.stringify(LOCALIZED_WEAPON_CARD_IDS.map(card)),snapshot);
 setCardTextLocale('unsupported');assert.equal(getCardTextLocale(),'en');assert.equal(called,2);unsubscribe();
});
test('Both languages fit the fixed text sectors with actual font advances and have isolated SVG material IDs',()=>{
 assert.equal(createHash('sha256').update(readFileSync('docs/riferimenti-carte/font/EclissiVettore-Regular.ttf')).digest('hex'),metrics.fontSha256);
 for(const id of LOCALIZED_WEAPON_CARD_IDS)for(const lang of ['en','it']){
  const svg=cardTextSvgContents(id,lang,'first');
  if(svg.startsWith('<image ')){
   assert.ok(svg.includes('/text/'+lang+'/'+id+'.svg'));
   continue;
  }
  const revised=robotCardFieldsOverride(id,lang,localizedCardText(card(id),lang));
  if(revised){const b=cardTextSvgContents(id,lang,'second');assert.match(svg,/id="first-robot-metal"/);assert.match(b,/id="second-robot-metal"/);assert.equal((svg.match(/<text /g)||[]).length,revised.length);assert.doesNotMatch(svg,/<script|<image/);continue;}
  for(const f of cardTextFields(id,lang)){
   assert.ok([...f.text].every(c=>Object.hasOwn(metrics.advances,c)||c==='%'&&!!(fireOverloadVariant(id)||batchWeaponVariant(id))),'Glyph missing: '+f.text);
   const width=[...f.text].reduce((n,c)=>n+(c==='%'?680:(metrics.advances[c]??metrics.advances.M)),0)/metrics.unitsPerEm*f.size+
    (f.text.length-1)*(f.spacing??(f.weight==='minor'?4:1))+(f.stroke??(f.weight==='number'?12:f.weight==='strong'?9:7))*2;
   assert.ok(width<=f.maxWidth+.1,id+':'+lang+':'+f.text);
  }
  const a=cardTextSvgContents(id,lang,'first'),b=cardTextSvgContents(id,lang,'second');
  assert.match(a,/id="card-text-first-material"/);assert.match(b,/id="card-text-second-material"/);
  const fields=cardTextFields(id,lang);
  assert.equal((a.match(/<text /g)||[]).length,fields.length+
   (fireOverloadVariant(id)||batchWeaponVariant(id)&&batchWeaponVariant(id).kind!=='judgment'?fields.filter(f=>f.text.includes('%')).length:0)+
   (batchWeaponVariant(id)?.kind==='judgment'?1:0));assert.doesNotMatch(a,/<image|<script/);
 }
});
test('All three Core Robot Attacks resolve to separate localized engravings and an HD text-free face',()=>{
 for(const id of [CORE_FAMILY,CORE_FAMILY+'-rarity-e',CORE_FAMILY+'-rarity-l']){
  assert.ok(cardTextBasePath(id).endsWith('/'+id+'-text-base.webp'));
  for(const locale of ['en','it'])assert.ok(cardTextSvgContents(id,locale).includes('/text/'+locale+'/'+id+'.svg'));
 }
});
test('Native Energy card names and full effects share the locale without changing their charge count',()=>{
 for(const c of ENERGY_CARDS){
  const text=localizedCardText(c,'en');assert.match(text.name,/Energy$/);assert.match(text.description,new RegExp('Adds '+c.effectSpec.charges+' '));
  assert.doesNotMatch(text.name,/void|gravity|Energia/);assert.match(localizedCardText(c,'it').name,/^Energia /);
 }
});
