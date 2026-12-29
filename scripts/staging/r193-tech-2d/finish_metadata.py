from pathlib import Path
import json
from PIL import Image,ImageDraw
R=Path(__file__).parent
q=json.loads((R/'atlas.json').read_text())
# For each frame track the same support foot until forward boot contacts.
# Measured visually on full cels: rear boot centres [196,196,204,216,237].
# The front boot at contact lands at [114], then support intervals are
# [148,167,172,172,172]. The global anchor for it never slides.
rear=[196,196,204,216,237]
lead=[114,148,167,172,172,172]
root=[0,0,8,20,41,75,94,99,99,99]
assert len(root)==q['route']['count']
path=[r/root[-1] for r in root]
m={
 'guard':{k:q['guard'][k] for k in ('count','w','h','cols','rows')} | {'duration':6,'holds':[6000,0,0]},
 'route':{k:q['route'][k] for k in ('count','w','h','cols','rows')} | {'duration':.9,'fps':10,'turnN':2,'walkN':7,'endN':1,'setupN':0,'path':path,'pathX':path,'rootPixels':root},
 'activity':{k:q['activity'][k] for k in ('count','w','h','cols','rows')} | {'duration':3.7,'holds':[900,150,150,150,300,160,590,250,1050]}
}
m['activity']['duration']=sum(m['activity']['holds'])/1000
report={'q':q,'m':m,'position':{'fromXPercent':62.2,'feetYPercent':60,'heightCqh':25.5,'direction':'left','distanceAtlasPixels':root[-1],'nominalToXPercent':54.31},'rootOffsetsPx':root,'rearContactByRouteFrames0to4':rear,'frontContactByRouteFrames4to9':lead,'activityTitle':'Controlla il condotto elettrico con il tester, regola il selettore e osserva il flusso','notes':'Both boots point left during full-body step and world displacement exclusively left, same floor depth and scale. The actuator keeps the left foot planted, checks the handheld instrument, briefly looks up at the actual conduit. Holds are milliseconds.'}
(R/'r193-tech-metadata.json').write_text(json.dumps(report,indent=2))
# Contact/placement preview at room scale, not shipped as a game asset.
bg=Image.open(R.parent/'r193-persist/reference/piano-primo-r71.webp').convert('RGBA')
w,h=bg.size; ah=.255*h; aw=ah*.8; off=99/480*ah
atlas=Image.open(R/'assets/r193-tech-route.webp').convert('RGBA')
activity=Image.open(R/'assets/r193-tech-activity-poster.webp').convert('RGBA')
def cel(i):
    return atlas.crop((i%4*384,i//4*480,(i%4+1)*384,(i//4+1)*480))
def draw_pose(p,offset):
    im=bg.copy()
    p=p.resize((round(aw),round(ah)),Image.Resampling.LANCZOS)
    x=round(w*.622-aw/2-offset/480*ah);y=round(h*.60-ah+ah*.075)
    im.alpha_composite(p,(x,y));im.thumbnail((340,510));return im
ims=[draw_pose(cel(0),0),draw_pose(cel(4),41),draw_pose(cel(6),94),draw_pose(activity,99)]
out=Image.new('RGB',(340*4,510),'#141414')
for i,p in enumerate(ims):out.paste(p,(i*340,0))
out.save(R/'scene-preview.jpg',quality=92)
print('meta and scene preview ready')
