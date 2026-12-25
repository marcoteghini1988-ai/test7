// Native Hangar previews use real owned rows and never change either collection.
export function hangarPreviewRows63(all,bay){
 const kind=bay===0?'mother':'support';
 return (Array.isArray(all)?all:[]).filter(row=>row.kind===kind&&!row.cardOnly&&typeof row.unit?.instanceId==='string');
}
export function resolveHangarPreview63(rows,selectedId,preferredId){
 return rows.find(r=>r.unit.instanceId===selectedId)||rows.find(r=>r.unit.instanceId===preferredId)||rows[0]||null;
}
export function nextHangarPreview63(rows,selectedId,step){
 if(!rows.length)return null;
 const at=rows.findIndex(r=>r.unit.instanceId===selectedId),i=at<0?0:at;
 return rows[((i+step)%rows.length+rows.length)%rows.length];
}
export function hangarDisplayUnit63(job,repairUnit,preview){return job?repairUnit:preview?.unit;}
