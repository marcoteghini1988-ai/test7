import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {WORLD_AUDIO_SCENES,worldAudioProfile,renderWorldMusic,renderWorldAmbience,createWorldAudio} from './worldAudio.js';
const digest=a=>createHash('sha256').update(new Uint8Array(a.buffer)).digest('hex');
const ids=[1,2,3,6,7,8,9,11,14,17,19,20];
test('all 27 scenes preserve canonical historical IDs and have unique musical motifs',()=>{
 assert.equal(WORLD_AUDIO_SCENES.length,27);
 for(const id of ids){assert.ok(worldAudioProfile('region:'+id));assert.ok(worldAudioProfile('boss:'+id).boss);}
 const keys=WORLD_AUDIO_SCENES.map(id=>JSON.stringify(worldAudioProfile(id)));
 assert.equal(new Set(keys).size,27);
 assert.equal(worldAudioProfile('boss:4'),null);
});
test('every original music loop is distinctive, bounded, deterministic and seamless',()=>{
 const seen=new Set();
 for(const id of WORLD_AUDIO_SCENES){
  const p=renderWorldMusic(id,{sampleRate:8000}), ch=p.channels[0], rh=p.channels[1]; 
  assert.ok(p.seconds>=13&&p.seconds<=30);
  assert.equal(ch.length,rh.length);assert.equal(ch[0],ch.at(-1));assert.equal(rh[0],rh.at(-1));
  let peak=0,rms=0;for(const sample of ch){assert.ok(Number.isFinite(sample));peak=Math.max(peak,Math.abs(sample));rms+=sample**2;}
  assert.ok(peak<=.761&&peak>.05);assert.ok(Math.sqrt(rms/ch.length)>.015);
  const hash=digest(ch);assert.ok(!seen.has(hash));seen.add(hash);
 }
 assert.equal(digest(renderWorldMusic('village',{sampleRate:8000}).channels[0]),digest(renderWorldMusic('village',{sampleRate:8000}).channels[0]));
});
test('each biome has a distinct bounded ambience, exact seam and distinct stereo',()=>{
 const seen=new Set();
 for(const id of ['village','battle',...ids.map(i=>'region:'+i)]){
  const p=renderWorldAmbience(id,{sampleRate:8000,seconds:3}),[l,r]=p.channels;
  assert.equal(l[0],l.at(-1));assert.equal(r[0],r.at(-1));assert.notEqual(digest(l),digest(r));
  const h=digest(l);assert.ok(!seen.has(h));seen.add(h);
 }
});
function mock(){
 const sources=[],listeners=new Map(),gains=[];
 const ctx={state:'suspended',currentTime:0,
  addEventListener:(type,fn)=>listeners.set(type,fn),removeEventListener:type=>listeners.delete(type),
  createBuffer:()=>({copyToChannel(){}}),
  createBufferSource(){const s={connect(){},disconnect(){this.disconnected=true;},start(){this.started=true;},stop(){this.stopped=true;this.onended?.();}};sources.push(s);return s;},
  createGain(){const g={gain:{value:0,setValueAtTime(v){this.value=v;},linearRampToValueAtTime(v){this.value=v;},cancelScheduledValues(){}},connect(bus){this.bus=bus;},disconnect(){this.disconnected=true;}};gains.push(g);return g;},
 };
 return {ctx,sources,listeners,gains};
}
test('controller waits for existing context unlock, uses both buses, stops and cleans resources',()=>{
 const {ctx,sources,listeners,gains}=mock(),music={},ambient={},pcm=()=>({channels:[new Float32Array(10),new Float32Array(10)],sampleRate:8000});
 let renders=0;const ctrl=createWorldAudio(ctx,music,ambient,{render:()=>{renders++;return pcm();},renderAmbience:pcm});
 assert.ok(ctrl.setScene('village'));assert.deepEqual(sources,[]);assert.equal(renders,0);
 ctx.state='running';listeners.get('statechange')();assert.equal(sources.length,2);assert.ok(sources.every(s=>s.started&&s.loop));
 assert.equal(gains[0].bus,music);assert.equal(gains[1].bus,ambient);
 ctrl.setScene('village');assert.equal(sources.length,2);
 ctrl.setScene('region:1');assert.equal(sources.length,4);assert.ok(sources[0].stopped&&sources[1].stopped);
 ctrl.stop();assert.ok(sources.every(s=>s.stopped));ctrl.setScene('village');assert.equal(renders,2,'cache reuse');
 ctrl.dispose();assert.equal(listeners.size,0);assert.ok(sources.every(s=>s.stopped&&s.disconnected));assert.equal(ctrl.setScene('battle'),false);
});
