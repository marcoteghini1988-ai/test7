#!/usr/bin/env python3
"""Stage-only first-action Hangar cue. Preserve native bay path and all mechanics."""
import os,pathlib,sys
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1'
p=pathlib.Path(sys.argv[1])/'assets/index-4C3M3Nce.js'
s=p.read_text()
if 'r126HangarFirstAction' in s:sys.exit(0)
def edit(a,b):
 global s
 assert s.count(a)==1,(a[:120],s.count(a))
 s=s.replace(a,b,1)
edit("Qui puoi sostituire il Supporto equipaggiato. Se è danneggiato, puoi mandarlo in riparazione dalla valigetta Assetto.","Tocca il Supporto sul piedistallo per cambiarlo. Se è danneggiato puoi mandarlo in riparazione dalla valigetta Assetto.")
edit("Possiamo riparare fino a due Supporti contemporaneamente. Scegli come combinare le loro abilità per la tua formazione.","Tocca il secondo Supporto sul piedistallo per scegliere quello da affiancare al primo. Nell’Hangar possiamo ripararne due alla volta.")
edit('function r125HangarGuide({bay,active,phase,allowed})','''function r126HangarFirstAction(bay){requestAnimationFrame(()=>{const target=document.querySelector('.machine-bay[data-bay="'+bay+'"] .bay-cell[aria-hidden="false"] .bay-machine');if(!target)return;const base=getComputedStyle(target).filter,glow=(base==="none"?"":base+" ")+"drop-shadow(0 0 7px rgba(255,215,132,.95))";const cue=target.animate([{filter:base},{filter:glow},{filter:base}],{duration:900,iterations:2,easing:"ease-in-out"});target.addEventListener("pointerdown",()=>cue.cancel(),{once:!0});cue.finished.catch(()=>{})})}function r125HangarGuide({bay,active,phase,allowed})''')
edit('const close=()=>{XZe(key),setStep(null)},next=()=>step+1<lines.length?setStep(step+1):close();','const close=()=>{XZe(key),setStep(null)},next=()=>step+1<lines.length?setStep(step+1):(close(),r126HangarFirstAction(bay));')
p.write_text(s)
print('R126: first-action guidance and brief native machine glow; no mechanic edits')
