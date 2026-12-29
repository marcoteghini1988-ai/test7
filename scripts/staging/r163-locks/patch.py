from pathlib import Path
import re, json, shutil, sys
src,dst=map(Path,sys.argv[1:3])
def edit(path,fn):
 p=src/path;s=p.read_text();t=fn(s);assert s!=t,path;q=dst/path;q.parent.mkdir(parents=True,exist_ok=True);q.write_text(t)
module="new URL('../campagna/r163-combination-lock.mjs',document.baseURI).href"
closed="new URL('../campagna/r163-lock-art/closed.webp',document.baseURI).href"
# Absolute CSS dimensions handled in every host. No style changes to unrelated room elements.
def mounted_simple(s,prefix):
 pat=r"const lockArt=\(\)=>\{let el=mk\('span','"+prefix+r"-lock-art'\);el\.append\(art\('lucchetto-arco','"+prefix+r"-shackle'\),art\('lucchetto-corpo','"+prefix+r"-lockbody'\)\);return el\};"
 repl=f"""const lockArt=()=>{{let el=mk('span','{prefix}-lock-art');const pic=mk('img','r163-scene-lock');pic.src={closed};pic.alt='';pic.draggable=false;pic.style.setProperty('object-fit','contain','important');el.append(pic);return el}};"""
 s,n=re.subn(pat,repl,s);assert n==1,(prefix,n);return s
def simple(s,prefix,city):
 s=mounted_simple(s,prefix)
 st=s.index(" function showLock(){");en=s.index("\n }",st)+3;old=s[st:en];assert old.count("panel.append(letters,face,error,btn('Apri il lucchetto',()=>{")==1,(prefix,old)
 gate=old[old.index("  if(panelMode"):old.index("  panelOpen")];assert gate
 # Native callback body retained except duplicate foley; shared plays physical chain.
 body=old[old.index("   s.unlocked=true;"):old.index("\n  }));dismiss();")].strip()
 body=re.sub(r'window\.__eclissiR82Local\.play\(d,[^;]*\);','',body)
 new=f""" function showLock(){{
{gate}  panel.style.visibility='hidden';panelOpen('lock','Lucchetto a combinazione','Scorri le rotelle.');
  void import({module}).then(m=>{{if(panelMode!=='lock'||!panel.isConnected){{panel.style.removeProperty('visibility');return}}m.mountCombination({{panel,root:d,letters:thresholds.map((t,i)=>s.count>=t?s.code[i]:null),code:s.code,ready:()=>s.count===5,active:()=>panelMode==='lock',onCancel:panelClose,onSuccess:()=>{{{body}}}}})}}).catch(e=>{{panel.style.removeProperty('visibility');panelClose();console.warn(e)}});
 }}"""
 return s[:st]+new+s[en:]
for p,prefix,city in [
 ('campagna/custode-ombra/custode.js','oc','ombra'),
 ('campagna/cantiere-metallo/cantiere.js','mc','metallo'),
 ('campagna/ghiaccio-interni/salvage/scene.js','iturb','ghiaccio'),
 ('campagna/vento-interni/salvage.js','wr','vento'),
 ('campagna/cantiere-fuoco/cantiere.js','fc','fuoco'),
 ('campagna/cantiere-masse-erranti/scene.js','gvcs','gravita'),
]:edit(p,lambda s,prefix=prefix,city=city:simple(s,prefix,city))
def fulmine(s,prefix):
 # Keep eye bolt and placement, reuse the same properly assembled lock sprite.
 a=f"lock.append(lockPart('attacco','{prefix}-lock-mount'),lockPart('arco','{prefix}-lock-shackle'),lockPart('corpo','{prefix}-lock-body'));return lock;"
 b=f"""const pic=node('img','r163-scene-lock');pic.src={closed};pic.alt='';pic.draggable=false;pic.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none';lock.append(lockPart('attacco','{prefix}-lock-mount'),pic);return lock;"""
 assert s.count(a)==1;s=s.replace(a,b)
 st=s.index("  function showLock(){");en=s.index("\n  }",st)+4;old=s[st:en]
 gate=old[old.index("   if(mode!=="):old.index("   showPanel")]
 new=f"""  function showLock(){{
{gate}   panel.style.visibility='hidden';showPanel('lock','Lucchetto a combinazione','Scorri le rotelle.');
   void import({module}).then(m=>{{if(mode!=='lock'||!panel.isConnected){{panel.style.removeProperty('visibility');return}}m.mountCombination({{panel,root:el,letters:letters.map((l,i)=>i<s.count?l:null),code:letters,ready:()=>s.count===3,active:()=>mode==='lock',onCancel:()=>{{clearPanel();hatch.focus({{preventScroll:true}})}},onSuccess:()=>{{s.unlocked=true;save();update();hatch.dataset.pulse='';if(!closing){{clearPanel();hatch.focus({{preventScroll:true}});status.textContent='Botola aperta. Tocca l’apertura per scendere.';}}}}}})}}).catch(e=>{{panel.style.removeProperty('visibility');clearPanel();console.warn(e)}});
  }}"""
 return s[:st]+new+s[en:]
