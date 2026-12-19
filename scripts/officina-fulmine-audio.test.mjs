import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
class Element{
 classList={toggle(){}};
 constructor(){this.dataset={};this.style={setProperty(){}};this.inner={};this.children=[]}
 setAttribute(){}
 querySelector(s){return this.inner[s]??=new Element()}
 replaceChildren(){this.children=[]}
 append(...nodes){this.children.push(...nodes)}
 addEventListener(){}
 focus(){}
}
const root=new URL('../public/fulmine/officina/',import.meta.url);
const file=name=>readFileSync(new URL(name,root),'utf8');
const clip=k=>JSON.parse(file('audio-'+k+'.js').slice('export default '.length).trim().slice(0,-1));
const samples=Object.fromEntries(['supporto','madre','stop'].map(k=>[k,clip(k)]));
for(const [k,data] of Object.entries(samples)){
 const wave=Buffer.from(data,'base64');
 assert.equal(wave.toString('ascii',0,4),'RIFF');
 assert.equal(wave.toString('ascii',8,12),'WAVE');
 assert.equal(wave.readUInt32LE(24),24000);
 assert.equal((wave.length-44)/48000,k==='stop'?.34:3.2);
}
const script=file('state.js').replaceAll('export ','')+Object.entries(samples).map(([k,v])=>'const '+k+'='+JSON.stringify(v)+';').join('')+file('app.js').replace(/^import .*;\n/gm,'');
const els=new Map(), get=id=>{if(!els.has(id))els.set(id,new Element());return els.get(id)};
const save=new Map();let now=1000,tick;
const document={getElementById:get,createElement:()=>new Element(),addEventListener(){}};
const records=[];
class FakeAudioContext{
 state='running';currentTime=1;destination={};
 createBuffer(ch,n,sr){return {duration:n/sr,getChannelData:()=>new Float32Array(n)}}
 createGain(){return {gain:{setValueAtTime(){},linearRampToValueAtTime(){},cancelAndHoldAtTime(){}},connect(){},disconnect(){}}}
 createBufferSource(){return {connect(){},disconnect(){},start(t,offset){records.push(['start',this.loop,this.buffer.duration,offset])},stop(){records.push(['stop'])}}}
}
const window={AudioContext:FakeAudioContext};window.parent=window;
runInNewContext(script,{
 document,window,atob,location:{search:'?prova=1'},URLSearchParams,Date:{now:()=>now},setInterval(fn){tick=fn},setTimeout(){},clearTimeout(){},addEventListener(){},
 localStorage:{getItem:k=>save.get(k)??null,setItem:(k,v)=>save.set(k,v)}
});
function choose(text){const b=get('controls').children.find(e=>e.textContent===text);assert.ok(b,text);b.onclick()}
function active(key,on){assert.equal(get(key+'Cell').dataset.energized,String(on));assert.equal(get(key+'Machine').dataset.cellWorking,String(on))}
for(const [key,name] of [['support','Velo Risanestro'],['mother','Voltillery']]){
 active(key,false);
 if(key==='mother')get('motherTab').onclick();
 get(key+'Machine').onclick();choose('Posiziona '+name);active(key,false);choose('Avvia');active(key,true);
 assert.deepEqual(records.at(-1),['start',true,3.2,0]);
}
get('sound-toggle').onclick();assert.deepEqual(records.at(-1),['stop']);
get('sound-toggle').onclick();assert.deepEqual(records.at(-1),['start',true,3.2,0]);
document.hidden=true;tick();assert.deepEqual(records.at(-1),['stop']);
document.hidden=false;now=2600;tick();assert.deepEqual(records.at(-1),['start',true,3.2,1.6]);
now=20000;tick();assert.deepEqual(records.at(-1),['start',false,.34,0]);
get('exit').onclick();
now=25000;get('enter').onclick();tick();
for(const key of ['support','mother'])active(key,false);
assert.equal(get('description').textContent,'Pronta per il ritiro');
get('motherMachine').onclick();choose('Ritira Voltillery');active('mother',false);
assert.deepEqual([...save.keys()],['eclissi.officina.fulmine.collaudo.v1']);
console.log('PASS: audio nelle due baie, mute, pausa in background, ripresa in fase, rilascio a fine lavoro e salvataggio isolato.');
