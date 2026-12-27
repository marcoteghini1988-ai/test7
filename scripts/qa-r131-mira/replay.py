import os,sys,pathlib,hashlib,io,struct
from PIL import Image
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1', 'R131 stage only'
root=pathlib.Path(sys.argv[1]).resolve();assert 'stag' in root.name.lower() or 'collaud' in root.name.lower()
path=pathlib.Path('fulmine/residenti/arte/cf80/mira-cart-bridge.webp')
p=root/path
src=pathlib.Path(__file__).resolve().parent/'overlay'/path
sha=lambda b:hashlib.sha256(b).hexdigest()
raw=p.read_bytes()
assert len(raw)==786444 and sha(raw)=='5f73c7d1eb841a87f58425a6ccc618bab7e4393e54581d0a89c64f2147fca5d7','R131 anchor mismatch'
data=src.read_bytes()
assert len(data)==653826 and sha(data)=='0bdd5e98c271a1f258383fa332d8a9a44355a700f511925594e58dc37b4be3b0','R131 replacement mismatch'
assert struct.unpack('<I',data[4:8])[0]+8==len(data)
im=Image.open(io.BytesIO(data)).convert('RGBA');im.load()
assert im.size==(1536,4140)
for i in range(144):
 assert im.crop(((i%8)*192,(i//8)*230,(i%8+1)*192,(i//8+1)*230)).getchannel('A').getbbox()
p.write_bytes(data)
assert p.read_bytes()==data
print('R131: restored exact 144-frame cart bridge; unchanged second worker and native route')
