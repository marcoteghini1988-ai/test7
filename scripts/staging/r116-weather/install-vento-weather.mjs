#!/usr/bin/env node
import{readFileSync,writeFileSync}from'node:fs';import{resolve,join,basename}from'node:path';
const root=resolve(process.argv[2]||'dist-staging');if(!/stag|collaud/i.test(basename(root)))throw Error('Solo collaudo');
const p=join(root,'campagna/citta/vento/motion.js');let s=readFileSync(p,'utf8');
const a="const r=w*(.11+i*.016);",b="const r=w*(.11+i*.016)*(.86+.44*power);";
const c="(.055+.105*power)+')'",d="(.055+.260*power*power)+')'";
for(const [x,y] of [[a,b],[c,d]]){if(s.split(x).length!==2)throw Error('Expected single R113 anchor '+x);s=s.replace(x,y);}
writeFileSync(p,s);console.log('Vento retains existing gusts: instabile radius ×1.30 and peak opacity .315; stabile radius ×.992 and peak opacity .0784. No scene/gameplay changes.');
