import { createHash } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import { resolve } from 'node:path';
const root = resolve('public/world2475');
const manifest = JSON.parse(await readFile('docs/world2475/runtime-assets.json', 'utf8'));
if (manifest.asset_count !== 1499 || manifest.glb_count !== 702) throw new Error('V8 inventory changed');
for (const asset of [...manifest.assets, ...(manifest.official_fallbacks || [])]) {
  const path = resolve(root, asset.path);
  if (!path.startsWith(root + '/')) throw new Error('Invalid asset path');
  const bytes = await readFile(path);
  if ((await stat(path)).size !== asset.bytes || createHash('sha256').update(bytes).digest('hex') !== asset.sha256) throw new Error('Asset mismatch: ' + asset.path);
}
const index = await readFile(resolve(root, 'index.html'), 'utf8');
if (!index.includes('/world2475/scripts/overhaul/region2475-assembly-preview.html?regionalArt=4&regionalInterior=1&museum=1&campaign=1&finalValley=1')) throw new Error('Original full staging flags missing');
console.log('V8 verified: 1499 verified runtime assets, 702 GLB, full staging entry.');
