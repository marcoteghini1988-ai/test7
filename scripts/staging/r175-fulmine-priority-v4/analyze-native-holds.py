"""Measure actual drawn frame holds separately from software runner RAF gaps.
No synthesized timing, all intervals from actual in-game rAF track logs.
"""
import json,sys,statistics
from pathlib import Path
MOTION={'work','tool','kneel','lower','rise','push','walk'}
def q(values,p):
 if not values:return 0
 return sorted(values)[min(len(values)-1,round((len(values)-1)*p))]
def duration(rows,start,end):
 return max(0,rows[end]['t']-rows[start]['t'])
def summarize(rows,selected):
 ix=[i for i in range(len(rows)-1) if selected(rows[i])]
 if not ix:return None
 dt=[rows[i+1]['t']-rows[i]['t'] for i in ix]
 groups=[];first=None;last=None
 for i in ix:
  r=rows[i]
  sig=(r.get('task'),r.get('mode'),r.get('frame'))
  if last is None or i!=last+1 or sig!=groups[-1][0]:
   groups.append((sig,[i]));first=i
  else:groups[-1][1].append(i)
  last=i
 times=[]
 for sig,ix2 in groups:
  span=duration(rows,ix2[0],ix2[-1]+1);asset=sum(rows[i+1]['t']-rows[i]['t'] for i in ix2 if rows[i].get('wait')=='true')
  times.append(dict(task=sig[0],mode=sig[1],frame=sig[2],elapsedMs=round(span,1),assetWaitMs=round(asset,1),samples=len(ix2)))
 wait_runs=[];run=[]
 for i in ix:
  if rows[i].get('wait')=='true':
   if run and i!=run[-1]+1:wait_runs.append(run);run=[]
   run.append(i)
  elif run:wait_runs.append(run);run=[]
 if run:wait_runs.append(run)
 elapsed=sum(dt);w=sum(rows[i+1]['t']-rows[i]['t'] for i in ix if rows[i].get('wait')=='true')
 return {'samples':len(ix),'distinctDrawnFrames':len(groups),'elapsedMs':round(elapsed,1),'longestHeldDrawnFrame':max(times,key=lambda x:x['elapsedMs']),'p95HeldDrawnFrameMs':round(q([x['elapsedMs'] for x in times],.95),1),'medianHeldDrawnFrameMs':round(statistics.median(x['elapsedMs'] for x in times),1),'maxAssetWaitRunMs':round(max([duration(rows,ix2[0],ix2[-1]+1) for ix2 in wait_runs] or [0]),1),'assetWaitElapsedPct':round(100*w/max(1,elapsed),2),'rafGapP95Ms':round(q(dt,.95),1),'rafGapMaxMs':round(max(dt),1)}
def analyze(path):
 rows=json.loads(path.read_text());assert rows and len(rows)>150
 i0=next(i for i,r in enumerate(rows) if r.get('mode')=='costruzione')
 i1=next(i for i in range(i0+1,len(rows)) if rows[i].get('mode')=='deposito')
 iwork=next(i for i,r in enumerate(rows[:i0]) if r.get('task')=='work')
 iwarm=next(i for i in range(i1,len(rows)) if rows[i].get('task')=='work')
 def rangeSummary(a,b,task=None):
  # Keep final boundary sample for the actual elapsed interval, but exclude
  # all intentional idle, guide, transit or task labels outside selection.
  return summarize(rows[a:min(b+1,len(rows))],lambda r:r.get('task') in (task or MOTION))
 return {'track':path.name,'allSamples':len(rows),'firstWorkAfterGuideMs':round(rows[iwork]['t']-rows[0]['t'],1),'warmWorkAfterCompletionMs':round(rows[iwarm]['t']-rows[i1]['t'],1),'coldMovingRoute':rangeSummary(0,iwork,{'push','walk'}),'coldFirstWork':rangeSummary(iwork,i0,{'work'}),'upgradeAuthoredMotion':rangeSummary(i0,i1,{'tool','kneel','lower','rise','work'}),'warmResumedWork':rangeSummary(iwarm,len(rows)-1,{'work'}),'allAuthoredWorkUpgrade':summarize(rows,lambda r:r.get('task') in {'work','tool','kneel','lower','rise'})}
D=Path(sys.argv[1]);r=[analyze(p)for p in sorted(D.glob('track-*.json'))];print(json.dumps(r,indent=2));(D/'holds-analysis.json').write_text(json.dumps(r,indent=2))
