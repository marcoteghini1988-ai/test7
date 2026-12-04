import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {TERRAIN_OVERHAUL_CARD_IDS,TERRAIN_OVERHAUL_PROFILES,terrainOverhaulFacePath,terrainOverhaulBasePath,terrainOverhaulArtworkPath,terrainOverhaulText} from './terrainOverhaul.js';
const root='public';
const hash=path=>createHash('sha256').update(readFileSync(path)).digest('hex');
test('every official Terrain rarity has a textless base and two localized front/preview cards',()=>{
 const manifest=JSON.parse(readFileSync(root+'/assets/terrain-overhaul/manifest.json','utf-8'));
 assert.equal(manifest.length,120);
 for(const id of TERRAIN_OVERHAUL_CARD_IDS){
  for(const p of [terrainOverhaulBasePath(id),terrainOverhaulArtworkPath(id),...['en','it'].flatMap(l=>[terrainOverhaulFacePath(id,l),terrainOverhaulFacePath(id,l,true)])])assert.ok(existsSync(root+p),id+' '+p);
  const data=JSON.parse(readFileSync(root+'/assets/terrain-overhaul/text/'+id+'.json','utf-8'));
  assert.equal(data.en.length,9);assert.equal(data.it.length,9);
  for(const locale of ['en','it']){
   const expected=terrainOverhaulText(id,locale),text=data[locale].map(f=>f.text).join(' ');
   const amt=Math.max(expected.attackPercent,expected.defensePercent);
   assert.ok(text.includes(String(amt)+(locale==='en'?' PERCENT':' PER CENTO')),id+' '+locale);
  }
  const row=manifest.find(r=>r.id===id);
  assert.equal(row.frontEnSha256,hash(root+terrainOverhaulFacePath(id,'en')));
  assert.equal(row.frontItSha256,hash(root+terrainOverhaulFacePath(id,'it')));
 }
});
test('all thirty artworks and arena captures are distinct real-render exports',()=>{
 const capture=JSON.parse(readFileSync('docs/overhaul-terrain-capture.json','utf-8'));
 assert.equal(capture.length,30);
 assert.equal(new Set(capture.map(r=>r.artSha256)).size,30);
 assert.equal(new Set(capture.map(r=>r.arenaSha256)).size,30);
 for(const p of TERRAIN_OVERHAUL_PROFILES){
  const found=capture.find(r=>r.key===p.key);
  assert.equal(found.artSha256,hash(root+terrainOverhaulArtworkPath(p.key)));
  assert.equal(found.arenaSha256,hash(root+'/assets/terrain-overhaul/arena-preview/'+p.key+'.webp'));
  assert.ok(found.drawcalls>=4&&found.drawcalls<150);
 }
});
