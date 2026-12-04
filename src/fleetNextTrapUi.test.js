import test from 'node:test';
import assert from 'node:assert/strict';
import {projectFleetSlots,fleetEventText,fleetTurnNotice} from './fleetNext/battlePresentation.js';
const trap={id:'test-hidden-trap',source:'fixture',hidden:true,untilPly:null};
const side={defenses:[trap],attackSlots:[null,null,null],defenseSlots:[null,null]};
test('Slot Difesa e Trappola restano presenti anche senza vecchie carte attive',()=>{
 const slots=projectFleetSlots(side,[],'A');
 assert.equal(slots.length,6);assert.equal(slots[0],null);
 assert.equal(slots[2].id,'test-hidden-trap');
});
test('La trappola coperta non comunica identità e provenienza all’avversario',()=>{
 const publicView=projectFleetSlots(side,[],'B');
 assert.deepEqual(publicView[2],{hidden:true,pending:false});
 assert.doesNotMatch(JSON.stringify(publicView),/test-hidden-trap|fixture/);
});
test('La preparazione avversaria è notificata senza rivelarne la carta',()=>{
 const event={kind:'trap-set',who:'B',text:'test-hidden-trap preparata'};
 assert.equal(fleetEventText(event),'L’avversario prepara una trappola coperta.');
 assert.doesNotMatch(fleetTurnNotice([event]),/test-hidden-trap/);
});

// La Trappola Lince non può mostrare il fronte durante la preparazione.
import {card} from './fleetNext/rules.js';
import {isTrapCard} from './fleetNext/simpleEffects.js';
test('Falsa scia usa lo slot Trappola coperto anche come carta selezionata',()=>{
 const definition=card('nx-c01-04');
 assert.equal(isTrapCard(definition),true);
 const own=projectFleetSlots({defenses:[],attackSlots:[],defenseSlots:[]},['nx-c01-04'],'A','A');
 const enemy=projectFleetSlots({defenses:[],attackSlots:[],defenseSlots:[]},['nx-c01-04'],'B','A');
 assert.equal(own[2].id,'nx-c01-04');assert.equal(own[2].hidden,true);
 assert.deepEqual(enemy[2],{hidden:true,pending:false});
 assert.equal(own[1],null);
});

test('Due coperte riempiono i Counter senza esporre identità',()=>{
 const hidden={defenses:[trap,{...trap,id:'second-hidden'}]};
 const own=projectFleetSlots(hidden,[],'A','A'), publicView=projectFleetSlots(hidden,[],'B','A');
 assert.equal(own[1].id,'second-hidden');assert.equal(own[2].id,trap.id);
 assert.deepEqual(publicView.slice(1,3),[{hidden:true,pending:false},{hidden:true,pending:false}]);
});
test('Due scoperte riempiono i Counter',()=>{
 const open={defenses:[{id:'first-open',hidden:false},{id:'second-open',hidden:false}]};
 assert.deepEqual(projectFleetSlots(open).slice(1,3).map(x=>x.id),['first-open','second-open']);
});
test('La rivelazione passiva pubblica il fronte senza mutare la modalità',()=>{
 const revealed={defenses:[{...trap,publicRevealed:true}]};
 assert.equal(projectFleetSlots(revealed,[],'B','A')[2].id,trap.id);
 assert.equal(revealed.defenses[0].hidden,true);
});
