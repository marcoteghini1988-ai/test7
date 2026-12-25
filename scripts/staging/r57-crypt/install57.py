from pathlib import Path
import shutil,sys,os
if os.environ.get('ECLISSI_STAGE_ONLY')!='1':raise SystemExit('R57 staging only')
root=Path(sys.argv[1]);here=Path(__file__).parent
p=root/'world2475/scripts/overhaul/helios-home.html';s=p.read_text();v=p.parent/'volumi';v.mkdir(parents=True,exist_ok=True)
ids=['N00','C01','C02','C03','R01','E01','E02','L01','L03','L-GRAVITY']
for name in ['roof-clean.webp',*[f'roof-{id}.webp' for id in ids]]:shutil.copyfile(here/name,v/('r57-'+name))
for n in range(1,11):shutil.copyfile(here/'roof-base.webp',v/f'museum-{n}.webp')
anchor='const current=new WeakMap();'
assert s.count(anchor)==1,'R57 volume module missing/duplicate'
s=s.replace(anchor,anchor+'''\n// R57: the ten bronze roof miniatures are rendered from the actual official Mother GLBs.
// This array follows APPROVED_TEN_GUARDIAN_ROSTER, exactly as crypt.stations is sent.
const roofIds=['N00','C01','C02','C03','R01','E01','E02','L01','L03','L-GRAVITY'];
let roofRestored=[];
function updateRoof(){for(const img of document.querySelectorAll('img[data-r57-mother]'))img.hidden=roofRestored[roofIds.indexOf(img.dataset.r57Mother)]!==true;}
window.addEventListener('message',event=>{if(event.source!==parent||event.origin!==location.origin||event.data?.type!=='eclissi:village-state'||!Array.isArray(event.data.state?.restored))return;roofRestored=event.data.state.restored;updateRoof();});
''')
anchor="img.src=sectionRoot+'sez-'+key+'-'+part+'.webp';stack.append(img);return img.decode();"
assert s.count(anchor)==1,'R57 image loading anchor missing'
s=s.replace(anchor,"img.src=key.startsWith('museum-')&&part==='tetto'?'./volumi/r57-roof-clean.webp':sectionRoot+'sez-'+key+'-'+part+'.webp';stack.append(img);return img.decode();")
anchor='  Promise.all(loading).then(()=>{'
assert s.count(anchor)==1
s=s.replace(anchor,"  if(key.startsWith('museum-'))for(const id of roofIds){const statue=new Image();statue.alt='';statue.dataset.r57Mother=id;statue.hidden=roofRestored[roofIds.indexOf(id)]!==true;statue.src='./volumi/r57-roof-'+id+'.webp';stack.append(statue);loading.push(statue.decode());}\n"+anchor)
s=s.replace('original.after(stack);original.classList.add(\'volume-montato\');',"original.after(stack);original.classList.add('volume-montato');updateRoof();")
s=s.replace('.volume-edificio>img{','.volume-edificio>img[hidden]{display:none!important}\n.volume-edificio>img{',1)
p.write_text(s)
print('R57 ten official rooftop sculptures installed')
