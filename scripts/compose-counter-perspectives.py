"""Compare actual A and B game recordings, no mirroring of UI or effects."""
import argparse,json,subprocess,importlib.util
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
spec=importlib.util.spec_from_file_location('review',Path(__file__).with_name('compose-counter-vfx-review.py'));mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
p=argparse.ArgumentParser();p.add_argument('--own',required=True);p.add_argument('--opponent',required=True);p.add_argument('--out',required=True);p.add_argument('--generic',action='store_true');p.add_argument('--lot3',action='store_true');args=p.parse_args()
root=Path(args.out).resolve();root.mkdir(parents=True,exist_ok=True)
def rows(dir):return {r['id']:r for f in Path(dir).glob('*/results.json') for r in json.loads(f.read_text())}
a,b=rows(args.own),rows(args.opponent)
names=mod.NAMES
if args.generic:
 names={'counter-d04-e':('CORAZZA ADATTIVA - Epica','Metà danno dal secondo impatto'),'counter-d05-e':('CORAZZA A DECADIMENTO - Epica','Riduzione 25 / 20 / 15 / 10 / 5%'),'counter-d05-l':('CORAZZA A DECADIMENTO - Leggendaria','Riduzione 30 / 25 / 20 / 15 / 10%'),'counter-d22-e':('RESTRIZIONE TATTICA - Epica','Una carta per categoria')}
 for grade,label,reduction,heal in [('c','Comune',10,10),('r','Rara',30,12),('e','Epica',60,15),('l','Leggendaria',100,20)]:
  names['counter-d17-'+grade]=('DEVIAZIONE PROGRESSIVA - '+label,f'Devia {reduction}% dei primi 1 / 2 / 3 colpi')
  names['counter-d23-'+grade]=('RIGENERAZIONE REATTIVA - '+label,f'Recupera {heal}% HP per Robot Attack')
if args.lot3:names={'counter-d03-e':('PROTEZIONE INCROCIATA - Epica','Protegge dal bersaglio diretto il supporto piu debole'),'counter-d18-l':('CLONAZIONE DEL SUPPORTO - Leggendaria','Clone fisico a HP massimi, senza abilita'),'counter-d19-e':('INTERDIZIONE DEL TERRENO - Epica','Blocca soltanto i bonus avversari'),'counter-d21-l':('INTERDIZIONE DELLA FUSIONE - Leggendaria','Prende una Fusione dagli scarti avversari')}
for ix,(card,(title,subtitle)) in enumerate(names.items()):
 if not (a.get(card,{}).get('verified') and b.get(card,{}).get('verified')):continue
 clips=[]
 if (root/(card+".mp4")).exists():continue
 for key,caption in [('activationClip','Carta giocata'),('hideClip','Immersione'),('fusionLockClip','Blocca la Fusione avversaria'),('clip',subtitle),('tickClip','Bruciatura al turno seguente')]:
  if key not in a[card] or key not in b[card]:continue
  banner=Image.new('RGB',(1440,100),'#07121f');d=ImageDraw.Draw(banner);bold=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',29);regular=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',24)
  heading=title+' · '+caption
  size=29
  while d.textlength(heading,font=bold)>1390 and size>17:
   size-=1;bold=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',size)
  d.text((720,10),heading,font=bold,fill='#e4f7ff',anchor='mt');d.text((360,62),'LA USI TU',font=regular,fill='#72e6ff',anchor='mt');d.text((1080,62),"LA USA L’AVVERSARIO",font=regular,fill='#ffb87a',anchor='mt');d.line((719,50,719,100),fill='#415d78',width=2)
  bp=root/(card+'-'+key+'.png');banner.save(bp);target=root/(card+'-'+key+'.mp4')
  subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',a[card][key],'-i',b[card][key],'-i',str(bp),'-filter_complex','[0:v]fps=30,tpad=stop_mode=clone:stop_duration=1[a];[1:v]fps=30,tpad=stop_mode=clone:stop_duration=1[b];[a][b]hstack=shortest=1[boards];[2:v][boards]vstack[v]','-map','[v]','-an','-c:v','libx264','-preset','veryfast','-crf','22','-pix_fmt','yuv420p','-movflags','+faststart',str(target)],check=True);clips.append(target)
 (root/(card+'.txt')).write_text(''.join(f"file '{c}'\n" for c in clips))
 subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i',str(root/(card+'.txt')),'-c','copy','-movflags','+faststart',str(root/(card+'.mp4'))],check=True)
 print(card,'paired',flush=True)
