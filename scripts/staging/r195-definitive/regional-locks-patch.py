from pathlib import Path
import re
root=Path('dist-stage/campagna')
changes={
'ghiaccio-interni/locks/scene.js':('ghiaccio','Rimessa delle Turbine',False),
'caveau-metallo/scene.js':('metallo','Cantiere delle Leghe',True),
'suggelli-ombra/scene.js':('ombra','Casa del Custode',True),
'vento-interni/locks.js':('vento','Rimessa delle Pale',True),
'terra-interiors/locks.js':('terra','Pozzo dei Recuperi',False),
'dischi-rame/scene.js':('fuoco','Cantiere degli Archi Bruciati',False),
'cassaforte-gravita/scene.js':('gravita','Cantiere delle Masse Erranti',True),
}
for fn,(city,place,approved) in changes.items():
 p=root/fn;s=p.read_text()
 # Legacy preview phases must never entitle a special reward without its actual marker.
 s,n=re.subn(r' const packPreviewOnly=.*?;\n', ''' // Each of the three common locks owns one temporary starting fragment; their phases persist.
 // The special lock requires its real, physically collected fragment.
 const specialAvailable=()=>localStorage.getItem(Key)==='trovato';
 if(!['trovato','usato'].includes(localStorage.getItem(Key)))st[1]=0;
 const packPreviewOnly=false;
''',s,count=1);assert n
 s,n=re.subn(r' const save=\(\)=>\{.*?\};',r' const save=()=>write([...st]);',s,count=1);assert n
 # Always retain real receipts, discard historic previews or reserved placeholder cards.
 s,n=re.subn(r' const remember=\(i,r\)=>\{.*?\};', ''' if(receipts[1]?.preview||/anteprima|preview|nessun accredito/i.test(receipts[1]?.note||'')||receipts[1]?.cards?.some(c=>!c.id||c.reserved))delete receipts[1];
 const remember=(i,r)=>{receipts[i]=r;localStorage.setItem(RK,JSON.stringify(receipts));};''',s,count=1);assert n
 s=s.replace(' delete receipts[1];\n','\n')
 # remove all actual preview reward branch and obsolete showPreview/previewKey helpers
 s=re.sub(r' // Collaudo only:.*?\n // Nothing.*?\n (?:const (?:specialAvailable|showPreview|previewKey)=.*?;[^\n]*\n)', '', s,count=1)
 if city=='ghiaccio':
  # previous regex removed the duplicate specialAvailable
  pass
 s=re.sub(r'   if\(packPreviewOnly\)\{[^\n]*?\}\n','',s,count=1)
 if city in ('fuoco','terra'):
  # their special branch uses preview directly.
  a=s.index('  if(i===1){',s.index('const reward=async i=>'))
  b=s.index('\n  if(i===0)',a)
  s=s[:a]+"  if(i===1)return {ok:false,reason:'legendary_pending'};"+s[b:]
 elif not approved:
  a=s.index('  if(i===1){',s.index('const reward=async i=>'))
  b=s.index('\n  if(i===0)',a)
  s=s[:a]+"  if(i===1)return {ok:false,reason:'legendary_pending'};"+s[b:]
 # prevent access to missing special fragment, and consume only once on insertion
 s=s.replace('s.key.hidden=st[i]!==0||(i===1&&!specialAvailable());','s.key.hidden=st[i]!==0||(i===1&&!specialAvailable());')
 s=s.replace('s.key.hidden=st[i]!==0||(i===1&&previewKey());','s.key.hidden=st[i]!==0||(i===1&&!specialAvailable());')
 s=s.replace('s.key.hidden=st[i]!==0;','s.key.hidden=st[i]!==0||(i===1&&!specialAvailable());')
 s=s.replace('s.seat.disabled=st[i]>=1||(i===1&&previewKey());','s.seat.disabled=busy||st[i]>=1||(i===1&&!specialAvailable());')
 s=s.replace('s.seat.disabled=busy||st[i]>=1;','s.seat.disabled=busy||st[i]>=1||(i===1&&!specialAvailable());')
 s=s.replace('s.seat.disabled=st[i]>=1;','s.seat.disabled=busy||st[i]>=1||(i===1&&!specialAvailable());')
 # reorder write before marker; persisted st survives interruption rather than consuming special with no state
 m=re.search(r' function insert\(i\)\{[^\n]*\}',s);assert m
 old=m.group(0);fx=old[old.index('armed=false;'):]
 s=s.replace(old," function insert(i){if(i!==index||busy||st[i]||i===3&&!central()||i===1&&!specialAvailable())return;st[i]=1;save();if(i===1)localStorage.setItem(Key,'usato');"+fx)
 # replace fake messages, preserve normal positioning and animation
 s=s.replace('showPreview()', '!specialAvailable()').replace('previewKey()', '!specialAvailable()')
 s=re.sub(r"'Trascina il frammento speciale di prova nella serratura\.'",f"'Recupera il frammento speciale in {place}.'",s)
 s=re.sub(r"'Trascina il frammento di prova [^']*'",f"'Recupera il frammento speciale in {place}.'",s)
 s=s.replace("hint.textContent='Le carte non sono disponibili; chiudi e riprova.';","hint.textContent=r?.reason==='legendary_pending'?'La ricompensa esclusiva è in preparazione. Il baule resta disponibile.':'Le carte non sono disponibili; chiudi e riprova.';")
 # no preview UI and no placeholder receipt presentation; existing earned/replay presentation unchanged
 if city=='vento':s=s.replace("eco?.plantDeposits?.snapshot()?.active===true||eco?.status?.()?.level>0","eco?.plantDeposits?.snapshot()?.active===true")
 if not approved:
  # avoid opening wrapper when exclusive not selected; preserve actual chest/pack visible and its saved stage.
  # existing receipt can be replayed only if real. Display pending in visible room status and pack itself.
  s=s.replace("if(mode||busy||st[1]<3)return;","if(mode||busy||st[1]<3)return;if(!receipts[1]){say('La ricompensa esclusiva è in preparazione.');return;}")
 p.write_text(s)
