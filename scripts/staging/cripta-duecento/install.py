#!/usr/bin/env python3
"""Stage-only Cripta economy after home-currency/install.py."""
import os,sys
from pathlib import Path
if os.getenv("STAGE_NATIVE_UNLOCKS")!="1" or len(sys.argv)!=2:raise SystemExit("stage only")
root=Path(sys.argv[1])/"src"/"overhaul"
changes={}
def edit(filename,marker,*pairs):
 p=root/filename;s=p.read_text()
 if marker in s:return
 for old,new in pairs:
  if s.count(old)!=1:raise SystemExit(f"{filename}: expected one anchor: {old}")
  s=s.replace(old,new)
 changes[p]=s
edit("stageCurrency.js","Array(10).fill(200)",
 ("Object.freeze([0,45,60,80,110,140,180,225,280,350])","Object.freeze(Array(10).fill(200))"))
edit("cryptProgression.js","stagePhysicalRestoration",
 ("  const owned=stageAccess()&&!g.designPending||(collection?.cards||[]).some(c=>c.shipId===g.motherId);","  const machineOwned=(collection?.cards||[]).some(c=>c.shipId===g.motherId);\n  const owned=stageAccess()&&!g.designPending||machineOwned;"),
 ("...(index===0?{restored:true,job:null}:{}),bossDefeated:","...(!stageAccess()&&index===0?{restored:true,job:null}:{}),machineOwned,bossDefeated:"),
 ("motherPlaced:state.motherPlaced&&owned","motherPlaced:state.motherPlaced&&(stageAccess()?machineOwned:owned)"),
 ("   return {...station,restored:record.restored,guardian,owned:record.owned,job:record.job,","   return {...station,restored:record.restored,guardian,owned:record.owned,machineOwned:record.machineOwned,job:record.job,"),
 (" if(!station?.territoryUnlocked||!station.bossDefeated||!station.owned)return {ok:false,reason:'guardian_not_defeated',inventory};",
  " const stagePhysicalRestoration=stageAccess()&&station?.territoryUnlocked;\n if(!station?.territoryUnlocked||!stagePhysicalRestoration&&(!station.bossDefeated||!station.owned))return {ok:false,reason:'guardian_not_defeated',inventory};"),
 (" if(!station?.territoryUnlocked||!station.bossDefeated||!station.owned||!station.restored)return",
  " if(!station?.territoryUnlocked||!station.bossDefeated||!station.owned||!station.restored||stageAccess()&&(station.guardian.designPending||!station.machineOwned))return"))
edit("ApprovedCryptPanel.jsx","physicalStageRestoration",
 ("  if(st.guardian.designPending)return t[11];","  const physicalStageRestoration=stageAccess()&&st.territoryUnlocked&&!st.restored;\n  if(physicalStageRestoration)return;\n  if(st.guardian.designPending)return t[11];"),
 ("  if(!st.owned)return text[1];","  if(!st.owned||stageAccess()&&st.restored&&!st.machineOwned)return text[1];"),
 ("  if(!st.territoryUnlocked||st.guardian.designPending||!st.bossDefeated||!st.owned||st.job||st.motherPlaced)return;",
  "  const physicalStageRestoration=stageAccess()&&st.territoryUnlocked&&!st.restored;\n  if(!st.territoryUnlocked||st.job||st.motherPlaced||!physicalStageRestoration&&(st.guardian.designPending||!st.bossDefeated||!st.owned||stageAccess()&&!st.machineOwned))return;"))
for p,s in changes.items():p.write_text(s)
