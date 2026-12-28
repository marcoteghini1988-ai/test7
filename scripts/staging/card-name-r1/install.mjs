import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import crypto from 'node:crypto';
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const spec=JSON.parse(fs.readFileSync(new URL('./patch.json',import.meta.url)));
const root=path.resolve(process.argv[2]||'dist-staging');assert.equal(sha(fs.readFileSync(path.join(root,'asset-map.json'))),spec.assetMapSha256,'exact stage asset map required');
const changes=[];
for(const row of spec.files){
 assert(!row.path.includes('..'));const file=path.join(root,row.path);let data=fs.readFileSync(file);
 assert.equal(sha(data),row.base,'exact original SHA for '+row.path);
 for(const e of [...row.edits].reverse()){
  const a=Buffer.from(e.old,'base64'),b=Buffer.from(e.new,'base64');assert(data.subarray(e.offset,e.offset+a.length).equals(a),'anchor mismatch '+row.path);
  data=Buffer.concat([data.subarray(0,e.offset),b,data.subarray(e.offset+a.length)]);
 }
 assert.equal(sha(data),row.final,'candidate hash '+row.path);assert.equal(data.length,row.size);
 changes.push({file,data});
}
for(const {file,data} of changes)fs.writeFileSync(file,data);
assert.equal(sha(fs.readFileSync(path.join(root,'asset-map.json'))),spec.assetMapSha256);
console.log('PASS exact seven-label stage patch, '+changes.length+' existing text-only files, no asset map changes');
