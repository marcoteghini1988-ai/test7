#!/usr/bin/env python3
import sys
from pathlib import Path

def patch_share_inventory(src):
    pairs=[
      ('function lQe({onOpen:e,owned:t}){return', 'function r195ShareBalance(){try{const s=window.EclissiShareKeys?.snapshot?.();return s?.unlimited?"∞":new Intl.NumberFormat("it-IT").format(Math.max(0,Number(s?.balance)||0))}catch{return "—"}}function lQe({onOpen:e,owned:t}){const share=r195ShareBalance();return'),
      ('"aria-label":"Oggetti raccolti · "+t+" · Apri scomparto"', '"aria-label":"Oggetti raccolti · "+t+" · Chiavi della condivisione: "+share+" · Apri scomparto"'),
      ('m.jsx("strong",{children:t})]})}const cQe=', 'm.jsxs("strong",{style:{display:"flex",alignItems:"center",justifyContent:"center",gap:"3px",lineHeight:"1.05",fontSize:"1em"},children:[m.jsx("span",{children:t}),m.jsx("span",{"aria-hidden":"true",style:{color:"#698e98",fontWeight:400},children:"·"}),m.jsx("img",{src:"/test7/collaudo-gioco/campagna/share-key.webp",alt:"Chiavi",draggable:false,style:{width:"1.3em",height:"1.3em",objectFit:"contain",filter:"drop-shadow(0 1px 2px #000b)"}}),m.jsx("span",{children:share})]})]})}const cQe='),
      ('className:"r140-object-scroll",children:[group("Indizi della Cripta"', 'className:"r140-object-scroll",children:[m.jsxs("section",{className:"r140-object-rack",style:{gridColumn:"1/-1"},children:[m.jsx("h3",{children:"Chiavi della condivisione"}),m.jsxs("div",{className:"r140-object-slot",style:{display:"grid",gridTemplateColumns:"minmax(58px,86px) 1fr auto",cursor:"default",padding:"8px 12px",gap:"12px",textAlign:"left",minHeight:"74px"},children:[m.jsx("span",{className:"inv53-art",style:{height:"64px"},children:m.jsx("img",{src:"/test7/collaudo-gioco/campagna/share-key.webp",alt:"Chiave della condivisione",draggable:false})}),m.jsxs("div",{style:{fontSize:"clamp(12px,3vw,16px)",lineHeight:"1.35"},children:[m.jsx("b",{style:{color:"#e1c994",fontWeight:600},children:"10 chiavi per baule"}),m.jsx("div",{style:{marginTop:"4px",color:"#b9d1d1",fontSize:".85em"},children:"In futuro, condividi il link del gioco per guadagnarne altre."})]}),m.jsx("strong",{"aria-label":"Chiavi disponibili: "+r195ShareBalance(),style:{fontSize:"clamp(23px,6vw,35px)",color:"#f0d496",fontVariantNumeric:"tabular-nums"},children:r195ShareBalance()})]})]}),group("Indizi della Cripta"')]
    for old,new in pairs:
      assert src.count(old)==1, f'Expected single target, found {src.count(old)}: {old[:55]}'
      src=src.replace(old,new,1)
    return src
if __name__=='__main__':
    a,b=map(Path,sys.argv[1:]); b.write_text(patch_share_inventory(a.read_text()))
