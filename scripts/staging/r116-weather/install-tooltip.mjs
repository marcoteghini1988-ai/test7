#!/usr/bin/env node
import{readFileSync,writeFileSync}from'node:fs';import{resolve,join,basename}from'node:path';
const root=resolve(process.argv[2]||'dist-staging');if(!/stag|collaud/i.test(basename(root)))throw Error('Solo collaudo');
const path=join(root,'campagna/edifici.js');let s=readFileSync(path,'utf8');
function one(a,b){if(s.split(a).length!==2)throw Error('Expected single R113 anchor '+a.slice(0,120));s=s.replace(a,b);}
one("const tag=document.createElement('span');\n tag.setAttribute('aria-hidden','true');","const tag=document.createElement('span');\n tag.dataset.r116CityTag='';tag.setAttribute('aria-hidden','true');");
one("   const pos='translate('+Math.round(left)+'px,'+Math.round(top)+'px)';",`   // Actual player HUD is rendered by the parent app, not this city.
   // Translate only the intersecting tooltip; building and bottom dock stay.
   try{
    if(parent!==window&&window.frameElement){
     const f=window.frameElement,fr=f.getBoundingClientRect(),sx=fr.width/f.offsetWidth||1,sy=fr.height/f.offsetHeight||1;
     const dx=fr.left+f.clientLeft*sx,dy=fr.top+f.clientTop*sy;
     const obstacles=[...parent.document.querySelectorAll('.pull-home-hud .helios-thread,.pull-grip[aria-expanded]')].filter(n=>{
      const b=n.getBoundingClientRect(),cs=parent.getComputedStyle(n);
      return b.width>0&&b.height>0&&cs.visibility!=='hidden'&&cs.display!=='none'&&!n.closest('[hidden],[inert],[aria-hidden=true]');
     }).map(n=>{const b=n.getBoundingClientRect();return{left:(b.left-dx)/sx,right:(b.right-dx)/sx,top:(b.top-dy)/sy,bottom:(b.bottom-dy)/sy};}).sort((a,b)=>a.top-b.top);
     for(const box of obstacles)if(left<box.right+3&&left+w>box.left-3&&top<box.bottom+3&&top+h>box.top-3)top=Math.max(top,box.bottom+6);
    }
   }catch{}
   const pos='translate('+Math.round(left)+'px,'+Math.round(top)+'px)';`);
writeFileSync(path,s);console.log('R116: city tooltips avoid real parent player HUD and map grip, positioning only; no layout or action changes.');
