/* Local 2.5D architecture: materials from the original artist's plates.
   Each building has its own near/far contours, extruded soffits, light and
   footings. All coordinates in a 500-unit survey of that building ONLY. */
(() => {
 'use strict';
 const R141_SHOP_MOUNTS={"h":594,"parts":[{"h":125,"level":2,"src":"fulmine-l2.webp","w":275,"x":28,"y":50,"z":0.48},{"h":244,"level":3,"src":"fulmine-l3.webp","w":335,"x":332,"y":268,"z":0.92},{"h":206,"level":4,"src":"fulmine-l4.webp","w":146,"x":762,"y":-45,"z":0.57}],"w":1000};
 const r141MountUrl=name=>new URL('../campagna/shop-livelli-r141/'+name,location.href).href;
 const records=new WeakMap(), plate=(name,parent,w,h)=>{
   const c=document.createElement('canvas');c.width=w;c.height=h;
   c.dataset.piano=name;parent.append(c);return c.getContext('2d',{willReadFrequently:true});
 };
 const gradient=(g,x,y,a,b,...colors)=>{
  const t=g.createLinearGradient(x,y,a,b);colors.forEach((v,i)=>t.addColorStop(i/(colors.length-1),v));return t;
 };
 const shape=(g,path,fill,stroke,width=1)=>{
   const p=typeof path==='string'?new Path2D(path):path;
   if(fill){g.fillStyle=fill;g.fill(p);}
   if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(p);}
 };
 const line=(g,p,s,w=1)=>shape(g,p,null,s,w);
 const poly=(g,points,fill,s,w)=>shape(g,'M'+points.join('L')+'Z',fill,s,w);
 const ellipse=(g,x,y,a,b,fill,stroke,width=1)=>{
   const p=new Path2D();p.ellipse(x,y,a,b,0,0,2*Math.PI);shape(g,p,fill,stroke,width);
 };
 function outside(g,clip,fn){g.save();g.clip(clip);fn();g.restore();}
 const above=d=>new Path2D(d+'L505 -10H-5Z');
 const below=d=>new Path2D(d+'L505 1200H-5Z');
 function arena(ok){
   return ok?{
     back:'M-5 105 L70 105L96 111Q255 90 405 112L430 104H505',
     front:'M-5 171L35 174L73 160L112 157L146 148L173 145L204 148L237 141L263 141L299 148L329 145L358 146L398 155L427 162L465 176L505 169',
     foot:'M-5 214L63 224L115 226L132 211H369L393 225L441 223L505 214', rise:7
   }:{
     back:'M-5 126H43L60 128L88 124L126 130Q245 112 375 129L416 125L455 125H505',
     front:'M-5 181L17 177L51 169L82 177L118 177L148 164L182 168H319L352 164L380 177H417L451 164L480 175L505 181',
     foot:'M-5 218L49 225L96 226L167 222L200 217H302L332 222L390 225L452 225L505 217',rise:8
   };
 }
 // Coordinates trace the existing joins, not regular horizontal sprite bands.
 // Entrances and step positions stay on their corresponding plot.
 const surveys={
  arena,
  hangar:ok=>ok?{
   back:'M-5 99L94 71L128 70L130 40L244 93L372 37L372 70L422 68L505 97',front:'M-5 219L40 210L108 212L120 85L246 94L379 75L396 207L505 218',
   foot:'M-5 261L94 276L128 279L373 278L410 275L505 260',rise:16,
   walls:[126,380,88,277],threshold:[142,358,279,316],canopy:'M15 92L89 71M140 41L244 89L358 37M421 67L488 90'
  }:{
   back:'M-5 98L107 73L134 75L230 115L354 80L406 70L505 110',front:'M-5 187L90 181L127 188L136 99L231 117L338 94L353 183L421 189L505 185',
   foot:'M-5 202L94 208L135 206L330 208L398 220L505 201',rise:13,
   walls:[133,335,116,203],threshold:[85,318,207,238],canopy:'M16 93L105 75L131 75L228 112L344 80L400 68L488 101'
  },
  shop:ok=>ok?{
   back:'M-5 124L51 122L53 150H448L450 122H505',front:'M-5 235L46 231L66 165L413 154L426 232L505 238',
   foot:'M-5 268L51 263L74 256H426L453 265L505 271',rise:10,
   walls:[76,419,151,248],threshold:[60,440,260,293],canopy:'M53 150H448'
  }:{
   back:'M-5 60L71 58H230L267 69L293 65L308 57H400L505 64',front:'M-5 128L67 125L94 65L360 67L387 125L505 130',
   foot:'M-5 158L70 150L356 150L414 157L505 154',rise:9,
   walls:[94,364,63,149],threshold:[75,353,152,188],canopy:'M74 57H230L267 69L293 65L308 57H376'
  },
  serrature:ok=>ok?{
   back:'M-5 95L77 102L114 91H383L415 101L505 96',front:'M-5 266L42 258L96 235L114 141L166 96H342L393 142L406 231L445 254L505 264',
   foot:'M-5 280L83 316L125 301H390L423 316L505 280',rise:15,
   walls:[118,389,149,298],threshold:[139,365,301,357],canopy:'M32 98L104 102L118 91H382L402 101L469 96'
  }:{
   back:'M-5 89L104 107L137 86H358L380 105L505 87',front:'M-5 231L88 246L134 226L141 133L178 100H323L366 135L373 229L419 245L505 229',
   foot:'M-5 241L69 262L146 261H351L430 262L505 235',rise:14,
   walls:[144,359,135,241],threshold:[146,353,258,315],canopy:'M42 89L103 106L135 87H355L380 105L458 88'
  },
  recupero:ok=>ok?{
   back:'M-5 50L92 64L462 106L505 108',front:'M-5 168L70 174H440L505 183',
   foot:'M-5 306L83 305L142 316H353L426 306L505 300',rise:12,
   walls:[83,437,168,285],threshold:[164,339,309,365],canopy:'M90 59L467 102'
  }:{
   back:'M-5 54L81 46L460 104L505 105',front:'M-5 146L73 146H422L505 157',
   foot:'M-5 252L69 257L163 251H332L424 256L505 254',rise:13,
   walls:[83,406,146,253],threshold:[166,312,263,316],canopy:'M83 47L458 103'
  },
  torre:ok=>({
   back:'M-5 208L85 224Q250 274 414 224L505 211',front:'M-5 526L133 469L148 390Q250 420 351 390L368 472L505 522',
   foot:'M-5 1050L129 1086L187 1100L317 1100L387 1085L505 1050',rise:9,
   walls:[161,341,912,1093],threshold:[168,339,1099,1141],canopy:'M111 220Q248 249 386 221'
  }),
  centrale:ok=>({
   back:'M-5 150L109 163L142 145Q250 169 360 145L392 163L505 150',
   front:'M-5 269L98 249Q248 330 400 249L505 267',foot:'M-5 339L98 369L180 352H320L404 369L505 339',rise:11
  })
 };
 // Equal viewport, distinct architectural cross sections. Each surface is
 // projected and shaded in its own local basis; the roadway never moves.
 function architecture(id,{body,back,face,foot,roof,h,r,s,ok,texture,level}){
  if(id==='centrale'){generatore({body,back,face,foot,roof,ok,level});return;}
  const [l,v,y,b]=s.walls, [a,z,t,u]=s.threshold;
  const wall=id==='torre'?22:id==='hangar'?13:11;
  const roofLip=id==='torre'?7:3;
  // Eaves occupy an actual soffit in the overlap of roof and rear structure.
  back.save();back.globalCompositeOperation='source-atop';back.translate(0,-r*.54);
  line(back,s.canopy,'#0e111944',r*.83);
  line(back,s.canopy,'#58423552',roofLip);
  back.restore();
  roof.save();roof.globalCompositeOperation='source-atop';roof.translate(0,-r-1.6);
  if(id!=='hangar'||!ok)line(roof,s.canopy,ok?'#ffcd837b':'#abc4ce69',roofLip);roof.restore();
  // Reveal and occlusion from the projecting outer walls.
  const sides=[face];
  for(const g of sides){
    g.save();g.globalCompositeOperation='source-atop';
    const left=gradient(g,l-wall,0,l+wall*1.65,0,'#00000000','#0a172642','#080e1871','#060a1200');
    const right=gradient(g,v+wall,0,v-wall*1.7,0,'#080e1800','#09142745','#07112080','#0c111800');
    g.fillStyle=left;g.fillRect(l-wall,y,wall*2.7,b-y);
    g.fillStyle=right;g.fillRect(v-wall*1.7,y,wall*2.7,b-y);
    g.fillStyle=gradient(g,0,y,0,y+Math.min(56,(b-y)*.4),'#050a166c','#16182000');g.fillRect(l,y,v-l,Math.min(56,(b-y)*.4));
    // Opposing side planes and wet limestone edge facing the sky.
    const side=gradient(g,0,0,500,0,'#364c6839','#8ca3b300','#73828d00','#080e1a4d');
    g.fillStyle=side;g.fillRect(0,y-18,500,b-y+18);
    g.restore();
  }
  // Existing stone is used as the material of the projecting pilasters,
  // not as a screen-space ornament.
  if(id!=='torre'){
    for(const dir of [-1,1]){
      const x=dir<0?l:v, w=dir<0?-wall:wall;
      const shapePole=new Path2D('M'+x+' '+(y+2)+'l'+w+' -5V'+(b+1)+'l'+(-w)+' -3Z');
      face.save();face.clip(shapePole);face.translate(-dir*2.5,-1);texture(face);
      face.globalCompositeOperation='source-atop';
      face.fillStyle=gradient(face,x,0,x+w,0,'#efd59c60','#d7bb8d07','#10192769');face.fillRect(0,y-8,500,b-y+10);
      face.restore();
    }
  }
  // Each facade has a different projection: porch, gallery rail, opening or
  // recessed octagonal surround. These volumes occlude the corresponding bay.
  if(id==='hangar'){
    face.save();face.globalCompositeOperation='source-atop';
    const mid=(l+v)/2;
    const beam='M'+l+' '+(y+1)+'L'+mid+' '+(y+7)+'L'+v+' '+(y-3);
    if(ok){face.beginPath();face.rect(l,0,29,h);face.rect(v-28,0,28,h);face.clip();}
    line(face,beam,'#100d0f47',3.2);face.translate(0,-2);line(face,beam,ok?'#dca45639':'#98836664',1.25);
    face.restore();
    if(!ok){debris(foot,132,205,27,6,6);debris(foot,292,211,27,5,4);}
  }else if(id==='serrature'){
   const corners=ok?['M113 294V148L166 100H339L393 148V294','M128 297V156L170 115H332L380 156V297']:['M144 241V132L179 100H322L358 132V241','M154 241V138L184 111H317L348 138V241'];
   const g=face;
   g.save();g.globalCompositeOperation='source-atop';
   line(g,corners[1],'#11151b64',4);
   line(g,corners[0],ok?'#ffc886a6':'#b9bfba69',3);
   g.restore();
   if(!ok)debris(foot,293,272,46,5,7);
  }else if(id==='shop'){
    // Recesses under the awning: one sealed doorway versus three lit bays.
    face.save();face.globalCompositeOperation='source-atop';
    for(const x of (ok?[167,333]:[180,298])){
      face.fillStyle=gradient(face,x-6,0,x+10,0,'#090d1100','#050a13a2','#09121d00');
      face.fillRect(x-6,y,16,b-y);
    }
    face.restore();
    if(!ok)debris(foot,278,161,29,4,5);
    else{
     // Painted copper trade plates, lit by the sky rather than backlit.
     roof.save();roof.translate(0,-r);
     for(const [x,cy,angle] of [[187,65,-.42],[250,47,0],[313,65,.42]]){
       roof.save();roof.translate(x,cy);roof.rotate(angle);
       const enamel=gradient(roof,-19,-23,18,24,'#51413a','#733e2c','#4f3026','#342523');
       const plate='M-26 -34Q0 -38 26 -34V15L0 39L-26 16Z';
       shape(roof,plate,enamel,'#806243',2.4);
       roof.save();roof.clip(new Path2D(plate));
       for(let j=0;j<133;j++){
         roof.fillStyle=j%4?'#bdb59a39':'#18232b4e';
         roof.fillRect(-28+((j*37)%57),-38+((j*53)%79),1.2+(j%3)*.65,.85);
       }
       roof.restore();
       const glyph='M2 -21L-13 3L-2 2L-5 21L13 -5L4 -4L10 -21Z';
       shape(roof,glyph,gradient(roof,-12,-12,10,19,'#9b7954','#bda17c','#987653','#8a603e'),'#432d28',1.8);
       for(const dx of [-20,20])ellipse(roof,dx,-27,1.8,1.6,'#a39175','#534137',1);
       roof.restore();
     }roof.restore();
     // Light comes from underneath the awning. The rain-dark canvas reflects the overcast sky.
     roof.save();roof.globalCompositeOperation='source-atop';
     shape(roof,'M53 119L454 119L462 163L46 163Z',gradient(roof,0,125,0,162,'#38303400','#35364148','#2126303f'));
     roof.restore();
    }
  }else if(id==='recupero'){
    const k=ok?173:149;
    face.save();face.globalCompositeOperation='source-atop';
    face.fillStyle=gradient(face,0,k,0,k+20,'#04080db5','#0d172200');face.fillRect(l,k,v-l,20);
    const bar='M'+(l-15)+' '+k+'H'+(v+8)+'l24 7';
    line(face,bar,'#070d1658',5);face.translate(0,-4);line(face,bar,ok?'#f7bd78ab':'#b7bcb8a9',2.3);face.restore();
    if(!ok)debris(foot,282,268,16,6,4);
  }else if(id==='torre'){
    const g=face;
    // Curved drip course projects below the observation gallery.
    const balcony='M119 365Q241 408 380 366L370 390Q248 429 130 391Z';
    shape(g,balcony,gradient(g,122,0,384,0,'#43444b','#585551','#807561','#524f49','#272932'),'#262730',4);
    line(g,'M121 367Q241 408 379 367',ok?'#e4b571':'#a19a85',4.5);
    line(g,'M129 388Q249 423 370 388','#16232ea6',7);
    for(const x of [142,182,222,268,315,351]){
      const dy=1-Math.pow((x-250)/130,2),yy=365+dy*20;
      line(g,'M'+x+' '+yy+'l3 18','#232935b8',3);
      if(ok)line(g,'M'+(x+2)+' '+yy+'l2 9','#53ced3a0',2);
    }
    // Shaft right face turned away from the sky.
    g.save();g.globalCompositeOperation='source-atop';
    poly(g,[[319,403],[409,369],[460,1050],[370,1080]],'#08132260');
    poly(g,[[117,445],[175,410],[118,1080],[70,1098]],'#87adbe32');
    g.restore();
    if(!ok)debris(foot,255,1097,78,11,8);
  }
  // Rising stair noses are above a dark, stationary ground contact.
  foot.save();foot.globalCompositeOperation='source-atop';
  const stepCount=id==='shop'?4:id==='torre'?5:6;
  for(let i=0;i<stepCount;i++){
    const f=i/stepCount, yy=t+(u-t)*f, inset=9*(1-f);
    line(foot,'M'+(a+inset)+' '+yy+'H'+(z-inset),'#060f1d37',id==='torre'?4:2);
    line(foot,'M'+(a+inset)+' '+(yy-1.4)+'H'+(z-inset),ok?'#efc4857e':'#c6c1ac61',id==='torre'?2:1.2);
  }
  foot.restore();
 }
 function debris(g,x,y,w,height,count){
  for(let i=0;i<count;i++){
    const ax=x+Math.sin(i*12.82+3.1)*w,ay=y+(i%3)*height*.64,h=height*(.45+Math.abs(Math.cos(i*2.5)));
    poly(g,[[ax-h,ay],[ax-h*.67,ay-h*.78],[ax+h*.3,ay-h],[ax+h*1.2,ay-h*.6],[ax+h*.7,ay+h*.3]],'#494849','#24282c',.8);
    poly(g,[[ax-h*.67,ay-h*.78],[ax+.3*h,ay-h],[ax+h*1.2,ay-h*.6],[ax,ay-h*.35]],'#938676');
  }
 }
 // L1 uses the three existing insulators. L2 adds two secondary collector
 // stacks. L3 closes the high-voltage overhead bus and adds the front bank.
 function generatore({body,back,face,foot,roof,ok,level}){
   const patina=gradient(body,110,0,390,0,'#1d314854','#7be4e222','#2fd6ff00','#1a4b6457');
   body.save();body.globalCompositeOperation='source-atop';
   shape(body,'M143 157Q248 176 358 157V210Q257 256 143 210Z',patina);body.restore();
   if(!ok){
     for(const g of [body,back,face,foot,roof]){
      g.save();g.globalCompositeOperation='source-atop';
      g.fillStyle=gradient(g,0,30,0,442,'#111a2b52','#17213251','#1520303e','#13162173');
      g.fillRect(0,-20,500,500);g.restore();
     }
     line(body,'M195 163L220 185L209 199L237 218L233 239','#11151bbb',5);
     line(body,'M281 203L299 217L290 239','#131c23c4',4);
     ellipse(foot,250,391,29,30,'#17192295');debris(foot,237,428,39,6,6);return;
   }
   function beam(g,path,thickness){
      line(g,path,'#15222d',thickness+5);
      line(g,path,'#8b4e29',thickness+1);
      line(g,path,'#9e724e',thickness*.5);
      line(g,path,'#ccac87',thickness*.14);
   }
   function stack(g,x,top,bottom,w){
     g.save();g.translate(x,top);
     const len=bottom-top;
     const brass=gradient(g,-w,0,w,0,'#271f22','#876345','#ba9871','#806349','#44362a');
     const glass=gradient(g,-w,0,w,0,'#172e36','#26606b','#78b8c2','#3b7078','#223c45');
     const core=gradient(g,-w,0,w,0,'#5d3527','#51352d','#d89a55','#7d4227','#362222');
     g.fillStyle=core;g.fillRect(-w*.8,10,w*1.6,len-8);
     ellipse(g,0,len,w*.85,w*.22,brass,'#201e22',1.5);
     const count=5;
     for(let i=count;i>=0;i--){
      const yy=8+(len-23)*i/count;
      ellipse(g,0,yy+4,w,w*.25,'#142d39');
      ellipse(g,0,yy,w,w*.23,i===0||i===count?brass:glass,'#363338',1.4);
      if(i&&i!==count)line(g,'M'+(-w*.75)+' '+yy+'q'+(w*.65)+' '+(w*.22)+' '+(w*1.45)+' 0','#8fd2db86',1.4);
     }
     ellipse(g,0,2,w*.49,w*.21,brass);
     for(let j=0;j<95;j++){
       const dx=-w*.78+(j*37)%Math.floor(w*1.56),dy=5+(j*53)%Math.floor(len-17);
       g.fillStyle=j%4?'#222b324a':'#d7c6ae42';
       g.fillRect(dx,dy,1.1+j%2*.9,1.15);
     }
     g.restore();
   }
   if(level>=2){
     const y=level===3?28:46;
     const g=back;
     for(const x of [126,374]){
       const top=x<250?'M86 132Q90 62 126 80':'M414 132Q411 62 374 80';
       beam(g,top,9);stack(g,x,y,185,29);
     }
     beam(g,'M126 81Q243 140 374 81',8);
   }
   if(level===3){
     const g=back;
     beam(g,'M124 38Q163 23 209 36L247 37L291 36Q336 23 376 38',11);
     for(const [x,dy] of [[150,-3],[350,-3]]){
       ellipse(g,x,36+dy,7,5,'#9dc9ca','#3c6973',2.7);
     }
     for(const x of [109,391]){
       const g=face;
       const baseShade=g.createRadialGradient(x+2,326,2,x+2,326,49);
       baseShade.addColorStop(0,'#0f1015e0');baseShade.addColorStop(1,'#0b101500');
       ellipse(g,x+1,326,49,15,baseShade);
       const block=gradient(g,x-33,290,x+32,290,'#503828','#916640','#30292a','#63402a');
       poly(g,[[x-32,268],[x+23,268],[x+34,280],[x+27,331],[x-33,328]],block,'#332319',3.5);
       poly(g,[[x-33,268],[x-18,256],[x+23,256],[x+34,268]],gradient(g,x-30,255,x+30,270,"#805334","#ba8759","#73513b"),"#d59c62",1.3);
       for(let j=0;j<4;j++){
         const seq='M'+(x-22)+' '+(279+11*j)+'h42';
         line(g,seq,'#101f24',8);line(g,seq,gradient(g,x-22,0,x+20,0,'#315965','#7aafb4','#2d5761'),4);
       }
       // Fine hammered copper, in the same soft value range as the emitter.
       for(let j=0;j<125;j++){
         g.fillStyle=j%3?'#1f253236':'#efc68d34';
         g.fillRect(x-28+((j*37)%57),268+((j*53)%58),1.2+(j%3)*.65,1.3);
       }
       for(const sign of [-1,1])for(const yy of [274,323])ellipse(g,x+sign*25,yy,2.2,2.2,'#a78764','#624727',1);
       beam(g,'M'+x+' 257L'+x+' 247Q'+x+' 242 '+(x+(x<250?1:-1)*10)+' 242L'+(x<250?150:350)+' 242',5);
       beam(g,'M'+(x<250?137:364)+' 303L'+(x<250?175:325)+' 320',5);
     }
   }
   // Cut-metal sill with an inset amber guide light on the generator.
   const g=foot;
   ellipse(g,250,391,21,24,'#142331c0','#bd8246',2);
   shape(g,'M253 367L236 394L248 393L244 412L264 384L253 385L260 367Z','#e7c479','#ceac6b',1.5);
 }

 function paint(id,img,ok,level,rec){
   const {node,masks}=rec;
   const h=500*img.naturalHeight/img.naturalWidth;
   const w=id==='arena'?1200:id==='torre'?330:id==='centrale'?400:670;
   const pad=id==='arena'?18:id==='torre'?14:20;const height=Math.round(w*(h+pad)/500);
   const p=document.createElement('span');p.className='corpo-fulmine';p.setAttribute('aria-hidden','true');
   const newLayer=name=>{const g=plate(name,p,w,height);g.imageSmoothingQuality='high';g.canvas.style.height=(100+pad/h*100)+'%';g.canvas.style.top=(-pad/h*100)+'%';g.scale(w/500,height/(h+pad));g.translate(0,pad);g.lineJoin='round';return g;};
   const back=newLayer('spalle'),body=newLayer('corpo'),roof=newLayer('copertura'),face=newLayer('facciata'),foot=newLayer('primo-piano');
   const s=surveys[id](ok);
   const texture=(g,shift=0)=>g.drawImage(img,0,shift,500,h);
   const moving=above(s.back), stationary=below(s.back);
   const trim=below(s.front),base=below(s.foot);
   const r=s.rise;
   // Back of the structure terminates behind the front walls, leaving depth
   // even when a roof/emitter rises from its shaft. Underpaint prevents seams.
   outside(back,moving,()=>{
     back.save();back.translate(0,-r-6);back.clip(stationary);back.translate(0,r+6);if(id==='arena'){
       // Sample a continuous support precisely at its intersection with the
       // back seats. Do not copy parts of an arch into the open sky.
       for(const [x0,x1] of (ok?[[20,42],[66,83],[98,404],[421,437],[457,476]]:[[34,49],[76,85],[96,398],[419,427],[448,463]])){
        const yy=ok?104:126;
        back.drawImage(img,x0/500*img.naturalWidth,(yy-1)/h*img.naturalHeight,(x1-x0)/500*img.naturalWidth,3/h*img.naturalHeight,x0,yy-r-5,x1-x0,r+12);
       }
       if(ok){back.beginPath();back.rect(113,81,275,37);back.clip();for(let i=1;i<=r+2;i+=2)texture(back,-i);}
     }else for(let i=0;i<=r+2;i+=2)texture(back,-i);back.restore();
     back.globalCompositeOperation='source-atop';
     back.fillStyle=gradient(back,0,0,450,0,'#1a24302f','#1a20283b','#120f154c');back.fillRect(0,0,500,h);
   });
   body.save();body.translate(0,-1);outside(body,stationary,()=>{body.translate(0,1);texture(body)});body.restore();
   body.globalCompositeOperation='source-atop';
   const shade=gradient(body,12,0,490,0,'#18263a2b','#22385010','#00000006','#0a152717','#20202c31');
   body.fillStyle=shade;body.fillRect(0,0,500,h);
   body.globalCompositeOperation='source-over';
   roof.save();roof.translate(0,-r);outside(roof,moving,()=>{if(id==='arena'){texture(roof,1.6);roof.globalCompositeOperation='source-atop';roof.fillStyle='#192330b5';roof.fillRect(0,-pad,500,h);roof.globalCompositeOperation='source-over';}texture(roof)});roof.restore();
   roof.globalCompositeOperation='source-atop';
   roof.fillStyle=gradient(roof,35,0,472,0,'#c7e6fb1d','#b0daf608','#13183116');roof.fillRect(0,0,500,h);
   roof.globalCompositeOperation='source-over';
   outside(face,trim,()=>texture(face));
   face.globalCompositeOperation='source-atop';
   face.fillStyle=gradient(face,0,0,500,0,'#2b2a3930','#a4917d03','#ffda9607','#17223113','#070f2442');face.fillRect(0,0,500,h);
   face.globalCompositeOperation='source-over';
   outside(foot,base,()=>texture(foot));
   foot.globalCompositeOperation='source-atop';
   foot.fillStyle=gradient(foot,0,h*.8,0,h,'#4e4c4900','#080e1a23','#11172155');foot.fillRect(0,0,500,h);
   foot.globalCompositeOperation='source-over';
   const args={body,back,face,foot,roof,h,r,s,ok,texture,level};
   if(id==='arena')amphitheatre(args);else architecture(id,args);
   const mask=document.createElement('canvas');mask.width=Math.min(w,370);mask.height=Math.ceil(mask.width*h/500);
   const ctx=mask.getContext('2d',{willReadFrequently:true});
   for(const c of p.children)ctx.drawImage(c,0,height*pad/(h+pad),w,height*h/(h+pad),0,0,mask.width,mask.height);
   const combined=ctx.getImageData(0,0,mask.width,mask.height);
   // Antialias each surface once at entry; avoid the GPU resampling 5:1
   // every frame on a narrow phone. Reuse 2x during a lift/orientation change.
   const displayW=node.clientWidth||w;
   const rasterW=Math.min(w,Math.ceil(displayW*Math.max(1.7,devicePixelRatio*1.25)));
   if(rasterW<w){
    for(const c of Array.from(p.children)){
      const plane=document.createElement('canvas');plane.width=rasterW;plane.height=Math.round(height*rasterW/w);
      plane.dataset.piano=c.dataset.piano;plane.style.cssText=c.style.cssText;
      const out=plane.getContext('2d',{willReadFrequently:true});
      out.imageSmoothingEnabled=true;out.imageSmoothingQuality='high';
      out.drawImage(c,0,0,plane.width,plane.height);
      c.replaceWith(plane);
    }
   }
   // Painted independent volumetric architecture, mounted to unchanged source footprint.
   if(id==='shop'&&ok){
    for(const piece of R141_SHOP_MOUNTS.parts){
     if(piece.level>level)continue;
     const plate=new Image();plate.alt='';plate.draggable=false;plate.dataset.r141ShopPart=String(piece.level);
     Object.assign(plate.style,{position:'absolute',display:'block',pointerEvents:'none',maxWidth:'none',left:piece.x/R141_SHOP_MOUNTS.w*100+'%',top:piece.y/R141_SHOP_MOUNTS.h*100+'%',width:piece.w/R141_SHOP_MOUNTS.w*100+'%',height:piece.h/R141_SHOP_MOUNTS.h*100+'%'});
     plate.src=r141MountUrl(piece.src);plate.onerror=()=>plate.remove();p.append(plate);
    }
   }
   rec.collision=combined;
   if(rec.stack)rec.stack.replaceWith(p);else img.after(p);
   rec.stack=p;node.dataset.volume=rec.state;node.previousElementSibling.dataset.volume=rec.state;
   masks.set(id,combined);
 }
 function amphitheatre({body,back,face,foot,roof,h,r,s,ok,texture}){
  // Bowl: the nested ellipses flatten towards the rear, and the back wall
  // disappears behind the seating banks at both ends.
  const y=ok?137:165, m=ok?109:93;
  body.save();body.globalCompositeOperation='source-atop';
  for(let i=0;i<5;i++){
   const a=m+i*10,b=ok?12+i*2.7:8+i*2.75;
   const t=new Path2D();t.ellipse(250,y-i*2.75,a,b,0,3.37,6.07);
   body.save();body.beginPath();for(const [i0,i1] of [[74,132],[139,198],[205,278],[285,327],[334,368],[375,432]])body.rect(i0,82,i1-i0,93);body.clip();shape(body,t,null,'#10192259',2.8);
   shape(body,t,null,i%2?'#89a2ad65':'#d6b5987e',1.25);body.restore();
  }
  const bowl=body.createRadialGradient(241,y,5,241,y,m*1.25);bowl.addColorStop(0,'#dbbe8b14');bowl.addColorStop(.82,'#1a1d2449');bowl.addColorStop(1,'#0f121c9f');
  ellipse(body,250,y,m,ok?12:9,bowl,'#cbaf8f82',1.3);
  body.restore();
  face.save();face.globalCompositeOperation='source-atop';
  const shadow=ok?'M4 175L84 165L163 148L209 150L248 152L295 151L337 147L420 164L497 176':'M0 176L50 173L88 181L146 168L178 172L322 172L355 168L417 181L455 170L500 178';
  const trimLinks=ok?[[12,43],[74,103],[165,178],[206,217],[278,292],[319,333],[401,423],[458,484]]:[[12,41],[63,103],[189,208],[290,314],[397,438],[462,483]];
  face.beginPath();for(const [a,b] of trimLinks)face.rect(a,135,b-a,55);face.clip();
  line(face,shadow,'#191a2450',2.4);
  face.translate(0,-3);line(face,shadow,'#e1bc9052',1.2);
  face.restore();
  // Additional attached wing buttresses and capstones beyond the gate.
  for(const sign of [-1,1]){
    face.save();face.translate(250,0);face.scale(sign,1);
    const x=ok?103:99,cap=ok?147:165,bottom=ok?212:220;
    const stone=gradient(face,x-10,cap,x+10,cap,'#343337','#62584c','#837664','#403f3c');
    poly(face,[[x-9,cap+6],[x+5,cap+1],[x+12,cap+4],[x+15,bottom-5],[x-8,bottom]],stone,'#24232898',1.35);
    poly(face,[[x-9,cap+6],[x-3,cap],[x+9,cap-1],[x+12,cap+4]],'#a29884','#d0b596',.82);
    poly(face,[[x+5,cap+6],[x+12,cap+4],[x+15,bottom-5],[x+7,bottom-1]],'#26283090');
    for(let i=cap+17;i<bottom-5;i+=10)line(face,'M'+(x-8)+' '+i+'l15 -1l6 -2','#10192186',1.2);
    if(ok){
      face.save();face.scale(sign,1);face.translate(-250,0); const banner=new Path2D(sign===1?'M336 146H368V204L352 213L336 206Z':'M132 146H164V206L148 213L132 204Z');outside(face,banner,()=>texture(face,-1));face.restore();
    }else{
      face.save();face.scale(sign,1);face.translate(-250,0); const pilaster=new Path2D(sign===1?'M343 162H359L366 219L338 221Z':'M141 162H157L162 221L134 219Z');outside(face,pilaster,()=>texture(face,-1));face.restore();line(face,'M102 177l-3 8l3 5l-6 7','#171b20a8',1.3);
      for(const [xx,yy,sz] of [[97,215,7],[106,213,3],[115,214,5],[90,218,3],[102,216,4]]){
       poly(face,[[xx-sz,yy],[xx-2,yy-sz],[xx+sz,yy-sz*.7],[xx+sz*.6,yy+1]],'#514b49','#27252b',.7);
       line(face,'M'+(xx-sz)+' '+yy+'l'+(sz-2)+' -'+sz+'l'+(sz+1)+' '+(sz*.3),'#908574',1.2);
      }
    }
    face.restore();
  }
 }
 function update(img,rec){
  if(!rec||!rec.state||!img.complete||!img.naturalWidth||img.currentSrc!==rec.src)return;
  if(rec.drawn===rec.state){if(rec.collision)rec.masks.set(rec.id,rec.collision);return;}
  try{paint(rec.id,img,rec.ok,rec.level,rec);rec.drawn=rec.state;}
  catch(e){console.warn('Architettura di riserva',rec.id,e);}
 }
 globalThis.FulmineVolumi={
  mount(id,node,img,masks){
   if(!surveys[id])return;
   const rec={id,node,masks};records.set(img,rec);
   img.addEventListener('load',()=>update(img,rec));
  },
  sync(id,img,state,level){
   const rec=records.get(img);if(!rec)return;
   const key=state+'-'+level;
   if(rec.state===key)return;
   rec.state=key;rec.src=img.src;rec.ok=state==='ok';rec.level=level;
   if(rec.stack){rec.stack.remove();rec.stack=null;delete rec.node.dataset.volume;rec.drawn=null;}
   update(img,rec);
  }
 };
})();
