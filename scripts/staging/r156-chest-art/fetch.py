from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import urllib.request
P='b8948149a47b3cab617addc7a9423bc659bcaeb6'
base=f'https://raw.githubusercontent.com/marcoteghini1988-ai/test7/{P}/dist-stage/'
paths={
'fulmine':['fulmine/frammento/baule-chiuso.webp','fulmine/frammento/baule-aperto.webp'],
'luce':['campagna/scelte-luce/luce-chest0-r134-closed.webp','campagna/scelte-luce/luce-chest0-open.webp'],
'ombra':['campagna/custode-ombra/arte/baule-chiuso.webp','campagna/custode-ombra/arte/baule-aperto.webp'],
'metallo':['campagna/cantiere-metallo/arte/baule-chiuso.webp','campagna/cantiere-metallo/arte/baule-aperto.webp'],
'ghiaccio':['campagna/ghiaccio-interni/salvage/arte/baule-chiuso.webp','campagna/ghiaccio-interni/salvage/arte/baule-aperto.webp'],
'vento':['campagna/vento-interni/arte/baule.webp','campagna/vento-interni/arte/baule-aperto.webp'],
'fuoco':['campagna/cantiere-fuoco/arte/baule-chiuso.webp','campagna/cantiere-fuoco/arte/baule-aperto.webp'],
'terra':['campagna/terra-interiors/art/baule.webp','campagna/terra-interiors/art/baule-aperto.webp'],
'gravita':['campagna/cantiere-masse-erranti/arte/baule-chiuso.webp','campagna/cantiere-masse-erranti/arte/baule-aperto.webp'],
}
def fetch(k):
 city,i,path=k
 f=Path('orig')/city/('closed.webp' if i==0 else 'open.webp');f.parent.mkdir(parents=True,exist_ok=True)
 data=urllib.request.urlopen(base+path,timeout=60).read();f.write_bytes(data);print(city,i,len(data),flush=True)
with ThreadPoolExecutor(max_workers=9) as ex:list(ex.map(fetch,[(c,i,p) for c,pp in paths.items() for i,p in enumerate(pp)]))
