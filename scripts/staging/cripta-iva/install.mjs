import {readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo nel gioco di collaudo.');
const file=join(resolve(process.argv[2]||'.'),'src','overhaul','StageCryptCurator.js');
const before=await readFile(file,'utf8');
const anchor='const height=4.18,width=height*275/768;';
if(before.split(anchor).length!==2)throw Error('Scala del custode della Cripta inattesa.');
// Increase both image axes from the already deployed scale without changing the walking path or pivot.
await writeFile(file,before.replace(anchor,'const height=5.016,width=height*275/768;'));
