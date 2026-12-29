#!/usr/bin/env python3
"""Resumable native motion render queue. Sample review required before productive full render; per-role logs.
Example python run-queue.py sample --workers 2; python run-queue.py all role1 role2 --workers 2.
Each job has max 2 Blender threads. No live game publishing."""
from pathlib import Path
import argparse,subprocess,json,concurrent.futures,sys,time
D=Path(__file__).parent
P=json.loads((D/'profiles.json').read_text())
parser=argparse.ArgumentParser();parser.add_argument('mode',choices=['sample','all']);parser.add_argument('roles',nargs='*');parser.add_argument('--workers',type=int,default=2);args=parser.parse_args()
roles=args.roles or list(P)
approved=set(json.loads((D/'approved-models.json').read_text())) if (D/'approved-models.json').exists() else set()
if args.mode=='all':assert set(roles)<=approved,('Missing sample approval',set(roles)-approved)
def job(role):
 kind=role.split('-')[0];folder=D/('frames-'+role)
 want=245 if kind=='workshop' else 682
 complete=len(list(folder.glob('[0-9][0-9][0-9][0-9].png')))
 if complete==want and (kind!='central' or (folder/'tips.json').exists()):return role,0,'already complete'
 if args.mode=='sample':
  expected=['0000','0024','0121','0184'] if kind=='workshop' else [f'sample-{i}-{j}' for i in range(4) for j in range(4)]
  if all((folder/(p+'.png')).exists() for p in expected):return role,0,'samples complete'
 log=D/(role+'-'+args.mode+'.log');start=time.monotonic()
 with log.open('wb') as f:r=subprocess.run(['blender','-b','-t','2','-P',str(D/('render-'+kind+'.py')),'--',role,args.mode],stdout=f,stderr=subprocess.STDOUT)
 return role,r.returncode,round(time.monotonic()-start,1)
with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as ex:
 for f in concurrent.futures.as_completed([ex.submit(job,role) for role in roles]):print(f.result(),flush=True)
