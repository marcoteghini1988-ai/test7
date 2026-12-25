#!/usr/bin/env python3
"""Stage-only R39: physically open the entrance after returning from the cellar."""
from pathlib import Path
import os,sys,shutil
if os.getenv('ECLISSI_STAGE_ONLY')!='1': raise SystemExit('Stage only')
root=Path(sys.argv[1]);here=Path(__file__).parent
if not (root/'index.html').exists() or '__collaudo-storage.js' not in (root/'index.html').read_text():raise SystemExit('Expected staging build')
def replace(s,a,b):
 n=s.count(a)
 if n!=1: raise RuntimeError(f'R39 expected one anchor, found {n}: {a[:90]}')
 return s.replace(a,b)
for city,pfx,rel in [('fulmine','fd','fulmine/decisioni'),('luce','lsc','campagna/scelte-luce')]:
 dest=root/rel;p=dest/'scene.js';s=p.read_text()
 assets=['open','leaf'] if city=='fulmine' else ['open','left','right']
 for part in assets:
  name=f'{city}-{part}-r39.webp'
  shutil.copyfile(here/name,dest/name)
 prefix="const r39Door={"+','.join(f"{part}:EclissiTravelR7.img(new URL('{city}-{part}-r39.webp',base).href)" for part in assets)+"};"
 anchor=f"landing:EclissiTravelR7.img(new URL('{city}-landing-r30.webp',base).href)}};"
 s=replace(s,anchor,anchor+'\n  '+prefix)
 a=s.index('  function showRearLanding(){'); b=s.index('\n  function close(){',a)
 old=s[a:b]
 assert "rear.append(photo,turn)" in old and "hatch.focus({preventScroll:true})" in old and "el.dataset.r30Facing='entrance'" in old, 'R30 landing changed'
 template="""  let r39ExitAction=null;
  function showRearLanding(){
   mode='rearLanding';world.inert=true;footer.hidden=true;panel.hidden=true;
   const rear=node('div','r30-rear r39-rear');rear.setAttribute('role','region');rear.setAttribute('aria-label','Sei risalito dalla botola. I bauli sono alle tue spalle.');
   const art=node('div','r39-art');const photo=r10Flights.landing.cloneNode();photo.alt='Parete di ingresso, vista dalla botola appena risalita';photo.draggable=false;photo.className='r39-closed';
   const opened=r39Door.open.cloneNode();opened.alt='';opened.draggable=false;opened.className='r39-open';
   art.append(photo,opened);
   for(const name of DOORS){const part=r39Door[name].cloneNode();part.className='r39-leaf r39-'+(name==='leaf'?'single':name);part.alt='';part.draggable=false;art.append(part);}
   const controls=node('div','r39-controls');
   const turn=button('Girati',()=>{if(mode!=='rearLanding')return;r39ExitAction=null;rear.remove();delete el.dataset.r30Facing;world.inert=false;footer.hidden=false;clearPanel();hatch.focus({preventScroll:true});},'PREFIX-action r39-turn');
   const leave=button('Esci',()=>r39ExitAction?.(),'PREFIX-action r39-exit');
   const finish=()=>{if(!rear.isConnected||mode!=='rearExit')return;r39ExitAction=null;mode='owner';exit.disabled=false;close();};
   r39ExitAction=async()=>{
    if(mode!=='rearLanding')return;
    mode='rearExit';turn.disabled=true;leave.disabled=true;exit.disabled=true;
    rear.dataset.r39State='preparing';
    try{await Promise.all(Object.values(r39Door).map(im=>im.decode()));}catch{finish();return;}
    if(!rear.isConnected||mode!=='rearExit')return;
    rear.dataset.r39State='opening';
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){requestAnimationFrame(finish);return;}
    setTimeout(()=>{if(!rear.isConnected||mode!=='rearExit')return;rear.dataset.r39State='crossing';setTimeout(finish,420);},870);
   };
   controls.append(turn,leave);rear.append(art,controls);el.insertBefore(rear,title);el.dataset.r30Facing='entrance';turn.focus({preventScroll:true});
  }"""
 doors="['leaf']" if city=='fulmine' else "['left','right']"
 s=s[:a]+template.replace('DOORS',doors).replace('PREFIX',pfx)+s[b:]
 s=replace(s,'  function close(){','  function close(){\n   if(mode===\'rearLanding\'&&r39ExitAction){r39ExitAction();return;}\n   if(mode===\'rearExit\')return;')
 p.write_text(s)
 f=dest/'scene.css';css=(here/'rear.css').read_text().replace('PREFIX',pfx)
 f.write_text(f.read_text()+'\n'+css)
 print('R39 native rear landing exit installed:',rel)
