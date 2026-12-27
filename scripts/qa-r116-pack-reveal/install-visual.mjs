#!/usr/bin/env node
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {resolve,join} from 'node:path';
const root=resolve(process.argv[2]||'dist-staging');const count={};function patch(path,from,to){let p=join(root,path);if(!existsSync(p))throw Error('Missing '+p);let c=readFileSync(p,'utf8');if(c.split(from).length!==2)throw Error('Expected single exact anchor '+path+' '+from.slice(0,120));writeFileSync(p,c.replace(from,to));count[path]=(count[path]||0)+1;}
const common='r80-rewards/reward-fx.js';
patch(common,"function landmark(root,selector='img,svg',meta={}){",`const r114Revealed=new WeakSet();
function revealLandmark(root,selector='img,svg'){
 const nodes=root?.matches?.(selector)?[root]:Array.from(root?.querySelectorAll(selector)||[]);
 const shown=nodes.filter(n=>visible(n));
 if(!shown.length)return false;
 const fresh=shown.filter(n=>!r114Revealed.has(n));
 if(!fresh.length)return true;
 for(const n of fresh){r114Revealed.add(n);
   n.animate([{transform:'translateY(25px) scale(.5)',opacity:0},{transform:'translateY(0) scale(1)',opacity:1}],{duration:motion.matches?120:480});
 }
 play('reveal',{count:fresh.length});return true;
}
function landmark(root,selector='img,svg',meta={}){`);
patch(common,"const items=nodes.map(n=>art(n,'inventory')).filter(Boolean);if(items.length){play('reveal',{count:items.length});fly(items,meta);return true}return false;","const items=nodes.map(n=>art(n,'inventory')).filter(Boolean);if(items.length){if(!nodes.every(n=>r114Revealed.has(n)))play('reveal',{count:items.length});fly(items,meta);return true}return false;");
patch(common,"{play,landmark,pickup,towerFlight","{play,landmark,revealLandmark,pickup,towerFlight");
const C='campagna/';
for(const [path,from,to] of [
 ['castello/castello.js','held=true;render();(claim.hidden?closePrize:claim).focus','held=true;render();window.EclissiRewardFx?.revealLandmark(prize);(claim.hidden?closePrize:claim).focus'],
 ['loggia/loggia.js','held=true;render();(claim.hidden?closePrize:claim).focus','held=true;render();window.EclissiRewardFx?.revealLandmark(prize);(claim.hidden?closePrize:claim).focus'],
 ['ghiaccio-interni/landmark/scene.js','held=true;render();(claim.hidden?finish:claim).focus','held=true;render();window.EclissiRewardFx?.revealLandmark(prize);(claim.hidden?finish:claim).focus'],
 ['braciere/braciere.js','held=true;render();(claim.hidden?closePrize:claim).focus','held=true;render();window.EclissiRewardFx?.revealLandmark(prize);(claim.hidden?closePrize:claim).focus'],
 ['pendolo-due-cieli/scene.js',"held=true;fx.play('gem');render();(claim.hidden?closePrize:claim).focus","held=true;render();if(!window.EclissiRewardFx?.revealLandmark(prize))fx.play('gem');(claim.hidden?closePrize:claim).focus"],
 ['vento-interni/landmark.js','held=true;paint();claim.focus()','held=true;paint();window.EclissiRewardFx?.revealLandmark(lootArt);claim.focus()'],
 ['specchi/casa.js',"window.EclissiRewardFx?.play('reveal',{once:'luce-specchi'})","window.EclissiRewardFx?.revealLandmark(object)"],
 ['terra-interiors/other.js',"hide();render()}),button('Chiudi',hide));}","hide();render()}),button('Chiudi',hide));window.EclissiRewardFx?.revealLandmark(panel); }"],
 ['terra-interiors/other.js',"fx('gem');closePanel()}),button('Chiudi',closePanel));}","fx('gem');closePanel()}),button('Chiudi',closePanel));window.EclissiRewardFx?.revealLandmark(panel); }"],
])patch(C+path,from,to);
for(const [path,receipt] of [
 ['custode-ombra/custode.js','oc-gem-receipt'],
 ['cantiere-metallo/cantiere.js','mc-gem-receipt'],
 ['cantiere-fuoco/cantiere.js','fc-gem-receipt'],
 ['ghiaccio-interni/salvage/scene.js','iturb-gem-receipt'],
 ['vento-interni/salvage.js','wr-gem-receipt'],
 ['cantiere-masse-erranti/scene.js','gvcs-gem-receipt'],
]){
 patch(C+path,`'${receipt}'));dismiss('Raccogli');`,`'${receipt}'));window.EclissiRewardFx?.revealLandmark(panel);dismiss('Raccogli');`);
}
// Metallo: crop the two actual objects from approved open chest art without
// a new drawing or touching the chest, its crane or its animation.
const m=C+'terminale-metallo/terminal.js';
patch(m,"prize.setAttribute('aria-label','Gemma Metallo e indizio');prize.append(prizeTitle,hint,claim,closePrize,receipt);",`
 prize.setAttribute('aria-label','Gemma Metallo e indizio');
 const loot=node('div','term-reward-objects');Object.assign(loot.style,{display:'flex',justifyContent:'center',alignItems:'center',gap:'8px',height:'min(24vh,140px)'});
 const NS='http://www.w3.org/2000/svg';
 function part(name,viewBox,polygon){const s=document.createElementNS(NS,'svg');s.classList.add('r114-reward-art');s.setAttribute('viewBox',viewBox);s.setAttribute('role','img');s.setAttribute('aria-label',name);Object.assign(s.style,{width:'42%',height:'100%',overflow:'visible'});
 const defs=document.createElementNS(NS,'defs'),clip=document.createElementNS(NS,'clipPath'),p=document.createElementNS(NS,'polygon'),a=document.createElementNS(NS,'image');clip.id='term-r114-'+(name==='Gemma Metallo'?'gem':'clue');p.setAttribute('points',polygon);clip.append(p);defs.append(clip);a.setAttribute('href',url('contenitore-aperto'));a.setAttribute('width','401');a.setAttribute('height','476');a.setAttribute('clip-path','url(#'+clip.id+')');s.append(defs,a);return s}
 loot.append(part('Gemma Metallo','67 215 121 111','69,286 78,260 102,239 132,226 153,218 173,219 182,237 185,261 175,287 157,306 121,319 86,324 75,310'),part('Indizio sull’anello','180 211 174 114','213,215 351,251 320,325 181,301'));
 prize.append(loot,prizeTitle,hint,claim,closePrize,receipt);`);
patch(m,"render();window.EclissiRewardFx?.play('reveal');(claim.hidden?closePrize:claim).focus","render();window.EclissiRewardFx?.revealLandmark(loot);(claim.hidden?closePrize:claim).focus");
patch(m,"window.EclissiRewardFx?.pickup(container,'inventory')","window.EclissiRewardFx?.landmark(loot,'svg.r114-reward-art')");
console.log(JSON.stringify(count));
