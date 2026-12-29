// Reproduce old sparse and new dense page retention against exact native timeline.
// Usage: node verify-ombra-pager.mjs MOTION_MJS NATIVE_MOTION_JSON OMBRA_FRAMES_JSON
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const [motion,ledger,atlas]=process.argv.slice(2);
const {frameAt,durationFrames}=await import(pathToFileURL(resolve(motion)));
const data=JSON.parse(fs.readFileSync(ledger)),map=JSON.parse(fs.readFileSync(atlas));let result=[];
for(const side of ['support','mother']){
 const part=map.frames[side],frames=part.frames,idx=side==='support'?0:1;
 for(let loops=2;loops<=7;loops++){
  for(const mode of ['old','new']){
   let previous=-1,lead={},max=0,trans=[];
   for(let t=0;t<durationFrames(data,loops)/data.fps*1000;t+=10){
    const find=z=>frames[frameAt(data,t+z,idx,false,loops).frame][6],page=find(0),ids=new Set();
    if(mode==='old')for(const z of [0,300,800,1500,2300])ids.add(find(z));
    else for(let z=0;z<=2300&&ids.size<3;z+=40)ids.add(find(z));
    max=Math.max(max,[...ids].reduce((a,p)=>a+part.pages[p].size[0]*part.pages[p].size[1]*4,0));
    for(let p=0;p<part.pages.length;p++){if(ids.has(p)){lead[p]??=t}else delete lead[p];}
    if(page!==previous){if(previous>=0)trans.push([t,page,t-lead[page]]);previous=page;}
   }
   const minLead=Math.min(...trans.map(x=>x[2])),walkPage8=trans.filter(x=>x[1]===8).map(x=>x[2]);if(mode==='new'){assert(minLead>=1100);assert(max<105*1024*1024);assert(walkPage8.every(v=>v>=1900));}
   result.push({side,loops,mode,maxDecodedMiB:max/1048576,minLeadMs:minLead,walkPage8});
  }
 }
}
console.log(JSON.stringify(result,null,2));
