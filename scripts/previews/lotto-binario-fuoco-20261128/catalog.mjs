import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import cards from '../../../src/fleetNext/fireOverloadCards20261128.json' with {type:'json'};
import {cardWords,textFields,CARD_TEXT_REGIONS} from './card-text.mjs';
import {restoreFireOverloadReviewAssets} from './restore-assets.mjs';
export function previewCards(root=path.resolve('.')){
 const rows=cards.map(c=>({...c,directionApproved:true,frontApproved:true,inGame:true,
  artPath:path.join(root,'asset-sources/weapon-previews/lotto-binario-fuoco-2026-11-28/art',c.kind+'-'+c.raritySlug+'.png'),
  slug:c.kind+'-'+c.raritySlug,name:cardWords(c).name,description:cardWords(c).description}));
 if(rows.length!==6)throw Error('Expected six real variants');
 for(const c of rows)for(const lang of ['en','it'])textFields(c,lang);
 return rows;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 await restoreFireOverloadReviewAssets();
 const out=path.resolve(process.argv[2]);fs.mkdirSync(out,{recursive:true});
 fs.writeFileSync(path.join(out,'manifest-carte.json'),JSON.stringify({status:'APPROVED_2026_11_28',directionsApproved:true,frontsApproved:true,inGame:true,approvalQuote:'ok',defaultLocale:'en',canvas:[3072,4608],textRegions:CARD_TEXT_REGIONS,cards:previewCards()},null,2)+'\n');
}
