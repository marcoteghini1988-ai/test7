#!/usr/bin/env python3
"""Watch local production queue and pack each fully rendered pair as soon as complete.
No upload or official release changes; verify alpha/contact/pose boundaries in packers."""
import json,subprocess,time,sys
from pathlib import Path
D=Path(__file__).parent
profiles=json.loads((D/'profiles.json').read_text())
cities_by={kind:sorted(set(k.split('-')[1] for k in profiles if k.startswith(kind+'-'))) for kind in ('central','workshop')}
def complete(r,N):
 p=D/('frames-'+r);return len(list(p.glob('[0-9][0-9][0-9][0-9].png')))==N and (N!=682 or (p/'tips.json').exists())
done=set();failed=set()
while True:
 for kind,cities in cities_by.items():
  for city in cities:
   if (kind,city) in done or (kind,city) in failed:continue
   roles=[kind+'-'+city+'-'+s for s in (('crediti','energia') if kind=='central' else ('mother','support'))]
   n=682 if kind=='central' else 245
   if not all(complete(r,n) for r in roles):continue
   target=D/'candidate'/('campagna/centrali/r158-native' if kind=='central' else 'collaudo/officine/crew-r55/r158-native')/city
   packed=(kind=='central' and len(list((target/'art').glob('*.webp')))==22 and all((target/f'motion-{s}.json').exists() for s in ('crediti','energia'))) or (kind=='workshop' and (target/'frames.json').exists())
   if packed:done.add((kind,city));continue
   print('PACK',kind,city,flush=True)
   r=subprocess.run([sys.executable,str(D/('pack-'+kind+'.py')),*roles])
   if r.returncode==0:done.add((kind,city));print('PACKED',kind,city,flush=True)
   else:failed.add((kind,city));print('FAILED',kind,city,flush=True)
 if len(done)+len(failed)==sum(len(c) for c in cities_by.values()):break
 time.sleep(20)
print('COMPLETE',sorted(done),'FAILED',sorted(failed),flush=True)
