"""Disable campaign access prerequisites on a throwaway staging checkout."""
import os, sys
from pathlib import Path
assert os.environ.get('ECLISSI_STAGE_ONLY') == '1', 'Run on the staging checkout only'
root=Path(sys.argv[1] if len(sys.argv)>1 else '.').resolve()

def edit(path, replacements):
    file=root/path
    src=file.read_text()
    for before, after in replacements:
        if src.count(before)!=1:
            raise ValueError(f'{path}: expected exactly one anchor for {before!r}, got {src.count(before)}')
        src=src.replace(before,after,1)
    file.write_text(src)

edit('src/cityCampaignRoutes.js', [
    ('const canEnter=Number.isInteger(visiblePlanet)&&(route.planet.id<=visiblePlanet||passedPrevious);','const canEnter=true; // Collaudo: keep actual wins, open every official route.'),
    ('const available=route.encounters.filter(({sector,opponent})=>canEnter&&(sector<=max||won.includes(opponent))).map(({opponent})=>opponent);','const available=route.encounters.map(({opponent})=>opponent);'),
    ('bossAvailable:canEnter&&won.length===9,bossDefeated','bossAvailable:canEnter&&!route.guardian.designPending,bossDefeated'),
    ("const unlocked=cityLegacyProgress('terra',history)?.bossDefeated===true;","const unlocked=true; // Collaudo: Terra is not a prerequisite."),
    ('bossAvailable:unlocked&&won.length===9&&!route.guardian.designPending','bossAvailable:unlocked&&!route.guardian.designPending'),
])

edit('src/App.tsx', [
    ('const INITIAL_PLAYER_CREDITS = 200;', 'const INITIAL_PLAYER_CREDITS = 1_000_000_000;'),
])

edit('src/OfficialFleetBattle3D.jsx', [
    ('if(approved&&!approvedMotherRepairStatus(inventory,owned.instanceId).available)','if(approved&&!gravityCity&&!approvedMotherRepairStatus(inventory,owned.instanceId).available)'),
    ('if(approved&&approvedMotherRepairMinutes(owned.shipId,playerRarity)===null)','if(approved&&!gravityCity&&approvedMotherRepairMinutes(owned.shipId,playerRarity)===null)'),
    ('if(encounter&&playerDeck.baseDeck.length!==40)','if(encounter&&!gravityCity&&playerDeck.baseDeck.length!==40)'),
    ('const selection=escalation?{ok:true,deck:escalation.deck}:approved?approvedBattleDeck(inventory):{ok:true,deck:readNextDeckSelection()};','const saved=approved?approvedBattleDeck(inventory):null;\n  const selection=escalation?{ok:true,deck:escalation.deck}:saved&&(saved.ok||!gravityCity)?saved:{ok:true,deck:readNextDeckSelection()};'),
])

edit('src/overhaul/HeliosNavigation.jsx', [
    ('<dd>{value}</dd>', '<dd>{globalThis.__eclissiStageStorage===true?\'∞\':value}</dd>'),
])

edit('src/overhaul/ApprovedVillageHome.jsx', [
    ("const repairLabel=bayText.units+' · '+repair.units+'/'+APPROVED_REPAIR_UNIT_CAP+(repair.bonus?' (+'+repair.bonus+')':'');",
     "const repairLabel=bayText.units+' · '+(globalThis.__eclissiStageStorage===true?'∞':repair.units+'/'+APPROVED_REPAIR_UNIT_CAP+(repair.bonus?' (+'+repair.bonus+')':''));"),
])

edit('src/overhaul/territoryNavigation.js', [
    ('available:station.territoryUnlocked&&node.requires.every(id=>wins.has(id))','available:true'),
    ('unlocked:station.territoryUnlocked,won:status.won,total:9,bossVisible:status.bossRevealed&&station.territoryUnlocked,bossPlayable:status.bossRevealed&&station.territoryUnlocked&&!guardian.designPending','unlocked:true,won:status.won,total:9,bossVisible:true,bossPlayable:!guardian.designPending'),
])
# The canonical battle factory still validates the boss ID and design readiness.
edit('src/officialBossMotherShips.js', [
    ('if(!guardian||guardian.designPending||!approvedTerritoryVictoryStatus(guardian.order,verifiedStars).bossRevealed)return null;', 'if(!guardian||guardian.designPending)return null;'),
])

edit('src/overhaul/campaignTreasures.js', [
    ("if(!status.keyOwned)return {ok:false,reason:'missing_key',inventory};", "// In collaudo test the actual reward without collecting the cross-city key."),
])
