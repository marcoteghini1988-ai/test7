from pathlib import Path
import sys,shutil,json
downloads=Path(sys.argv[1]);output=Path(sys.argv[2]);expected={'fuoco':('energia','energia'),'vento':('crediti','crediti'),'acqua':('mira','crediti'),'luce':('mira','energia')};seen=set()
for path in downloads.rglob('candidate'):
 native=path/'campagna/centrali/r158-native'
 if not native.exists():continue
 for city,(role,side) in expected.items():
  src=native/city
  if not (src/f'motion-{role}.json').exists():continue
  assert city not in seen;seen.add(city)
  dst=output/'campagna/centrali/r158-native'/city
  old=json.loads((dst/f'motion-{role}.json').read_text());new=json.loads((src/f'motion-{role}.json').read_text())
  assert old['atlas']==new['atlas'] and old['qa']['wholeCels']==new['qa']['wholeCels'],city
  # The head detail correction must not alter any native working tip/contact.
  drift=max(abs(a-b) for clip in ('work','tool') for pa,pb in zip(old['tips'][clip],new['tips'][clip]) for a,b in zip(pa,pb))
  assert drift<1.0,(city,drift)
  print(city,'tip ledger delta',drift)
  shutil.copy2(src/f'motion-{role}.json',dst/f'motion-{role}.json')
  for f in (src/'art').glob('*.webp'):
   assert f.name.startswith(city+'-'+side+'-') or f.name=='portrait-'+side+'.webp',f
   shutil.copy2(f,dst/'art'/f.name)
assert seen==set(expected),seen
