import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {fileURLToPath} from 'node:url';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('R142 stage-only installer requires ECLISSI_STAGE_ONLY=1');
const [base='dist-stage',assetDir=path.join(path.dirname(fileURLToPath(import.meta.url)),'output')]=process.argv.slice(2);
if(!['dist-stage','dist-staging'].includes(path.basename(path.resolve(base))))throw Error('R142 target must be dist-stage or dist-staging');
const patches={
  "campagna/prismi/scene.js": [
    [
      "const asset=(city,index)=>new URL(city+'-'+(index===0?'comune':'speciale')+'.webp',base).href;",
      "const asset=(city,index)=>new URL(city+'-'+(index===0?'comune':'speciale')+'.webp',base).href;\n// R142 painted inspection sprites; original portrait remains the dialogue identity.\nconst motion=(city,index,still)=>new URL('r142/'+city+'-'+(index===0?'comune':'speciale')+(still?'-still':'-inspect')+'.webp',base).href;\nconst media=matchMedia('(prefers-reduced-motion: reduce)');\nconst blocked=(frame)=>!!frame.closest('[inert]')||!!frame.querySelector('.cc-native-pack,.f1-unbox,.f1-resources,.f1-inspect,.f1-sample')||(frame.dataset.fase!=null&&frame.dataset.fase!=='inizio')||Number(frame.dataset.phase)>0;\nfunction motionState(s){for(const [i,b] of s.buttons){const im=b.querySelector('img');if(!im||im.dataset.r142Failed)continue;const still=media.matches||document.hidden||!s.dialog.open||s.active!==i||s.open!==null||blocked(b.closest('.cc-pane,.f1-world')||b.parentElement);const next=motion(b.dataset.r134City,i,still);if(im.src!==next)im.src=next;im.dataset.r142Pose=still?'study-still':'study-motion';}}"
    ],
    [
      "const close=()=>{if(s.open!==null)s.buttons.get(s.open)?.setAttribute('aria-expanded','false');s.open=null;speech.hidden=true;layer.dataset.speaking='false';};s.close=close;",
      "const close=()=>{if(s.open!==null)s.buttons.get(s.open)?.setAttribute('aria-expanded','false');s.open=null;speech.hidden=true;layer.dataset.speaking='false';motionState(s);};s.close=close;\nconst refresh=()=>motionState(s),observe=new MutationObserver(refresh);observe.observe(dialog,{subtree:true,childList:true,attributes:true,attributeFilter:['inert','data-fase','data-phase','open']});media.addEventListener('change',refresh);document.addEventListener('visibilitychange',refresh);"
    ],
    [
      "dialog.addEventListener('close',()=>{s.serial++;close();},{once:true});return s;}",
      "dialog.addEventListener('close',()=>{s.serial++;close();observe.disconnect();media.removeEventListener('change',refresh);document.removeEventListener('visibilitychange',refresh);},{once:true});return s;}"
    ],
    [
      "if(s.active===index)return;s.active=index;",
      "if(s.active===index){motionState(s);return;}s.active=index;"
    ],
    [
      "const img=node('img','r134-figure');img.src=src;img.alt='';img.draggable=false;img.addEventListener('load',()=>b.style.setProperty('--r134-ratio',img.naturalWidth+'/'+img.naturalHeight));b.append(img);frame.append(b);s.buttons.set(index,b);",
      "const img=node('img','r134-figure');img.alt='';img.draggable=false;img.addEventListener('load',()=>b.style.setProperty('--r134-ratio',img.naturalWidth+'/'+img.naturalHeight));img.addEventListener('error',()=>{if(!img.dataset.r142Failed){img.dataset.r142Failed='true';img.src=src;}});b.append(img);frame.append(b);s.buttons.set(index,b);motionState(s);"
    ],
    [
      "b.setAttribute('aria-expanded','true');remember(key(city,index));}",
      "b.setAttribute('aria-expanded','true');remember(key(city,index));motionState(s);}"
    ]
  ],
  "campagna/conchiglia/conchiglia.js": [
    [
      "const asset=(city,index)=>new URL(city+'-'+(index===0?'comune':'speciale')+'.webp',base).href;",
      "const asset=(city,index)=>new URL(city+'-'+(index===0?'comune':'speciale')+'.webp',base).href;\n// R142 painted inspection sprites; original portrait remains the dialogue identity.\nconst motion=(city,index,still)=>new URL('r142/'+city+'-'+(index===0?'comune':'speciale')+(still?'-still':'-inspect')+'.webp',base).href;\nconst media=matchMedia('(prefers-reduced-motion: reduce)');\nconst blocked=(frame)=>!!frame.closest('[inert]')||!!frame.querySelector('.cc-native-pack,.f1-unbox,.f1-resources,.f1-inspect,.f1-sample')||(frame.dataset.fase!=null&&frame.dataset.fase!=='inizio')||Number(frame.dataset.phase)>0;\nfunction motionState(s){for(const [i,b] of s.buttons){const im=b.querySelector('img');if(!im||im.dataset.r142Failed)continue;const still=media.matches||document.hidden||!s.dialog.open||s.active!==i||s.open!==null||blocked(b.closest('.cc-pane,.f1-world')||b.parentElement);const next=motion(b.dataset.r134City,i,still);if(im.src!==next)im.src=next;im.dataset.r142Pose=still?'study-still':'study-motion';}}"
    ],
    [
      "const close=()=>{if(s.open!==null)s.buttons.get(s.open)?.setAttribute('aria-expanded','false');s.open=null;speech.hidden=true;layer.dataset.speaking='false';};s.close=close;",
      "const close=()=>{if(s.open!==null)s.buttons.get(s.open)?.setAttribute('aria-expanded','false');s.open=null;speech.hidden=true;layer.dataset.speaking='false';motionState(s);};s.close=close;\nconst refresh=()=>motionState(s),observe=new MutationObserver(refresh);observe.observe(dialog,{subtree:true,childList:true,attributes:true,attributeFilter:['inert','data-fase','data-phase','open']});media.addEventListener('change',refresh);document.addEventListener('visibilitychange',refresh);"
    ],
    [
      "dialog.addEventListener('close',()=>{s.serial++;close();},{once:true});return s;}",
      "dialog.addEventListener('close',()=>{s.serial++;close();observe.disconnect();media.removeEventListener('change',refresh);document.removeEventListener('visibilitychange',refresh);},{once:true});return s;}"
    ],
    [
      "if(s.active===index)return;s.active=index;",
      "if(s.active===index){motionState(s);return;}s.active=index;"
    ],
    [
      "const img=node('img','r134-figure');img.src=src;img.alt='';img.draggable=false;img.addEventListener('load',()=>b.style.setProperty('--r134-ratio',img.naturalWidth+'/'+img.naturalHeight));b.append(img);frame.append(b);s.buttons.set(index,b);",
      "const img=node('img','r134-figure');img.alt='';img.draggable=false;img.addEventListener('load',()=>b.style.setProperty('--r134-ratio',img.naturalWidth+'/'+img.naturalHeight));img.addEventListener('error',()=>{if(!img.dataset.r142Failed){img.dataset.r142Failed='true';img.src=src;}});b.append(img);frame.append(b);s.buttons.set(index,b);motionState(s);"
    ],
    [
      "b.setAttribute('aria-expanded','true');remember(key(city,index));}",
      "b.setAttribute('aria-expanded','true');remember(key(city,index));motionState(s);}"
    ]
  ],
  "campagna/suggelli-ombra/scene.js": [
    [
      "const asset=(city,index)=>new URL(city+'-'+(index===0?'comune':'speciale')+'.webp',base).href;",
      "const asset=(city,index)=>new URL(city+'-'+(index===0?'comune':'speciale')+'.webp',base).href;\n// R142 painted inspection sprites; original portrait remains the dialogue identity.\nconst motion=(city,index,still)=>new URL('r142/'+city+'-'+(index===0?'comune':'speciale')+(still?'-still':'-inspect')+'.webp',base).href;\nconst media=matchMedia('(prefers-reduced-motion: reduce)');\nconst blocked=(frame)=>!!frame.closest('[inert]')||!!frame.querySelector('.cc-native-pack,.f1-unbox,.f1-resources,.f1-inspect,.f1-sample')||(frame.dataset.fase!=null&&frame.dataset.fase!=='inizio')||Number(frame.dataset.phase)>0;\nfunction motionState(s){for(const [i,b] of s.buttons){const im=b.querySelector('img');if(!im||im.dataset.r142Failed)continue;const still=media.matches||document.hidden||!s.dialog.open||s.active!==i||s.open!==null||blocked(b.closest('.cc-pane,.f1-world')||b.parentElement);const next=motion(b.dataset.r134City,i,still);if(im.src!==next)im.src=next;im.dataset.r142Pose=still?'study-still':'study-motion';}}"
    ],
    [
      "const close=()=>{if(s.open!==null)s.buttons.get(s.open)?.setAttribute('aria-expanded','false');s.open=null;speech.hidden=true;layer.dataset.speaking='false';};s.close=close;",
      "const close=()=>{if(s.open!==null)s.buttons.get(s.open)?.setAttribute('aria-expanded','false');s.open=null;speech.hidden=true;layer.dataset.speaking='false';motionState(s);};s.close=close;\nconst refresh=()=>motionState(s),observe=new MutationObserver(refresh);observe.observe(dialog,{subtree:true,childList:true,attributes:true,attributeFilter:['inert','data-fase','data-phase','open']});media.addEventListener('change',refresh);document.addEventListener('visibilitychange',refresh);"
    ],
    [
      "dialog.addEventListener('close',()=>{s.serial++;close();},{once:true});return s;}",
      "dialog.addEventListener('close',()=>{s.serial++;close();observe.disconnect();media.removeEventListener('change',refresh);document.removeEventListener('visibilitychange',refresh);},{once:true});return s;}"
    ],
    [
      "if(s.active===index)return;s.active=index;",
      "if(s.active===index){motionState(s);return;}s.active=index;"
    ],
    [
      "const img=node('img','r134-figure');img.src=src;img.alt='';img.draggable=false;img.addEventListener('load',()=>b.style.setProperty('--r134-ratio',img.naturalWidth+'/'+img.naturalHeight));b.append(img);frame.append(b);s.buttons.set(index,b);",
      "const img=node('img','r134-figure');img.alt='';img.draggable=false;img.addEventListener('load',()=>b.style.setProperty('--r134-ratio',img.naturalWidth+'/'+img.naturalHeight));img.addEventListener('error',()=>{if(!img.dataset.r142Failed){img.dataset.r142Failed='true';img.src=src;}});b.append(img);frame.append(b);s.buttons.set(index,b);motionState(s);"
    ],
    [
      "b.setAttribute('aria-expanded','true');remember(key(city,index));}",
      "b.setAttribute('aria-expanded','true');remember(key(city,index));motionState(s);}"
    ]
  ],
  "campagna/caveau-metallo/scene.js": [
    [
      "const asset=(city,index)=>new URL(city+'-'+(index===0?'comune':'speciale')+'.webp',base).href;",
      "const asset=(city,index)=>new URL(city+'-'+(index===0?'comune':'speciale')+'.webp',base).href;\n// R142 painted inspection sprites; original portrait remains the dialogue identity.\nconst motion=(city,index,still)=>new URL('r142/'+city+'-'+(index===0?'comune':'speciale')+(still?'-still':'-inspect')+'.webp',base).href;\nconst media=matchMedia('(prefers-reduced-motion: reduce)');\nconst blocked=(frame)=>!!frame.closest('[inert]')||!!frame.querySelector('.cc-native-pack,.f1-unbox,.f1-resources,.f1-inspect,.f1-sample')||(frame.dataset.fase!=null&&frame.dataset.fase!=='inizio')||Number(frame.dataset.phase)>0;\nfunction motionState(s){for(const [i,b] of s.buttons){const im=b.querySelector('img');if(!im||im.dataset.r142Failed)continue;const still=media.matches||document.hidden||!s.dialog.open||s.active!==i||s.open!==null||blocked(b.closest('.cc-pane,.f1-world')||b.parentElement);const next=motion(b.dataset.r134City,i,still);if(im.src!==next)im.src=next;im.dataset.r142Pose=still?'study-still':'study-motion';}}"
    ],
    [
      "const close=()=>{if(s.open!==null)s.buttons.get(s.open)?.setAttribute('aria-expanded','false');s.open=null;speech.hidden=true;layer.dataset.speaking='false';};s.close=close;",
      "const close=()=>{if(s.open!==null)s.buttons.get(s.open)?.setAttribute('aria-expanded','false');s.open=null;speech.hidden=true;layer.dataset.speaking='false';motionState(s);};s.close=close;\nconst refresh=()=>motionState(s),observe=new MutationObserver(refresh);observe.observe(dialog,{subtree:true,childList:true,attributes:true,attributeFilter:['inert','data-fase','data-phase','open']});media.addEventListener('change',refresh);document.addEventListener('visibilitychange',refresh);"
    ],
    [
      "dialog.addEventListener('close',()=>{s.serial++;close();},{once:true});return s;}",
      "dialog.addEventListener('close',()=>{s.serial++;close();observe.disconnect();media.removeEventListener('change',refresh);document.removeEventListener('visibilitychange',refresh);},{once:true});return s;}"
    ],
    [
      "if(s.active===index)return;s.active=index;",
      "if(s.active===index){motionState(s);return;}s.active=index;"
    ],
    [
      "const img=node('img','r134-figure');img.src=src;img.alt='';img.draggable=false;img.addEventListener('load',()=>b.style.setProperty('--r134-ratio',img.naturalWidth+'/'+img.naturalHeight));b.append(img);frame.append(b);s.buttons.set(index,b);",
      "const img=node('img','r134-figure');img.alt='';img.draggable=false;img.addEventListener('load',()=>b.style.setProperty('--r134-ratio',img.naturalWidth+'/'+img.naturalHeight));img.addEventListener('error',()=>{if(!img.dataset.r142Failed){img.dataset.r142Failed='true';img.src=src;}});b.append(img);frame.append(b);s.buttons.set(index,b);motionState(s);"
    ],
    [
      "b.setAttribute('aria-expanded','true');remember(key(city,index));}",
      "b.setAttribute('aria-expanded','true');remember(key(city,index));motionState(s);}"
    ]
  ],
  "campagna/ghiaccio-interni/locks/scene.js": [
    [
      "const asset=(city,index)=>new URL(city+'-'+(index===0?'comune':'speciale')+'.webp',base).href;",
      "const asset=(city,index)=>new URL(city+'-'+(index===0?'comune':'speciale')+'.webp',base).href;\n// R142 painted inspection sprites; original portrait remains the dialogue identity.\nconst motion=(city,index,still)=>new URL('r142/'+city+'-'+(index===0?'comune':'speciale')+(still?'-still':'-inspect')+'.webp',base).href;\nconst media=matchMedia('(prefers-reduced-motion: reduce)');\nconst blocked=(frame)=>!!frame.closest('[inert]')||!!frame.querySelector('.cc-native-pack,.f1-unbox,.f1-resources,.f1-inspect,.f1-sample')||(frame.dataset.fase!=null&&frame.dataset.fase!=='inizio')||Number(frame.dataset.phase)>0;\nfunction motionState(s){for(const [i,b] of s.buttons){const im=b.querySelector('img');if(!im||im.dataset.r142Failed)continue;const still=media.matches||document.hidden||!s.dialog.open||s.active!==i||s.open!==null||blocked(b.closest('.cc-pane,.f1-world')||b.parentElement);const next=motion(b.dataset.r134City,i,still);if(im.src!==next)im.src=next;im.dataset.r142Pose=still?'study-still':'study-motion';}}"
    ],
    [
      "const close=()=>{if(s.open!==null)s.buttons.get(s.open)?.setAttribute('aria-expanded','false');s.open=null;speech.hidden=true;layer.dataset.speaking='false';};s.close=close;",
      "const close=()=>{if(s.open!==null)s.buttons.get(s.open)?.setAttribute('aria-expanded','false');s.open=null;speech.hidden=true;layer.dataset.speaking='false';motionState(s);};s.close=close;\nconst refresh=()=>motionState(s),observe=new MutationObserver(refresh);observe.observe(dialog,{subtree:true,childList:true,attributes:true,attributeFilter:['inert','data-fase','data-phase','open']});media.addEventListener('change',refresh);document.addEventListener('visibilitychange',refresh);"
    ],
    [
      "dialog.addEventListener('close',()=>{s.serial++;close();},{once:true});return s;}",
      "dialog.addEventListener('close',()=>{s.serial++;close();observe.disconnect();media.removeEventListener('change',refresh);document.removeEventListener('visibilitychange',refresh);},{once:true});return s;}"
    ],
    [
      "if(s.active===index)return;s.active=index;",
      "if(s.active===index){motionState(s);return;}s.active=index;"
    ],
    [
      "const img=node('img','r134-figure');img.src=src;img.alt='';img.draggable=false;img.addEventListener('load',()=>b.style.setProperty('--r134-ratio',img.naturalWidth+'/'+img.naturalHeight));b.append(img);frame.append(b);s.buttons.set(index,b);",
      "const img=node('img','r134-figure');img.alt='';img.draggable=false;img.addEventListener('load',()=>b.style.setProperty('--r134-ratio',img.naturalWidth+'/'+img.naturalHeight));img.addEventListener('error',()=>{if(!img.dataset.r142Failed){img.dataset.r142Failed='true';img.src=src;}});b.append(img);frame.append(b);s.buttons.set(index,b);motionState(s);"
    ],
    [
      "b.setAttribute('aria-expanded','true');remember(key(city,index));}",
      "b.setAttribute('aria-expanded','true');remember(key(city,index));motionState(s);}"
    ]
  ],
  "campagna/vento-interni/locks.js": [
    [
      "const asset=(city,index)=>new URL(city+'-'+(index===0?'comune':'speciale')+'.webp',base).href;",
      "const asset=(city,index)=>new URL(city+'-'+(index===0?'comune':'speciale')+'.webp',base).href;\n// R142 painted inspection sprites; original portrait remains the dialogue identity.\nconst motion=(city,index,still)=>new URL('r142/'+city+'-'+(index===0?'comune':'speciale')+(still?'-still':'-inspect')+'.webp',base).href;\nconst media=matchMedia('(prefers-reduced-motion: reduce)');\nconst blocked=(frame)=>!!frame.closest('[inert]')||!!frame.querySelector('.cc-native-pack,.f1-unbox,.f1-resources,.f1-inspect,.f1-sample')||(frame.dataset.fase!=null&&frame.dataset.fase!=='inizio')||Number(frame.dataset.phase)>0;\nfunction motionState(s){for(const [i,b] of s.buttons){const im=b.querySelector('img');if(!im||im.dataset.r142Failed)continue;const still=media.matches||document.hidden||!s.dialog.open||s.active!==i||s.open!==null||blocked(b.closest('.cc-pane,.f1-world')||b.parentElement);const next=motion(b.dataset.r134City,i,still);if(im.src!==next)im.src=next;im.dataset.r142Pose=still?'study-still':'study-motion';}}"
    ],
    [
      "const close=()=>{if(s.open!==null)s.buttons.get(s.open)?.setAttribute('aria-expanded','false');s.open=null;speech.hidden=true;layer.dataset.speaking='false';};s.close=close;",
      "const close=()=>{if(s.open!==null)s.buttons.get(s.open)?.setAttribute('aria-expanded','false');s.open=null;speech.hidden=true;layer.dataset.speaking='false';motionState(s);};s.close=close;\nconst refresh=()=>motionState(s),observe=new MutationObserver(refresh);observe.observe(dialog,{subtree:true,childList:true,attributes:true,attributeFilter:['inert','data-fase','data-phase','open']});media.addEventListener('change',refresh);document.addEventListener('visibilitychange',refresh);"
    ],
    [
      "dialog.addEventListener('close',()=>{s.serial++;close();},{once:true});return s;}",
      "dialog.addEventListener('close',()=>{s.serial++;close();observe.disconnect();media.removeEventListener('change',refresh);document.removeEventListener('visibilitychange',refresh);},{once:true});return s;}"
    ],
    [
      "if(s.active===index)return;s.active=index;",
      "if(s.active===index){motionState(s);return;}s.active=index;"
    ],
    [
      "const img=node('img','r134-figure');img.src=src;img.alt='';img.draggable=false;img.addEventListener('load',()=>b.style.setProperty('--r134-ratio',img.naturalWidth+'/'+img.naturalHeight));b.append(img);frame.append(b);s.buttons.set(index,b);",
      "const img=node('img','r134-figure');img.alt='';img.draggable=false;img.addEventListener('load',()=>b.style.setProperty('--r134-ratio',img.naturalWidth+'/'+img.naturalHeight));img.addEventListener('error',()=>{if(!img.dataset.r142Failed){img.dataset.r142Failed='true';img.src=src;}});b.append(img);frame.append(b);s.buttons.set(index,b);motionState(s);"
    ],
    [
      "b.setAttribute('aria-expanded','true');remember(key(city,index));}",
      "b.setAttribute('aria-expanded','true');remember(key(city,index));motionState(s);}"
    ]
  ],
  "campagna/dischi-rame/scene.js": [
    [
      "const asset=(city,index)=>new URL(city+'-'+(index===0?'comune':'speciale')+'.webp',base).href;",
      "const asset=(city,index)=>new URL(city+'-'+(index===0?'comune':'speciale')+'.webp',base).href;\n// R142 painted inspection sprites; original portrait remains the dialogue identity.\nconst motion=(city,index,still)=>new URL('r142/'+city+'-'+(index===0?'comune':'speciale')+(still?'-still':'-inspect')+'.webp',base).href;\nconst media=matchMedia('(prefers-reduced-motion: reduce)');\nconst blocked=(frame)=>!!frame.closest('[inert]')||!!frame.querySelector('.cc-native-pack,.f1-unbox,.f1-resources,.f1-inspect,.f1-sample')||(frame.dataset.fase!=null&&frame.dataset.fase!=='inizio')||Number(frame.dataset.phase)>0;\nfunction motionState(s){for(const [i,b] of s.buttons){const im=b.querySelector('img');if(!im||im.dataset.r142Failed)continue;const still=media.matches||document.hidden||!s.dialog.open||s.active!==i||s.open!==null||blocked(b.closest('.cc-pane,.f1-world')||b.parentElement);const next=motion(b.dataset.r134City,i,still);if(im.src!==next)im.src=next;im.dataset.r142Pose=still?'study-still':'study-motion';}}"
    ],
    [
      "const close=()=>{if(s.open!==null)s.buttons.get(s.open)?.setAttribute('aria-expanded','false');s.open=null;speech.hidden=true;layer.dataset.speaking='false';};s.close=close;",
      "const close=()=>{if(s.open!==null)s.buttons.get(s.open)?.setAttribute('aria-expanded','false');s.open=null;speech.hidden=true;layer.dataset.speaking='false';motionState(s);};s.close=close;\nconst refresh=()=>motionState(s),observe=new MutationObserver(refresh);observe.observe(dialog,{subtree:true,childList:true,attributes:true,attributeFilter:['inert','data-fase','data-phase','open']});media.addEventListener('change',refresh);document.addEventListener('visibilitychange',refresh);"
    ],
    [
      "dialog.addEventListener('close',()=>{s.serial++;close();},{once:true});return s;}",
      "dialog.addEventListener('close',()=>{s.serial++;close();observe.disconnect();media.removeEventListener('change',refresh);document.removeEventListener('visibilitychange',refresh);},{once:true});return s;}"
    ],
    [
      "if(s.active===index)return;s.active=index;",
      "if(s.active===index){motionState(s);return;}s.active=index;"
    ],
    [
      "const img=node('img','r134-figure');img.src=src;img.alt='';img.draggable=false;img.addEventListener('load',()=>b.style.setProperty('--r134-ratio',img.naturalWidth+'/'+img.naturalHeight));b.append(img);frame.append(b);s.buttons.set(index,b);",
      "const img=node('img','r134-figure');img.alt='';img.draggable=false;img.addEventListener('load',()=>b.style.setProperty('--r134-ratio',img.naturalWidth+'/'+img.naturalHeight));img.addEventListener('error',()=>{if(!img.dataset.r142Failed){img.dataset.r142Failed='true';img.src=src;}});b.append(img);frame.append(b);s.buttons.set(index,b);motionState(s);"
    ],
    [
      "b.setAttribute('aria-expanded','true');remember(key(city,index));}",
      "b.setAttribute('aria-expanded','true');remember(key(city,index));motionState(s);}"
    ]
  ],
  "campagna/terra-interiors/locks.js": [
    [
      "const asset=(city,index)=>new URL(city+'-'+(index===0?'comune':'speciale')+'.webp',base).href;",
      "const asset=(city,index)=>new URL(city+'-'+(index===0?'comune':'speciale')+'.webp',base).href;\n// R142 painted inspection sprites; original portrait remains the dialogue identity.\nconst motion=(city,index,still)=>new URL('r142/'+city+'-'+(index===0?'comune':'speciale')+(still?'-still':'-inspect')+'.webp',base).href;\nconst media=matchMedia('(prefers-reduced-motion: reduce)');\nconst blocked=(frame)=>!!frame.closest('[inert]')||!!frame.querySelector('.cc-native-pack,.f1-unbox,.f1-resources,.f1-inspect,.f1-sample')||(frame.dataset.fase!=null&&frame.dataset.fase!=='inizio')||Number(frame.dataset.phase)>0;\nfunction motionState(s){for(const [i,b] of s.buttons){const im=b.querySelector('img');if(!im||im.dataset.r142Failed)continue;const still=media.matches||document.hidden||!s.dialog.open||s.active!==i||s.open!==null||blocked(b.closest('.cc-pane,.f1-world')||b.parentElement);const next=motion(b.dataset.r134City,i,still);if(im.src!==next)im.src=next;im.dataset.r142Pose=still?'study-still':'study-motion';}}"
    ],
    [
      "const close=()=>{if(s.open!==null)s.buttons.get(s.open)?.setAttribute('aria-expanded','false');s.open=null;speech.hidden=true;layer.dataset.speaking='false';};s.close=close;",
      "const close=()=>{if(s.open!==null)s.buttons.get(s.open)?.setAttribute('aria-expanded','false');s.open=null;speech.hidden=true;layer.dataset.speaking='false';motionState(s);};s.close=close;\nconst refresh=()=>motionState(s),observe=new MutationObserver(refresh);observe.observe(dialog,{subtree:true,childList:true,attributes:true,attributeFilter:['inert','data-fase','data-phase','open']});media.addEventListener('change',refresh);document.addEventListener('visibilitychange',refresh);"
    ],
    [
      "dialog.addEventListener('close',()=>{s.serial++;close();},{once:true});return s;}",
      "dialog.addEventListener('close',()=>{s.serial++;close();observe.disconnect();media.removeEventListener('change',refresh);document.removeEventListener('visibilitychange',refresh);},{once:true});return s;}"
    ],
    [
      "if(s.active===index)return;s.active=index;",
      "if(s.active===index){motionState(s);return;}s.active=index;"
    ],
    [
      "const img=node('img','r134-figure');img.src=src;img.alt='';img.draggable=false;img.addEventListener('load',()=>b.style.setProperty('--r134-ratio',img.naturalWidth+'/'+img.naturalHeight));b.append(img);frame.append(b);s.buttons.set(index,b);",
      "const img=node('img','r134-figure');img.alt='';img.draggable=false;img.addEventListener('load',()=>b.style.setProperty('--r134-ratio',img.naturalWidth+'/'+img.naturalHeight));img.addEventListener('error',()=>{if(!img.dataset.r142Failed){img.dataset.r142Failed='true';img.src=src;}});b.append(img);frame.append(b);s.buttons.set(index,b);motionState(s);"
    ],
    [
      "b.setAttribute('aria-expanded','true');remember(key(city,index));}",
      "b.setAttribute('aria-expanded','true');remember(key(city,index));motionState(s);}"
    ]
  ],
  "campagna/cassaforte-gravita/scene.js": [
    [
      "const asset=(city,index)=>new URL(city+'-'+(index===0?'comune':'speciale')+'.webp',base).href;",
      "const asset=(city,index)=>new URL(city+'-'+(index===0?'comune':'speciale')+'.webp',base).href;\n// R142 painted inspection sprites; original portrait remains the dialogue identity.\nconst motion=(city,index,still)=>new URL('r142/'+city+'-'+(index===0?'comune':'speciale')+(still?'-still':'-inspect')+'.webp',base).href;\nconst media=matchMedia('(prefers-reduced-motion: reduce)');\nconst blocked=(frame)=>!!frame.closest('[inert]')||!!frame.querySelector('.cc-native-pack,.f1-unbox,.f1-resources,.f1-inspect,.f1-sample')||(frame.dataset.fase!=null&&frame.dataset.fase!=='inizio')||Number(frame.dataset.phase)>0;\nfunction motionState(s){for(const [i,b] of s.buttons){const im=b.querySelector('img');if(!im||im.dataset.r142Failed)continue;const still=media.matches||document.hidden||!s.dialog.open||s.active!==i||s.open!==null||blocked(b.closest('.cc-pane,.f1-world')||b.parentElement);const next=motion(b.dataset.r134City,i,still);if(im.src!==next)im.src=next;im.dataset.r142Pose=still?'study-still':'study-motion';}}"
    ],
    [
      "const close=()=>{if(s.open!==null)s.buttons.get(s.open)?.setAttribute('aria-expanded','false');s.open=null;speech.hidden=true;layer.dataset.speaking='false';};s.close=close;",
      "const close=()=>{if(s.open!==null)s.buttons.get(s.open)?.setAttribute('aria-expanded','false');s.open=null;speech.hidden=true;layer.dataset.speaking='false';motionState(s);};s.close=close;\nconst refresh=()=>motionState(s),observe=new MutationObserver(refresh);observe.observe(dialog,{subtree:true,childList:true,attributes:true,attributeFilter:['inert','data-fase','data-phase','open']});media.addEventListener('change',refresh);document.addEventListener('visibilitychange',refresh);"
    ],
    [
      "dialog.addEventListener('close',()=>{s.serial++;close();},{once:true});return s;}",
      "dialog.addEventListener('close',()=>{s.serial++;close();observe.disconnect();media.removeEventListener('change',refresh);document.removeEventListener('visibilitychange',refresh);},{once:true});return s;}"
    ],
    [
      "if(s.active===index)return;s.active=index;",
      "if(s.active===index){motionState(s);return;}s.active=index;"
    ],
    [
      "const img=node('img','r134-figure');img.src=src;img.alt='';img.draggable=false;img.addEventListener('load',()=>b.style.setProperty('--r134-ratio',img.naturalWidth+'/'+img.naturalHeight));b.append(img);frame.append(b);s.buttons.set(index,b);",
      "const img=node('img','r134-figure');img.alt='';img.draggable=false;img.addEventListener('load',()=>b.style.setProperty('--r134-ratio',img.naturalWidth+'/'+img.naturalHeight));img.addEventListener('error',()=>{if(!img.dataset.r142Failed){img.dataset.r142Failed='true';img.src=src;}});b.append(img);frame.append(b);s.buttons.set(index,b);motionState(s);"
    ],
    [
      "b.setAttribute('aria-expanded','true');remember(key(city,index));}",
      "b.setAttribute('aria-expanded','true');remember(key(city,index));motionState(s);}"
    ]
  ],
  "fulmine/frammento/scene.js": [
    [
      "let guideCurrent=null;",
      "let guideCurrent=null;\n const guideMedia=matchMedia('(prefers-reduced-motion: reduce)');\n const guideArt=(art,still)=>new URL('../../campagna/lock-guides/r142/fulmine-'+(art==='common'?'comune':'speciale')+(still?'-still':'-inspect')+'.webp',base).href;\n function guideMotion(){for(const [id,b] of guideButtons){const img=b.querySelector('img.f1-r132-figure');if(!img)continue;const room=b.closest('.f1-world');const still=guideMedia.matches||document.hidden||!el.open||!!room?.inert||guideCurrent!==null||!!room?.querySelector('.f1-unbox,.f1-resources,.f1-sample,.f1-inspect')||(room?.dataset.fase!=null&&room.dataset.fase!=='inizio');const next=guideArt(b.dataset.art,still);if(img.src!==next)img.src=next;img.dataset.r142Pose=still?'study-still':'study-motion';}}\n const guideWatch=new MutationObserver(guideMotion);guideWatch.observe(el,{subtree:true,childList:true,attributes:true,attributeFilter:['inert','data-fase','open']});guideMedia.addEventListener('change',guideMotion);document.addEventListener('visibilitychange',guideMotion);el.addEventListener('close',()=>{guideWatch.disconnect();guideMedia.removeEventListener('change',guideMotion);document.removeEventListener('visibilitychange',guideMotion);},{once:true});"
    ],
    [
      "guideLayer.dataset.speaking='false';}",
      "guideLayer.dataset.speaking='false';guideMotion();}"
    ],
    [
      "guideLayer.dataset.speaking='true';rememberGuide(id);",
      "guideLayer.dataset.speaking='true';rememberGuide(id);guideMotion();"
    ],
    [
      "const figure=create('span','f1-r132-figure');figure.setAttribute('aria-hidden','true');b.append(figure);plate.append(b);guideButtons.set(spec.id,b);",
      "const figure=create('img','f1-r132-figure');figure.alt='';figure.draggable=false;figure.setAttribute('aria-hidden','true');figure.addEventListener('error',()=>{const fallback=create('span','f1-r132-figure');fallback.setAttribute('aria-hidden','true');figure.replaceWith(fallback);},{once:true});b.append(figure);plate.append(b);guideButtons.set(spec.id,b);guideMotion();"
    ]
  ],
  "fulmine/frammento/scene.css": [
    [
      ".f1-room .f1-r132-custode[data-art=special] .f1-r132-figure{background-position:right center}",
      ".f1-room .f1-r132-custode[data-art=special] .f1-r132-figure{background-position:right center}\n.f1-room .f1-r132-custode img.f1-r132-figure{background:none!important;object-fit:contain;object-position:center bottom}"
    ]
  ]
};
const metrics=JSON.parse(fs.readFileSync(path.join(assetDir,'metrics.json'),'utf8'));
const targets=[];
for(const [rel,changes] of Object.entries(patches)){let s=fs.readFileSync(path.join(base,rel),'utf8');for(const [a,b] of changes){if(s.split(a).length!==2)throw new Error('ambiguous or missing R142 anchor: '+rel);s=s.replace(a,()=>b)}targets.push([path.join(base,rel),s]);}
const map=JSON.parse(fs.readFileSync(path.join(base,'asset-map.json'),'utf8'));const prior=[Object.keys(map.paths).length,Object.keys(map.shared).length];for(const [prefix,m] of Object.entries(metrics)){if(!m.feetFixed||m.frames<30)throw Error('invalid motion '+prefix);for(const [name,sha] of Object.entries(m.sha256)){const rel='campagna/lock-guides/r142/'+name;const data=fs.readFileSync(path.join(assetDir,name));if(crypto.createHash('sha256').update(data).digest('hex')!==sha)throw Error('checksum '+name);if(map.paths[rel]||map.shared[rel])throw Error('asset already mapped '+rel);map.paths[rel]='image/webp';targets.push([path.join(base,rel),data]);}}
if(Object.keys(map.paths).length!==prior[0]+40||Object.keys(map.shared).length!==prior[1])throw Error('map not cumulative');
targets.push([path.join(base,'asset-map.json'),JSON.stringify(map,null,2)+'\n']);
for(const [file,data] of targets){fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,data)}console.log('R142 verified and written',targets.length,'original map',prior);
