// Shared checks for historical Fire reviews, using the approved active WebP art.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import registry from '../src/fleetNext/approvedWeaponIntegration.json' with {type:'json'};
import {cardFacePath,cardDisplayFacePath} from '../src/fleetNext/rules.js';
const hash=b=>createHash('sha256').update(b).digest('hex');
export function assertFireRobotAttackAssets(id,legacyFrontHash) {
 const row=registry.cards.find(c=>c.id===id);
 assert.ok(row?.elementId==='plasma'&&row.robotAttack,id);
 const prefix='public/assets/fleet-weapon-fronts/';
 assert.equal(row.path,prefix+'robot-attack/'+id+'.webp');
 assert.equal(row.sha256,row.robotAttack.frontSha256);
 if(legacyFrontHash) assert.equal(row.legacyAsset.sha256,legacyFrontHash);
 assert.equal(cardFacePath(id),'/assets/fleet-weapon-fronts/robot-attack/'+id+'.webp');
 assert.equal(cardDisplayFacePath(id),'/assets/fleet-weapon-fronts/robot-attack/'+id+'-text-base.webp');
 for(const [suffix,digest] of [['.webp',row.robotAttack.frontSha256],['-text-base.webp',row.robotAttack.baseSha256]]){
  const bytes=readFileSync(prefix+'robot-attack/'+id+suffix);
  assert.equal(hash(bytes),digest,id);
  assert.equal(bytes.toString('ascii',8,16),'WEBPVP8X');
  assert.deepEqual([bytes.readUIntLE(24,3)+1,bytes.readUIntLE(27,3)+1],[3072,4608]);
 }
 for(const suffix of ['.png','-text-base.png']) assert.equal(existsSync(prefix+id+suffix),false,id);
 return row;
}
