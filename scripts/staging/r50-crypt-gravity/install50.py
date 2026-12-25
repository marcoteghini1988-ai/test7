#!/usr/bin/env python3
"""Stage-only one-time Event Horizon grant for existing v1 collaudo saves."""
import os,sys
from pathlib import Path
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1','solo collaudo'
root=Path(sys.argv[1])/'src'/'overhaul'
p=root/'stagingCollection.js'
s=p.read_text()
old=""" if(!stageAccess()||!storage||storage.getItem(seedKey)==='done')return false;
 let inventory=readFleetInventory(storage),mothers=readShipCollection(storage),supports=readSupportCollection(storage);"""
new=""" if(!stageAccess()||!storage)return false;
 // The old complete-collection seed predates the official Event Horizon release.
 // Migrate only this Mother, once, in the scoped collaudo store. Never reseed
 // an old wallet, fleet, consumed cards, repairs, or Crypt progress.
 if(storage.getItem(seedKey)==='done'){
  const migrationKey='eclissi-collaudo-event-horizon-release:v1';
  if(!EVENT_HORIZON.releaseReady||storage.getItem(migrationKey)==='done')return false;
  const mothers=readShipCollection(storage);
  const missing=!mothers.cards.some(m=>m.shipId===EVENT_HORIZON.id);
  if(missing){
   const rarity=nativeMotherRarity(EVENT_HORIZON.id);
   const next=grantShipCopy(mothers,EVENT_HORIZON.id,rarity);
   writeShipCollection(next,storage);
  }
  storage.setItem(migrationKey,'done');
  return missing;
 }
 let inventory=readFleetInventory(storage),mothers=readShipCollection(storage),supports=readSupportCollection(storage);"""
assert s.count(old)==1, 'stage collection seed anchor'
s=s.replace(old,new,1)
p.write_text(s)
print('Cripta R50: migrazione Event Horizon solo per vecchi salvataggi di collaudo, senza reset')
