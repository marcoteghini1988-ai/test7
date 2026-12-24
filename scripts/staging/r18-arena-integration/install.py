#!/usr/bin/env python3
import os,sys,pathlib,shutil,json,re
HERE=pathlib.Path(__file__).resolve().parent
STAGE=pathlib.Path(sys.argv[1]).resolve(); assert os.environ.get('ECLISSI_STAGE_ONLY')=='1' and STAGE.name in ('dist-stage','dist-staging'), 'stage only'
BASE=STAGE/'campagna/arene-elementali'
SLUGS='fulmine luce acqua ombra metallo ghiaccio vento fuoco terra gravita'.split()
def sub(s,a,b):
 assert s.count(a)==1,(a,s.count(a));return s.replace(a,b)
def edit(path,fn):
 s=path.read_text();path.write_text(fn(s))
def adapters(s):
 return sub(s,"(point,phase=room.dataset.fase||'prima')=>engine(phase==='aperta'?point-1:0,phase,Math.abs(point-Math.round(point))<.002)","(point,phase=room.dataset.fase||'prima',settled=true)=>engine(phase==='aperta'?point-1:0,phase,settled&&Math.abs(point-Math.round(point))<.002)")
def special(s):
 ful="openArenaWager('fulmine')" in s
 s=s.replace('390','440')
 s=s.replace('paint?.(point,phase());','paint?.(point,phase(),Math.abs(point-goal)<.002&&!drag?.horizontal);') if ful else s.replace('paint?.(point);','paint?.(point,phase(),Math.abs(point-goal)<.002&&!drag?.horizontal);')
 s=s.replace('paint?.(point,f);','paint?.(point,f,Math.abs(point-goal)<.002&&!drag?.horizontal);').replace('else if(paint)paint(point);','else if(paint)paint(point,f,Math.abs(point-goal)<.002&&!drag?.horizontal);')
 s=sub(s,'function move(next){point=next;','function move(next,settled=true){point=next;').replace('point=next;paint?.(point,phase(),Math.abs(point-goal)<.002&&!drag?.horizontal);','point=next;paint?.(point,phase(),settled&&Math.abs(point-goal)<.002&&!drag?.horizontal);')
 s=sub(s,'move(next+(from-next)*(1-f)**3);','move(next+(from-next)*(1-f)**3,f===1);')
 s=sub(s,"cancelAnimationFrame(raf);goal=next;","el.dataset.arenaPortalReady='false';cancelAnimationFrame(raf);goal=next;")
 s=sub(s,'d.horizontal=true;cancelAnimationFrame(raf);',"d.horizontal=true;el.dataset.arenaPortalReady='false';cancelAnimationFrame(raf);")
 s=sub(s,'dragRAF=0;paint?.(point,phase(),Math.abs(point-goal)<.002&&!drag?.horizontal);','dragRAF=0;paint?.(point,phase(),false);')
 s=sub(s,"if(f==='rovina'||(f==='aperta'&&p.id==='boss')", "if(f==='rovina'||(f==='aperta'&&el.dataset.arenaPortalReady!=='true')||(f==='aperta'&&p.id==='boss')")
 s=sub(s,"if(paint?.approach)paint.approach(go);else go();return;","go();return;")
 s=s.replace("rotating?'Entra nel campo'","rotating?'Gioca'")
 s=s.replace('function showInfo(on){',"function showInfo(on){if(on&&(phase()!=='aperta'||el.dataset.arenaPortalReady!=='true'))return;")
 if not ful:
  s=sub(s,'commands.append(action);','commands.append(infoBtn,action);')
  s=sub(s,'rulesClose.onclick=()=>showInfo(false);','infoBtn.onclick=()=>showInfo(true);rulesClose.onclick=()=>showInfo(false);')
 return s

