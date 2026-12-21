const profiles=Object.freeze({
 acqua:{
  support:{cx:512,cy:1015,rx:316,ry:109,doorX:376,doorY:480,doorW:272,doorH:311,ground:65.95},
  mother:{cx:512,cy:949,rx:333,ry:77,doorX:377,doorY:542,doorW:270,doorH:232,ground:62.09}
 },
 metallo:{
  support:{cx:512,cy:1002,rx:413,ry:61,doorX:331,doorY:573,doorW:361,doorH:306,ground:65.24},
  mother:{cx:512,cy:994,rx:417,ry:70,doorX:367,doorY:559,doorW:290,doorH:295,ground:64.72}
 }
});
const once=(source,anchor,replacement)=>{
 if(source.split(anchor).length!==2)throw new Error('Parete Officina Acqua: riferimento non univoco: '+anchor.slice(0,85));
 return source.replace(anchor,replacement);
};
export function waterCover(source,css){
 if(source.includes('OFFICINA_AGGANCIO_MAREE'))return source;
 source=once(source,'function coverGeometry(stage,img,w,h){',`const OFFICINA_AGGANCIO_MAREE=Object.freeze(${JSON.stringify(profiles)});
function coverGeometry(stage,img,w,h,track=wallTrack){`);
 source=once(source,'const floor=989, top=', 'const floor=track===wallTrack?989:track.cy, top=');
 source=once(source,'function measureWallRail(s,dir){\n const {cx,cy,rx,ry,turnout,entry}=wallTrack;','function measureWallRail(s,dir,track=wallTrack){\n const {cx,cy,rx,ry,turnout,entry}=track;');
 source=once(source,'const nodes=[[0,2,779]','const nodes=track!==wallTrack?[[0,2,track.doorY+track.doorH-25],[.26,5,track.doorY+track.doorH+9],[.62,9,yJoin-20],[.89,18,yJoin-8],[1,xJoin,yJoin]]:[[0,2,779]');
 source=once(source,'function trackDoorSeam(){','function trackDoorSeam(track=wallTrack){');
 source=once(source,'if(measureWallRail(m,1).y<848)','if(measureWallRail(m,1,track).y<(track===wallTrack?848:track.doorY+track.doorH))');
 source=once(source,'function wallRailLayout(travel){\n const {entry,panels,turnout}=wallTrack,loop=Math.PI-turnout;\n const door=trackDoorSeam(),side=Math.PI/2-turnout;', 'function wallRailLayout(travel,track=wallTrack){\n const {entry,panels,turnout}=track,loop=Math.PI-turnout;\n const door=trackDoorSeam(track),side=Math.PI/2-turnout;');
 source=once(source,'p0:measureWallRail(a,dir),p1:measureWallRail(b,dir)','p0:measureWallRail(a,dir,track),p1:measureWallRail(b,dir,track)');
 source=once(source,'wallTrack.cx+dir*wallTrack.rx*Math.sin(a),y:wallTrack.cy-wallTrack.ry*Math.cos(a)','track.cx+dir*track.rx*Math.sin(a),y:track.cy-track.ry*Math.cos(a)');
 source=once(source,`image(skin==='luce'?'luce-scudo-esterno.webp':'fulmine-scudo-esterno.webp'`,`image(OFFICINA_AGGANCIO_MAREE[skin]?skin+'-paratia.webp':skin==='luce'?'luce-scudo-esterno.webp':'fulmine-scudo-esterno.webp'`);
 source=once(source,`image(skin==='luce'?'luce-scudo-interno.webp':'fulmine-scudo-interno.webp'`,`image(OFFICINA_AGGANCIO_MAREE[skin]?skin+'-paratia.webp':skin==='luce'?'luce-scudo-interno.webp':'fulmine-scudo-interno.webp'`);
 source=once(source,`  const skin=cell.dataset.element;
  const stage=cell.querySelector('.bay-hauler');if(!stage)return null;`,`  const skin=cell.dataset.element;
  const station=cell.id==='motherCell'?'mother':'support';
  const profile=OFFICINA_AGGANCIO_MAREE[skin]?.[station];
  const track=profile?{...wallTrack,...profile}:wallTrack;
  const stage=cell.querySelector('.bay-hauler');if(!stage)return null;`);
 source=once(source,`   else n.append(image('fulmine-nebbia.webp','fulmine-mist mist-one'),image('fulmine-nebbia.webp','fulmine-mist mist-two'));`,`   else if(skin==='acqua')n.append(image('acqua-riflessi.webp','acqua-ottica acqua-riflessi'),image('acqua-riflessi.webp','acqua-ottica acqua-riflessi seconda'));
   else if(skin==='metallo')n.append(image('metallo-scintille.webp','acciaieria-scintille'));
   else n.append(image('fulmine-nebbia.webp','fulmine-mist mist-one'),image('fulmine-nebbia.webp','fulmine-mist mist-two'));
`);
 source=once(source,`  if(skin!=='luce')storm.append`,`  if(skin==='fulmine')storm.append`);
 source=once(source,`  const rear=image(skin==='luce'?'luce-officina-sala.webp':'fulmine-retro.webp','fulmine-retro');stage.prepend(rear);`,`  const rear=profile?document.createElement('span'):image(skin==='luce'?'luce-officina-sala.webp':'fulmine-retro.webp','fulmine-retro');stage.prepend(rear);`);
 source=once(source,`  for(const name of ['sin','des'])doors.append(image((skin==='luce'?'luce':'fulmine')+'-anta-'+name+'.webp','fulmine-door door-'+name));`,`  if(profile){
   if(skin==='acqua'&&station==='mother'){
    const guide=document.createElement('span');guide.className='acqua-rail-raccordo';
    guide.setAttribute('aria-hidden','true');rear.append(guide);
   }
   const src=localRoomURL(skin,station,'');
   const left=track.doorX/10.24,top=track.doorY/15.36,width=track.doorW/10.24,height=track.doorH/15.36;
   const box={left:left+'%',top:top+'%',width:width+'%',height:height+'%'};
   Object.assign(doors.style,box);
   hall.style.clipPath='inset('+top+'% '+(100-left-width)+'% '+(100-top-height)+'% '+left+'%)';
   for(const name of ['sin','des']){
    const plate=document.createElement('span');plate.className='fulmine-door door-'+name;
    const ch=track.doorW/2,cw=1024,offset=name==='sin'?0:ch;
    plate.style.backgroundImage='url('+JSON.stringify(src)+')';
    plate.style.backgroundSize=(100*cw/ch)+'% '+(153600/track.doorH)+'%';
    plate.style.backgroundPosition=(100*(track.doorX+offset)/(cw-ch))+'% '+(100*track.doorY/(1536-track.doorH))+'%';
    doors.append(plate);
   }
  }else for(const name of ['sin','des'])doors.append(image((skin==='luce'?'luce':'fulmine')+'-anta-'+name+'.webp','fulmine-door door-'+name));`);
 source=once(source,'return {skin,stage,hall,back,near,cell,rear,doors,lock,tiles:[],hardware:new Map()};','return {skin,stage,hall,back,near,cell,rear,doors,lock,track,tiles:[],hardware:new Map()};');
 source=once(source,'img.naturalWidth,img.naturalHeight);','img.naturalWidth,img.naturalHeight,o.track);');
 const first=source.indexOf(' function animate(){',source.indexOf('function installFulmineCover()'));
 const last=source.indexOf(' function sync(city,cell,button,state,due,total){',first);
 if(first<0||last<0)throw Error('Funzione di avanzamento non trovata.');
 let animation=source.slice(first,last).replace(/wallTrack\./g,'o.track.').replace('wallRailLayout(travel)','wallRailLayout(travel,o.track)');
 source=source.slice(0,first)+animation+source.slice(last);
 source=once(source,`const themed=city==='fulmine'||city==='luce';`,`const themed=city==='fulmine'||city==='luce'||!!OFFICINA_AGGANCIO_MAREE[city];`);
 source=once(source,`const f=OFFICINA_MOUNTS.mounts[city]?.[side]; if(!f)return;`,`const original=OFFICINA_MOUNTS.mounts[city]?.[side];if(!original)return;
 const align=OFFICINA_AGGANCIO_MAREE[city]?.[side];
 const f=align?{...original,ground:align.ground,machineY:align.ground+(original.machineY-original.ground)}:original;`);
 const groups=[
 ':is([data-element=fulmine],[data-element=luce])',
 ':is([data-element="fulmine"],[data-element="luce"])'
 ];
 for(const group of groups){
  source=source.replaceAll(group,group.slice(0,-1)+',[data-element=acqua],[data-element=metallo])');
 }
 return once(source,'</body></html>','<style>\n'+css+'\n</style></body></html>');
}
