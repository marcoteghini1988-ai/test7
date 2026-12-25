#!/usr/bin/env python3
from pathlib import Path
import hashlib,os,sys,subprocess
if os.environ.get('ECLISSI_STAGE_ONLY')!='1':raise SystemExit('Stage only')
root=Path(sys.argv[1]).resolve();rel='src/overhaul/VillagePanels.jsx';p=root/rel
GOLDEN_BLOB='3170dbb86000789aa97bc42a35c4cf39dad335a1'
golden_bytes=subprocess.check_output(['git','show','HEAD:'+rel],cwd=root)
golden_sha=hashlib.sha1(b'blob '+str(len(golden_bytes)).encode()+b'\0'+golden_bytes).hexdigest()
if golden_sha!=GOLDEN_BLOB:raise RuntimeError('Official Hangar source changed; compare with 3eba before restoration')
golden=golden_bytes.decode('utf-8');start='export function ApprovedHangarPanel(';end='export function ApprovedShopVillagePanel'
a=golden.index(start);b=golden.index(end,a);native=golden[a:b]
s=p.read_text();i=s.index(start);j=s.index(end,i);old=s[i:j]
assert 'Le mie macchine' in old and 'repairJobs(' in old and 'bay-preview-nav63' not in old,'expected R64 stage Hangar, not another review'
assert 'const units=[active,...support.equipped' in native and 'setExchange({slot,previous:c})' in native and 'travel.reverse(slot)' in native
s=s[:i]+native+s[j:]
for line in ["import {OwnedHangarCatalog} from './OwnedHangarCatalog.jsx';\n","import {repairJobs,machineRepairStatus} from './Kit40Repair.js';\n"]:
 if s.count(line)!=1:raise RuntimeError('Expected Hangar-only import '+line)
 s=s.replace(line,'',1)
assert s[s.index(start):s.index(end,s.index(start))]==native
p.write_text(s)
print('R66: original official native Hangar restored byte-for-byte; equipped machine pedestal and native swap travel; ownership/repairs ledger untouched')
