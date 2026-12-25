import numpy as np
from scipy.ndimage import gaussian_filter,map_coordinates,binary_dilation,binary_fill_holes
from scipy.optimize import least_squares
from PIL import Image,ImageDraw,ImageFilter
from pathlib import Path
D=Path(__file__).parent
roof=np.array(Image.open(D/'sez-museum-1-tetto.webp').convert('RGBA')).astype(float)
orig=roof[:,:,:3];mirror=orig[:,::-1,:].copy()
# Local registration with neighboring radial seams; solve an affine displacement and lighting plane.
y,x=np.mgrid[83:193,215:350]; region=orig[83:193,215:350];xx=(x-281)/65;yy=(y-138)/55
mask=Image.new('L',(939,483));d=ImageDraw.Draw(mask)
d.polygon([(278,106),(288,106),(299,129),(315,148),(315,152),(289,142),(289,150),(285,157),(275,157),(271,148),(267,138),(245,152),(245,145),(264,127)],fill=255);d.ellipse((253,157,317,169),fill=255)
m=np.asarray(mask)>0;m=binary_dilation(m,iterations=3);m=binary_fill_holes(m);mroi=m[83:193,215:350]
# Align high-frequency seams outside the old statue and shadow.
A=orig.mean(axis=2);B=mirror.mean(axis=2);Ah=A-gaussian_filter(A,3);Bh=B-gaussian_filter(B,3)
valid=~binary_dilation(mroi,iterations=3);valid&=(y<187)&(y>90)
def coords(p):return [y+p[0]+p[1]*xx+p[2]*yy,x+p[3]+p[4]*xx+p[5]*yy]
def residual(p):return (map_coordinates(Bh,coords(p),order=1)-Ah[y,x])[valid]
r=least_squares(residual,np.zeros(6),bounds=(-12,12),loss='soft_l1',f_scale=1.5,max_nfev=150);print('align',r.x)
warped=np.stack([map_coordinates(mirror[:,:,c],coords(r.x),order=1) for c in range(3)],axis=2)
# Match local brightness/colour with a robust diff surface over undisturbed roof.
X=np.stack([np.ones_like(xx),xx,yy,xx*yy,xx**2,yy**2],axis=2);fit=valid&(np.abs(Ah[y,x])<5)
for c in range(3):
 delta=region[:,:,c]-warped[:,:,c];coeff=least_squares(lambda v:(X@v-delta)[fit],np.zeros(6),loss='soft_l1',f_scale=2).x;warped[:,:,c]+=X@coeff
alpha=gaussian_filter(m.astype(float),1.25)[83:193,215:350,None];roof[83:193,215:350,:3]=np.clip(region*(1-alpha)+warped*alpha,0,255)
Image.fromarray(roof.astype('uint8'),'RGBA').save(D/'roof-clean-v2.webp',quality=96,method=6)
