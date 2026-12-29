from PIL import Image,ImageDraw,ImageFilter
import numpy as np
W,H=1024,1536
# Sky coordinates on the original 1024 x 1536 art, one polygon per glazed opening.
# Retain the silhouette, original reflected glass, brass/stone frames and the central compass.
roof=[[(0,118),(48,142),(111,190),(120,209),(115,245),(99,331),(85,423),(76,444),(0,442)],[(174,217),(196,186),(333,201),(351,222),(373,247),(368,310),(360,388),(353,395),(318,400),(275,406),(237,413),(205,422),(177,425),(147,429),(152,390),(157,348),(166,298)],[(421,240),(438,213),(613,211),(633,230),(642,257),(646,362),(631,364),(605,372),(578,367),(546,375),(521,377),(498,374),(474,385),(450,388),(414,392)],[(687,238),(708,214),(843,182),(864,207),(878,249),(890,366),(862,365),(838,365),(817,361),(788,356),(765,355),(749,359),(735,357),(716,360),(704,358),(695,359)],[(927,197),(950,169),(1023,122),(1023,365),(1004,368),(978,362),(960,360),(953,303),(944,251)]]
second=[[(0,284),(52,307),(49,508),(0,523)],[(67,302),(184,334),(182,519),(168,519),(166,475),(162,474),(161,500),(151,510),(149,467),(142,471),(141,435),(138,408),(134,437),(130,465),(128,478),(117,478),(116,501),(102,492),(97,505),(86,514),(66,519)],[(223,333),(244,315),(340,322),(339,548),(317,548),(284,540),(266,542),(240,538),(222,534)],[(361,326),(466,321),(487,336),(484,550),(463,547),(443,550),(422,537),(407,540),(376,544),(360,544)],[(522,336),(545,319),(616,310),(612,516),(591,510),(580,520),(550,534),(522,542)]]
# Full window glass, for cool outdoor colour grade and distant rain. End before the rail.
roof_glass=[[(0,118),(48,142),(111,190),(120,209),(115,245),(80,470),(67,526),(0,526)],[(174,217),(196,186),(333,201),(351,222),(373,247),(350,563),(143,569)],[(421,240),(438,213),(613,211),(633,230),(642,257),(657,520),(585,520),(568,513),(488,513),(471,524),(405,551)],[(687,238),(708,214),(843,182),(864,207),(878,249),(899,563),(700,566)],[(927,197),(950,169),(1023,122),(1023,588),(968,578),(963,478),(945,258)]]
second_glass=[[(0,284),(52,307),(48,624),(0,630)],[(67,302),(184,334),(181,620),(66,624)],[(223,333),(244,315),(340,322),(339,617),(220,617)],[(361,326),(466,321),(487,336),(484,617),(359,617)],[(522,336),(545,319),(616,310),(609,618),(522,618)]]
def draw_mask(polys):
 mask=Image.new('L',(W*3,H*3));d=ImageDraw.Draw(mask)
 for p in polys:d.polygon([(x*3,y*3) for x,y in p],fill=255)
 return mask.resize((W,H),Image.Resampling.LANCZOS).filter(ImageFilter.GaussianBlur(.35))
def color_preserve(mask,im,all_glass=False):
 arr=np.asarray(im).astype(np.float32); rr,gg,bb=(arr[:,:,i] for i in range(3))
 # Metal of the compass is warmer than the cyan glass. Protect the foreground
 # metal even in the thin, anti-aliased spokes and central compass rose.
 metal=np.clip((bb-rr+3)/18,0,1)*np.clip((bb-gg+9)/12,0,1)
 metal*=np.clip((bb-13)/30,0,1)
 out=np.asarray(mask).astype(np.float32).copy();out[305:625,212:490]*=metal[305:625,212:490]
 return Image.fromarray(out.clip(0,255).astype('uint8'),'L')
for floor,sky,glass,art in [(2,second,second_glass,'piano-secondo-r71'),(3,roof,roof_glass,'vetta-r73')]:
 im=Image.open(art+'.webp').convert('RGB'); ms=draw_mask(sky);mg=draw_mask(glass)
 # Taper the background replacement softly against the distant horizon only.
 # The glass/metal border remains pixel-registered; no spill into the room.
 v=np.asarray(ms).copy().astype(float)
 for x in range(W):
  rows=np.where(v[:,x]>100)[0]
  if len(rows):
   bottom=rows[-1];delta=3 if floor==3 else 14
   for y in range(max(0,bottom-delta),bottom+1):
    a=(bottom-y)/delta;a=a*a*(3-2*a);v[y,x]*=a
 ms=Image.fromarray(v.clip(0,255).astype('uint8'),'L')
 if floor==2:ms=color_preserve(ms,im);mg=color_preserve(mg,im,True)
 for kind,m in [('sky',ms),('glass',mg)]:
  # Store only alpha in a lossless transparent WebP. Runtime destination-in.
  a=Image.new('RGBA',(W,H),(255,255,255,0));a.putalpha(m);a.save(f'r187-{floor}-{kind}.webp',lossless=True,method=6)
 # QA mockup: actual decoded mask and cropped storm panorama, preserve original pixels elsewhere.
 texture=Image.open('r187-cielo.webp').resize((1330,880),Image.Resampling.LANCZOS).crop((170,20,1194,680));layer=Image.new('RGB',(W,H),(0,0,0));layer.paste(texture,(0,65 if floor==3 else 205))
 a=np.asarray(im).astype(np.float32); b=a*np.array([.62,.75,.87])+np.array([5,12,16]); tint=Image.fromarray(np.uint8(b.clip(0,255))); out=Image.composite(tint,im,mg);out=Image.composite(layer,out,ms);out.save(f'r187-floor-{floor}.webp',quality=95,method=6);out.thumbnail((620,930));out.save(f'preview-{floor}.jpg',quality=95)
