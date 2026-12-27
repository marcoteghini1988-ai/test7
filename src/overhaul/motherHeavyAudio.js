import {HEAVY_MEDIA} from './motherHeavyMedia.js';
const raw=new Map(),buffers=new WeakMap();
function bytes(url){if(!raw.has(url)){raw.set(url,fetch(url).then(r=>{if(!r.ok)throw Error('Missing Mother sound');return r.arrayBuffer()}).catch(e=>{raw.delete(url);throw e}));}return raw.get(url);}
export function primeMotherHeavyAudio(){if(typeof window==='undefined')return;for(const m of Object.values(HEAVY_MEDIA))for(const url of [m.launch,m.contact])bytes(url).catch(()=>{});}
export function playMotherHeavyAudio(ctx,destination,type,pan,level){
 const m=/^machine-mother-(N00|C01|C02|C03|R01|E01|E02|L01|L03|L-GRAVITY)-(launch|contact)-heavy$/.exec(type||'');
 if(!m)return false;
 if(!ctx||!destination||ctx.state==='suspended')return true;
 const url=HEAVY_MEDIA[m[1]][m[2]];
 let cache=buffers.get(ctx);if(!cache){cache=new Map();buffers.set(ctx,cache);}
 if(!cache.has(url))cache.set(url,bytes(url).then(ab=>ctx.decodeAudioData(ab.slice(0))).catch(e=>{cache.delete(url);throw e;}));
 const requested=ctx.currentTime;
 cache.get(url).then(buffer=>{
  // Do not play stale effects after a tab resumes or a delayed download.
  if(ctx.state!=='running'||ctx.currentTime-requested>.20)return;
  const source=ctx.createBufferSource(),gain=ctx.createGain(),panner=ctx.createStereoPanner?.();
  source.buffer=buffer;gain.gain.value=Math.max(0,Math.min(1,level));source.connect(gain);
  if(panner){panner.pan.value=Math.max(-1,Math.min(1,pan||0));gain.connect(panner);panner.connect(destination);}else gain.connect(destination);
  source.onended=()=>{source.disconnect();gain.disconnect();panner?.disconnect();};
  source.start(0,Math.min(buffer.duration*.5,Math.max(0,ctx.currentTime-requested)));
 }).catch(()=>{});
 return true;
}
