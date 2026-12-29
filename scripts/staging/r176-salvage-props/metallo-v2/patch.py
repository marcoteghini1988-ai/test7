from pathlib import Path
R=Path(__file__).parent
p=R.parent/'candidate/campagna/cantiere-metallo/cantiere.js';s=p.read_text()
def replace(a,b):
 global s
 assert s.count(a)==1,(a[:150],s.count(a));s=s.replace(a,b)
replace("const ctx=fallback.getContext('2d',{alpha:false});let fallbackPortal=null;", "const ctx=fallback.getContext('2d',{alpha:false});let fallbackPortal=null,upperRoomCanvas=null;")
replace("ctx.fillStyle='#100c08';ctx.fillRect(cx-a,top,2*a,bt-top);", "ctx.drawImage(upperRoomCanvas||roomPortal(upper),cx-a,top,2*a,bt-top);")
replace("uniform sampler2D floorArt,leftArt,rightArt,ceilingArt,portal;", "uniform sampler2D floorArt,leftArt,rightArt,ceilingArt,portal,upperRoom;")
replace("if(abs(u-.5)<gap) col=vec3(.045,.033,.025);", "if(abs(u-.5)<gap) col=texture2D(upperRoom,vec2(u,vertical)).rgb;")
replace(" function prep(){", """ // Behind the moving metal panels is the actual registered destination, not a
 // black fill. Keep its original aspect in the square portal texture.
 function roomPortal(image){const b=document.createElement('canvas');b.width=b.height=1024;const g=b.getContext('2d');g.imageSmoothingQuality='high';const w=image.naturalWidth||image.width,h=image.naturalHeight||image.height,side=Math.min(w*.92,h*.62),x=(w-side)/2,y=Math.max(0,Math.min(h-side,h*.28));g.drawImage(image,x,y,side,side,0,0,1024,1024);return b;}
 function setUpperRoom(image){upperRoomCanvas=roomPortal(image||upper);shaftView.dataset.r176RoomPose=image?.dataset?.r176Pose||'room';if(ready&&!failed&&textures[6]){try{gl.activeTexture(gl.TEXTURE0+6);gl.bindTexture(gl.TEXTURE_2D,textures[6]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,upperRoomCanvas);gl.generateMipmap(gl.TEXTURE_2D);}catch{}}}
 function prep(){""")
replace("'floorArt','leftArt','rightArt','ceilingArt','portal'].forEach", "'floorArt','leftArt','rightArt','ceilingArt','portal','upperRoom'].forEach")
replace("tex(portal(lower),4,false);tex(portal(upper),5,false);", "tex(portal(lower),4,false);tex(portal(upper),5,false);tex(upperRoomCanvas||roomPortal(upper),6,false);gl.uniform1i(uniforms.upperRoom,6);")
replace("return{paint,reset(){", "return{paint,setUpperRoom,reset(){")
replace("const from=mode,down=target==='lower',clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};\n  d.dataset.direction", """const from=mode,down=target==='lower',clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
  if(!down){const saved=chests.map(b=>b.hidden);try{const m=await import(new URL('../../r156-fragment-rewards.mjs',base).href);await upper.decode();chests.forEach(b=>b.hidden=false);track.setUpperRoom(m.captureRegisteredLanding(upper,upperScene,'.mc-chest canvas,.mc-letter'));}catch{try{track.setUpperRoom(upper)}catch{}}finally{chests.forEach((b,i)=>b.hidden=saved[i]);}}
  d.dataset.direction""")
replace("const endArt=fallbackPortal[forward?0:1],t=Math.max(0,Math.min(1,(distance-.94)/.06)),gap=.22*t*t*(3-2*t);","const endArt=fallbackPortal[forward?0:1],t=Math.max(0,Math.min(1,(distance-.94)/.06)),gap=.22*t*t*(3-2*t);if(!forward&&gap>0)fallback.dataset.r176Portal='authored-room';")
replace("gl.uniform1f(uniforms.opening,t*t*(3-2*t));gl.uniform1i(uniforms.portal,forward?4:5);","gl.uniform1f(uniforms.opening,t*t*(3-2*t));if(!forward&&t>0)c.dataset.r176Portal='authored-room';gl.uniform1i(uniforms.portal,forward?4:5);")
(R/'cantiere.js').write_text(s)
