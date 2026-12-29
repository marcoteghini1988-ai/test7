#!/usr/bin/env python3
from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def one(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a));s=s.replace(a,b,1)
one('const packPreviewOnly=true;const originalPackPhase=',"const packPreviewOnly=!['trovato','usato'].includes(localStorage.getItem(Key));const originalPackPhase=")
one('\n delete receipts[1];','\n if(packPreviewOnly)delete receipts[1];')
one("const p=await frameElement?.gravitaWallet?.previewPack?.();\n   if(!p?.ok||p.cards?.length!==7)return {ok:false,reason:'catalogo'};\n   return {ok:true,cards:p.cards,note:'Anteprima: nessun accredito. Leggendaria esclusiva da approvare.'};", """let p;
   if(packPreviewOnly){p=await frameElement?.gravitaWallet?.previewPack?.();if(!p?.ok||p.cards?.length!==7)return {ok:false,reason:'catalogo'};return {...p,note:'Anteprima: nessun accredito.'};}
   d.dataset.riscossione='pack';
   try{p=await frameElement?.gravitaWallet?.claimPack?.();}finally{delete d.dataset.riscossione;}
   return p?.ok&&p.cards?.length===7?p:{ok:false,reason:p?.reason||'catalogo'};""")
p.write_text(s)
