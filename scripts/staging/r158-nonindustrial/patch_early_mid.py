from pathlib import Path
R=Path(__file__).parent;O=R/'orig';D=R/'candidate'
def change(file,pairs,source=None):
 s=((source or O)/file).read_text()
 for a,b in pairs:
  assert s.count(a)==1,(file,a,s.count(a));s=s.replace(a,b)
 d=D/file;d.parent.mkdir(parents=True,exist_ok=True);d.write_text(s)
for folder,f in [('castello','castello.js'),('terminale-metallo','terminal.js')]:
 p=[("const url=n=>new URL('arte/'+n+'.webp',media).href;","const url=n=>new URL('arte/'+(/^(?:custode|ritratto)-[1-3]$/.test(n)?'r158-':'')+n+'.webp',media).href;")]
 if folder=='castello':p.append(("const pic=a.firstElementChild,pose=(!a.hidden&&false&&!document.hidden)?new URL('../../npc-custodi-r7/ombra-'+(i+1)+'.webp',url('custode-1')).href:null;const next=pose||url('custode-'+(i+1));if(pic.src!==next)pic.src=next;","const pic=a.firstElementChild,next=url('custode-'+(i+1));if(pic.src!==next)pic.src=next;"))
 change(f'campagna/{folder}/{f}',p)
change('campagna/arene-elementali/postboss-guide.mjs',[("ombra:['../castello/arte/custode-1.webp','../castello/arte/custode-2.webp','../castello/arte/custode-3.webp'],","ombra:['../castello/arte/r158-custode-1.webp','../castello/arte/r158-custode-2.webp','../castello/arte/r158-custode-3.webp'],"),("metallo:['../terminale-metallo/arte/custode-1.webp','../terminale-metallo/arte/custode-2.webp','../terminale-metallo/arte/custode-3.webp'],","metallo:['../terminale-metallo/arte/r158-custode-1.webp','../terminale-metallo/arte/r158-custode-2.webp','../terminale-metallo/arte/r158-custode-3.webp'],")],source=D)
