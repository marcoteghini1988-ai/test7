// Optional standalone GLB export for inspection in Blender/other asset tools.
import * as THREE from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {createRisanestroModel} from '../../src/risanestro3dModel.js';
import {writeFile} from 'node:fs/promises';
class Reader {
 readAsArrayBuffer(blob){blob.arrayBuffer().then(ab=>{this.result=ab;this.onloadend?.();});}
 readAsDataURL(blob){blob.arrayBuffer().then(ab=>{this.result='data:'+blob.type+';base64,'+Buffer.from(ab).toString('base64');this.onloadend?.()});}
}
globalThis.FileReader=Reader;
const {group,update}=createRisanestroModel(THREE);update(0,0);
const exp=new GLTFExporter();
const glb=await exp.parseAsync(group,{binary:true,onlyVisible:true,trs:true});
await writeFile(new URL('../../public/assets/support-3d/risanestro-common.glb',import.meta.url),Buffer.from(glb));
console.log('GLB bytes:',glb.byteLength);
