from PIL import Image,ImageDraw,ImageFilter
import numpy as np
W,H=1024,1536
# One registered continuous perspective. Preserve all original architecture,
# including fine metallic trim, telescope and staircase, in the lower room.
# The two new weather illustrations were created as matched views of the
# original tower; only the full upper zone (incl. original glass reflections)
# is replaced and a fade below the sill preserves the lower original scene.
orig=Image.open('vetta-r73.webp').convert('RGB')
for name,out in [('generated.png','r188-vetta-storm-wet.webp'),('dry.png','r187-floor-3.webp')]:
 art=Image.open(name).convert('RGB')
 assert art.size==orig.size
 # No transition or seam within the windows; transition is ONLY in the
 # already warm, solid interior beneath the window sill.
 yy=np.arange(H,dtype=float); t=np.clip((820-yy)/145,0,1);t=t*t*(3-2*t)
 a=np.broadcast_to((255*t).astype('uint8')[:,None],(H,W)).copy()
 im=Image.composite(art,orig,Image.fromarray(a,'L'))
 im.save(out,quality=95,method=6)
# Weather layer: protect exact glass edges. A broad altitude transition
# feathers animated cloud haze down into the existing soft mist.
# The observation shelf stays outside even the full-glass effect.
polys=[
 [(0,113),(125,162),(117,211),(108,260),(91,350),(70,474),(59,532),(39,537),(0,542)],
 [(176,219),(211,187),(336,203),(357,220),(375,246),(362,407),(351,546),(343,573),(137,580),(126,568),(145,444),(161,300)],
 [(422,251),(450,210),(610,210),(642,252),(656,550),(605,551),(594,541),(579,527),(547,526),(525,533),(509,528),(491,529),(480,538),(470,552),(458,554),(452,575),(410,575),(414,451)],
 [(684,235),(716,203),(841,184),(861,206),(878,246),(899,565),(702,570)],
 [(928,195),(949,166),(1023,115),(1023,592),(966,586),(950,455),(942,326),(934,251)]
]
# anti-alias exact geometry; no rectangular overlays.
m=Image.new('L',(W*3,H*3));d=ImageDraw.Draw(m)
for p in polys:d.polygon([(x*3,y*3) for x,y in p],fill=255)
m=m.resize((W,H),Image.Resampling.LANCZOS).filter(ImageFilter.GaussianBlur(.35))
def save(mask,name):
 a=Image.new('RGBA',(W,H),(255,255,255,0));a.putalpha(mask);a.save(name,lossless=True,method=6)
save(m,'r187-3-glass.webp')
v=np.asarray(m).astype(float)
# Instead of a razor edge at the irregular mountain horizon, fade broadly
# from moving high cloud texture through mist to the city below.
# Cloud is never opaque, preserving coherent clouds in both real illustrations.
y=np.arange(H,dtype=float);fade=np.clip((535-y)/220,0,1);fade=fade*fade*(3-2*fade)
v*=fade[:,None]*.56
save(Image.fromarray(v.clip(0,255).astype('uint8'),'L'),'r187-3-sky.webp')
# Reference previews with rendered weather layer, used for visual review.
for f in ['r187-floor-3.webp','r188-vetta-storm-wet.webp']:
 im=Image.open(f)
 im.thumbnail((680,1020));im.save(f.replace('.webp','.jpg'),quality=92)
