import {rollup} from 'rollup';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve} from 'node:path';

export async function buildArenaEncounter(input,output){
 const bundle=await rollup({
  input,
  plugins:[{name:'arena-three-already-installed',resolveId(id){
   if(id==='three'||id.startsWith('three/addons/'))return fileURLToPath(import.meta.resolve(id));
   return null;
  }}],
  onwarn(warn,emit){if(warn.code==='UNRESOLVED_IMPORT')throw Error('Arena 3D: import non risolto '+warn.source);emit(warn);}
 });
 try{await bundle.write({file:output,format:'es',inlineDynamicImports:true})}
 finally{await bundle.close();}
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 await buildArenaEncounter(resolve(process.argv[2]),resolve(process.argv[3]));
}
