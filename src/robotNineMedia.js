// Presentation-only reviewed media for the nine non-Fulmine elements.  Every
// filename is content-addressed. The official build publishes an immutable
// stage commit SHA in a small meta tag; the existing stage remote bootstrap
// supplies the same files locally, never a second copy in Pages.
import manifest from './robotNineManifest.json' with {type:'json'};
import {preservesOriginalRobotShot} from './robotAttackComboVisualPolicy.js';
export const robotNineFamily=id=>String(id||'').replace(/-rarity-[rel]$/,'');
export const ROBOT_NINE=Object.freeze(Object.fromEntries(manifest.families.map(x=>[x.familyId,x])));
export const reviewedNine=id=>ROBOT_NINE[robotNineFamily(typeof id==='string'?id:id?.cardId)]||null;
export function robotNineMediaUrl(file){
 if(!file||!/^[-\w/]+\.[a-z0-9]+$/i.test(file)||file.includes('..'))return null;
 if(typeof location==='undefined')return null;
 if(location.pathname.startsWith('/test7/collaudo-gioco/'))return '/test7/collaudo-gioco/assets/robot-nine-r1/'+file;
 if(location.hostname==='localhost'||location.hostname==='127.0.0.1')return '/assets/robot-nine-r1/'+file;
 const pin=document.querySelector('meta[name="robot-nine-stage"]')?.content;
 return /^[a-f0-9]{40}$/.test(pin||'')?'https://raw.githubusercontent.com/marcoteghini1988-ai/test7/'+pin+'/dist-stage/assets/robot-nine-r1/'+file:null;
}
const images=new Map();
export function robotNineRaster(file){const url=robotNineMediaUrl(file);if(!url||typeof Image==='undefined')return null;if(!images.has(url)){const im=new Image();im.decoding='async';im.src=url;images.set(url,im);}const im=images.get(url);return im.complete&&im.naturalWidth?im:null;}
export function preloadReviewedNine(id){const row=reviewedNine(id);if(!row)return [];for(const p of [row.rear,row.front])robotNineRaster(p.file);for(const file of row.rasters||[])robotNineRaster(file);return Object.values(row.audio||{}).map(robotNineMediaUrl).filter(Boolean);}
export function robotNineFigurePair(id){const row=reviewedNine(id);if(!row)return null;return Object.fromEntries(['rear','front'].map(view=>[view,{...row[view],url:robotNineMediaUrl(row[view].file),view}]));}
export function reviewedNineFigureShot(shot){
 const row=reviewedNine(shot);if(!row||!['A','B'].includes(shot?.who)||shot.counterPrevented||shot.cascadeTransfer||shot.burnTick||shot.coreChargeLost||shot.hologramDestroyed||shot.jawCombo||shot.returnInfo||shot.action==='heal'||shot.action==='hide')return false;
 if(shot.type&&['lock','hold','absorb','open','pressure','release','field','amplify'].includes(shot.type))return false;
 // Native special sources are preserved: a returning projectile, grapple pull
 // or real ally-body recoil is not fired from a figure.
 if(shot.jawPhase&&shot.jawPhase!=='latch'||shot.allyShipId||shot.cascadeTransfer)return false;
 return !!(shot.fires||shot.projectileEmitted===true||shot.defenseBlocked||shot.actualDamage>0);
}
export function reviewedNineDamage(shot,element){
 const row=reviewedNine(shot);if(!row||(element&&row.element!==element)||!['A','B'].includes(shot?.who)||!(shot.actualDamage>0)||shot.fires===false||shot.defenseBlocked||shot.counterPrevented||shot.hologramDestroyed)return false;
 if(['lock','hold','open','absorb'].includes(shot.type)||['hide','heal'].includes(shot.action)||shot.type==='release'&&!(shot.storedDamage>0)||shot.type==='pressure'&&!(shot.opponentCards>0))return false;
 return true;
}
export function reviewedNineAudio(id,phase,shot=null){
 const row=reviewedNine(id);if(!row)return null;
 if(phase==='impact'&&shot&&!reviewedNineDamage(shot,row.element))return null;
 // Never turn a blocked/zero hit into a full recorded impact. Preserve the
 // original native shield cue unless the approved pack has an explicit one.
 const key=phase==='transfer'?(row.audio.transfer?'transfer':'fire'):phase;
 if((key==='block'||key==='contact')&&!row.audio[key])return null;
 const packet=Number(shot?.impactIndex??shot?.salvoIndex??0);const variant=key==='impact'&&shot?.comboTriggered&&shot.comboActualDamage>0?'comboImpact':(['fire','impact'].includes(key)&&packet>0?key+(packet+1):null);const file=(variant&&row.audio[variant])||row.audio[key];return file?robotNineMediaUrl(file):null;
}
export function reviewedNineIsNative(shot){return preservesOriginalRobotShot(shot);}
export function robotNineOrigin(shot,entries=null){
 if(entries){const e=entries.find(x=>x.who===shot.who&&x.family===robotNineFamily(shot.cardId));if(!e)return null;const p=e.pose;return {x:p.cx+(p.ax-.5)*p.width,y:p.cy+(p.ay-.5)*p.width*p.aspect,edge:'robot-figure-'+shot.who,view:p.view};}
 if(!reviewedNineFigureShot(shot))return null;const p=robotNineFigurePair(shot.cardId)?.[shot.who==='A'?'rear':'front'];
 if(!p||!robotNineRaster(p.file))return null;
 return {x:p.cx+(p.ax-.5)*p.width,y:p.cy+(p.ay-.5)*p.width*p.aspect,edge:'robot-figure-'+shot.who,view:p.view};
}
export function drawRobotNineFigure(ctx,shot,ms,launchMs=0,pace=1,reduced=false){
 if(!reviewedNineFigureShot(shot))return false;
 const p=robotNineFigurePair(shot.cardId)?.[shot.who==='A'?'rear':'front'],im=p&&robotNineRaster(p.file);if(!im)return false;
 const t=(ms-launchMs)/Math.max(1,pace);if(t< -320||t>470)return true;
 const c=x=>Math.max(0,Math.min(1,x)),e=x=>c(x)**2*(3-2*c(x));
 const alpha=c((t+320)/95)*(1-e((t-110)/360)),scale=reduced?1:.33+.67*e((t+310)/270);
 const w=p.width*scale,h=w*p.aspect;ctx.save();ctx.globalAlpha*=alpha;ctx.drawImage(im,p.cx-w/2,p.cy-h/2,w,h);ctx.restore();return true;
}

