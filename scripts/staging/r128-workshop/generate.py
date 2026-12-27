"""R128 workshop characters: re-register the approved artist-refined R123/R124
poses for each local trade. All transforms retain original atlas frame cells,
texture detail; cloth/gear colour grading uses existing surfaces only.
Existing R55 work-boot silhouettes are recovered below the ankles to retain
the original stance/contact, while the refined leather texture is retained.
No procedural body drawing or changes to skeletal animation."""
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np,time,json,concurrent.futures,hashlib
P=Path(__file__).parent
OUT=P/'atlas';OUT.mkdir(exist_ok=True)
model_files={'tessa':'tecnico-tessa-r123.webp','rafi':'tecnico-rafi-r124.webp','nora':'tecnico-nora-r124.webp'}
# per city: source role, jacket fabric RGB, stitching/trims RGB, neutral room bounce, fabric strength.
# Palette deliberately industrial/weather-appropriate, not luminous costumes.
profiles={
 'fulmine':{'support':('rafi',(66,81,104),(169,141,63),(.98,1.00,1.035),.72), 'mother':('tessa',(57,74,95),(173,144,71),(.99,1.,1.02),.72)},
 'luce':{'support':('tessa',(112,109,91),(189,164,103),(1.02,1.015,.995),.65), 'mother':('nora',(100,111,118),(198,173,111),(1.02,1.015,.995),.80)},
 'acqua':{'support':('nora',(42,96,116),(122,171,180),(.96,1.02,1.035),.72), 'mother':('tessa',(47,85,105),(112,165,177),(.965,1.01,1.027),.79)},
 'metallo':{'support':('rafi',(95,83,63),(168,111,65),(1.015,1.,.98),.70), 'mother':('nora',(70,83,87),(170,140,109),(1.015,1.,.98),.82)},
 'ombra':{'support':('nora',(72,58,87),(136,113,159),(.995,.99,1.025),.85), 'mother':('tessa',(61,57,79),(155,134,170),(1.,.99,1.02),.78)},
 'fuoco':{'support':('tessa',(117,64,46),(186,137,69),(1.025,.99,.96),.78), 'mother':('rafi',(83,58,46),(188,129,58),(1.025,.995,.96),.76)},
 'ghiaccio':{'support':('nora',(93,116,132),(156,191,201),(.97,1.01,1.04),.82), 'mother':('rafi',(66,91,111),(148,178,192),(.97,1.01,1.04),.75)},
 'vento':{'support':('nora',(66,107,94),(145,176,151),(.995,1.025,.995),.72), 'mother':('tessa',(73,105,87),(159,181,146),(.995,1.02,1.),.80)},
 'terra':{'support':('rafi',(99,104,72),(164,147,94),(1.02,1.005,.98),.72), 'mother':('tessa',(111,91,58),(180,143,89),(1.02,1.,.98),.78)},
 'gravita':{'support':('tessa',(77,75,105),(151,141,179),(.99,1.,1.028),.78), 'mother':('nora',(65,72,101),(142,151,192),(.99,1.,1.028),.84)}
}
def ramp(x,lo,hi):return np.clip((x-lo)/(hi-lo),0.,1.)
def colorize(rgb,target,luma,scale=1.):
    target=np.array(target,dtype=np.float32);base=float(target@np.array([.2126,.7152,.0722],dtype=np.float32))
    return np.minimum(255.,target[None,None,:]*(luma[:,:,None]/base)*scale)
