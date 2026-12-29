#!/usr/bin/env python3
from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def one(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a));s=s.replace(a,b,1)
one('const packPreviewOnly=true, originalPhases=',"const packPreviewOnly=!['trovato','usato'].includes(localStorage.getItem(Key)), originalPhases=")
one('durable[1]=originalPhases[1];','if(packPreviewOnly)durable[1]=originalPhases[1];')
one('delete receipts[1];','if(packPreviewOnly)delete receipts[1];')
one('delete durable[1];','if(packPreviewOnly)delete durable[1];')
one("const p=frameElement?.ventoWallet?.previewPack?.();\n   if(!p?.ok||p.cards?.length!==7)return {ok:false,reason:'catalogo'};\n   return {...p,note:'Anteprima: leggendaria da confermare. Nessuna carta accreditata.'};", """let p;
   if(packPreviewOnly){p=frameElement?.ventoWallet?.previewPack?.();if(!p?.ok||p.cards?.length!==7)return {ok:false,reason:'catalogo'};return {...p,note:'Anteprima: nessuna carta accreditata.'};}
   d.dataset.riscossione='pack';
   try{p=await frameElement?.ventoWallet?.claimPack?.();}finally{delete d.dataset.riscossione;}
   return p?.ok&&p.cards?.length===7?p:{ok:false,reason:p?.reason||'catalogo'};""")
one("if(i!==index||busy||st[i]||i===3&&!central()||i===1&&previewKey())return;st[i]=1;save();","if(i!==index||busy||st[i]||i===3&&!central()||i===1&&previewKey())return;if(i===1&&!packPreviewOnly&&localStorage.getItem(Key)==='trovato')localStorage.setItem(Key,'usato');st[i]=1;save();")
p.write_text(s)
