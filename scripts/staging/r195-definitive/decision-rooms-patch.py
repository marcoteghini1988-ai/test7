from pathlib import Path
import re, shutil
root=Path("original"); out=Path("patched")
def write(p,s):
 q=out/p.relative_to(root);q.parent.mkdir(parents=True,exist_ok=True);q.write_text(s)
for p in [root/"fulmine/decisioni/scene.js",root/"campagna/scelte-luce/scene.js"]:
 s=p.read_text()
 # Legacy key names retained for saved games; session storage intentionally retired.
 s=s.replace("sessionStorage.getItem(demoKey)||'{}'","localStorage.getItem(demoKey)||sessionStorage.getItem(demoKey)||'{}'")
 s=s.replace("sessionStorage.setItem(demoKey,JSON.stringify(s));","localStorage.setItem(demoKey,JSON.stringify(s));sessionStorage.removeItem(demoKey);")
 s=re.sub(r"^  const simulate=.*\n  const reset=.*\n  footer.append\(output,collected,simulate,reset\);", "  footer.append(output,collected);",s,flags=re.M)
 s=s.replace("   simulate.disabled=reset.disabled=mode!=='owner';\n","").replace("s.count+' / 3 amici'","s.count+' / 3 lettere'").replace("simulate.hidden=s.count===3;reset.hidden=s.count===0;","")
 s=s.replace("focus=simulate","focus=chests[Math.min(s.count,2)].b").replace("s.count===3?hatch:simulate","s.count===3?hatch:chests[s.count].b").replace("(simulate.hidden?hatch:simulate)","(s.count===3?hatch:chests[s.count].b)")
 a=s.index("  function showFriend(){");b=s.index("  function inspect(i){",a)
 city='luce' if 'scelte-luce' in str(p) else 'fulmine'
 s=s[:a]+f"""  function openLetter(i){{
   if(closing||s.count!==i||i>=3||mode!=='owner')return;
   s.count=i+1;save();
   if(!window.EclissiRewardFx?.chestOpen('{city}-letter-'+i))ding('baule');
   mode='chestOpening';update();
   chests[i].b.dataset.pulse='';status.textContent='Baule '+(i+1)+' aperto.';
   const finish=()=>{{if(closing||mode!=='chestOpening')return;if(!chests[i].settled||chests[i].revealing){{timer=setTimeout(finish,80);return;}}mode='owner';update();chests[i].b.focus({{preventScroll:true}});}};
   timer=setTimeout(finish,100);
  }}
"""+s[b:]
 s=s.replace("if(i>=s.count){toast('Baule chiuso. Serve l’aiuto di un amico.');chests[i].b.dataset.pulse='';return;}","if(i>=s.count){if(i===s.count)openLetter(i);else toast('Apri prima il baule '+(s.count+1)+'.');return;}")
 # Migrate on mount before scope can request real receipt.
 s=re.sub(r"(  const save=\(\)=>\{try\{localStorage.setItem\(demoKey,JSON.stringify\(s\)\);sessionStorage.removeItem\(demoKey\);\}catch\{\}\};)",r"\1save();",s)
 assert 'simulate' not in s and 'reset.disabled' not in s
 write(p,s)

paths=['campagna/custode-ombra/custode.js','campagna/cantiere-metallo/cantiere.js','campagna/ghiaccio-interni/salvage/scene.js','campagna/vento-interni/salvage.js','campagna/cantiere-fuoco/cantiere.js','campagna/cantiere-masse-erranti/scene.js']
for path in paths:
 p=root/path;s=p.read_text()
 s=re.sub(r",help=btn\('Simula un amico',showHelp\),count=mk\('span'\);footer.append\(count,help\);",",count=mk('span');footer.append(count);",s)
 s=s.replace("s.count+' / 5 amici'","thresholds.filter(t=>s.count>=t).length+' / 3 lettere'").replace("Baule degli amici ","Baule ").replace("+' · '+thresholds[i]+(thresholds[i]===1?' amico':' amici')","+' · chiuso'")
 # Some aria expression uses ternary without plus prefix
 s=s.replace("' · '+thresholds[i]+(thresholds[i]===1?' amico':' amici')","' · chiuso'")
 s=re.sub(r"s.trialHelpers=Array.from\(\{length:s.count\},\(_,i\)=>'[^']+'\+\(i\+1\)\);","delete s.trialHelpers;",s)
 a=s.index(" function showHelp(){");b=s.index(" function showChest(i){",a)
 orig=s[a:b]
 # Extract exact existing animation once an actual letter threshold is reached.
 body=orig.split("const i=thresholds.indexOf(s.count);",1)[1]
 body=body.split("panelOpen('receipt'",1)[0] if "panelOpen('receipt'" in body and "const receipt=" not in body else body
 if "const receipt=" in body:
  body=body.split("  }));dismiss",1)[0]
  body=re.sub(r"panelOpen\('receipt'.*?dismiss\('Torna alla sala'\)","update()",body)
 else:
  body=body.rstrip()+"\n    update();\n"
 # For a true local opening, advance a chest only when the exact next chest is touched.
 guard=orig.split("if(",1)[1].split(")return;",1)[0]
 s=s[:a]+f" async function openLetter(i){{\n  if({guard}||i!==thresholds.findIndex(t=>s.count<t))return;\n  s.count=thresholds[i];persist(s);\n  "+body+"\n }\n"+s[b:]
 s=re.sub(r"if\(s.count<thresholds\[i\]\)\{panelOpen\('chest'.*?dismiss\(\);return\}", "if(s.count<thresholds[i]){if(i===thresholds.findIndex(t=>s.count<t))void openLetter(i);else message('Apri prima il baule '+(thresholds.findIndex(t=>s.count<t)+1)+'.');return}",s,count=1)
 assert 'Simula un amico' not in s
 write(p,s)
