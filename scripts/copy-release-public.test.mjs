import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,readdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {copyReleasePublic,HELIOS_FILES} from './copy-release-public.mjs';
test('release preserves normal public assets and only the fixed Helios subscene',async()=>{
 const root=await mkdtemp(join(tmpdir(),'eclissi-release-'));
 try{
 const src=join(root,'public'),out=join(root,'dist-release'),hel=join(src,'world2475/scripts/overhaul');
 await mkdir(hel,{recursive:true});
 await mkdir(join(src,'assets'),{recursive:true});
 await mkdir(join(src,'world2475/assets'),{recursive:true});
 await mkdir(join(src,'world2475/static-cpu2'),{recursive:true});
 await writeFile(join(src,'assets/card.png'),'actual card');
 await writeFile(join(src,'world2475/assets/old-village.glb'),'archive');
 await writeFile(join(src,'world2475/static-cpu2/old.js'),'archive');
 await writeFile(join(hel,'region2475-assembly-preview.html'),'archive');
 for(const name of HELIOS_FILES) await writeFile(join(hel,name),name);
 await writeFile(join(hel,'helios-home.html'),'<a>V8 ↗</a>');
 await writeFile(join(hel,'helios-home.bundle.js'),'"./region2475-assembly-preview.html";"torna alla V8"');
 await copyReleasePublic(src,out);
 assert.equal(await readFile(join(out,'assets/card.png'),'utf8'),'actual card');
 assert.deepEqual(await readdir(join(out,'world2475')),['scripts']);
 assert.deepEqual((await readdir(join(out,'world2475/scripts/overhaul'))).sort(),[...HELIOS_FILES].sort());
 assert.match(await readFile(join(out,'world2475/scripts/overhaul/helios-home.bundle.js'),'utf8'),/\.\.\/\.\.\/\.\.\/index\.html/);
 assert.doesNotMatch(await readFile(join(out,'world2475/scripts/overhaul/helios-home.html'),'utf8'),/V8/);
 assert.equal(await readFile(join(src,'world2475/assets/old-village.glb'),'utf8'),'archive');
 await assert.rejects(copyReleasePublic(src,out),/already contains old world/);
 }finally{await rm(root,{recursive:true,force:true})}
});
