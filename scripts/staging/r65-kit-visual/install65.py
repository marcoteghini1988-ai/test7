#!/usr/bin/env python3
from pathlib import Path
import os,sys,shutil
if os.environ.get('ECLISSI_STAGE_ONLY')!='1':raise SystemExit('Stage only')
root=Path(sys.argv[1]).resolve();here=Path(__file__).parent.resolve();o=root/'src'/'overhaul'
p=o/'Kit40Machines.jsx';s=p.read_text()
def one(s,a,b):
 if s.count(a)!=1:raise RuntimeError(('R65 anchor',a[:140],s.count(a)))
 return s.replace(a,b,1)
shutil.copyfile(here/'kitMachineVisual65.js',o/'kitMachineVisual65.js')
s=one(s,"import {hasOfficialMachineModel} from './officialMachineModels.js';","import {kitMachineVisual65} from './kitMachineVisual65.js';")
s=one(s,"import {motherMachineBattleArt,motherMachineCardAsset} from '../motherMachineArt.js';","import {motherMachineCardAsset} from '../motherMachineArt.js';")
a=s.index('export function kit40MachineArt(kind,c){');b=s.index('export const kit40Name=',a)
s=s[:a]+"export function kit40MachineArt(kind,c){return kitMachineVisual65(kind,c,ASSET_ROOT)?.art||'';}\n"+s[b:]
a=s.index('export function Kit40Art(');b=s.index('function RepairEmblem(){',a)
if s[b-7:b]=='export ':b-=7
s=s[:a]+'''export function Kit40Art({kind,unit,className='',native=true,staticPreview=false,pauseMotion=false}){
 const visual=kitMachineVisual65(kind,unit,ASSET_ROOT);if(!visual)return null;
 const {id,rarity,art,mode}=visual,key=kind+':'+id+':'+rarity+':'+unit.instanceId;
 // The approved 2.5D silhouette sits physically in the selected recess.
 // Never replace a missing 2.5D image with a historical model or wrong rarity.
 if(native&&mode==='model')return <Fleet3DModelSlot key={key} kind={kind} id={id} rarity={rarity} side="enemy" detail fitPreview staticPreview={staticPreview} pauseMotion={pauseMotion} art={art} name={kit40Name(kind,unit)}/>;
 return art?<img key={key} data-kit-machine-id={id} data-kit-machine-rarity={rarity} data-kit-machine-visual={mode} draggable={false} src={art} alt="" className={className} onError={e=>{e.currentTarget.hidden=true}}/>:null;
}
'''+s[b:]
p.write_text(s)
print('R65: Assetto uses battle/Hangar approved exact edition models and 2.5D assets; no mechanical change')
