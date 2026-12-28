#!/usr/bin/env python3
"""R137 stage-only selected deck combat routing. Preserve unrelated bundle updates."""
import pathlib,sys,os,json
assert os.environ.get("ECLISSI_STAGE_ONLY")=="1"
root=pathlib.Path(sys.argv[1]).resolve()
assert root.name in ("dist-stage","dist-staging")
p=root/"assets/index-4C3M3Nce.js"
s=p.read_text()
edits=json.loads("[[\"function xQ(e,t,a,i,n={},r=null){\",\"function xQ(e,t,a,i,n={},r=null,r137Exact=false){\"],[\"T=du(zTe(a,e,s,{independentSupports:g}),v),C={ships:[o]\",\"T=du(r137Exact?[...a]:zTe(a,e,s,{independentSupports:g}),v),C={ships:[o]\"],[\"robotAttackOverhaul:N=!1,robotIndependentHits:k=!1}={}){const z=u?Bne\",\"robotAttackOverhaul:N=!1,robotIndependentHits:k=!1,exactPlayerDeck:r137Exact=!1}={}){const z=u?Bne\"],[\"xQ(e,E===ha&&Ps(C)?Ep(e,C):t,n,A+11,l,v),B:xQ\",\"xQ(e,E===ha&&Ps(C)?Ep(e,C):t,n,A+11,l,v,r137Exact),B:xQ\"],[\"const base=JF(inventory),j=AH(inventory,T.shipId,L,base.ok?base.deck:iie());if(!j.complete)throw Error(\\\"Completa il mazzo attivo nell’Assetto prima della sfida.\\\");\",\"const base=JF(inventory);if(!base.ok)throw Error(base.reason);const j={baseDeck:base.deck};\"],[\"deckA:j.baseDeck,deckB:deck,supportRosterA:K\",\"deckA:j.baseDeck,exactPlayerDeck:true,deckB:deck,supportRosterA:K\"],[\"const _=C?JF(A):null,W=y?JF(A):null,H=y?{ok:!0,deck:W!=null&&W.ok?W.deck:null}:v?{ok:!0,deck:v.deck}:_&&(_.ok||!s&&!(c&&d&&globalThis.__eclissiStageStorage===!0))?_:{ok:!0,deck:iie()};if(!H.ok)throw new Error(H.reason);const j=v?{baseDeck:v.deck}:AH(A,T.shipId,L,H.deck);if(x&&!s&&!(c&&d&&globalThis.__eclissiStageStorage===!0)&&j.baseDeck.length!==40)throw new Error(\\\"Mazzo Assetto non più valido: ricontrolla le carte possedute.\\\");\",\"const H=v?{ok:!0,deck:v.deck}:JF(A);if(!H.ok)throw new Error(H.reason);const j={baseDeck:[...H.deck]};\"],[\"deckA:j.baseDeck,deckB:ee,supportRosterA:K\",\"deckA:j.baseDeck,exactPlayerDeck:!v,deckB:ee,supportRosterA:K\"],[\"const Oi=de<=5?5:de<=9?10:15;if(!Ya&&Ft<Oi)\",\"const r137DeckCheck=JF(Pt());if(!r137DeckCheck.ok){St(r137DeckCheck.reason);return}const Oi=de<=5?5:de<=9?10:15;if(!Ya&&Ft<Oi)\"]]")
for before,after in edits:
 assert s.count(before)==1, "R137 anchor mismatch: "+before[:100]
 s=s.replace(before,after,1)
p.write_text(s)
