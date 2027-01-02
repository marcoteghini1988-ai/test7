import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,existsSync} from 'node:fs';import {createHash} from 'node:crypto';import {STANDALONE_COMBO_BY_ID} from './standaloneComboData.js';
const root=new URL('../../public/assets/robot-standalone-combo/',import.meta.url),file=p=>new URL(p,root),json=p=>JSON.parse(readFileSync(file(p))),sha=p=>createHash('sha256').update(readFileSync(file(p))).digest('hex');
test('approved 53 exact card fronts, 318 separate directional sprites, 318 unique native cue clips, raster bindings',()=>{
 const faces=json('faces-manifest.json'),figs=json('figures/directions.json'),audio=json('audio/manifest.json'),vfx=json('vfx-manifest.json'),rows=Object.values(STANDALONE_COMBO_BY_ID).filter(r=>!(r.group==="miste"&&r.index>=4));assert.equal(rows.length,53);assert.equal(faces.length,53);assert.equal(figs.pairs.length,159);assert.equal(audio.length,318);assert.equal(new Set(audio.map(a=>a.sha256)).size,318);
 for(const a of faces){assert.ok(STANDALONE_COMBO_BY_ID[a.id]);assert.equal(sha('faces/'+a.id+'.webp'),a.baseSha256);assert.ok(existsSync(file('patches/'+a.id+'-en.webp')));}
 for(const a of figs.pairs){assert.notEqual(a.views.rear.sha256,a.views.front.sha256);for(const x of Object.values(a.views))assert.equal(sha('figures/'+x.file),x.sha256);}
 for(const x of audio)assert.equal(sha(`audio/${x.id}-${x.contributor}-${x.phase}.mp3`),x.sha256);
 for(const r of rows)for(const b of r.beats){const x=vfx[b.visual];assert.ok(x,b.visual);assert.ok(existsSync(file(x.flight)));assert.ok(existsSync(file(x.contact)));}
 assert.ok(existsSync(file('patches/standalone-combo-miste-02-it.webp')));assert.ok(existsSync(file('patches/standalone-combo-ghiaccio-03-it.webp')));assert.equal(STANDALONE_COMBO_BY_ID['standalone-combo-miste-02'].name,'Rete dei Conduttori');assert.equal(STANDALONE_COMBO_BY_ID['standalone-combo-ghiaccio-03'].attackName,'Muro di Cristalli Glaciali');
});