# Acqua: remove fake preview progression and always use real marker in physical locks.
p=root/'conchiglia/conchiglia.js';s=p.read_text()
s=s.replace("if(boat){st[1]=boatProgress();if(st[1]>0)write(st,true);}","st[1]=boat?boatProgress():0;if(boat&&st[1]>0)write(st,true);")
s=s.replace("s.key.hidden=phase!==0;s.seat.disabled=phase!==0;","s.key.hidden=phase!==0||(i===1&&!boat);s.seat.disabled=phase!==0||(i===1&&!boat);")
s=s.replace("eco?.status()?.level","eco?.plantDeposits?.snapshot()?.active")
s=s.replace("Frammento speciale di prova","Frammento speciale da recuperare")
s=s.replace("index===1&&boat?'Trascina il frammento dell’approdo nell’incavo nella roccia.':'Trascina il frammento di prova nell’incavo nella roccia.'","index===1?(boat?'Trascina il frammento dell’approdo nell’incavo nella roccia.':'Recupera il frammento speciale alla Rimessa delle Imbarcazioni.'):'Trascina il frammento nell’incavo nella roccia.'")
s=s.replace("st[which]||which===3","st[which]||which===1&&!boat||which===3")
s=s.replace("'Frammento '+kind+' di prova'","'Frammento '+kind")
p.write_text(s)
p=root/'conchiglia/preziosi.js';s=p.read_text()
s=s.replace("return {ok:true,cards:[ordinary[3]],already:r.already===true,note:r.already?'Carta già riscattata.':'Carta ricevuta.'}","return {...r,note:r.already?'Carta già riscattata.':'Carta ricevuta.'}")
p.write_text(s)
# Luce: keep wallet and physical reserve gate, disallow fake preview entry.
p=root/'prismi/scene.js';s=p.read_text()
s=s.replace(' const {onClose,eco,onUpdate,preview=false,switchPreview,startIndex=0}=params;',' const {onClose,eco,onUpdate,startIndex=0}=params;\n const preview=false;')
a=s.index(" if(typeof switchPreview==='function'){");b=s.index('\n const seats=',a);s=s[:a]+s[b:]
s=s.replace("if(!preview&&!ledger()?.claimed?.(spec.id)){switchMode(true,2);return;}","if(!ledger()?.claimed?.(spec.id)){announcing('La ricompensa esclusiva è in preparazione.');return;}")
s=s.replace("if(el.dataset.lpSwitch)switchPreview?.(el.dataset.lpSwitch==='training',Number(el.dataset.lpRoom));else onClose?.();","onClose?.();")
s=s.replace("Serve un frammento di Luce comune. Si ottiene a tre stelle dai tre sfidanti che lo custodiscono.","Non hai altri frammenti di Luce comune.")
# Keep actual state locked even when no fragment balance left (phase wallet does this).
p.write_text(s)
# territory patch strictly isolated from map agent
p=Path('territorio.js');s=p.read_text();s=s.replace("[1,2,3].filter(id=>earnedLuceStars[id]>=3).length-used","3-used");s=s.replace('const openPrismi=(preview=false,startIndex=0)=>{','const openPrismi=()=>{').replace('centralOnline:isLuceCentralOnline,preview,startIndex,switchPreview:openPrismi,','centralOnline:isLuceCentralOnline,');p.write_text(s)
