import {lightContactMs,secondaryStart,travelCharge,travelDeflection,travelThread,fractureMs,counterTravel} from './lightTimings.js';
const notes={tracking:[560,860,390],fan:[460,590,710],engraving:[350,1150,185],aperture:[280,640,115],solar:[180,452,89],reflection:[820,1240,610],replica:[455,620,865],projector:[440,661,880],deflector:[615,905,1140],weave:[510,660,840]};
export function renderLightCue(a,rate=24000){
 const data=new Float32Array(Math.ceil(a.duration*rate/1000)),k=a.kind,tier=a.tier||0,seq=notes[k]||notes.tracking;
 const tone=(start,duration,lo,hi,level,voice='glass')=>{
  let ph=0;const length=Math.ceil(duration*rate),offset=Math.round(start*rate);
  for(let i=0;i<length&&offset+i<data.length;i++){const t=i/rate,u=i/length;
   ph+=2*Math.PI*lo*(hi/lo)**u/rate;const wave=Math.sin(ph)+(voice==='metal'?.32*Math.sin(ph*2.43):voice==='ribbon'?.20*Math.sin(ph*2.02+.9*Math.sin(t*17)):.13*Math.sin(ph*3.01));
   const attack=Math.min(1,t/(voice==='metal'?.009:.028)),release=Math.max(0,(1-u))**1.6;
   data[offset+i]+=level*wave*attack*release;}
 };
 const chord=(start,pitches,length,volume,voice)=>pitches.forEach((p,i)=>tone(start+i*.047,length,p,p*.93,volume,voice));
 const hit=(lightContactMs[k]||1050)/1000,returnAt=hit+secondaryStart/1000;
 if(a.phase==='copy'){
  for(let i=0;i<5;i++)tone(.12+i*.15,.12,400+i*95,470+i*95,.062,'ribbon');
  chord(hit,[630,845,1050],.49,.07);tone(hit+.68,.72,880,385,.11,'ribbon');chord(hit+1.50,[395,590],.34,.075);return data;
 }
 if(a.phase==='shuffle'){
  for(let i=0;i<7;i++)tone(.12+i*.104,.14,425,500+i*24,.054,'ribbon');
  chord(hit,[430,645,860],.54,.08,'glass');tone(hit+.55,.97,685,360,.105,'ribbon');chord(hit+1.74,[480,603,722],.32,.066);return data;
 }
 if(a.phase==='absorb'){
  chord(.01,[475,680,890],.35,.105,'ribbon');tone(.16,.71,290,95,.15,'ribbon');return data;
 }
 if(a.phase==='counter'){
  chord(.02,[1170,882,605,423],.38,.096,'metal');
  tone(fractureMs/1000+.12,.93,690,220,.13,'ribbon');
  if(a.hits?.length)tone((fractureMs+counterTravel)/1000,.49,175,65,.19,'metal');return data;
 }
 if(k==='tracking'){
  for(let i=0;i<2+tier;i++)tone(.11+i*.09,.10,seq[0]+i*65,seq[0]+i*70,.065);
  tone(.39,.66,825,1080,.115,'glass');
 }else if(k==='fan'){
  for(let i=0;i<3;i++)tone(.13+i*.057,.96,seq[i],seq[0]+70,.092,'ribbon');
 }else if(k==='engraving'){
  tone(.12,.77,300,955,.13,'metal');
  if(!a.hits?.[0]?.defenseBlocked)for(let i=0;i<3;i++)tone(hit+i*.13,.14,720+i*70,420,.082,'metal');
 }else if(k==='aperture'){
  for(let i=0;i<5+tier;i++)tone(.13+i*.119,.10,560-i*27,220,.07,'metal');
  tone(hit,.37,825,245,.16);
 }else if(k==='solar'){
  chord(.15,[151,225,302],1.00,.09,'ribbon');tone(.55,.72,245,600,.145,'glass');
 }else if(k==='reflection'){
  for(let i=0;i<3;i++)tone(.15+i*.13,.65,650+i*86,430+i*48,.091,'glass');
 }else if(k==='deflector'){
  tone(.14,.80,900,460,.13,'metal');tone(.34,.52,1125,555,.055);
 }else if(k==='weave'){
  chord(.12,[420,535,650],.89,.081,'ribbon');
  if(a.veil){tone(returnAt,.86,680,360,.084,'ribbon');chord(returnAt+travelThread/1000,[505,635,750,890],.60,.075,'ribbon');}
 }
 if(a.hits?.[0]?.defenseBlocked){
  tone(hit,.38,340,170,.15,'metal');
  if(a.energy)for(let i=0;i<a.energy;i++)tone(returnAt+travelCharge/1000+i*.32,.38,660+i*120,940+i*110,.115);
  if(a.hits?.[1]){tone(returnAt,.60,475,940,.13,'ribbon');tone(returnAt+travelDeflection/1000,.42,225,94,.155,'metal');}
 }else if(a.hits?.[0]?.actualDamage>0&&!a.absorbingVeil){
  tone(hit,.48,(k==='solar'?145:215)+tier*6,k==='tracking'?160:77,.14+.012*tier,k==='engraving'?'metal':'glass');
 }
 return data;
}
export function startLightBuffer(a,context,destination){
 if(!context||context.state!=='running')return;
 const samples=renderLightCue(a),buffer=context.createBuffer(1,samples.length,24000);
 buffer.copyToChannel(samples,0);const source=context.createBufferSource();source.buffer=buffer;
 source.connect(destination);source.onended=()=>source.disconnect();source.start();
 return ()=>{try{source.stop();}catch{}};
}
