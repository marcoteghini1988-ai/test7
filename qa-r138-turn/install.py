#!/usr/bin/env python3
"""R138 automatic exhausted action handoff, stage-only anchored replay."""
import os,sys,pathlib,json,hashlib
assert os.environ.get("ECLISSI_STAGE_ONLY")=="1","stage replay only"
root=pathlib.Path(sys.argv[1]).resolve()
assert root.name in ("dist-stage","dist-staging","candidate"),root
p=root/"assets/index-4C3M3Nce.js"
s=p.read_text()
edits=json.loads("[[\"function me(D=H){const se=I.sides.A;return Uy(se,D.map(ve=>se.hand[ve]),{cards:D,character:Y})}\",\"function me(D=H,r138Choice=Y){const se=I.sides.A;return Ux(I,\\\"A\\\",Uy(se,D.map(ve=>se.hand[ve]),{cards:D,character:r138Choice}))}\"],[\"]);function nn(){window.clearTimeout(wt.current),sa.current=!1\",\"]);const r138AutoEndTurn=G.useRef(null);G.useEffect(()=>{if(!I||I.phase!==\\\"playing\\\"||I.turn!==\\\"A\\\"||ra||sa.current||Or||J||H.length||Nt||Bo||Date.now()>=I.deadlineMs)return;if(Vn&&Cn.current?.querySelector('.live-card-inspector select:not([disabled]),.live-card-inspector input:not([disabled])'))return;const s=I.sides.A,used=(s.characterPlayed?1:0)+(s.sequentialPlayed?.length||0);if(!used||(s.provisionalHandFrozenUntilMs||0)>Date.now())return;if(me()>0&&s.hand.length||s.hand.some((id,i)=>!Zt(id,i))||s.hand.some(id=>me([],{...Y,sacrifice:id})>0)||xn&&!Ne||jl&&!Pe)return;if(r138AutoEndTurn.current?.session===M&&r138AutoEndTurn.current.ply===I.ply)return;r138AutoEndTurn.current={session:M,ply:I.ply};Vu(!0)});function nn(){window.clearTimeout(wt.current),sa.current=!1\"],[\"Il turno termina soltanto premendo ESEGUI o allo scadere dei 30 secondi.\",\"Dopo l’ultima giocata consentita e la fine degli effetti, il turno passa automaticamente se non rimangono azioni o scelte. Puoi terminare prima con Fine turno; alla scadenza dei 30 secondi il turno termina comunque.\"],[\"Quando la mano e' piena e con ESEGUI non giochi nessuna carta\",\"Quando la mano e' piena e con Fine turno non giochi nessuna carta\"],[\"className:\\\"f3d-approved-pass\\\",\\\"aria-label\\\":\\\"ESEGUI\\\"\",\"className:\\\"f3d-approved-pass\\\",\\\"aria-label\\\":(localStorage.getItem(\\\"eclissi_lang\\\")||navigator.language||\\\"it\\\").startsWith(\\\"en\\\")?\\\"End turn\\\":\\\"Fine turno\\\"\"],[\"className:\\\"f3d-pass-label\\\",children:\\\"ESEGUI\\\"\",\"className:\\\"f3d-pass-label\\\",children:(localStorage.getItem(\\\"eclissi_lang\\\")||navigator.language||\\\"it\\\").startsWith(\\\"en\\\")?\\\"End turn\\\":\\\"Fine turno\\\"\"],[\"Se confermi ESEGUI senza usare carte\",\"Se premi Fine turno senza usare carte\"]]")
for before,after in edits:
 if s.count(after)==1 and s.count(before)==0:continue
 assert s.count(before)==1, "R138 anchor mismatch: "+before[:100]
 s=s.replace(before,after,1)
p.write_text(s)
print("R138 bundle",hashlib.sha256(p.read_bytes()).hexdigest())
