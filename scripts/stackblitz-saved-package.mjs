// Genera il package da incollare nell'editor della copia StackBlitz esistente.
// Le scritture del terminale modificano il WebContainer, non la copia salvata.
// L'avvio predefinito legge main a ogni apertura e fissa sorgenti e immagini
// allo stesso commit. Su StackBlitz si conserva solo questo collegamento;
// codice e risorse canonici si salvano su GitHub.
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

export function savedStackblitzPackage(original,ref='main'){
 if(ref!=='main'&&!/^[a-f0-9]{40}$/.test(ref))throw Error('Usare main oppure un commit Test7 verificato (40 caratteri esadecimali).');
 const root='https://raw.githubusercontent.com/marcoteghini1988-ai/test7/';
 const code=[
  'import{readFile,writeFile}from"node:fs/promises";',
  'import{pathToFileURL}from"node:url";',
  'const saved=await readFile("package.json","utf8"),root="'+root+'",file="/tmp/eclissi-source-sync.mjs";',
  'const get=async url=>{const response=await fetch(url,{cache:"no-store",signal:AbortSignal.timeout(20000)});if(!response.ok)throw Error("Sorgente Test7 non disponibile: "+response.status);return response;};',
  'let ref="'+ref+'";',
  'if(ref==="main")ref=(await(await get("https://api.github.com/repos/marcoteghini1988-ai/test7/branches/main")).json()).commit?.sha;',
  'if(!/^[a-f0-9]{40}$/.test(ref))throw Error("Riferimento GitHub Test7 non valido.");',
  'const response=await get(root+ref+"/scripts/sync-stackblitz.mjs");',
  'await writeFile(file,await response.text());',
  'try{await(await import(pathToFileURL(file))).syncStackblitz({ref,apply:true});',
  'const env=await readFile(".env.local","utf8"),line="VITE_ASSET_ROOT="+root+ref+"/public/assets";',
  'await writeFile(".env.local",env.replace(/^VITE_ASSET_ROOT\\s*=.*$/m,line));',
  '}finally{await writeFile("package.json",saved);}',
  'console.log("Anteprima Test7 dal commit GitHub "+ref+"; sorgenti e immagini della stessa versione.");',
  'await import(pathToFileURL(process.cwd()+"/scripts/review-maglio.mjs"));'
 ].join('');
 return {...original,scripts:{...original.scripts,predev:"node --input-type=module -e '"+code+"'"}};
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const ref=process.argv.find(arg=>arg.startsWith('--ref='))?.slice(6)||'main';
 const original=JSON.parse(await readFile('package.json','utf8'));
 console.log(JSON.stringify(savedStackblitzPackage(original,ref),null,2));
}
