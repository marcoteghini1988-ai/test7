// Restore checksummed, approved artwork/audio assets from the bounded release chunks.
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {gunzipSync} from 'node:zlib';
const pack=new URL('../asset-sources/robot-attack-vfx-v1/',import.meta.url), output=new URL('../src/assets/robot-attack-vfx/',import.meta.url);
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const m=JSON.parse(fs.readFileSync(new URL('manifest.json',pack),'utf8'));
if(m.version!==1||m.files!==281||!Array.isArray(m.parts)||m.parts.length>20)throw Error('Invalid asset manifest');
const merged=Buffer.concat(m.parts.map(p=>{if(!/^part\d{2}\.gzchunk$/.test(p.file))throw Error('Invalid part');const b=fs.readFileSync(new URL(p.file,pack));if(b.length!==p.bytes||sha(b)!==p.sha256)throw Error('Corrupt part '+p.file);return b;}));
if(sha(merged)!==m.sha256)throw Error('Invalid archive checksum');
const list=JSON.parse(gunzipSync(merged,{maxOutputLength:16*1024*1024}).toString('utf8')),seen=new Set(),verified=[];
if(list.length!==m.files)throw Error('Incorrect asset count');
for(const e of list){if(!/^(fuoco|acqua|ghiaccio|terra|vento|metallo|luce|ombra|gravita)\/[a-zA-Z0-9_-]+\.(webp|mp3)$/.test(e.path)||seen.has(e.path))throw Error('Invalid asset path '+e.path);
 seen.add(e.path);const b=Buffer.from(e.data,'base64');if(sha(b)!==e.sha256)throw Error('Invalid asset '+e.path);verified.push([new URL(e.path,output),b]);}
for(const [target,b] of verified){fs.mkdirSync(new URL('.',target),{recursive:true});if(!fs.existsSync(target)||sha(fs.readFileSync(target))!==sha(b))fs.writeFileSync(target,b);}
console.log('Verified and restored '+verified.length+' Robot Attack visual/audio assets');
