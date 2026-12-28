import {ROBOT_NINE,robotNineFigurePair,reviewedNineFigureShot,preloadReviewedNine} from './robotNineMedia.js';
// Authored paired sprite views only. One identity across all rarities.
// Never mirror another illustration or invent an unavailable pose.
import {reviewedFulmineShot} from './fulmineReviewedPolicy.js';
export const robotFigureFamily=id=>String(id||'').replace(/-rarity-[rel]$/,'');
export const ROBOT_ATTACK_FIGURES=Object.freeze({
 'weapon-base-ionic-01':Object.freeze({
  rear:Object.freeze({url:new URL('./assets/robot-figures/vega-rear.webp',import.meta.url).href,width:224,aspect:830/784,cx:161,cy:397,ax:.81,ay:.036,view:'rear'}),
  front:Object.freeze({url:new URL('./assets/robot-figures/vega-front.webp',import.meta.url).href,width:224,aspect:775/847,cx:246,cy:247,ax:.41,ay:.164,view:'front'})
 }),
 'weapon-base-ionic-02':Object.freeze({rear:Object.freeze({url:new URL('./assets/robot-figures/weapon-base-ionic-02-rear.webp',import.meta.url).href,width:151,aspect:193/151,cx:168,cy:391,ax:0.62,ay:0.1,view:'rear'}),front:Object.freeze({url:new URL('./assets/robot-figures/weapon-base-ionic-02-front.webp',import.meta.url).href,width:173,aspect:192/173,cx:278,cy:235,ax:0.63,ay:0.61,view:'front'})}),
 'weapon-base-ionic-03':Object.freeze({rear:Object.freeze({url:new URL('./assets/robot-figures/weapon-base-ionic-03-rear.webp',import.meta.url).href,width:214,aspect:178/214,cx:168,cy:391,ax:0.88,ay:0.07,view:'rear'}),front:Object.freeze({url:new URL('./assets/robot-figures/weapon-base-ionic-03-front.webp',import.meta.url).href,width:218,aspect:192/218,cx:278,cy:235,ax:0.84,ay:0.59,view:'front'})}),
 'weapon-base-ionic-04':Object.freeze({rear:Object.freeze({url:new URL('./assets/robot-figures/weapon-base-ionic-04-rear.webp',import.meta.url).href,width:133,aspect:197/133,cx:168,cy:391,ax:0.65,ay:0.07,view:'rear'}),front:Object.freeze({url:new URL('./assets/robot-figures/weapon-base-ionic-04-front.webp',import.meta.url).href,width:138,aspect:198/138,cx:278,cy:235,ax:0.5,ay:0.22,view:'front'})}),
 'weapon-designed-ionic-nucleo-folgore':Object.freeze({rear:Object.freeze({url:new URL('./assets/robot-figures/weapon-designed-ionic-nucleo-folgore-rear.webp',import.meta.url).href,width:201,aspect:196/201,cx:168,cy:391,ax:0.52,ay:0.04,view:'rear'}),front:Object.freeze({url:new URL('./assets/robot-figures/weapon-designed-ionic-nucleo-folgore-front.webp',import.meta.url).href,width:213,aspect:181/213,cx:278,cy:235,ax:0.58,ay:0.47,view:'front'})}),
 'weapon-designed-ionic-sonda-ionica':Object.freeze({rear:Object.freeze({url:new URL('./assets/robot-figures/weapon-designed-ionic-sonda-ionica-rear.webp',import.meta.url).href,width:200,aspect:205/200,cx:168,cy:391,ax:0.52,ay:0.07,view:'rear'}),front:Object.freeze({url:new URL('./assets/robot-figures/weapon-designed-ionic-sonda-ionica-front.webp',import.meta.url).href,width:210,aspect:200/210,cx:278,cy:235,ax:0.72,ay:0.49,view:'front'})}),
 'weapon-designed-ionic-martello-tuono':Object.freeze({rear:Object.freeze({url:new URL('./assets/robot-figures/weapon-designed-ionic-martello-tuono-rear.webp',import.meta.url).href,width:199,aspect:200/199,cx:168,cy:391,ax:0.85,ay:0.13,view:'rear'}),front:Object.freeze({url:new URL('./assets/robot-figures/weapon-designed-ionic-martello-tuono-front.webp',import.meta.url).href,width:202,aspect:203/202,cx:278,cy:235,ax:0.23,ay:0.31,view:'front'})}),
 'weapon-designed-ionic-lancia-comando-ionico':Object.freeze({rear:Object.freeze({url:new URL('./assets/robot-figures/weapon-designed-ionic-lancia-comando-ionico-rear.webp',import.meta.url).href,width:214,aspect:179/214,cx:168,cy:391,ax:0.95,ay:0.16,view:'rear'}),front:Object.freeze({url:new URL('./assets/robot-figures/weapon-designed-ionic-lancia-comando-ionico-front.webp',import.meta.url).href,width:216,aspect:188/216,cx:278,cy:235,ax:0.6,ay:0.54,view:'front'})}),
 'weapon-designed-ionic-condensatore-tempesta':Object.freeze({rear:Object.freeze({url:new URL('./assets/robot-figures/weapon-designed-ionic-condensatore-tempesta-rear.webp',import.meta.url).href,width:180,aspect:196/180,cx:168,cy:391,ax:0.51,ay:0.06,view:'rear'}),front:Object.freeze({url:new URL('./assets/robot-figures/weapon-designed-ionic-condensatore-tempesta-front.webp',import.meta.url).href,width:186,aspect:192/186,cx:278,cy:235,ax:0.5,ay:0.66,view:'front'})}),
 'weapon-designed-ionic-giudizio-temporale':Object.freeze({rear:Object.freeze({url:new URL('./assets/robot-figures/weapon-designed-ionic-giudizio-temporale-rear.webp',import.meta.url).href,width:177,aspect:189/177,cx:168,cy:391,ax:0.55,ay:0.09,view:'rear'}),front:Object.freeze({url:new URL('./assets/robot-figures/weapon-designed-ionic-giudizio-temporale-front.webp',import.meta.url).href,width:184,aspect:191/184,cx:278,cy:235,ax:0.56,ay:0.39,view:'front'})}),
 'weapon-sequence-1':Object.freeze({rear:Object.freeze({url:new URL('./assets/robot-figures/weapon-sequence-1-rear.webp',import.meta.url).href,width:208,aspect:166/208,cx:168,cy:391,ax:0.57,ay:0.14,view:'rear'}),front:Object.freeze({url:new URL('./assets/robot-figures/weapon-sequence-1-front.webp',import.meta.url).href,width:209,aspect:183/209,cx:278,cy:235,ax:0.48,ay:0.43,view:'front'})}),
 'weapon-sequence-2':Object.freeze({rear:Object.freeze({url:new URL('./assets/robot-figures/weapon-sequence-2-rear.webp',import.meta.url).href,width:210,aspect:204/210,cx:168,cy:391,ax:0.94,ay:0.11,view:'rear'}),front:Object.freeze({url:new URL('./assets/robot-figures/weapon-sequence-2-front.webp',import.meta.url).href,width:210,aspect:208/210,cx:278,cy:235,ax:0.95,ay:0.12,view:'front'})}),
 'weapon-sequence-3':Object.freeze({rear:Object.freeze({url:new URL('./assets/robot-figures/weapon-sequence-3-rear.webp',import.meta.url).href,width:211,aspect:180/211,cx:168,cy:391,ax:0.48,ay:0.1,view:'rear'}),front:Object.freeze({url:new URL('./assets/robot-figures/weapon-sequence-3-front.webp',import.meta.url).href,width:212,aspect:198/212,cx:278,cy:235,ax:0.52,ay:0.44,view:'front'})})
});
const images=new Map();
const pairFor=id=>ROBOT_ATTACK_FIGURES[robotFigureFamily(id)]||robotNineFigurePair(id);
export function preloadRobotFigure(id){
 const pair=pairFor(id);if(!pair||typeof Image==='undefined'||!pair.rear.url||!pair.front.url)return false;
 for(const pose of [pair.rear,pair.front])if(!images.has(pose.url)){const im=new Image();im.decoding='async';im.src=pose.url;images.set(pose.url,im);}
 return [pair.rear,pair.front].every(p=>{const im=images.get(p.url);return im?.complete&&im.naturalWidth>0;});
}
export function eligibleRobotFigureShot(shot){
 return !!(shot&&['A','B'].includes(shot.who)&&(shot.fires||shot.defenseBlocked)&&!shot.counterPrevented&&!shot.cascadeTransfer&&!shot.burnTick&&!shot.coreChargeLost&&(reviewedFulmineShot(shot)||reviewedNineFigureShot(shot))&&pairFor(shot.cardId));
}
// Decision is latched at resolution mount. An unfinished pair falls back to
// existing outside-screen flight and card reveal; no mid-flight change.
export function buildRobotFigureEntries(shots=[],ready=id=>{
 preloadRobotFigure(id);const p=pairFor(id);
 // The two local bundled art resources are fetched during hand selection; the
 // reveal interval is also sufficient on a cold first activation. A failed
 // decode alone uses the original presentation, never a successful pending load.
 return !!p&&[p.front,p.rear].every(pose=>{const im=images.get(pose.url);return !!pose.url&&(ROBOT_NINE[robotFigureFamily(id)]?im?.complete&&im.naturalWidth>0:!im?.complete||im.naturalWidth>0);});
}){
 const entries=new Map();
 for(const shot of shots){
  if(!eligibleRobotFigureShot(shot)||!ready(shot.cardId))continue;
  const family=robotFigureFamily(shot.cardId),key=shot.who+'|'+family,old=entries.get(key),delay=Number(shot.delayMs)||0;
  if(old){old.firstDelay=Math.min(old.firstDelay,delay);old.lastDelay=Math.max(old.lastDelay,delay);old.ids.add(shot.cardId);continue;}
  entries.set(key,{key,family,who:shot.who,ids:new Set([shot.cardId]),pose:pairFor(family)[shot.who==='A'?'rear':'front'],firstDelay:delay,lastDelay:delay});
 }
 return [...entries.values()];
}
export function robotFigureEntry(shot,entries){
 if(!eligibleRobotFigureShot(shot))return null;
 return entries.find(e=>e.who===shot.who&&e.family===robotFigureFamily(shot.cardId))||null;
}
export function robotFigureOrigin(shot,entries=[]){
 const entry=robotFigureEntry(shot,entries);if(!entry)return null;const p=entry.pose;
 return {x:p.cx+(p.ax-.5)*p.width,y:p.cy+(p.ay-.5)*p.width*p.aspect,edge:'robot-figure-'+shot.who,view:p.view};
}
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
export function robotFigureFrame(entry,ms,shotStart,pace=1,reduced=false){
 const first=shotStart+entry.firstDelay,last=shotStart+entry.lastDelay;
 // Figure grows during existing reveal interval; launch time is unchanged.
 const lead=(ms-first)/Math.max(1,pace),tail=(ms-last)/Math.max(1,pace);
 const opacity=lead<-.32*1000||tail>470?0:Math.min(1,Math.max(0,(lead+320)/95))*(1-ease((tail-110)/360));
 const scale=reduced?1:.33+.67*ease((lead+310)/270);
 return {opacity,scale};
}