def tint_atlas(source,model,coat,trim,bounce,strength,city,side):
    im=np.asarray(Image.open(source).convert('RGBA')); assert im.shape==(3072,2304,4)
    legacy=np.asarray(Image.open(P/'crew-original'/f'tecnico-{model}.webp').convert('RGBA')); assert legacy.shape==im.shape
    dst=im.copy();trim=np.array(trim,dtype=np.float32)
    for i in range(245):
      x0,y0=i%16*144,i//16*192;tile=im[y0:y0+192,x0:x0+144];rgb=tile[:,:,:3].astype(np.float32);alpha=tile[:,:,3]
      yy,xx=np.nonzero(alpha>100)
      assert len(yy)>0
      # Real artist's figure bounds; head remains natural, isolated by the face/hair region.
      y=(np.arange(192,dtype=np.float32)-yy.min())[:,None]/max(1,yy.max()-yy.min())
      b=(xx.max()+xx.min())/2; x=np.abs(np.arange(144,dtype=np.float32)-b)[None,:]/max(10,(xx.max()-xx.min())*.5)
      r,g,bv=rgb[:,:,0],rgb[:,:,1],rgb[:,:,2]
      lum=.2126*r+.7152*g+.0722*bv
      maxv=rgb.max(2);minv=rgb.min(2);sat=(maxv-minv)/np.maximum(maxv,1)
      # Mask the existing textile, excluding skin, hair, palms, buttons and warm utility hardware.
      torso=ramp(y,.145,.22)*(1-ramp(y,.52,.67));legs=ramp(y,.48,.60)*(1-ramp(y,.87,.96))
      # Mid-tone matte cloth (not reflective skin). Noran's existing teal fabric can be detected more specifically.
      if model=='nora':
        neutral=(ramp(g-r,0,13)*ramp(bv-r,-4,12))*.88 + (1-ramp(sat,.14,.30))*.42
        neutral=np.clip(neutral,0,1)
      else:
        neutral=(1-ramp(sat,.20,.43))
      # Preserve faces/hands/pale buttons and tan tool belts, not gray fabric highlights.
      warm=ramp(r-g,7,23)*ramp(g-bv,2,18)
      skin_or_gear=warm*ramp(lum,35,83)
      fabric=np.clip(neutral*(1-skin_or_gear*.98)*ramp(lum,11,30)*(1-ramp(lum,168,228)),0.,1.)
      coatmask=torso*fabric*strength
      legmask=legs*fabric*.19
      # Slightly brighter cloth on the optical/cold floor, more dense flame-retardant cloth in Fuoco.
      lift=1.09 if city in ('luce','ghiaccio') else 1.035 if city in ('acqua','vento','gravita') else 1.00
      tint=colorize(rgb,coat,lum,lift)
      graded=rgb*(1-coatmask[:,:,None])+tint*coatmask[:,:,None]
      graded=graded*(1-legmask[:,:,None])+colorize(rgb,coat,lum,.94)*legmask[:,:,None]
      # Grade existing seams/utility trim of the work clothing (do not paint fake shapes).
      seam=torso*(1-ramp(x,.66,.97))*fabric*ramp(lum,72,125)*(1-ramp(lum,150,210))*.32
      graded=graded*(1-seam[:,:,None])+colorize(rgb,trim,lum,1.02)*seam[:,:,None]
      # Subtle believable room reflected light; preserve skin tone relative to original.
      graded=graded*np.array(bounce,dtype=np.float32)[None,None,:]
      # These are service technicians, not fashion models. Restore the exact
      # original working-footwear outline and contact plane from R55. The new
      # detail/lighting is retained inside that physically correct silhouette.
      old=legacy[y0:y0+192,x0:x0+144];old_a=old[:,:,3].astype(np.float32)
      old_rgb=old[:,:,:3].astype(np.float32);old_lum=old_rgb@np.array([.2126,.7152,.0722],dtype=np.float32)
      oy=np.nonzero(old_a>100)[0];floor=oy.max()
      foot=ramp(np.arange(192,dtype=np.float32)[:,None],floor-27,floor-22)
      # Local high-frequency detail from the new artist texture, on the old
      # robust leather boot width, not the narrow high-heel shoe silhouette.
      sm=np.asarray(Image.fromarray(np.uint8(np.clip(lum,0,255))).filter(__import__('PIL.ImageFilter',fromlist=['GaussianBlur']).GaussianBlur(1.0)),dtype=np.float32)
      detail=(lum-sm)*.35
      leatherLum=np.clip(old_lum*1.06+detail,12,100)
      leather=colorize(old_rgb,(55,49,42) if model=='rafi' else (47,48,48),leatherLum)
      graded=graded*(1-foot[:,:,None])+leather*foot[:,:,None]
      dst[y0:y0+192,x0:x0+144,:3]=np.clip(np.round(graded),0,255).astype('uint8')
      dst[y0:y0+192,x0:x0+144,3]=np.clip(np.round(alpha.astype(np.float32)*(1-foot)+old_a*foot),0,255).astype('uint8')
      check=dst[y0:y0+192,x0:x0+144,3]
      assert np.array_equal(check[floor-22:,:],old_a[floor-22:,:]), 'Original contact plane must remain unchanged'
      assert np.array_equal(check[:max(0,floor-27),:],alpha[:max(0,floor-27),:]), 'Upper pose silhouette must remain unchanged'
    return Image.fromarray(dst,'RGBA')
def render(item):
    city,side,profile=item;model,coat,trim,bounce,strength=profile
    f=OUT/f'tecnico-{city}-{side}.webp'
    img=tint_atlas(P/'hangar-latest'/model_files[model],model,coat,trim,bounce,strength,city,side)
    img.save(f,quality=94,method=4,exact=True)
    # Lossless alpha is retained by WebP, so no frame/canvas geometry changes are introduced.
    check=Image.open(f).convert('RGBA'); assert check.size==(2304,3072)
    assert np.array_equal(np.asarray(check)[:,:,3],np.asarray(img)[:,:,3])
    return {'city':city,'side':side,'model':model,'path':f.name,'bytes':f.stat().st_size,'sha256':hashlib.sha256(f.read_bytes()).hexdigest()}
if __name__=='__main__':
    items=[(c,s,p) for c,by in profiles.items() for s,p in by.items()]
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:manifest=list(ex.map(render,items))
    (P/'atlas-manifest.json').write_text(json.dumps(manifest,indent=2))
    # Registered contact sheet at the native frame scale; compare whole body/tessuti.
    frames=[52,126,186]
    can=Image.new('RGB',(6*158,10*210),'#46575a');d=ImageDraw.Draw(can)
    for row,(city,roles) in enumerate(profiles.items()):
      for col,(side,_) in enumerate(roles.items()):
        im=Image.open(OUT/f'tecnico-{city}-{side}.webp').convert('RGBA')
        d.text((col*3*158+4,row*210+4),city.upper()+' · '+side,fill='#ffffff')
        for k,f in enumerate(frames):
          x,y=f%16*144,f//16*192;tile=im.crop((x,y,x+144,y+192));can.paste(tile,((col*3+k)*158+7,row*210+16),tile)
    can.save(P/'all-20-profiles.jpg',quality=95)
    print(json.dumps(manifest,indent=2))
