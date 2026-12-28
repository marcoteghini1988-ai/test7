#!/usr/bin/env python3
'''R151: approved Voltillery lower challenge panel shared by restored arenas only.'''
from pathlib import Path
import hashlib,sys,os
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1'
root=Path(sys.argv[1] if len(sys.argv)>1 else 'dist-staging');assert root.name in ('dist-stage','dist-staging','candidate')
# Native galleries have identical semantic classes; alter only the lower rostrum.
# While turning, portal-ready visibility remains governed by R18 and R112.
NATIVE='''
/* R151: restored gallery control panel — approved Voltillery reference. */
html body dialog.fa-room[open][data-fase=aperta] .fa-rostrum {
 position:absolute;z-index:3;left:50%;right:auto;bottom:max(.88rem,calc(env(safe-area-inset-bottom) + .42rem));width:min(calc(100% - 1.65rem),37rem);transform:translateX(-50%);
 box-sizing:border-box;padding:.65rem .6rem .5rem;text-align:center;pointer-events:none;border-radius:1rem;
 background:linear-gradient(180deg,transparent 0,#121b247a 29%,#101921c9 62%,#111922d9 100%)!important;
 text-shadow:0 2px 4px #000,0 1px 3px #041019;color:#f9ecd4;
}
html body dialog.fa-room[open][data-fase=aperta] .fa-rostrum .fa-name {margin:0 0 .13rem;color:#ffe8b5!important;font:700 clamp(17px,4.2vw,25px)/1.15 Georgia,serif!important;}
html body dialog.fa-room[open][data-fase=aperta] .fa-rostrum .fa-detail {margin:0;color:#f9dfae!important;font:600 clamp(.76rem,3.1vw,.94rem)/1.3 Georgia,serif!important;}
html body dialog.fa-room[open][data-fase=aperta] .fa-rostrum .fa-status:not([hidden]) {margin:.38rem 0 .52rem;color:#c1edea!important;min-height:1.2em;font:600 clamp(.76rem,3.1vw,.94rem)/1.3 Georgia,serif!important;}
html body dialog.fa-room[open][data-fase=aperta] .fa-rostrum .fa-commands {display:flex;align-items:center;justify-content:center;gap:.56rem;margin:0;pointer-events:none;}
html body dialog.fa-room[open][data-fase=aperta][data-arena-portal-ready=true]:not([data-arena-approach=true]) .fa-rostrum .fa-commands button.jade-key {box-sizing:border-box;min-height:44px!important;min-width:44px!important;width:auto!important;flex:0 1 auto;padding:.4rem clamp(1.05rem,3.4vw,1.3rem)!important;margin:0!important;border:1px solid #bda06b!important;border-radius:22px!important;background:#1a2934f0!important;color:#ffefc9!important;font:700 clamp(.76rem,3.55vw,.99rem)/1.08 Georgia,serif!important;text-shadow:0 1px 2px #0f1418;box-shadow:0 .2rem .32rem #0008!important;pointer-events:auto;}
html body dialog.fa-room[open][data-fase=aperta][data-arena-portal-ready=true] .fa-rostrum .fa-commands button.fa-action:not(:disabled) {background:#2c4147!important;border-color:#ffc878!important;color:#fff3c8!important;}
html body dialog.fa-room[open][data-fase=aperta][data-arena-portal-ready=true] .fa-rostrum .fa-commands button.jade-key:disabled {opacity:.52;cursor:default;}
@media (min-aspect-ratio:9/10){html body dialog.fa-room[open][data-fase=aperta] .fa-rostrum{bottom:max(1.35rem,env(safe-area-inset-bottom));}}
@media (max-height:540px){html body dialog.fa-room[open][data-fase=aperta] .fa-rostrum{padding:.32rem .55rem;}html body dialog.fa-room[open][data-fase=aperta] .fa-rostrum .fa-status:not([hidden]){margin:.22rem 0 .4rem;}}
'''
# Home uses React semantic classes. Match the panel visual, retain all existing badges,
# unlock states, stakes/PvP/elite/other controls, handlers and access gating.
HOME='''
/* R151: Home arena — shared restored gallery panel, native Home modes preserved. */
html body .arena-room .arena-rostrum {position:absolute;inset:auto auto max(.88rem,calc(env(safe-area-inset-bottom) + .42rem)) 50%;width:min(calc(100% - 1.65rem),37rem);transform:translateX(-50%);box-sizing:border-box;padding:.65rem .6rem .5rem;border-radius:1rem;background:linear-gradient(180deg,transparent 0,#121b247a 29%,#101921c9 62%,#111922d9 100%)!important;text-align:center;color:#f9ecd4;text-shadow:0 2px 4px #000,0 1px 3px #041019;pointer-events:none;}
html body .arena-room .arena-rostrum .arena-title {margin:0 0 .13rem;color:#f9dfae;font:600 clamp(.76rem,3.1vw,.94rem)/1.3 Georgia,serif;}
html body .arena-room .arena-rostrum h2 {margin:0 0 .13rem;color:#ffe8b5;font:700 clamp(17px,4.2vw,25px)/1.15 Georgia,serif!important;}
html body .arena-room .arena-rostrum .arena-status {margin:.38rem 0 .52rem;color:#c1edea;font:600 clamp(.76rem,3.1vw,.94rem)/1.3 Georgia,serif;}
html body .arena-room .arena-rostrum .arena-actions {display:flex;align-items:center;justify-content:center;gap:.56rem;margin:0 auto;max-width:100%;}
html body .arena-room .arena-rostrum .arena-actions button.jade-key {box-sizing:border-box;min-height:44px!important;min-width:44px!important;width:auto!important;flex:0 1 auto;padding:.4rem clamp(1.05rem,3.4vw,1.3rem)!important;margin:0!important;border:1px solid #bda06b!important;border-radius:22px!important;background:#1a2934f0!important;color:#ffefc9!important;font:700 clamp(.76rem,3.55vw,.99rem)/1.08 Georgia,serif!important;box-shadow:0 .2rem .32rem #0008!important;text-shadow:0 1px 2px #0f1418;}
html body .arena-room .arena-rostrum .arena-actions button.jade-key:nth-child(2):not(:disabled) {background:#2c4147!important;border-color:#ffc878!important;color:#fff3c8!important;}
@media (min-aspect-ratio:9/10){html body .arena-room .arena-rostrum{bottom:max(1.35rem,env(safe-area-inset-bottom));}}
@media(max-height:540px){html body .arena-room .arena-rostrum{padding:.32rem .55rem;}html body .arena-room .arena-rostrum .arena-status{margin:.22rem 0 .4rem;}}
'''
for file,anchor,patch in [('fulmine/arena/scene.css','.fa-rostrum{position:absolute',NATIVE),('campagna/arena-luce/room.css','.arena-luce-native[data-fase=aperta] .fa-rostrum',NATIVE),('campagna/arene-elementali/room.css','.arena-elementare-native .fa-rostrum',NATIVE),('campagna/arene-elementali/acqua-room.css','.arena-acqua-nativa .fa-rostrum',NATIVE),('assets/index-NOLCrPSa.css','.arena-rostrum{position:absolute',HOME)]:
 p=root/file;s=p.read_text();assert anchor in s, f'R151 drift {file}'
 if patch not in s:
  assert 'R151: restored gallery control panel' not in s and 'R151: Home arena' not in s
  p.write_text(s+patch)
 print(file,hashlib.sha256(p.read_bytes()).hexdigest())
