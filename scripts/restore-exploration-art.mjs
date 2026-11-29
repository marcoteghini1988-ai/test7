// Reconstruct the original lossless HD art for review/export. Runtime uses the
// optimized WebP siblings in public/exploration/ for the StackBlitz monitor.
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = path.join(root, 'asset-sources/exploration');
const target = path.join(root, 'public/exploration');
const { images } = JSON.parse(await readFile(path.join(source, 'manifest.json'), 'utf8'));

for (const image of images) {
  const bytes = Buffer.concat(await Promise.all(image.parts.map((part) => readFile(path.join(source, part)))));
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  if (bytes.length !== image.bytes || sha256 !== image.sha256) throw Error(`Image source failed verification: ${image.file}`);
  await mkdir(target, { recursive: true });
  await writeFile(path.join(target, image.file), bytes);
  console.log(`Restored ${image.file}: ${bytes.length} bytes, SHA-256 ${sha256}`);
}
