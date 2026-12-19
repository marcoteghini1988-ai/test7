#!/usr/bin/env python3
"""Patch only the disposable full-game staging source checkout."""
import os, sys
from pathlib import Path
if len(sys.argv)!=2 or os.environ.get('STAGE_NATIVE_UNLOCKS')!='1':
    raise SystemExit('STAGE_NATIVE_UNLOCKS=1 python scripts/staging/sblocca-native.py <checkout-staging>')
root=Path(sys.argv[1]).resolve()
if not (root/'src/overhaul/villageProgression.js').is_file():
    raise SystemExit('Checkout staging non valido')
changes={}
def edit(path,*pairs,helpers=()):
    f=root/path
    s=f.read_text()
    if helpers:
        sep='./' if path.startswith('src/overhaul/') else './overhaul/'
        s='import {'+', '.join(helpers)+'} from '+repr(sep+'stagingAccess.js')+';\n'+s
    for a,b in pairs:
        if s.count(a)!=1:
            raise SystemExit(f'Atteso un solo punto in {path}, trovato {s.count(a)}: {a}')
        s=s.replace(a,b)
    changes[f]=s
helper=root/'src/overhaul/stagingAccess.js'
if helper.exists():
    raise SystemExit('Patch già applicata oppure modulo in conflitto')
changes[helper]="""// This module is added by the isolated staging build only.
export const stageAccess=()=>globalThis.__eclissiStageStorage===true;
export const stagePlayerLevel=level=>stageAccess()?Math.max(100,Number(level)||1):level;
"""
edit('src/overhaul/villageProgression.js',
 ('if(now>=job.readyAt)return [id,{level:job.target,job:null}];','if(stageAccess()||now>=job.readyAt)return [id,{level:job.target,job:null}];'),
 ('const activeDeckSlot=clamp(raw?.activeDeckSlot,0,tracks.deckSlots.level-1);','const activeDeckSlot=clamp(raw?.activeDeckSlot,0,(stageAccess()?APPROVED_VILLAGE_TRACKS.deckSlots.max:tracks.deckSlots.level)-1);'),
 ("  shopRarity:approvedShopRarityForLevel(tracks.shop.level),","  shopRarity:approvedShopRarityForLevel(stageAccess()?APPROVED_VILLAGE_TRACKS.shop.max:tracks.shop.level),\n  shopAccessLevel:stageAccess()?APPROVED_VILLAGE_TRACKS.shop.max:tracks.shop.level,"),
 ("  supportBays:tracks.hangar.level-1,deckSlots:tracks.deckSlots.level,motherSlots:tracks.motherSlots.level,", "  supportBays:(stageAccess()?APPROVED_VILLAGE_TRACKS.hangar.max:tracks.hangar.level)-1,\n  deckSlots:stageAccess()?APPROVED_VILLAGE_TRACKS.deckSlots.max:tracks.deckSlots.level,motherSlots:stageAccess()?APPROVED_VILLAGE_TRACKS.motherSlots.max:tracks.motherSlots.level,"),
 ("  arenaModes:['normal',","  arenaModes:stageAccess()?['normal','wagers','arenas','daily','elite']:['normal',"),
 ("const reason=!Number.isInteger(playerLevel)||playerLevel<plan.xpLevel?'xp':(inventory?.minerals||0)<plan.minerals?'minerals':'';","const reason=stageAccess()?'':!Number.isInteger(playerLevel)||playerLevel<plan.xpLevel?'xp':(inventory?.minerals||0)<plan.minerals?'minerals':'';"),
 (" const {plan,village}=offer;\n const next=", """ const {plan,village}=offer;
 if(stageAccess()){
  const tracks={...village.tracks,[id]:{level:plan.target,job:null}};
  return {ok:true,inventory:{...inventory,village:{...village,tracks}},spent:0,finished:true,completedLevel:plan.target};
 }
 const next="""),
 (" const readyAt=now+approvedMotherRepairMinutes(source.shipId,source.rarity)*60000;"," if(stageAccess())return {ok:true,inventory:{...inventory,village:{...village,repairs:{...repairs,damaged}}}};\n const readyAt=now+approvedMotherRepairMinutes(source.shipId,source.rarity)*60000;"),
 ("const restored=state?.restored===true||validJob&&now>=job.readyAt;","const restored=state?.restored===true||validJob&&(stageAccess()||now>=job.readyAt);"),
 (" return {...progress,nextXp:playerXpThresholdForLevel(progress.level),specialCurrency:v.specialCurrency};"," const level=stagePlayerLevel(progress.level);\n return {...progress,level,nextXp:playerXpThresholdForLevel(level),specialCurrency:v.specialCurrency};"),
 helpers=('stageAccess','stagePlayerLevel'))
