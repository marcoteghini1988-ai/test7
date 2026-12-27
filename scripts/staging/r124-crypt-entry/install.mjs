#!/usr/bin/env node
import {readFile,writeFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('R124 Crypt entry fix: solo collaudo');
const root=resolve(process.argv[2]||'.');if(!/stag|collaud/i.test(basename(root)))throw Error('Percorso staging richiesto');
const file=join(root,'index.html');const html=await readFile(file,'utf8');
// Dynamic Vite chunks import the canonical relative entry module path. Adding
// any query or fragment to the HTML script URL would evaluate a second copy
// of React/application/audio state when the first lazy chunk is loaded.
// The trial launcher and service worker already pin the exact stage commit.
const pattern=/(<script\b[^>]*\btype=["']module["'][^>]*\bsrc=["'])(\/test7\/collaudo-gioco\/assets\/index-[A-Za-z0-9_-]+\.js)(?:[?#][^"']*)?(["'][^>]*><\/script>)/g;
const matches=[...html.matchAll(pattern)];if(matches.length!==1)throw Error('Expected exactly one stage entry module');
const next=html.replace(pattern,'$1$2$3');if(next!==html)await writeFile(file,next);
console.log('R124 Crypt entry: canonical module URL',matches[0][2],next===html?'already canonical':'query removed');
