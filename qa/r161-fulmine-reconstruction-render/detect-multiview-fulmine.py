from pathlib import Path
from PIL import Image
import numpy as np,json,sys,time
import mediapipe as mp
from mediapipe.tasks.python import vision,BaseOptions
D=Path(__file__).parent;role=sys.argv[1];clips=sys.argv[2:];root=D/'multiview-landmarks';root.mkdir(exist_ok=True)
if not clips:clips=[f'walk-{i}'for i in range(8)]
opt=vision.PoseLandmarkerOptions(base_options=BaseOptions(model_asset_path='/tmp/r161-pose/pose_landmarker_heavy.task'),running_mode=vision.RunningMode.IMAGE,num_poses=1,min_pose_detection_confidence=.2,min_pose_presence_confidence=.2)
for clip in clips:
 p=D/f'old-{role}/{clip}.webp'
 if not p.exists() and role=='mira' and clip=='push-3':p=D/'mira-push-3.webp'
 if not p.exists():continue
 dest=root/f'{role}-{clip}.json'
 if dest.exists():continue
 im=Image.open(p).convert('RGBA');n={'walk':48,'idle':16,'turn':24,'push':48,'work':142 if role=='mira'else 152,'tool':148 if role=='mira'else 152,'lower':72,'rise':67,'kneel':100,'cart':96}[clip.split('-')[0]]
 pts={};t=time.monotonic()
 with vision.PoseLandmarker.create_from_options(opt) as model:
  for i in sorted(set(range(0,n,2))|{n-1}):
   f=im.crop(((i%8)*192,(i//8)*230,(i%8+1)*192,(i//8+1)*230)).resize((576,690),Image.Resampling.LANCZOS)
   x=Image.new('RGBA',f.size,(110,108,105,255));x.alpha_composite(f);x=x.convert('RGB')
   r=model.detect(mp.Image(image_format=mp.ImageFormat.SRGB,data=np.array(x)))
   if not r.pose_landmarks:continue
   pts[i]=[{'x':float(q.x*160),'y':float(q.y*192),'z':float(q.z),'v':float(q.visibility or 0),'p':float(q.presence or 0)}for q in r.pose_landmarks[0]]
 dest.write_text(json.dumps(pts,separators=(',',':')));print(role,clip,len(pts),'seconds',round(time.monotonic()-t,1),flush=True)
