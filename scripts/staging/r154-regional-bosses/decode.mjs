// Lossless decode of the game's exact meshopt-compressed GLB to Blender-readable GLB.
// UVs, native skeleton, bind pose, model orientation and source texture pixels are preserved.
import fs from 'node:fs';import path from 'node:path';import {spawnSync} from 'node:child_process';
import {MeshoptDecoder} from './meshopt.mjs';
await MeshoptDecoder.ready;
const D=path.dirname(new URL(import.meta.url).pathname),ids=[2,3,6,7,11,14,19];fs.mkdirSync(path.join(D,'decoded'),{recursive:true});
for(const id of ids){
 const raw=fs.readFileSync(path.join(D,'source','boss-character-'+id+'.glb'));
 const jl=raw.readUInt32LE(12),j=JSON.parse(raw.subarray(20,20+jl)),src=raw.subarray(28+jl);
 let parts=[src],length=src.length;const append=b=>{const pad=(4-length%4)%4;if(pad){parts.push(Buffer.alloc(pad));length+=pad}const offset=length;parts.push(Buffer.from(b));length+=b.length;return offset};
 for(const v of j.bufferViews){
  const c=v.extensions?.EXT_meshopt_compression;
  if(c){const data=src.subarray(c.byteOffset||0,(c.byteOffset||0)+c.byteLength),out=new Uint8Array(c.count*c.byteStride);MeshoptDecoder.decodeGltfBuffer(out,c.count,c.byteStride,data,c.mode,c.filter||'NONE');v.buffer=0;v.byteOffset=append(out);v.byteLength=out.length;delete v.extensions.EXT_meshopt_compression;if(!Object.keys(v.extensions).length)delete v.extensions;}
 }
 const buffer=Buffer.concat(parts);
 // glTF normalized quantized vertex attributes are expanded to native float
 // values, with identical scene scale. Integer joint indices / skin weights
 // and inverse bind or animation streams remain exactly as decoded.
 const arity={SCALAR:1,VEC2:2,VEC3:3,VEC4:4},types={5120:[1,'readInt8',127],5121:[1,'readUInt8',255],5122:[2,'readInt16LE',32767],5123:[2,'readUInt16LE',65535],5125:[4,'readUInt32LE',4294967295]};
 let converted=new Set();
 for(const mesh of j.meshes)for(const prim of mesh.primitives)for(const [semantic,i] of Object.entries(prim.attributes)){
  if(!/^(POSITION|NORMAL|TANGENT|TEXCOORD_)/.test(semantic))continue;
  const a=j.accessors[i];if(a.componentType===5126||converted.has(i))continue;
  const [size,read,range]=types[a.componentType],v=j.bufferViews[a.bufferView],n=arity[a.type],stride=v.byteStride||n*size,offs=(v.byteOffset||0)+(a.byteOffset||0),out=Buffer.alloc(a.count*n*4),min=Array(n).fill(Infinity),max=Array(n).fill(-Infinity);
  for(let k=0;k<a.count;k++)for(let q=0;q<n;q++){
   let x=buffer[read](offs+k*stride+q*size);if(a.normalized)x=Math.max(-1,x/range);
   out.writeFloatLE(x,(k*n+q)*4);min[q]=Math.min(min[q],x);max[q]=Math.max(max[q],x);
  }
  a.bufferView=j.bufferViews.length;a.byteOffset=0;a.componentType=5126;a.normalized=false;if(a.min)a.min=min;if(a.max)a.max=max;
  j.bufferViews.push({buffer:0,byteOffset:append(out),byteLength:out.length,target:34962});converted.add(i);
 }
 for(const i of j.images||[]){
  if(i.mimeType!=='image/webp')continue;
  const v=j.bufferViews[i.bufferView],data=buffer.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength);
  const x=spawnSync('python',['-c','import sys,io;from PIL import Image;i=Image.open(io.BytesIO(sys.stdin.buffer.read()));i.save(sys.stdout.buffer,"PNG")'],{input:data,maxBuffer:40*1024*1024});
  if(x.status!==0)throw Error(String(x.stderr));i.bufferView=j.bufferViews.length;j.bufferViews.push({buffer:0,byteOffset:append(x.stdout),byteLength:x.stdout.length});i.mimeType='image/png';
 }
 for(const t of j.textures||[])if(t.extensions?.EXT_texture_webp){t.source=t.extensions.EXT_texture_webp.source;delete t.extensions.EXT_texture_webp;if(!Object.keys(t.extensions).length)delete t.extensions;}
 const clean=x=>(x||[]).filter(s=>!['EXT_meshopt_compression','EXT_texture_webp','KHR_mesh_quantization'].includes(s));
 j.extensionsUsed=clean(j.extensionsUsed);j.extensionsRequired=clean(j.extensionsRequired);
 const bp=(4-length%4)%4;if(bp){parts.push(Buffer.alloc(bp));length+=bp}
 j.buffers=[{byteLength:length}];
 let js=Buffer.from(JSON.stringify(j)),pad=(4-js.length%4)%4;js=Buffer.concat([js,Buffer.alloc(pad,32)]);
 let bin=Buffer.concat(parts),header=Buffer.alloc(28);header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(28+js.length+bin.length,8);header.writeUInt32LE(js.length,12);header.write('JSON',16);header.writeUInt32LE(bin.length,20);header.write('BIN\0',24);
 const result=Buffer.concat([header.subarray(0,20),js,header.subarray(20,28),bin]);
 fs.writeFileSync(path.join(D,'decoded','boss-'+id+'.glb'),result);console.log(id,result.length,j.nodes.at(-1)?.name,'converted',converted.size);
}
