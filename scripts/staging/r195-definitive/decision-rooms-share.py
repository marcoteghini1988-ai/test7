from pathlib import Path
import shutil,re
src=Path('patched'); out=Path('sharing')
if out.exists(): shutil.rmtree(out)
shutil.copytree(src,out)
# Small local view helper: actual wallet is provided by the stage storage bootstrap.
# No private wallet state or social activity is manufactured by UI, fail closed.
helper="""function shareLetterSpend(city,i){
 try{return window.EclissiShareKeys?.spend('letter:'+city+':'+(i+1),10)||{ok:false,reason:'unavailable'};}catch{return {ok:false,reason:'unavailable'};}
}
function shareLetterBadge(chest,opened){
 let badge=chest.querySelector('.eclissi-share-key-cost');
 if(!badge){
  badge=document.createElement('span');badge.className='eclissi-share-key-cost';badge.setAttribute('aria-hidden','true');
  Object.assign(badge.style,{position:'absolute',bottom:'5%',left:'50%',transform:'translateX(-50%)',zIndex:'6',display:'inline-flex',gap:'3px',alignItems:'center',color:'#f9fff9',font:'bold clamp(11px,2.1vw,17px) system-ui',textShadow:'0 1px 3px #001c23,0 1px 5px #000',pointerEvents:'none',whiteSpace:'nowrap'});
  const icon=new Image();icon.src='/test7/collaudo-gioco/campagna/share-key.webp';icon.alt='';icon.draggable=false;Object.assign(icon.style,{position:'static',width:'clamp(16px,3vw,23px)',height:'clamp(16px,3vw,23px)',objectFit:'contain',transform:'none',margin:'0',pointerEvents:'none'});
  badge.append(icon,document.createTextNode('10'));chest.append(badge);
 }
 badge.hidden=opened;badge.style.display=opened?'none':'inline-flex';
}
function shareLetterError(r){return r?.reason==='keys'?'Servono 10 chiavi della condivisione.':'Chiavi della condivisione non disponibili. Riprova.';}
"""
# Place within opener rather than global scope, avoiding collision across classic scripts.
for city,p in [('fulmine','fulmine/decisioni/scene.js'),('luce','campagna/scelte-luce/scene.js')]:
 p=out/p;s=p.read_text()
 s=s.replace("footer.setAttribute('aria-label','Aiuti ricevuti')","footer.setAttribute('aria-label','Lettere raccolte')")
 # Keep mount's initial migrated state intact, don't consume on reentry.
 anchor="  function openLetter(i){"
 s=s.replace(anchor,"  "+helper.replace("\n","\n  ")+"\n"+anchor)
 s=s.replace("   s.count=i+1;save();","   const payment=shareLetterSpend('"+city+"',i);if(!payment?.ok){toast(shareLetterError(payment));return;}s.count=i+1;save();",1)
 s=s.replace("b.dataset.state=i<s.count?'open':i===s.count?'next':'locked';","b.dataset.state=i<s.count?'open':i===s.count?'next':'locked';shareLetterBadge(b,i<s.count);")
 s=s.replace(":' chiuso'));",":' chiuso · 10 chiavi della condivisione'));",1)
 p.write_text(s)
paths=[('ombra','campagna/custode-ombra/custode.js'),('metallo','campagna/cantiere-metallo/cantiere.js'),('ghiaccio','campagna/ghiaccio-interni/salvage/scene.js'),('vento','campagna/vento-interni/salvage.js'),('fuoco','campagna/cantiere-fuoco/cantiere.js'),('gravita','campagna/cantiere-masse-erranti/scene.js')]
for city,p in paths:
 p=out/p;s=p.read_text()
 s=s.replace(" async function openLetter(i){"," "+helper.replace("\n","\n ")+"\n async function openLetter(i){")
 s=s.replace("  s.count=thresholds[i];persist(s);","  const payment=shareLetterSpend('"+city+"',i);if(!payment?.ok){message(shareLetterError(payment));return;}s.count=thresholds[i];persist(s);",1)
 s=s.replace("b.dataset.aperto=String(yes);","b.dataset.aperto=String(yes);shareLetterBadge(b,yes);",1)
 s=s.replace(":' · chiuso'))",":' · 10 chiavi della condivisione'))",1)
 p.write_text(s)
p=out/'campagna/terra-interiors/other.js';s=p.read_text()
# Merge from direct variant already includes custodi.
s=s.replace(" function chestInfo(i){"," "+helper.replace("\n","\n ")+"\n function chestInfo(i){")
s=s.replace("s.count=n;save(K,s);window.EclissiRewardFx?.chestOpen('terra');","const payment=shareLetterSpend('terra',i);if(!payment?.ok){status.textContent=shareLetterError(payment);return;}s.count=n;save(K,s);window.EclissiRewardFx?.chestOpen('terra');",1)
s=s.replace("previous[i]);}","previous[i]);shareLetterBadge(chest,s.count>=n);chest.setAttribute('aria-label','Baule '+(i+1)+(s.count>=n?' · lettera '+s.code[i]:' · 10 chiavi della condivisione'));}",1)
p.write_text(s)
p=out/'campagna/rimessa-acqua/rimessa.mjs';s=p.read_text()
s=s.replace(" async function openLetter(i){"," "+helper.replace("\n","\n ")+"\n async function openLetter(i){")
s=s.replace("||!advanceHelp(state,i))return;"," )return;\n  const payment=shareLetterSpend('acqua',i);if(!payment?.ok){announce(shareLetterError(payment));return;}if(!advanceHelp(state,i))return;",1)
s=s.replace("c.dataset.aperto=String(accessible);paintChest(c,accessible,c.querySelector('.rai-letter'));","c.dataset.aperto=String(accessible);paintChest(c,accessible,c.querySelector('.rai-letter'));shareLetterBadge(c,accessible);",1)
s=s.replace(":' · chiuso'))",":' · 10 chiavi della condivisione'))",1)
p.write_text(s)
