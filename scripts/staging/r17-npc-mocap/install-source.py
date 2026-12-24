#!/usr/bin/env python3
"""Install the single Home exchange motion-capture prototype after R7/R8 NPCs."""
import os,sys,pathlib,shutil
assert os.getenv('ECLISSI_STAGE_ONLY')=='1','Solo collaudo'
here=pathlib.Path(__file__).parent
root=pathlib.Path(sys.argv[1])/'src/overhaul'
staff=root/'marketStaff.jsx'
s=staff.read_text()
old='const d=localClerk(original,market),active=stop===d.stop;'
new="const local=localClerk(original,market),d=!market&&local.stop==='swap'?{...local,asset:'shop-vera-mocap',x:91.8,y:87.30,h:41.80,ratio:360/372,work:'controlla una carta nello scanner'}:local,active=stop===d.stop;"
if s.count(old)!=1: raise RuntimeError('Aggancio R7/R8 HomeMarketClerks non univoco')
s=s.replace(old,new,1).replace('const portrait={url:actorArt(d.asset,true)};', 'const portrait={url:actorArt(local.asset,true)};',1)
assets=root/'npc-motion'
assert assets.is_dir(),'Serve installazione NPC R7/R8 precedente'
for name in ['shop-vera-mocap.webp','shop-vera-mocap-still.webp']:
    shutil.copy2(here/'assets'/name,assets/name)
s=s.replace('data-staff-stop={d.stop}', 'data-staff-stop={d.stop} data-capture={d.asset==="shop-vera-mocap"?true:undefined}',1)
staff.write_text(s)
css=root/'marketStaff.css'
assert css.is_file(),'Stile NPC R7/R8 mancante'
css.write_text(css.read_text()+'\n/* Il contatto del piede e la sua ombra seguono i fotogrammi della cattura. */\n.market-room .market-staff-motion[data-capture=true]::before{display:none!important}\n.market-room .market-staff-motion[data-capture=true] img{filter:none!important}\n')
print('Vera: retarget mocap nel Banco Scambi Home; invariate altre stanze e città.')
