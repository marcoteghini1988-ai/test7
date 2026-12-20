 // Coordinates use the actual copper divider and front edge of the energy
 // rack. Sprite offsets are measured on the artwork so the finger and
 // probe meet the fixed sockets even when the aspect ratio changes.
 const contact=key==='mira'
  ? {x:.680,y:.663,tipX:50,tipY:153,station:[.050,.019],read:[.541,.7357,.1035,.0208],confirm:[.5254,.5117,.1445,.0234]}
  : {x:.615,y:.691,tipX:37,tipY:128,station:[.032,.024],read:[.57227,.47265,.0371,.09245],confirm:[.610,.681,.010,.018]};
 actor.dataset.contact='vero';
 const station=pose('stazione','vt-centrale-socket');
 station.style.cssText=`--sx:${contact.x*100}%;--sy:${contact.y*100}%;--sw:${contact.station[0]*100}%;--sh:${contact.station[1]*100}%`;
 const light=(file,cls,coords)=>{
  const image=pose(file,'vt-centrale-lettura '+cls);
  for(const [i,name] of ['left','top','width','height'].entries())image.style[name]=coords[i]*100+'%';
  return image;
 };
 const live=light('lettura','vt-centrale-segnale',contact.read);
 const reply=light('conferma','vt-centrale-riscontro',contact.confirm);
 actor.append(station,live,reply);
 const transfer=()=>{
  const H=pane.clientHeight,W=pane.clientWidth;
  if(!W||!H)return;
  actor.style.setProperty('--tech-x',(contact.x*W+(246-contact.tipX)*h*H/492)+'px');
  actor.style.setProperty('--tech-y',(contact.y*H+(492-contact.tipY)*h*H/492)+'px');
 };
 const fitting=new doc.defaultView.ResizeObserver(transfer);
 fitting.observe(pane);
 actor.dataset.contactX=String(contact.tipX);
 actor.dataset.contactY=String(contact.tipY);
 const workPose=pose('contatto','vt-resident-b vt-centrale-pressione vt-ct-4');
 const quietPose=pose('rig-0','vt-resident-a vt-centrale-pressione vt-ct-0');
 const between=[1,2,3].map(n=>pose('rig-'+n,'vt-centrale-pressione vt-ct-intermedia vt-ct-'+n));
