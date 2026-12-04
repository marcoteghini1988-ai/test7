"""Compose the full-quality review from recordings of the official arena.
No synthetic combat, interpolated game state or substitute imagery."""
from pathlib import Path
import argparse,json,subprocess
from PIL import Image,ImageDraw,ImageFont

NAMES={
'counter-d06-c':('FUOCO - Comune','Bruciatura 10 HP'),
'counter-d06-r':('FUOCO - Rara','Bruciatura 20 HP'),
'counter-d06-e':('FUOCO - Epica','Bruciatura 30 HP'),
'counter-d06-l':('FUOCO - Leggendaria','Bruciatura 40 HP'),
'counter-d07-l':('GHIACCIO - Leggendaria','Congelamento dello slot'),
'counter-d08-e':('ACQUA - Epica','Rifugio di marea'),
'counter-d09-l':('FULMINE - Leggendaria','Barriera elettrificata'),
'counter-d10-l':('TERRA - Leggendaria','Muro di pietra'),
'counter-d11-l':('VENTO - Leggendaria','Deviazione aerodinamica'),
'counter-d12-e':('LUCE - Epica','Rivelazione della trappola'),
'counter-d13-l':('GRAVITA - Leggendaria','Blocco delle trappole'),
'counter-d14-c':('METALLO - Comune','Corazza metallica'),
'counter-d15-l':('OMBRA - Leggendaria','Illusione del supporto'),
}
def run(args):
 subprocess.run(args,check=True)
def main():
 p=argparse.ArgumentParser();p.add_argument('directory');p.add_argument('--out',default='Counter_Lotto1_VFX_realistici.mp4');p.add_argument('--part',choices=['all','1','2'],default='all');p.add_argument('--show-activation',action='store_true');args=p.parse_args()
 root=Path(args.directory).resolve();parts=root/('montage-hq-'+args.part);parts.mkdir(exist_ok=True)
 rows=[]
 for f in root.glob('*/results.json'):rows+=json.loads(f.read_text())
 by={r['id']:r for r in rows}
 if set(by)!=set(NAMES):raise RuntimeError(f'Expected 13 cases, got {len(by)}')
 width,height,bar=720,1352,66
 font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',25)
 small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',17)
 clips=[];counter=0
 for ix,(cid,(title,subtitle)) in enumerate(NAMES.items()):
  if args.part=='1' and ix>=8:continue
  if args.part=='2' and ix<8:continue
  r=by[cid]
  if not r.get('verified') or r.get('canvasPainted',0)<12 or r.get('pageErrors') or r.get('missingAssets') or r.get('unloadedImages'):
   raise RuntimeError(f'{cid} not fully validated: {r}')
  sequence=[]
  if args.show_activation:
   if not r.get('activationCardShown',{}).get('loaded') or not r.get('reactionCardShown',{}).get('loaded'):raise RuntimeError('Card face not verified: '+cid)
   sequence.append(('activationClip','Carta giocata e primo effetto'))
  if 'hideClip' in r:sequence.append(('hideClip','Immersione del supporto'))
  sequence.append(('clip','Attivazione: '+subtitle if args.show_activation else subtitle))
  if 'tickClip' in r:sequence.append(('tickClip','Danno al turno successivo'))
  for key,sub in sequence:
   path=Path(r[key]).resolve()
   if not path.is_file():raise RuntimeError(path)
   banner=Image.new('RGB',(width,bar),'#081420');d=ImageDraw.Draw(banner)
   d.rectangle((0,0,6,bar),fill='#46d5e4');d.text((19,8),title,font=font,fill='#d7f8ff');d.text((21,38),sub,font=small,fill='#9cb4c5')
   bannerp=parts/f'{counter:02}-banner.png';banner.save(bannerp)
   target=parts/f'{counter:02}-clip.mp4'
   # Scale the actual recorded browser output without cropping; fixed title strip is outside the arena.
   run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(path),'-i',str(bannerp),
        '-filter_complex',f'[0:v]scale={width}:{height}:force_original_aspect_ratio=decrease,pad={width}:{height}:(ow-iw)/2:(oh-ih)/2:color=0x060c14,fps=30[arena];[1:v]scale={width}:{bar}[banner];[banner][arena]vstack=inputs=2[v]',
        '-map','[v]','-an','-c:v','libx264','-preset','medium','-crf','21','-pix_fmt','yuv420p','-movflags','+faststart',str(target)])
   clips.append(target);counter+=1
 listfile=parts/'concat.txt';listfile.write_text(''.join("file '"+str(p)+"'\n" for p in clips))
 output=root/args.out
 run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i',str(listfile),'-c','copy','-movflags','+faststart',str(output)])
 print(output,output.stat().st_size,'bytes',len(clips),'actual recorded sequences')
 (root/'results.json').write_text(json.dumps([by[cid] for cid in NAMES],indent=2))
if __name__=='__main__':main()
