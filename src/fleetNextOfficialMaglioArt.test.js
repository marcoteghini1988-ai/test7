import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import registry from './fleetNext/approvedWeaponIntegration.json' with {type:'json'};
import {NEXT_WEAPON_COLLECTION_CARDS} from './fleetNext/nextDeckLoadout.js';
import {card,cardFacePath,cardDisplayFacePath,cardPreviewFacePath,weaponNextEvolution} from './fleetNext/rules.js';
import {cardTextFields,cardTextSvgContents,localizedCardText} from './cardTextPresentation.js';
import {createMaglioReviewBattle} from '../scripts/maglioReviewBattle.js';
import {resolvePreparedFleetTurn} from './fleetNext/combat.js';
import {fleetWeaponProjectiles,weaponVisualCards} from './maglioBattleVisuals.js';

const metal=NEXT_WEAPON_COLLECTION_CARDS.filter(c=>c.elementId==='metallic');
const entries=new Map(registry.cards.filter(c=>c.elementId==='metallic').map(c=>[c.id,c]));
const asset=path=>readFileSync(new URL('../'+path,import.meta.url));
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');

test('All 33 Metal Robot Attack cards use their approved assets, printed rules and collectible IDs',()=>{
  assert.equal(metal.length,33);
  assert.equal(entries.size,33);
  assert.equal(new Set(metal.map(c=>c.weaponFamilyId||c.id)).size,11);
  for(const definition of metal){
    const {id}=definition;
    const row=entries.get(id);
    assert.ok(row?.robotAttack,id);
    assert.equal(card(id).id,id);
    assert.equal(row.rarity,definition.rarita);
    assert.equal('public'+cardFacePath(id),row.path);
    const front=asset(row.path);
    assert.equal(front.toString('ascii',12,16),'VP8L',id);
    const dimensions=front.readUInt32LE(21);
    assert.deepEqual([(dimensions&0x3fff)+1,((dimensions>>>14)&0x3fff)+1],[3072,4608],id);
    assert.equal((dimensions>>>28)&1,1,'Missing transparency on '+id);
    for(const [path,digest] of [[cardFacePath(id),row.robotAttack.frontSha256],
      [cardDisplayFacePath(id),row.robotAttack.baseSha256],[archivePreview(id),row.robotAttack.previewSha256]]){
      const bytes=asset('public'+path);
      assert.equal(bytes.toString('ascii',8,12),'WEBP',id);
      assert.equal(sha(bytes),digest,path);
    }
    assert.equal(sha(asset(row.robotAttack.sourcePath)),row.robotAttack.sourceSha256);
    for(const lang of ['en','it']){
      const words=localizedCardText(definition,lang);
      assert.ok(words.name && words.description && words.rarity,id);
      assert.equal(words.category,'ROBOT ATTACK');
      const path=cardTextSvgContents(id,lang).match(/href="([^"]+)"/)[1];
      assert.ok(path.endsWith('/'+lang+'/'+id+'.svg'));
      const bytes=asset('public'+path);
      assert.equal(sha(bytes),row.robotAttack.textSha256[lang]);
      const fields=cardTextFields(id,lang);
      assert.ok(fields.some(f=>f.text==='ROBOT ATTACK'),id);
      assert.ok(fields.some(f=>f.text===(lang==='en'?'DURATION':'DURATA')),id);
      assert.match(bytes.toString(),/M655 3482 H2417 M660 3817 H2412/);
    }
    const next=weaponNextEvolution(id);
    if(definition.rarita==='Leggendaria')assert.equal(next,null);
    else assert.equal(next.evolutionOf,id);
  }
  const maul=metal.filter(c=>c.id.startsWith('weapon-confirmed-metallic-maglio'));
  assert.deepEqual(maul.map(c=>c.effectSpec.baseDamage),[30,46,64,83]);
  assert.deepEqual(maul.map(c=>c.effectSpec.salvoCount),[2,3,5,7]);
});

test('Metal cards from the hand deploy to either Robot Attack slot and are revealed by the real turn',()=>{
  for(const definition of metal){
    const {id}=definition;
    for(const who of ['A','B'])for(const slot of [0,1]){
      const battle=createMaglioReviewBattle({cardId:id,slot,supports:true,nowMs:1000});
      battle.turn=who;
      assert.equal(battle.sides[who].hand[0],id);
      const enemy=battle.sides[who==='A'?'B':'A'];
      const order={cards:[0],targetKind:'escort',targetId:enemy.escorts[0].id,escortSlot:0};
      const result=resolvePreparedFleetTurn(battle,who,order,1200);
      assert.equal(result.ok,true,result.reason);
      assert.ok(result.events.some(e=>e.kind==='machine-deploy' && e.cardId===id && e.machineSlot===slot),id);
      const shots=fleetWeaponProjectiles(result.events);
      assert.ok(shots.some(s=>s.cardId===id && s.actualDamage>0),id);
      assert.ok(weaponVisualCards(shots,[{id,grade:1}],result.events).some(c=>c.id===id),id);
    }
  }
});

// Preserve coverage of the original preview files when the hand uses full-scene art.
import {hasTerrainFront} from './terrainRobotFronts.js';
function archivePreview(id){
 return hasTerrainFront(id)?'/assets/fleet-weapon-fronts/robot-attack/preview/'+id+'.webp':cardPreviewFacePath(id);
}
