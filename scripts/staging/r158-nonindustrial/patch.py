from pathlib import Path
R=Path(__file__).parent
O=R/'orig';D=R/'candidate'
def change(file,pairs):
 s=(O/file).read_text()
 for a,b in pairs:
  assert s.count(a)==1,(file,a,s.count(a));s=s.replace(a,b)
 d=D/file;d.parent.mkdir(parents=True,exist_ok=True);d.write_text(s)
change('campagna/loggia/loggia.js',[("const url=(name)=>new URL('arte/'+name+'.webp',media).href;","const url=(name)=>new URL('arte/'+(/^(?:custode|ritratto)-[1-3]$/.test(name)?'r158-':'')+name+'.webp',media).href;"),("const actor=btn('loggia-custode','Parla con il custode'), actorPic=img('loggia-figura','custode-'+(index+1));actor.append(actorPic);","const actor=btn('loggia-custode','Parla con il custode'), actorPic=img('loggia-figura','custode-'+(index+1));actor.append(actorPic);\n // R158: use the native transparent HD cutout at its authored aspect ratio.\n // Keep the existing floor point, no scaling of body parts or CSS morph.\n const sizeKeeper=()=>{if(actorPic.naturalWidth&&actorPic.naturalHeight){actor.style.aspectRatio=actorPic.naturalWidth+'/'+actorPic.naturalHeight;actor.dataset.r158Native=actorPic.naturalWidth+'x'+actorPic.naturalHeight;}};actorPic.addEventListener('load',sizeKeeper);sizeKeeper();"),("const residentSprite=(!actor.hidden&&false&&!document.hidden)?new URL('../../npc-custodi-r7/acqua-'+(index+1)+'.webp',url('custode-1')).href:url('custode-'+(index+1));if(actorPic.src!==residentSprite)actorPic.src=residentSprite;","const residentSprite=url('custode-'+(index+1));if(actorPic.src!==residentSprite)actorPic.src=residentSprite;")])
change('campagna/arene-elementali/postboss-guide.mjs',[("acqua:['../loggia/arte/custode-1.webp','../loggia/arte/custode-2.webp','../loggia/arte/custode-3.webp'],","acqua:['../loggia/arte/r158-custode-1.webp','../loggia/arte/r158-custode-2.webp','../loggia/arte/r158-custode-3.webp'],")])
change('campagna/arene-elementali/arena-annulus-r18.mjs',[("const ctx=canvas.getContext('2d',{alpha:false}),{atlas,field,door}=pics;","""const ctx=canvas.getContext('2d',{alpha:false}),{atlas,field,door}=pics;
 // R158: draw resident art as an independent native-resolution layer. The
 // expensive tunnel texture continues to use its bounded software raster.
 // Pixel geometry and hit boxes remain those of the same original projection.
 // Native cutouts use device compositing rather than the tunnel's downsampled
 // canvas, so the detailed face/clothing does not inherit panorama blur.
 const actorLayer=document.createElement('div');actorLayer.className='r158-arena-residents';actorLayer.hidden=true;actorLayer.setAttribute('aria-hidden','true');
 Object.assign(actorLayer.style,{position:'absolute',inset:'0',overflow:'hidden',pointerEvents:'none',userSelect:'none'});
 const actorImages=[];
 // Regional guides are loaded lazily after painter construction; reconcile the
 // live workers array when it is populated rather than snapshotting [] here.
 function ensureActors(){for(const [k,source] of workers.entries()){if(!source||actorImages[k])continue;const el=source instanceof HTMLImageElement?source:document.createElement('img');if(el!==source)el.src=source.src;el.alt='';el.draggable=false;el.dataset.actorIndex=String(k);el.dataset.nativePixels=(source.naturalWidth||source.width)+'x'+(source.naturalHeight||source.height);el.hidden=true;Object.assign(el.style,{position:'absolute',display:'none',objectFit:'contain',objectPosition:'center bottom',pointerEvents:'none',imageRendering:'auto',maxWidth:'none',maxHeight:'none',padding:'0',margin:'0'});actorLayer.append(el);actorImages[k]=el;}if(actorImages.some(Boolean)&&!actorLayer.isConnected&&canvas.parentElement)canvas.insertAdjacentElement('afterend',actorLayer);}
 ensureActors();
 function hideActors(){actorLayer.hidden=true;for(const im of actorImages)if(im){im.hidden=true;im.style.display='none';}}
 function placeActors(actors,w,h){
  if(!actorLayer.isConnected||!actors.length||canvas.hidden){hideActors();return;}
  actorLayer.hidden=false;actorLayer.style.opacity=String(1-smooth((travel-.68)/.18));const seen=new Set();
  for(const [rank,a] of actors.entries()){const im=actorImages[a.k];if(!im)continue;seen.add(a.k);im.hidden=false;im.style.display='block';Object.assign(im.style,{left:100*(a.ax-a.wi*.5)/w+'%',top:100*(a.ay-a.ht)/h+'%',width:100*a.wi/w+'%',height:100*a.ht/h+'%',zIndex:String(rank)});im.dataset.projectedBounds=JSON.stringify([a.ax-a.wi*.5,a.ay-a.ht,a.ax+a.wi*.5,a.ay]);}
  for(const [k,im] of actorImages.entries())if(im&&!seen.has(k)){im.hidden=true;im.style.display='none';}
 }
"""),("ht=1.66*cam.fx/z,wi=ht*im.width/im.height;","ht=1.66*cam.fx/z,wi=ht*(im.naturalWidth||im.width)/(im.naturalHeight||im.height);"),("for(const a of actors.sort((a,b)=>b.z-a.z)){","actors.sort((a,b)=>b.z-a.z);ensureActors();\n  for(const a of actors){"),("ctx.restore();ctx.drawImage(im,ax-wi*.5,ay-ht,wi,ht);","ctx.restore();if(!actorImages[k]||!actorLayer.isConnected)ctx.drawImage(im,ax-wi*.5,ay-ht,wi,ht);"),("const b=wallBounds,hit=canHit", "placeActors(actors,w,h);\n  const b=wallBounds,hit=canHit"),("if(phase!=='aperta'){cover(ctx,field", "if(phase!=='aperta'){hideActors();cover(ctx,field"),("if(travel>=.86||cam.rad<inner+.04){cover(ctx,field", "if(travel>=.86||cam.rad<inner+.04){hideActors();cover(ctx,field"),("render.dispose=()=>{dead=true;stopAmbient();", "render.dispose=()=>{dead=true;hideActors();actorLayer.remove();stopAmbient();")])