def generic(s):
 s=sub(s,"status.setAttribute('role','status');footer.append(tier,prize,status,enter);el.append(footer);",'''const infoBtn=btn('fa-info jade-key','Regole dell’Arena','Info'),commands=node('div','fa-commands');commands.append(infoBtn,enter);status.setAttribute('role','status');footer.append(tier,prize,status,commands);el.append(footer);
 const rules=node('section','fa-rules'),rulesClose=btn('fa-rules-close jade-key','Chiudi','Chiudi');rules.hidden=true;rules.append(node('h3','','Regole dell’Arena'),node('p','',o.slug==='gravita'?'Event Horizon è ancora in preparazione. Nessuna sfida o premio è simulato.':'Le sfide Facile, Media e Difficile assegnano rispettivamente 15, 30 e 45 Crediti '+o.element+' per ogni vittoria, entro la capienza del deposito. Sfida puntata apre il banco delle puntate.'),rulesClose);el.append(rules);
 function showRules(on){if(on&&(phase()!=='aperta'||el.dataset.arenaPortalReady!=='true'))return;rules.hidden=!on;refresh();(on?rulesClose:infoBtn).focus({preventScroll:true});}''')
 s=s.replace('390','440')
 s=sub(s,'enter.hidden=!duels;',"enter.hidden=!duels;infoBtn.hidden=!duels;if(!duels)rules.hidden=true;footer.inert=!rules.hidden;")
 s=sub(s,'viewport.inert=speaking;','viewport.inert=speaking||!rules.hidden;')
 s=s.replace("?'Sfida puntata':'Entra nel campo'","?'Sfida puntata':'Gioca'").replace("'Entra nel campo · '+entry.name.toLowerCase()","'Gioca'")
 s=sub(s,"if(dispatched||drag?.horizontal||phase()!=='aperta'||","if(dispatched||!rules.hidden||drag?.horizontal||el.dataset.arenaPortalReady!=='true'||phase()!=='aperta'||")
 s=sub(s,"if(orbit?.approach)orbit.approach(launch);else launch();","if(id==='wager')launch();else if(orbit?.approach)orbit.approach(launch);else launch();")
 s=sub(s,"selected=wrap(target,entries.length);notice='';direction=target;","el.dataset.arenaPortalReady='false';selected=wrap(target,entries.length);notice='';direction=target;")
 s=sub(s,'enter.onclick=go;door.onclick=go;','enter.onclick=go;door.onclick=go;infoBtn.onclick=()=>showRules(true);rulesClose.onclick=()=>showRules(false);')
 s=sub(s,'if(line<0)close();','if(line<0)(rules.hidden?close():showRules(false));')
 s=sub(s,"if(line>=0||!['ArrowLeft'","if(!rules.hidden||line>=0||!['ArrowLeft'")
 s=sub(s,"if(e.button!==0||!e.isPrimary||", "if(!rules.hidden||e.button!==0||!e.isPrimary||")
 s=sub(s,'d.horizontal=true;if(d.capture',"d.horizontal=true;el.dataset.arenaPortalReady='false';if(d.capture")
 return s
css='''\n/* R18 regional authored curved gallery: only a fully opened settled portal is actionable. */
.fa-room[data-fase=aperta]:not([data-arena-portal-ready=true]) :is(.fa-door,.fa-commands,.fa-name,.fa-detail){visibility:hidden!important;pointer-events:none!important}
.fa-room[data-arena-approach=true] :is(.fa-door,.fa-rostrum){visibility:hidden!important;pointer-events:none!important}
.arena-elementare-native .fa-commands{display:flex;align-items:center;justify-content:center;gap:.45rem}.arena-elementare-native .fa-commands .fa-action{min-width:0!important;flex:0 1 auto;padding-inline:1.3rem}.arena-elementare-native .fa-commands .fa-info{pointer-events:auto;min-width:0!important;padding-inline:1.25rem}
.arena-elementare-native .fa-rules:not([hidden]){position:absolute;z-index:18;inset:auto 8% 12%;width:auto;transform:none;padding:1.25rem;pointer-events:auto;max-height:65%;overflow:auto;background:rgba(13,28,34,.97);color:#e6f4f2;border:1px solid #63c0b5;border-radius:12px;box-shadow:0 8px 30px #000b;text-align:center}.arena-elementare-native .fa-rules p{line-height:1.45}.arena-elementare-native .fa-rules[hidden]{display:none!important}
'''
# Verify file transformations before any write.
patch={}
for rel in ['fulmine/arena/orbit-home-r2.js','campagna/arena-luce/orbit-hd.js']:patch[STAGE/rel]=adapters((STAGE/rel).read_text())
for rel in ['fulmine/arena/scene.js','campagna/arena-luce/room.js']:patch[STAGE/rel]=special((STAGE/rel).read_text())
for rel in ['room.js','acqua-room.js']:patch[BASE/rel]=generic((BASE/rel).read_text())
for rel in ['fulmine/arena/scene.css','campagna/arena-luce/room.css','campagna/arene-elementali/room.css']:patch[STAGE/rel]=(STAGE/rel).read_text()+css
path=BASE/'inside-field-r3.mjs';orig=path.read_text();idx=orig.index('export async function makeInside(');patch[path]=orig[:idx]+"export {makeInside,regionOrbit} from './inside-field-r18.mjs';\n"
if '--code-only' not in sys.argv:
 assets=HERE/'assets';meta=json.loads((assets/'metadata.json').read_text()); manifest={}
 for slug in SLUGS:
  m=meta[slug].copy();assert all(k in m for k in ('left','right','top','bottom','archCenterY')),slug
  for part in ('atlas','field','door'):
   name=slug+'-'+part+'.webp';source=assets/name
   if source.exists():
    assert source.read_bytes()[:4]==b'RIFF',source;m[part]='arena-art-r18/'+name
   else:
    assert part!='atlas' and (BASE/'arena-art-r8'/name).exists(),name;m[part]='arena-art-r8/'+name
  manifest[slug]=m
 (BASE/'arena-art-r18').mkdir(exist_ok=True)
 for source in assets.glob('*.webp'):shutil.copy2(source,BASE/'arena-art-r18'/source.name)
 (BASE/'arena-art-r18-manifest.mjs').write_text('export const REGIONAL_ART=Object.freeze('+json.dumps(manifest,ensure_ascii=False,separators=(',',':'))+');\n')
for name in ['arena-annulus-r18.mjs','inside-field-r18.mjs']:shutil.copy2(HERE/name,BASE/name)
for path,s in patch.items():path.write_text(s)
print('R18 regional routes installed:',len(patch),'files')
