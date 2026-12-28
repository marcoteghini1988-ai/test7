#!/usr/bin/env python3
"""R147: disable the platform tap rectangle in every stage entry; focus follows scene silhouette."""
import os,sys,hashlib
from pathlib import Path
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1'
root=Path(sys.argv[1] if len(sys.argv)>1 else 'dist-staging')
assert root.name in ('dist-stage','dist-staging','candidate')
css=r'''
/* R147 — keep native Android/WebKit tap rectangles out of every scene.
   Explicit game controls keep their normal backgrounds, pressed states and
   keyboard focus. World objects use their own relief / silhouette instead. */
:root,:root *,:root *::before,:root *::after{-webkit-tap-highlight-color:transparent!important}
:root body :is(#strutture button.edificio,#personaggi button.persona,main:not(.interior) button[data-edificio-home],button.r112-fallback-building,button.shg-resident,button.vt-resident-sprite,button.cf68-worker,button.fd70-worker,button.f1-r132-custode,button.tf-presenza,button.loggia-custode,button.ib-actor,button.tr-actor,button.wl-resident,button.lsc-custode-hit,button.pendolo-custode):focus{outline:none!important;outline-offset:0!important}
:root body :is(#strutture button.edificio,#personaggi button.persona,main:not(.interior) button[data-edificio-home],button.r112-fallback-building,button.shg-resident,button.vt-resident-sprite,button.cf68-worker,button.fd70-worker,button.f1-r132-custode,button.tf-presenza,button.loggia-custode,button.ib-actor,button.tr-actor,button.wl-resident,button.lsc-custode-hit,button.pendolo-custode):focus-visible{filter:drop-shadow(0 0 2px #f7e5b3) drop-shadow(0 1px 3px #8f6e2d99)!important}
:root body #serrature button.serratura:focus-visible{outline-color:#f7e5b3!important}
:root body .collaudo2040-map .collaudo2040-hotspot:not([aria-current=location]):is(:hover,:focus-visible){background:transparent!important;outline-color:#fff0bd!important}
@media (hover:none),(pointer:coarse){:root body .collaudo2040-map .collaudo2040-hotspot:not([aria-current=location]):hover:not(:focus-visible){outline:0!important;background:transparent!important}}
'''
# Synchronous prelude is loaded in the main game and every city/workshop iframe.
p=root/'__collaudo-storage.js';s=p.read_text();anchor=' if(window.__eclissiStageStorage)return;'
addition=anchor+"\n // R147: visual policy is local to this document; no state or handlers changed.\n const r147Style=document.createElement('style');r147Style.id='eclissi-r147-tap-feedback';r147Style.textContent=`"+css+"`;\n (document.head||document.documentElement).append(r147Style);"
if addition not in s:
 assert s.count(anchor)==1,'R147 stage bootstrap anchor changed';s=s.replace(anchor,addition)
p.write_text(s);print(p,hashlib.sha256(p.read_bytes()).hexdigest())
# Specific authored room: icon/art feedback only, including keyboard focus.
p=root/'campagna/specchi/casa.css';s=p.read_text();anchor='/* R146 — sixty motion-compensated cels of the approved, registered artwork.'
assert s.count(anchor)==1,'R147 Casa artwork anchor changed'
extra=r'''
/* R147: guardian hit surface is transparent during tap, hover and focus.
   Any keyboard-only indication follows alpha of the standing figure. */
#casa-degli-specchi.r133-specchi button.r133-guardian,
#casa-degli-specchi.r133-specchi button.r133-guardian:is(:hover,:focus,:active){
 -webkit-tap-highlight-color:transparent!important;appearance:none!important;-webkit-appearance:none!important;
 background:transparent!important;box-shadow:none!important;border:0!important;outline:0!important;outline-offset:0!important;
}
#casa-degli-specchi.r133-specchi button.r133-guardian:focus-visible :is(.r133-person-art,.r143-pose){
 filter:drop-shadow(0 1px 2px #251c1266) drop-shadow(0 0 2px #ffedb9) drop-shadow(0 0 3px #bd9445a6)
}
#casa-degli-specchi.r133-specchi button.r133-guardian:active:not(:disabled) :is(.r133-person-art,.r143-pose){
 filter:drop-shadow(0 2px 2px #251c1266) brightness(1.055)
}
#casa-degli-specchi.r133-specchi button:is(.r133-gate,.r143-reward){-webkit-tap-highlight-color:transparent!important}
#casa-degli-specchi.r133-specchi button:is(.r133-gate,.r143-reward):focus:not(:focus-visible){outline:none!important;box-shadow:none!important}
'''
if extra not in s:s+=extra
p.write_text(s);print(p,hashlib.sha256(p.read_bytes()).hexdigest())
