#!/usr/bin/env python3
from pathlib import Path
import os,sys
if os.environ.get('ECLISSI_STAGE_ONLY')!='1': raise SystemExit('stage-only')
root=Path(sys.argv[1])
def replace(p,old,new):
 s=p.read_text()
 if s.count(old)!=1: raise RuntimeError(f'{p}: {s.count(old)} anchors')
 p.write_text(s.replace(old,new,1))
app=root/'assets/index-4C3M3Nce.js'
replace(app,"Solo chi ha recuperato tutte e dieci le Macchine Madri e tutte le gemme degli elementi può entrare. Inserisci ciascuna gemma nella porta. Gli indizi raccolti ti riveleranno l’ordine in cui riportare le Madri alle loro postazioni.","Solo chi possiede le dieci gemme degli elementi può entrare nella Cripta.")
replace(app,"Iva: recupera tutte le dieci Madri e inserisci le gemme.","La porta non è ancora pronta.")
# Preserve actual prerequisites and entrance mechanics. Outside guide only has the single narrative hint.
replace(app,'children:[m.jsxs("div",{children:[m.jsx("b",{children:"Madri "+access.owned+"/10"})','children:[!guide&&m.jsxs("div",{children:[m.jsx("b",{children:"Madri "+access.owned+"/10"})')
panel=root/'assets/ApprovedCryptPanel-DM8JgXOX.js'
replace(panel,'working=f.useRef(false);const st=', 'working=f.useRef(false),[ivaSeen,setIvaSeen]=f.useState(()=>{try{return localStorage.getItem("eclissi.cripta.iva-inside.v1")==="1"}catch{return false}}),[ivaReady,setIvaReady]=f.useState(false);const st=')
replace(panel,'function T(e){','''f.useEffect(()=>{setIvaReady(false);if(!c.inside||c.hidden||c.suspended||!o.access?.allowed||ivaSeen)return;let timer=0,stopped=false;const check=()=>{if(stopped)return;const room=document.querySelector('.crypt-lab[aria-busy="false"]');if(room&&!room.inert){setIvaReady(true);return}timer=setTimeout(check,120)};timer=setTimeout(check,120);return()=>{stopped=true;clearTimeout(timer)}},[c.inside,c.hidden,c.suspended,o.access?.allowed,ivaSeen]);function dismissIva(){try{localStorage.setItem("eclissi.cripta.iva-inside.v1","1")}catch{}setIvaSeen(true);setIvaReady(false)}
function T(e){''')
replace(panel,'return r.jsx(K,{...c,words:i,stations:o.stations,action:T,controls:z})}', '''return r.jsxs(r.Fragment,{children:[r.jsx(K,{...c,words:i,stations:o.stations,action:T,controls:z}),c.inside&&!c.hidden&&!c.suspended&&ivaReady&&!ivaSeen?r.jsx("div",{className:"r128-iva-inside-wrap",role:"dialog","aria-modal":"true","aria-label":"Iva, custode della Cripta",children:r.jsxs("section",{className:"r127-crypt-gate r128-iva-inside",children:[r.jsx("h2",{children:"Iva · Custode della Cripta"}),r.jsxs("div",{className:"r127-crypt-iva-dialog",children:[r.jsx("img",{src:"/test7/collaudo-gioco/assets/crypt-a-CGVJc8a0.webp",alt:"Iva"}),r.jsxs("div",{children:[r.jsx("p",{children:"Posiziona le Macchine Madri nelle rispettive postazioni, nell’ordine corretto. La porta nascosta si aprirà."}),r.jsx("button",{className:"jade-key",onClick:dismissIva,children:"Ho capito"})]})]})]})}):null]})}''')
css=root/'r127-crypt-door.css'
with css.open('a') as f:f.write('''
/* R128: suppress platform blue tap rectangle for the exterior character, without affecting building buttons. */
button.r127-crypt-curator,
button.r127-crypt-curator:is(:active,:focus,:hover) {
  -webkit-tap-highlight-color:transparent!important;
  background:transparent!important;outline:none!important;box-shadow:none!important;
  border:0!important;appearance:none!important;-webkit-appearance:none!important;
}
button.r127-crypt-curator::before,button.r127-crypt-curator::after{content:none!important;display:none!important}
button.r127-crypt-curator:focus-visible img {filter:drop-shadow(0 0 3px #f7e9be) drop-shadow(0 2px 1px #1c1c23aa)}
.r128-iva-inside-wrap{position:fixed;inset:0;z-index:420;background:#06121b99;display:grid;place-items:center;touch-action:manipulation;isolation:isolate}
.r128-iva-inside{overflow:visible}
''')
print('R128 Iva: external gem-only hint; no tap rectangle; one-time inside guidance after scene settles')