edit('fulmine/decisioni/scene.js',lambda s:fulmine(s,'fd'))
edit('campagna/scelte-luce/scene.js',lambda s:fulmine(s,'lsc'))
def acqua(s):
 a="function lockArt(){const el=node('span','rai-lock-art');el.append(entryImage('lucchetto-arco.webp','rai-shackle'),entryImage('lucchetto-corpo.webp','rai-lockbody'));return el;}"
 b=f"""function lockArt(){{const el=node('span','rai-lock-art'),pic=node('img','r163-scene-lock');pic.src={closed};pic.alt='';pic.draggable=false;pic.style.setProperty('object-fit','contain','important');el.append(pic);return el;}}"""
 assert s.count(a)==1;s=s.replace(a,b)
 st=s.index(" function showLock(){");en=s.index("\n }",st)+3
 new=f""" function showLock(){{
  if(panelMode||mode!=='pier'||state.unlocked)return;
  panel.style.visibility='hidden';panelOpen('lock','Lucchetto a combinazione','Scorri le rotelle.');
  void import({module}).then(m=>{{if(panelMode!=='lock'||!panel.isConnected){{panel.style.removeProperty('visibility');return}}m.mountCombination({{panel,root:d,letters:THRESHOLDS.map((t,i)=>state.count>=t?state.code[i]:null),code:state.code,ready:()=>state.count===3,active:()=>panelMode==='lock',onCancel:()=>panelClose(dockLock),onSuccess:()=>{{if(dial(state,state.code)!=='open')return;saveProgress(localStorage,state);d.dataset.sgancio='';panelClose(traveler);announce('Il lucchetto scatta: la catena cade sul pontile.');timeout=setTimeout(()=>{{delete d.dataset.sgancio;update();}},reduce.matches?30:850);}}}})}}).catch(e=>{{panel.style.removeProperty('visibility');panelClose();console.warn(e)}});
 }}"""
 return s[:st]+new+s[en:]
edit('campagna/rimessa-acqua/rimessa.mjs',acqua)
def terra(s):
 # Predecode the new authored locked view before entering the room.
 s=s.replace("'gemma-terra','salvageTop','salvageTop-open'","'gemma-terra','r163-salvageTop','salvageTop-open'").replace("['gallery1','salvageTop'].includes(name)","['gallery1','r163-salvageTop','salvageTop-open'].includes(name)")
 a="function salvage({onClose}={}){\n const ui=shell('pozzo-recuperi','Pozzo dei recuperi',onClose);if(!ui)return false;"
 b="""let r163SalvageOpening=false;
function salvage({onClose}={}){
 if(openRoom||r163SalvageOpening)return false;
 const saved=read('eclissi.collaudo.terra.pozzo.v1',null),name=saved?.count===5&&saved?.open?'salvageTop-open':'r163-salvageTop';
 const pre=warm.find(x=>x.src.endsWith('/'+name+'.webp'));
 if(pre&&(!pre.complete||!pre.naturalWidth)){
  r163SalvageOpening=true;pre.decode().then(()=>{r163SalvageOpening=false;if(!document.hidden&&window.frameElement?.isConnected!==false)salvage({onClose})}).catch(error=>{r163SalvageOpening=false;console.warn('Terra: fondale non disponibile',error);onClose?.()});return true;
 }
 const ui=shell('pozzo-recuperi','Pozzo dei recuperi',onClose);if(!ui)return false;"""
 assert s.count(a)==1;s=s.replace(a,b)
 a="frame.replaceChildren(art(floor==='upper'?(s.open?'salvageTop-open':'salvageTop'):'salvageBottom','tr-bg'));";b="""const bgName=floor==='upper'?(s.open?'salvageTop-open':'r163-salvageTop'):'salvageBottom',bg=warm.find(x=>x.src.endsWith('/'+bgName+'.webp')&&x.complete&&x.naturalWidth)||art(bgName);bg.className='tr-bg';frame.replaceChildren(bg);""";assert s.count(a)==1;s=s.replace(a,b)
 a="frame.append(gate);";b=f"""if(!s.open){{const pic=mk('img','r163-scene-lock');pic.src={closed};pic.alt='';pic.draggable=false;pic.style.cssText='position:absolute;width:37%;height:85%;max-width:none;object-fit:contain;pointer-events:none;left:50%;top:50%;transform:translate(-50%,-50%)';gate.append(pic)}}frame.append(gate);""";assert s.count(a)==1;s=s.replace(a,b)
 st=s.index(" function combination(){");en=s.index("\n }",st)+3
 new=f""" function combination(){{
  if(s.open)return;panel.style.visibility='hidden';show('Lucchetto a combinazione','Scorri le rotelle.');
  void import({module}).then(m=>{{if(panel.hidden||!panel.isConnected){{panel.style.removeProperty('visibility');return}}m.mountCombination({{panel,root:d,letters:max.map((t,i)=>s.count>=t?s.code[i]:null),code:s.code,ready:()=>s.count===5,active:()=>!panel.hidden,onCancel:closePanel,onSuccess:()=>{{s.open=true;save(K,s);hide();d.dataset.motion='unlock';const open=art('salvageTop-open','tr-bg tr-opened');frame.append(open);timeout(()=>{{delete d.dataset.motion;render()}},900)}}}})}}).catch(e=>{{panel.style.removeProperty('visibility');closePanel();console.warn(e)}});
 }}"""
 return s[:st]+new+s[en:]
edit('campagna/terra-interiors/other.js',terra)
# register new assets without touching other map entries
a=dst/'asset-map.json';m=json.loads((src/'asset-map.json').read_text()) if (src/'asset-map.json').exists() else json.loads(Path('asset-map.json').read_text())
for p in ['campagna/r163-combination-lock.mjs','campagna/r163-lock-art/shackle.webp','campagna/r163-lock-art/closed.webp','campagna/terra-interiors/art/r163-salvageTop.webp']:
 m['paths'][p]='application/javascript; charset=utf-8' if p.endswith('.mjs') else 'image/webp'
a.write_text(json.dumps(m,separators=(',',':'),ensure_ascii=False))