export function buildNineFigureEntries(shots=[]){const entries=new Map();for(const shot of shots){if(!reviewedNineFigureShot(shot))continue;const family=robotNineFamily(shot.cardId),pair=robotNineFigurePair(family),pose=pair?.[shot.who==='A'?'rear':'front'];if(!pose?.url)continue;const ready=robotNineRaster(pose.file);if(!ready)continue;const key=shot.who+'|'+family,delay=Number(shot.delayMs)||0,old=entries.get(key);if(old){old.firstDelay=Math.min(old.firstDelay,delay);old.lastDelay=Math.max(old.lastDelay,delay);old.ids.add(shot.cardId);}else entries.set(key,{key,family,who:shot.who,ids:new Set([shot.cardId]),pose,firstDelay:delay,lastDelay:delay});}return [...entries.values()];}
export function robotNineFigureFrame(entry,ms,shotStart,pace=1,reduced=false){const first=shotStart+entry.firstDelay,last=shotStart+entry.lastDelay,lead=(ms-first)/Math.max(1,pace),tail=(ms-last)/Math.max(1,pace),c=x=>Math.max(0,Math.min(1,x)),e=x=>c(x)**2*(3-2*c(x));return {opacity:lead< -320||tail>470?0:c((lead+320)/95)*(1-e((tail-110)/360)),scale:reduced?1:.33+.67*e((lead+310)/270)};}

export function nineSpecialRaster(shot,path){const row=reviewedNine(shot),k=path.startsWith('native:')?path.slice(7):path.split('/').pop().replace(/\.webp$/,'');return robotNineRaster(row?.specialVfx?.[k]);}
