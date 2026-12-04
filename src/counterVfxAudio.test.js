import test from 'node:test';
import assert from 'node:assert/strict';
import {counterVfxSoundPlan,synthesizeCounterVfx} from './counterVfxAudio.js';
test('Ten elemental Counter cues are original, finite stereo Foley with controlled headroom',()=>{
 const fingerprints=[];
 for(let n=6;n<=15;n++){
  const id='D'+String(n).padStart(2,'0'),spec=counterVfxSoundPlan('counter-vfx-'+id+'-prevent');
  assert.equal(spec.family,id);
  const {channels}=synthesizeCounterVfx(spec,12000);
  assert.equal(channels.length,2);assert.equal(channels[0].length,channels[1].length);
  let energy=0;for(const sample of channels[0]){assert.ok(Number.isFinite(sample));assert.ok(Math.abs(sample)<1);energy+=sample*sample;}
  assert.ok(energy>0.001,id);fingerprints.push(energy.toFixed(5));
 }
 assert.equal(new Set(fingerprints).size,10);
 assert.equal(counterVfxSoundPlan('normal-shot'),null);
});