edit('src/overhaul/VillagePanels.jsx',
 ("if(!arenaTrial||track!=='arena'||!result.ok)return result;","if(!arenaTrial||track!=='arena'||!result.ok||result.finished)return result;"),
 ("{onCompleted?<p>","{onCompleted||stageAccess()?<p>"),
 ("    if(result.finished)played.current=true;","    if(result.finished&&onCompleted)played.current=true;"),
 helpers=('stageAccess',))
edit('src/overhaul/ShopTrialRoom.jsx',
 ("const exhausted=chosen.dailyLimit&&","const exhausted=!stageAccess()&&chosen.dailyLimit&&"),
 ("{t.draw}{chosen.dailyLimit&&' · '+t.daily}","{t.draw}{!stageAccess()&&chosen.dailyLimit&&' · '+t.daily}"),
 ("level=view.shopLevel,r=view.shopRarity;","level=view.shopAccessLevel,r=view.shopRarity;"),
 ("village.shopLevel!==level){","village.shopAccessLevel!==level){"),
 ("shopLevel:village.shopLevel,rewardPolicy:","shopLevel:village.shopAccessLevel,rewardPolicy:"),
 helpers=('stageAccess',))
edit('src/overhaul/territoryMarket.js',
 ("village.shopLevel!==level)","village.shopAccessLevel!==level)"))
edit('src/overhaul/progressionCatalog.js',
 ("if(pack.dailyLimit&&(daily.counts[pack.id]||0)>=pack.dailyLimit)","if(!stageAccess()&&pack.dailyLimit&&(daily.counts[pack.id]||0)>=pack.dailyLimit)"),
 helpers=('stageAccess',))
edit('src/overhaul/cryptProgression.js',
 ("  const owned=(collection?.cards||[]).some(c=>c.shipId===g.motherId);","  const owned=stageAccess()&&!g.designPending||(collection?.cards||[]).some(c=>c.shipId===g.motherId);"),
 ("bossDefeated:claims.has(g.bossEncounterId)","bossDefeated:stageAccess()&&!g.designPending||claims.has(g.bossEncounterId)"),
 (" const progress=approvedCryptProgress(records);"," const progress=approvedCryptProgress(records);\n if(stageAccess()){progress.stations=progress.stations.map(s=>({...s,territoryUnlocked:true}));progress.secretTerritoryUnlocked=true;}"),
 (" if((inventory?.minerals||0)<station.plan.minerals)return"," if(!stageAccess()&&(inventory?.minerals||0)<station.plan.minerals)return"),
 (" const village=normalizeApprovedVillage(inventory.village,now);\n return {ok:true,inventory:{...inventory,minerals:inventory.minerals-station.plan.minerals,", """ const village=normalizeApprovedVillage(inventory.village,now);
 if(stageAccess())return {ok:true,inventory:{...inventory,village:{...village,cryptStations:{...village.cryptStations,[element]:{restored:true,motherPlaced:false,job:null}}}}};
 return {ok:true,inventory:{...inventory,minerals:inventory.minerals-station.plan.minerals,"""),
 helpers=('stageAccess',))
edit('src/overhaul/ApprovedCryptPanel.jsx',
 ("<small>{st.plan.minerals} {words.mineral} · {st.plan.minutes/60} {words.hours}</small>","<small>{stageAccess()?'Restauro immediato in collaudo':<>{st.plan.minerals} {words.mineral} · {st.plan.minutes/60} {words.hours}</>}</small>"),
 ("{inventory.minerals>=st.plan.minerals?button:","{stageAccess()||inventory.minerals>=st.plan.minerals?button:"),
 helpers=('stageAccess',))
for f,s in changes.items():
    f.write_text(s)
print('Accesso completo di collaudo nativo:',len(changes),'file. Il runtime richiede la spia di isolamento dei salvataggi.')
