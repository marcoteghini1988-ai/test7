import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
const root=path.resolve(process.argv[2]||'');if(process.env.ECLISSI_STAGE_ONLY!=='1'||!/stag|collaud/i.test(path.basename(root)))throw Error('R116 weather solo collaudo');
const file=path.join(root,'soundscape-r81/runtime.js');let s=fs.readFileSync(file,'utf8');
const start=s.indexOf('/* R86 — regional exterior atmosphere.');const end=s.indexOf(";(()=>{'use strict';if(window.__eclissiR92)",start);assert(start>=0&&end>start);
let r=s.slice(start,end);function one(a,b){assert.equal(r.split(a).length,2,'Exact weather anchor '+a);r=r.replace(a,b)}
one("let dead=false,active=false,lastCue=-Infinity,phase='',timer;","let dead=false,active=false,lastCue=-Infinity,phase='',timer,phaseSince=0;");
one("if(!active||phase!==p){bus.release(owner);lastCue=-Infinity;stats.loops+=slug==='acqua'?1:0;}","if(!active||phase!==p){bus.release(owner);lastCue=-Infinity;phaseSince=performance.now();stats.loops+=slug==='acqua'?1:0;}");
one("if(slug==='acqua')bus.loop(owner,'r86-weather-water-'+p,valid);","if(slug==='acqua')bus.loop(owner,'r86-weather-water-'+p,valid);\n // R116: the wind is still present in settled weather. Natural canvas gusts remain the primary trigger;\n // if low frame rate or reduced motion delays them indefinitely, render-independent ambient cue\n // after 18.5 s stable / 8.5 s unstable. Reuses existing clip, level, owner, and shared throttle.\n else if(slug==='vento'&&performance.now()-Math.max(lastCue,phaseSince)>=(p==='stabile'?18500:8500))cue({detail:{city:slug,kind:effect}});");
fs.writeFileSync(file,s.slice(0,start)+r+s.slice(end));console.log('R116 wind ambience watchdog: phase-local, no duplicate visual cue, no audio gain change');
