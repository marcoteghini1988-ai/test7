#!/usr/bin/env python3
"""Apply after the independent R234 flame patch; exactly four narrow replacements."""
from pathlib import Path
import sys
p=Path(sys.argv[1]);out=Path(sys.argv[2]) if len(sys.argv)>2 else p
s=p.read_text()
def one(a,b):
 global s
 n=s.count(a);assert n==1,(a[:120],n)
 s=s.replace(a,b,1)
one("const legendary={id:'reserved-fire-legendary',name:'Robot Attack Fuoco — da approvare',rarity:'Leggendaria',reserved:true};", "const legendary={id:'weapon-dischi-last-ember-l',name:'Ultima Brace',rarity:'Leggendaria',path:art('cards/weapon-dischi-last-ember-l')};")
# No historical placeholder/legacy receipt can mask the new exclusive.
one("const settled=i=>receipts[i]?.ok===true", "if(receipts[1]&&(receipts[1].cards?.length!==7||receipts[1].cards[6]?.id!==legendary.id))delete receipts[1];\n const settled=i=>receipts[i]?.ok===true")
one("if(i===1)return {ok:false,reason:'legendary_pending'};", """if(i===1){d.dataset.riscossione='pack';let r;try{r=await frameElement?.fuocoWallet?.claimPack?.();}finally{delete d.dataset.riscossione;}return r?.ok&&r.cards?.length===7&&r.cards[6]?.id===legendary.id?r:{ok:false,reason:r?.reason||'catalogo'};}""")
one("if(mode||busy||st[1]<2||settled(1))return;if(!receipts[1]){say('La ricompensa esclusiva è in preparazione. Il baule resta disponibile.');return;}", "if(mode||busy||index!==1||st[1]<3||settled(1))return;if(localStorage.getItem(Key)!=='usato')return;if(!frameElement?.fuocoWallet?.packAvailable?.()){say('La ricompensa esclusiva è in preparazione. Il baule resta disponibile.');return;}")
out.write_text(s)
print('R234 special pack patch applied',out)
