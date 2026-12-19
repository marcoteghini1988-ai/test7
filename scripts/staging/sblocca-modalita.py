"""Clear the inner PvP simulation gates without pretending it is online play."""
import os,sys
from pathlib import Path
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1'
root=Path(sys.argv[1] if len(sys.argv)>1 else '.').resolve()

def edit(name, rules):
    f=root/name
    s=f.read_text()
    for a,b in rules:
        if s.count(a)!=1: raise ValueError(f'{name}: incorrect anchor count for {a!r}')
        s=s.replace(a,b,1)
    f.write_text(s)

edit('src/App.tsx', [
 ("""  const currentGlobalAdventureSector = useMemo(() => {
    if (typeof calculateGlobalAdventureSector === 'function') {
      return calculateGlobalAdventureSector(maxUnlockedPlanet, unlockedLevels);
    }
    return getGlobalCampaignSector(maxUnlockedPlanet,unlockedLevels);
  }, [maxUnlockedPlanet, unlockedLevels]);""","  const currentGlobalAdventureSector = 100; // Test access only; never records a victory."),
 ('const remainingEliteMatches = Math.max(0, maxDailyEliteMatches - eliteMatchesPlayedToday);','const remainingEliteMatches = Number.POSITIVE_INFINITY;'),
 ('Gioca ({remainingEliteMatches}/10)','Gioca (senza limite)'),
 ('Affronta piloti IA. Hai 10 duelli Élite al giorno.','Affronta piloti IA. Nessun limite ai duelli in collaudo.'),
 ('${remainingEliteMatches} partite rimaste','tentativi illimitati'),
 ('  const [diamonds, setDiamonds] = useState(() => parseInt(localStorage.getItem(\'eclissi_diamonds\') || \'0\', 10));','  const [diamonds, setDiamonds] = useState(1_000_000_000);'),
 ("  const [stardust, setStardust] = useState(() => parseInt(localStorage.getItem('eclissi_stardust') || '100', 10));","  const [stardust, setStardust] = useState(1_000_000_000);"),
 ("  const [voidCrystals, setVoidCrystals] = useState(() => parseInt(localStorage.getItem('eclissi_void_crystals') || '0', 10));","  const [voidCrystals, setVoidCrystals] = useState(1_000_000_000);"),
 ("  const [primordialMatter, setPrimordialMatter] = useState(() => parseInt(localStorage.getItem('eclissi_primordial_matter') || '0', 10));","  const [primordialMatter, setPrimordialMatter] = useState(1_000_000_000);"),
 ('      const res = calculateStardustOverflow(prev, amount, walletCap, voidCrystals, maxVoid, hasStabilizedRift1);','      const res = calculateStardustOverflow(prev, amount, 1_000_000_000, voidCrystals, maxVoid, hasStabilizedRift1);'),
 ('if (next >= tankConfig.maxVoid) return tankConfig.maxVoid;','if (next >= 1_000_000_000) return 1_000_000_000;'),
 ('if (next >= tankConfig.maxPrimordial) return tankConfig.maxPrimordial;','if (next >= 1_000_000_000) return 1_000_000_000;'),
])

edit('src/overhaul/campaignTreasures.js',[('keyOwned:grantedKeys.has(chest.keyId)','keyOwned:true')])

edit('src/overhaul/villageProgression.js', [
    ('const plan=plans[id]?.[track.level-1];',
     "const plan=plans[id]?.[track.level-1]??(stageAccess()&&id==='shop'&&track.level===4?{xpLevel:1,minerals:1,minutes:1}:null);"),
    ('complete:map.availableAtStart||Array.isArray(required)&&required.length>0&&required.every(id=>collected.includes(id))',
     'complete:map.availableAtStart||Array.isArray(required)&&required.length>0&&(stageAccess()||required.every(id=>collected.includes(id)))'),
])
edit('src/overhaul/campaignTreasures.js', [
    ('if(!required||!required.every(id=>village.mapFragments[map].includes(id)))return null;','if(!required)return null;'),
])
