import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
const root=path.dirname(new URL(import.meta.url).pathname);
const source=JSON.parse(fs.readFileSync(path.join(root,'reference-sources.json')));
const repoRoot=process.env.SOURCE_REPO_ROOT||path.resolve(root,'../../..');
const hash=b=>createHash('sha256').update(b).digest('hex');
fs.mkdirSync(path.join(root,'reference'),{recursive:true});
for(const r of source.references){
 const out=path.join(root,'reference',r.name);
 if(fs.existsSync(out)&&hash(fs.readFileSync(out))===r.sha256)continue;
 const local=path.join(repoRoot,r.path);let bytes;
 if(fs.existsSync(local))bytes=fs.readFileSync(local);
 else{
  const response=await fetch(`https://raw.githubusercontent.com/${source.repository}/${source.sourceCommit}/${r.path}`);
  if(!response.ok)throw Error(`Cannot retrieve original reference ${r.name}: ${response.status}`);
  bytes=Buffer.from(await response.arrayBuffer());
 }
 if(hash(bytes)!==r.sha256)throw Error(`Reference hash mismatch: ${r.name}`);
 fs.writeFileSync(out,bytes);
}
console.log(JSON.stringify({verifiedOriginalReferences:source.references.length,sourceCommit:source.sourceCommit}));
