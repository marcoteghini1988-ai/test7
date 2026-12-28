#!/usr/bin/env python3
"""Stage-only R135 pack artwork replay: CSS / raster manifest.
Original five recolored WebP files are committed beside originals.
To reproduce them: python scripts/staging/recolor-r135-pack-art.py dist-stage/r134-pack-art dist-stage/r134-pack-art
"""
from pathlib import Path
import hashlib,json,os,sys,shutil
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1','stage-only replay'
stage=Path(sys.argv[1] if len(sys.argv)>1 else 'dist-stage')
assert stage.name in ('dist-stage','dist-staging','candidate')
art=stage/'r134-pack-art'
changes={"r135-rare-plaque.webp":{"source_sha256":"e05d66948519f8adbba2086b3da583ac71568436da03f53340c71ad123f6a4d6","sha256":"20a70d9d96d75907ce35e1cca2f15e60ee604f79ab8682944dae029a4e5bff0a","git_blob":"3314eda2bc56de5f86a66932dac056d0ba12726b","bytes":29900},"r135-epic-plaque.webp":{"source_sha256":"71e006a553cdd4d5197f79028b24aa66a2d33a99a8f0ece81346a6804cb41a52","sha256":"8f26202457d114425b576d4018ecd2bee01754cee46f5dd1a1a0dcd796440c1a","git_blob":"9f995e1d4fee804281fcd538cd9a8d550d91b2f8","bytes":29104},"r135-legendary-plaque.webp":{"source_sha256":"393fc376087a43b528a12aa926bdb07178f44a8895beb0db0efa74770c326647","sha256":"84fa74d901391b67273bf18909c3695fe37bba6348be73e27e19d9b2de585661","git_blob":"b78a6aacf259db08fea258fc3922b395f421590d","bytes":31146},"r135-mixed-common-plaque.webp":{"source_sha256":"476bd382895a8e74aa472003542107ea656d34eb9f8ea82b53a68bb6ac80ef7b","sha256":"c0e68845453d42b5ff35037a4abf2ee50caff19b7a3ba9b4d927559488d775ea","git_blob":"00059ee1db079eb00866644fb37134b6f77aaf01","bytes":29838},"r135-mixed-rare-plaque.webp":{"source_sha256":"dd4ce66cbf45bb7edecfa876348658635c01d878c311eeb24c127d4fb8558ec6","sha256":"5088833147f99ce6af6fc2b1a8db1b2c8fa30f5a45dec055ed1487b9a0fa60f5","git_blob":"42baaaa74459654f0a61a70c9252374f3ecb43d7","bytes":30196}}
source=Path(sys.argv[2]) if len(sys.argv)>2 else Path(__file__).resolve().parent/'r135-pack-art'/'assets'
if not source.is_dir():source=None
for name,metadata in changes.items():
 if source is not None:
  original_source=source/name
  assert original_source.is_file() and hashlib.sha256(original_source.read_bytes()).hexdigest()==metadata['sha256'],original_source
  target=art/name
  if target.exists():assert hashlib.sha256(target.read_bytes()).hexdigest()==metadata['sha256'],target
  else:shutil.copyfile(original_source,target)
 assert hashlib.sha256((art/name).read_bytes()).hexdigest()==metadata['sha256'],name
 original_name=name.removeprefix('r135-')
 assert hashlib.sha256((art/original_name).read_bytes()).hexdigest()==metadata['source_sha256'],original_name
css=art/'style.css'
r135="/* R135: native image proportions & original official rank palette.\n   Previous 100% 100% backgrounds stretched to the shelf/viewport rectangle.\n   Each real body remains a 480×720 image; plate coordinates use that fitted\n   image's width/height, not the differently shaped shelf hit box. */\n.market-room .foil{container-type:size!important}\n.market-room .foil:before{background-size:contain!important;background-position:center!important}\n.market-room .foil[data-rank=\"1\"]{--r134-plaque:url('./r135-rare-plaque.webp')}\n.market-room .foil[data-rank=\"2\"]{--r134-plaque:url('./r135-epic-plaque.webp')}\n.market-room .foil[data-rank=\"3\"]{--r134-plaque:url('./r135-legendary-plaque.webp')}\n.market-room .foil[data-rank=\"0\"][data-mixed=\"true\"]{--r134-plaque:url('./r135-mixed-common-plaque.webp')}\n.market-room .foil[data-rank=\"1\"][data-mixed=\"true\"]{--r134-plaque:url('./r135-mixed-rare-plaque.webp')}\n.market-room .foil:after,\n.market-room .market-world[data-home-bar-r34=\"true\"] .shelf>.foil:after{\n display:block!important;\n inset:auto auto calc((100cqh - min(150cqw,100cqh))/2 + min(7.5cqw,5cqh)) 50%!important;\n width:min(78cqw,52cqh)!important;height:auto!important;aspect-ratio:419/173;\n transform:translateX(-50%)!important;\n background-size:contain!important;background-position:center!important;\n}\n/* Real drawer already has its own drawing, whose size is 368×604.\n   It retains that independent aspect ratio during the physical pull. */\n:is(.market-room,.f1-room) .unboxing .inner-tray{background-size:contain!important;background-position:center!important}\n/* Fulmine & Acqua use the approved legacy artwork (375×590, 377×630);\n   the other eight special packs use 480×720. Preserve all original ratios. */\n.f1-room .f1-unbox .slipcase img.foil{object-fit:contain!important;object-position:center!important}\n/* Equal-sized, centred offers. Legacy percentage height depended on the\n   variable row height, shrinking some covers to a few pixels. Give each\n   real 2:3 cover an explicit width and automatic native height instead. */\n.market-room .ledger .pack-table .rack{\n grid-auto-rows:1fr!important;align-items:stretch!important;\n}\n.market-room .ledger .pack-table .rack button{\n display:flex!important;flex-direction:column!important;align-items:center!important;\n justify-content:center!important;gap:6px!important;padding:8px 3px 4px!important;\n}\n.market-room .ledger .pack-table .rack button>.foil{\n position:relative!important;inset:auto!important;display:block!important;\n width:min(76px,78%)!important;height:auto!important;min-height:0!important;\n max-height:none!important;aspect-ratio:2/3!important;flex:0 0 auto!important;\n margin:0 auto!important;align-self:center!important;\n}\n.market-room .ledger .pack-table .rack button>span:last-child:not(.foil){\n flex:none;min-height:2.3em;display:grid;place-items:center;\n}\n"
old=css.read_text()
if r135 not in old:
 assert old.count('/* R134: all object surfaces below are original transparent raster images.')==1,'R134 CSS anchor'
 css.write_text(old.rstrip()+'\n'+r135)
mp=stage/'asset-map.json';data=json.loads(mp.read_text())
for name in changes:data['paths']['r134-pack-art/'+name]='image/webp'
mp.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
print('R135 physical pack art replay complete',len(changes))
