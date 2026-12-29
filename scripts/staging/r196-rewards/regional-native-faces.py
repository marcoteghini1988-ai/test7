from pathlib import Path
import re
r=Path('dist-stage/campagna')
paths=[r/'terra-interiors/locks.js',r/'suggelli-ombra/scene.js',r/'vento-interni/locks.js',r/'cassaforte-gravita/scene.js',r/'dischi-rame/scene.js',r/'ghiaccio-interni/locks/scene.js',r/'caveau-metallo/scene.js',r/'conchiglia/conchiglia.js']
face=""" function currentFace(cls,id){
   const el=create('span',cls+' r197-card-face-host');
   el.dataset.cardId=id||'';
   // Render the canonical owned card with the exact native Shop face. Never
   // use the legacy art URL from a receipt as a substitute for the real card.
   const bridge=window.frameElement?.r197RewardFace;
   if(id&&bridge?.canFace?.(id)&&bridge?.mountFace?.(el,id))return el;
   el.dataset.r197Unavailable='true';el.textContent='Carta non disponibile';el.setAttribute('role','status');
   return el;
 }
 """
for p in paths:
 s=p.read_text()
 if " function currentFace(" in s:
  a=s.index(" function currentFace(");b=s.index(" function nativeCards(",a);s=s[:a]+face+s[b:]
 else:
  a=s.index(" function nativeCards(");s=s[:a]+face+s[a:]
 s=re.sub(r"const front=reserved\?create\('div','f1-card-front cc-native-reserved','Posto leggendario riservato'\):(?:currentFace\('f1-card-front',id,path\)|im\('f1-card-front',path\));","const front=currentFace('f1-card-front',reserved?null:id);",s)
 s=re.sub(r"(full=)(?:currentFace\('f1-inspect-card',id,path\)|im\('f1-inspect-card',path\));full.alt=name\+' · '\+rarity;",r"\1currentFace('f1-inspect-card',id);full.setAttribute('aria-label',name+' · '+rarity);",s)
 s=s.replace("card.dataset.rarity=rarity;card.dataset.girata","card.dataset.cardId=id||'';card.dataset.rarity=rarity;card.dataset.girata")
 assert "currentFace('f1-card-front',reserved?null:id)" in s and "full=currentFace('f1-inspect-card',id)" in s,p
 p.write_text(s)
p=r/'prismi/scene.js';s=p.read_text();a=s.index("  function showInspect(")
s=s[:a]+face+s[a:]
s=s.replace("function showInspect({name,rarity,path},button)","function showInspect({id,name,rarity,path},button)")
s=s.replace("const full=img(path,'f1-inspect-card');full.alt=name+' · '+rarity;","const full=currentFace('f1-inspect-card',id);full.setAttribute('aria-label',name+' · '+rarity);")
s=s.replace("const front=img(path,'f1-card-front');","const front=currentFace('f1-card-front',id);")
s=s.replace("card.dataset.rarity=rarity;card.dataset.girata","card.dataset.cardId=id||'';card.dataset.rarity=rarity;card.dataset.girata")
p.write_text(s)
