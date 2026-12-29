from pathlib import Path
ROOT=Path(__file__).parent
latest=ROOT/'latest'; dest=ROOT/'candidate'
def change(path,replacements):
 p=latest/path;s=p.read_text()
 for a,b in replacements:
  assert s.count(a)==1,(path,a,s.count(a));s=s.replace(a,b)
 out=dest/path;out.parent.mkdir(parents=True,exist_ok=True);out.write_text(s)
for city,path in [('acqua','campagna/conchiglia/conchiglia.js'),('ombra','campagna/suggelli-ombra/scene.js'),('metallo','campagna/caveau-metallo/scene.js')]:
 old=f"window.__eclissiR84RegionalPhysical?.fire(d,'{city}','chest-lid',.54);"
 change(path,[(old,f"if(!window.EclissiRewardFx?.chestOpen('{city}')){old}")])
for city,path in [('fulmine','fulmine/decisioni/scene.js'),('luce','campagna/scelte-luce/scene.js')]:
 change(path,[("s.count=i+1;save();ding('baule');",f"s.count=i+1;save();if(!window.EclissiRewardFx?.chestOpen('{city}-letter-'+i))ding('baule');"), ("Tu trovi '+rewards[i].toLowerCase()+' e la lettera ","Tu trovi la lettera "), (f"window.EclissiRewardFx?.sharingPreview(panel,'{city}',i,done);",''),("rewards[i]+' · Premio di prova'","'Lettera raccolta.'"),("Premi simulati. Nessun credito o carta viene accreditato.","L’aiuto dell’amico è simulato nella prova.")])
for city,path in [('ombra','campagna/custode-ombra/custode.js'),('metallo','campagna/cantiere-metallo/cantiere.js')]:
 old=f"window.__eclissiR84RegionalPhysical?.fire(d,'{city}',thresholds.includes(s.count)?'coin-chest':'coin',.48);\n    const i=thresholds.indexOf(s.count);"
 new=f"window.__eclissiR84RegionalPhysical?.fire(d,'{city}','coin',.48);\n    const i=thresholds.indexOf(s.count);if(i>=0&&!window.EclissiRewardFx?.chestOpen('{city}-letter-'+i))window.__eclissiR84RegionalPhysical?.fire(d,'{city}','chest-lid',.54);"
 change(path,[(old,new)])
change('campagna/rimessa-acqua/rimessa.mjs',[("fire(d,'acqua','coin-chest',.48);if(!window.EclissiRewardFx?.chestOpen", "fire(d,'acqua','coin',.48);if(!window.EclissiRewardFx?.chestOpen")])
