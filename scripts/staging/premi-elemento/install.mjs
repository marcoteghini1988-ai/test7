import {readFile,writeFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
const root=resolve(process.argv[2]||'.');
if(process.env.ECLISSI_STAGE_ONLY!=='1'||basename(root)!=='dist-staging')throw Error('Solo nel gioco di collaudo.');
const style=await readFile(new URL('./prezzi.css',import.meta.url),'utf8');
for(const branch of ['fulmine/frammento','campagna/prismi']){
 const file=join(root,branch,'scene.css'), css=await readFile(file,'utf8');
 if(css.includes('--risorsa-altezza:'))throw Error('Scala dei premi già applicata a '+branch);
 await writeFile(file,css+'\n'+style);
}
