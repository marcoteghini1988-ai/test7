// Project a cross-section of the wound sheet. The contact line is the last
// stationary row of the map. The reverse of the sheet faces out on the coil.
export function paintScroll(canvas, image, progress) {
  const ctx = canvas.getContext('2d');
  const width = canvas.parentElement.clientWidth, height = width * image.naturalHeight / image.naturalWidth;
  const dpr = Math.min(devicePixelRatio, 2);
  const cw = Math.round(width * 1.08 * dpr), ch = Math.round(height * 1.2 * dpr);
  if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
  ctx.setTransform(dpr, 0, 0, dpr, width * .04 * dpr, height * .10 * dpr);
  ctx.clearRect(-width*.04,-height*.10,width*1.08+2,height*1.2+2);
  const contact = height * progress;
  if (contact > 0) ctx.drawImage(image,0,0,image.naturalWidth,image.naturalHeight*progress,0,0,width,contact);
  if (progress >= 1) return;

  const initialRadius = width * .074;
  const radius = initialRadius * Math.sqrt(1-progress);
  // Integrated rolling angle for a winding whose cross-sectional area is
  // proportional to its remaining length.
  const angle = 2*height/initialRadius*(1-Math.sqrt(1-progress));
  const cy = contact - radius*.24, capX = radius*.27;
  const shadow = ctx.createRadialGradient(0,0,.07,0,0,1);
  shadow.addColorStop(0,'#160c06aa');shadow.addColorStop(1,'#160c0600');
  ctx.save();ctx.translate(width/2,cy+radius*.86);ctx.scale(width*.54,radius*.78);
  ctx.fillStyle=shadow;ctx.fillRect(-1,-1,2,2);ctx.restore();

  // For each visible generator, sample the corresponding arc length of
  // parchment fibre. The cosine gives the correct foreshortening and light.
  const rows = Math.max(12,Math.ceil(2*radius*dpr)), period = 2*Math.PI;
  for(let i=0;i<rows;i++){
    const v=2*(i+.5)/rows-1, theta=Math.asin(v), depth=Math.cos(theta);
    const phase=((theta-angle)%period+period)%period/period;
    const folded=1-Math.abs(2*phase-1);
    const sy=1+folded*(image.naturalHeight*.035);
    const x=capX*(1+depth), y=cy-radius+i*2*radius/rows;
    const dy=2*radius/rows+.45/dpr;
    ctx.drawImage(image,image.naturalWidth*.036,sy,image.naturalWidth*.925,1.5,x,y,width,dy);
    const light=.22+.74*Math.max(0,depth*.82-v*.57);
    ctx.fillStyle='rgba(48,22,6,'+(1-light)+')';
    ctx.fillRect(x,y,width,dy);
  }
  // The exposed end shows the layers and the rotating free edge.
  ctx.save();ctx.translate(capX,cy);ctx.scale(capX,radius);
  ctx.beginPath();ctx.arc(0,0,1,0,period);ctx.fillStyle='#ad7c43';ctx.fill();
  ctx.beginPath();
  for(let i=0;i<=260;i++){
    const t=i/260, a=angle+t*period*4.3, r=.10+t*.86;
    const x=Math.cos(a)*r,y=Math.sin(a)*r;
    if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
  }
  ctx.strokeStyle='#61401f';ctx.lineWidth=.062;ctx.stroke();ctx.restore();
}
