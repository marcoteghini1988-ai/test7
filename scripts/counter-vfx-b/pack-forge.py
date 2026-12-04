"""Pack the RGBA images from forged.py. Pass the COUNTER_B_PLATE_DIR it prints."""
from pathlib import Path
from PIL import Image
import sys
a=Image.new('RGBA',(640,640))
for i in range(4):a.paste(Image.open(Path(sys.argv[1])/f'{i}.png'),((i%2)*320,i//2*320))
rgb=a.convert('RGB').point(lambda k:round(255*(k/255)**1.38));rgb.putalpha(a.getchannel('A'));a=rgb
a.save(Path(__file__).resolve().parents[2]/'public/assets/counter-vfx/b/forged-titanium.webp',quality=97,method=6,alpha_quality=100)
