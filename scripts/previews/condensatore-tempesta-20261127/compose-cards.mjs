import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {exportRobotFront} from '../export-robot-front.mjs';

const output = path.resolve(process.argv[2]);
const manifest = JSON.parse(await readFile(path.join(output, 'manifest-carte.json'), 'utf8'));
for (const card of manifest.cards) {
  await exportRobotFront(path.resolve('.'), output, card.id);
}
