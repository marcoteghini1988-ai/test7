import {readFile,writeFile,copyFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Portafoglio Conchiglia: solo nel collaudo.');
const src=resolve(process.argv[2]||'.','src','overhaul');
const file=join(src,'CampagnaCollaudo.jsx'), from='bindLuceRoomPrizes(node,id);';
let code=await readFile(file,'utf8');
if(code.split(from).length!==2)throw Error('Portafoglio Conchiglia: manca aggancio nativo.');
code="import {bindConchigliaWallet} from './stagedConchigliaWalletBridge.js';\n"+code.replace(from,from+"bindConchigliaWallet(node,id);");
await Promise.all([writeFile(file,code),copyFile(new URL('./bridge.js',import.meta.url),join(src,'stagedConchigliaWalletBridge.js')),copyFile(new URL('./core.mjs',import.meta.url),join(src,'stagedConchigliaWalletCore.mjs'))]);
