#!/usr/bin/env python3
"""Stage-only: open every approved bar shop at its first (Mazzi) counter,
including when a paid pack/exchange has a pending, recoverable receipt.
The existing Riprendi control and native receipt/economy functions stay intact."""
from pathlib import Path
import os,sys
assert os.getenv('ECLISSI_STAGE_ONLY')=='1','solo collaudo'
p=Path(sys.argv[1])/'src'/'overhaul'/'ShopTrialRoom.jsx'
s=p.read_text()
a="const [position,move]=useState(!pending&&(market&&regionalShopArt[market.city]||globalThis.__eclissiStageStorage===true&&!market&&!shopTrial)?0:stations.indexOf(station));"
b="""const startsAtDecks=!!(market&&regionalShopArt[market.city])||globalThis.__eclissiStageStorage===true&&!market&&!shopTrial;
 const [position,move]=useState(startsAtDecks?0:stations.indexOf(station));"""
c="const [page,go]=useState(pending?station:''),"
d="const [page,go]=useState(startsAtDecks?'':pending?station:''),"
assert s.count(a)==s.count(c)==1,'native R55 initialization anchor'
assert "const stations=['decks','packs','singles','swap'];" in s,'native counter order'
assert "const opening=page===station&&pending&&pending.stage!=='dispensed';" in s,'native receipt recovery'
assert "pending&&stations[position]===(pending.kind==='exchange'?'swap':'packs')?t.resume" in s,'native Riprendi caption'
s=s.replace(a,b,1).replace(c,d,1)
p.write_text(s)
print('R59-shop: all ordinary approved shops begin Mazzi, recover pending pack/exchange from its existing Riprendi station; no economy/layout changes.')
