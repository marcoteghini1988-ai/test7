import fs from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
const root=resolve(process.argv[2]||'.');
if(!/stag|collaud/i.test(basename(root)))throw Error('Use staging output only');
const css='<style>#personaggi button.persona{display:none!important}</style>';
for(const name of ['fulmine/index.html','campagna/territorio.html']){
 const dest=join(root,name);
 let out=await fs.readFile(dest,'utf8');
 if(!out.includes('data-stage="eclissi-officine"')||!out.includes('</head>'))throw Error('Expected native staging city '+name);
 out=out.replace('</head>',css+'</head>').replace('Il simbolo delle spade sulla mappa indica chi puoi sfidare.','In collaudo gli incontri sono facoltativi. Scegline uno da questa lista per provarlo.');
 await fs.writeFile(dest,out);
}
