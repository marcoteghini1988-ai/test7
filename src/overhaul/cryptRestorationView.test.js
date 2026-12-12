import test from 'node:test';
import assert from 'node:assert/strict';
import {approvedCryptView} from './cryptProgression.js';

test('La prima postazione è restaurata anche prima della prima vittoria',()=>{
 const view=approvedCryptView({}, {}, 1000);
 assert.equal(view.restoredCount,1);
 assert.equal(view.stations[0].restored,true);
 assert.equal(view.completedCount,0);
 assert.equal(view.secretTerritoryUnlocked,false);
});

test('Un restauro nel vecchio salvataggio conta alla scadenza anche senza Madre',()=>{
 const initial=approvedCryptView({}, {}, 1000);
 const element=initial.stations[1].element;
 const inventory={village:{cryptStations:{[element]:{restored:false,motherPlaced:false,job:{startedAt:1000,readyAt:2000}}}}};
 assert.equal(approvedCryptView(inventory,{},1999).restoredCount,1);
 const complete=approvedCryptView(inventory,{},2000);
 assert.equal(complete.restoredCount,2);
 assert.equal(complete.completedCount,0);
 assert.equal(complete.secretTerritoryUnlocked,false);
 assert.equal(complete.portalRevealed,false);
});
