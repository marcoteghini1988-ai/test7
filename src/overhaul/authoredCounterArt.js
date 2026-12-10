import artwork from './authoredCounterArtManifest.json' with {type:'json'};

// Only exact identities from the public Counter event that already showed a
// real card. Never infer identity from a hidden slot, target, or persistent state.
export function counterPublicDecorativeArt(event){
 if(!event||event.kind!=='counter-effect'||event.privateTo||event.secretReplica||event.hidden||event.covered||event.persistent||event.phase==='persistent'||!event.revealMs)return null;
 if(!['A','B'].includes(event.who)||!Object.hasOwn(artwork,event.cardId))return null;
 const entry=artwork[event.cardId];
 return entry.family===event.family?entry:null;
}
// Independent decorative badge near the public owner, not tied to any target,
// trajectory, or simulated outcome.
export function drawCounterDecorativeArt(ctx,event,g,t,resources){
 const entry=counterPublicDecorativeArt(event);if(!entry||!g?.origin)return false;
 const im=resources.getImage(entry.url);if(!im)return false;
 const alpha=Math.min(0.86,Math.max(0,Math.min(t/.12,(1-t)/.15)*1.2));
 if(alpha<.05)return false;
 const h=76,w=h*(im.naturalWidth/im.naturalHeight),scale=1+.07*Math.sin(Math.PI*t);
 const x=event.who==='A'?62:388,y=Math.max(90,Math.min(710,g.origin.y+84));
 ctx.save();ctx.globalCompositeOperation='source-over';ctx.filter='none';ctx.globalAlpha=alpha;ctx.translate(x,y);ctx.scale(scale,scale);ctx.drawImage(im,-w/2,-h/2,w,h);ctx.restore();return true;
}
