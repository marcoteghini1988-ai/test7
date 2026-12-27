#!/usr/bin/env python3
"""Stage-only R124: Rafi and Noran native support bay texture refinements. No motion/mechanics changes."""
import os,sys,re,shutil,json
from pathlib import Path
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1','solo collaudo'
stage=Path(sys.argv[1]).resolve(); source=Path(sys.argv[2]).resolve() if len(sys.argv)>2 else Path(__file__).resolve().parent
assets=stage/'assets';index=stage/'index.html';mappath=stage/'asset-map.json'
assert assets.is_dir() and index.is_file(),stage
names=['tecnico-rafi','rafi-banco','tecnico-nora','nora-banco']
new={n:n+'-r124.webp' for n in names}
# Identify only the real Vite module actually entered by index.html.
html=index.read_text(encoding='utf-8')
tags=re.findall(r'<script\b[^>]*\btype=["\']module["\'][^>]*\bsrc=["\']([^"\']+)["\'][^>]*>',html)
candidates=[x for x in tags if '/assets/index-' in x and '.js' in x]
assert len(candidates)==1,candidates
src=candidates[0];bundle=assets/src.split('/assets/')[-1].split('?')[0];assert bundle.is_file(),bundle
text=bundle.read_text(encoding='utf-8');before=text;changes={}
for n in names:
 pattern=r'(/test7/collaudo-gioco/assets/)'+re.escape(n)+r'-[A-Za-z0-9_-]+\.webp'
 matches=re.findall(pattern,text)
 old=re.findall(r'/test7/collaudo-gioco/assets/'+re.escape(n)+r'-[A-Za-z0-9_-]+\.webp',text)
 assert len(old)==1,(n,old)
 oldpath=old[0];target='/test7/collaudo-gioco/assets/'+new[n]
 text=text.replace(oldpath,target,1);changes[oldpath]=target
 for k in ('tecnico-tessa-','tessa-banco-','ritratto-tessa-'):
  assert text.count(k)==before.count(k),(k,text.count(k),before.count(k))
 assert (source/new[n]).is_file(),source/new[n]
 shutil.copy2(source/new[n],assets/new[n])
# Prove bundle logic bytes unchanged apart from exact four asset strings.
reverse=text
for oldpath,target in changes.items():reverse=reverse.replace(target,oldpath,1)
assert reverse==before,'unrelated bundle change'
bundle.write_text(text,encoding='utf-8')
# Do not alter the canonical module URL: lazy chunks import it directly.
if mappath.is_file():
 ma=json.loads(mappath.read_text())
 for n in names:ma.setdefault('paths',{})['assets/'+new[n]]='image/webp'
 mappath.write_text(json.dumps(ma,separators=(',',':'),ensure_ascii=False),encoding='utf-8')
print('R124: replaced only Rafi/Noran atlas and fallback; Tessa, R33 timeline, mechanics and sound unchanged',changes,bundle.name)