# Terra only salvage, other rooms untouched
p=root/"campagna/terra-interiors/other.js";s=p.read_text()
s=s.replace("Baule degli amici ","Baule ")
s=re.sub(r"   const help=button\('Simula un amico'.*?frame.append\(help\);\n", "",s)
s=s.replace("'Aiuti ricevuti: '+s.count+' / 5'","'Lettere raccolte: '+max.filter(t=>s.count>=t).length+' / 3'")
a=s.index(" function chestInfo(i){");b=s.index(" function combination(){",a)
s=s[:a]+""" function chestInfo(i){
  const n=max[i];if(s.count<n){const next=max.findIndex(t=>s.count<t);if(i!==next){status.textContent='Apri prima il baule '+(next+1)+'.';return;}s.count=n;save(K,s);window.EclissiRewardFx?.chestOpen('terra');render();return;}
  show('Baule '+(i+1),'Lettera '+s.code[i]+' · ruota numero '+(i+1));panel.append(button('Chiudi',closePanel))
 }
"""+s[b:]
write(p,s)
# Acqua: remove replay/control, real fragment pickup unchanged and native letter animation.
p=root/"campagna/rimessa-acqua/rimessa.mjs";s=p.read_text()
s=s.replace(",resetProof,",",")
s=s.replace("saveProgress(localStorage,state);","saveProgress(localStorage,state);",1)
s=s.replace("const state=readProgress(localStorage,()=>crypto.getRandomValues(new Uint32Array(1))[0]&0x7fffffff);saveProgress(localStorage,state);","const state=readProgress(localStorage,()=>crypto.getRandomValues(new Uint32Array(1))[0]&0x7fffffff);state.replay=false;state.replayFragment=false;saveProgress(localStorage,state);")
s=re.sub(r"const footer=node\('div','rai-pontile-ui'\), counter=node\('span','rai-counter'\), help=.*?footer.append\(counter,help,reset\);","const footer=node('div','rai-pontile-ui'), counter=node('span','rai-counter');footer.append(counter);",s)
s=s.replace(",replay:()=>state.replay===true","")
s=s.replace("state.count+' / 3 amici · Collaudo'","state.count+' / 3 lettere'")
s=re.sub(r"^  help.hidden=.*?reset.disabled=.*?;\n","",s,flags=re.M)
s=s.replace("Baule degli amici ","Baule ")
s=s.replace("claimed=state.replay?state.replayFragment===true:actual","claimed=actual")
a=s.index(" function showFriend(){");b=s.index(" function examineChest(i){",a)
s=s[:a]+""" async function openLetter(i){
  if(!mounted()||mode!=='pier'||panelMode||state.count!==i||!advanceHelp(state,i))return;
  saveProgress(localStorage,state);if(!window.EclissiRewardFx?.chestOpen('acqua'))fx.play('baule');
  panelMode='opening';update();await chestSettled(chests[i]);if(!mounted()||panelMode!=='opening')return;
  const letter=chests[i].querySelector('.rai-letter');letter.animate([{transform:'translate(-50%,35%) scale(.70)',opacity:0},{transform:'translate(-50%,-45%) scale(1)',opacity:1}],{duration:reduce.matches?10:450,fill:'both'});
  panelMode='';update();chests[i].focus({preventScroll:true});
 }
"""+s[b:]
s=s.replace("announce('Serve un amico per aprire il baule '+(i+1)+'.');return;","if(i===state.count)void openLetter(i);else announce('Apri prima il baule '+(state.count+1)+'.');return;")
s=s.replace("const existing=['trovato','usato'].includes(fragmentStatus(localStorage)),demo=state.replay&&existing;\n  if(demo){if(state.replayFragment)return;state.replayFragment=true;if(!saveProgress(localStorage,state)){state.replayFragment=false;return;}}\n  else{if(!collectFragment(localStorage,state,true))return;if(state.replay){state.replayFragment=true;saveProgress(localStorage,state);}}","if(!collectFragment(localStorage,state,true))return;")
s=s.replace("announce(demo?'Frammento ripreso in prova · nessun nuovo accredito.':'Frammento speciale Acqua riposto nell’inventario.');","announce('Frammento speciale Acqua riposto nell’inventario.');")
assert 'showReset' not in s and 'Simula un amico' not in s
write(p,s)
