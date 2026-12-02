import {mkdir, copyFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);

// Historical preview exports consume PNGs. Render those PNGs from the current card assets.
export async function exportRobotFront(root, output, id) {
  const sharp = require(process.env.ECLISSI_SHARP_MODULE || 'sharp');
  const source = path.join(root, 'public/assets/fleet-weapon-fronts/robot-attack');
  const base = path.join(source, id + '-text-base.webp');
  const outputFile = (folder, extension) => path.join(output, folder, id + extension);
  for (const folder of ['basi-senza-testo', 'carte-hd', 'carte-it', 'livelli-testo/en', 'livelli-testo/it']) {
    await mkdir(path.join(output, folder), {recursive: true});
  }
  await sharp(base).png().toFile(outputFile('basi-senza-testo', '.png'));
  await sharp(path.join(source, id + '.webp')).png().toFile(outputFile('carte-hd', '.png'));
  for (const locale of ['en', 'it']) {
    const engraving = path.join(source, 'text', locale, id + '.svg');
    await copyFile(engraving, outputFile('livelli-testo/' + locale, '.svg'));
    if (locale === 'it') {
      await sharp(base).composite([{input: engraving}]).png().toFile(outputFile('carte-it', '.png'));
    }
  }
}
