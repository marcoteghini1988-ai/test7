import{CITY_BUILDINGS,cityWalkable,cityRoute}from'./city2475Layout.js';
import{worldRoute}from'./worldNavigation.js';
const b=CITY_BUILDINGS.find(x=>x.id==='shop'),s=Math.sin(b.heading),c=Math.cos(b.heading);
export const SHOP_FRAME=Object.freeze({heading:b.heading,origin:{x:b.x+s*(b.rz-8.5),z:b.z+c*(b.rz-8.5)}});
export const shopToCity=(x,z)=>({x:SHOP_FRAME.origin.x+x*c+z*s,z:SHOP_FRAME.origin.z-x*s+z*c});
export const cityToShop=(x,z)=>{const dx=x-SHOP_FRAME.origin.x,dz=z-SHOP_FRAME.origin.z;return{x:dx*c-dz*s,z:dx*s+dz*c};};
export const SHOP_ENTRY=shopToCity(0,9.4),SHOP_INSIDE=shopToCity(0,5.8);
export const SHOP_DEPARTMENTS=Object.freeze([
 {id:'packs',label:'Pacchetti',en:'Packs',counter:{x:-5.8,z:.65,rx:1.05,rz:2.25},approach:{x:-3.8,z:.65},accent:'#e6ba6a'},
 {id:'singles',label:'Carte singole',en:'Single cards',counter:{x:5.8,z:.65,rx:1.05,rz:2.25},approach:{x:3.8,z:.65},accent:'#72d9df'},
 {id:'decks',label:'Mazzi pronti',en:'Decks',counter:{x:0,z:-6.65,rx:3.0,rz:1.0},approach:{x:0,z:-4.85},accent:'#c7a2f7'}
].map(d=>Object.freeze({...d,...shopToCity(d.approach.x,d.approach.z)})));
export const SHOP_PLANTERS=Object.freeze([{x:-5.7,z:5.4,r:.77},{x:5.7,z:5.4,r:.77},{x:-5.7,z:-6.5,r:.77},{x:5.7,z:-6.5,r:.77}]);
const decor=[{x:-7.0,z:.6,rx:.64,rz:3.55},{x:7.0,z:.6,rx:.64,rz:3.55},{x:0,z:-8.4,rx:3.6,rz:.56}];
export const SHOP_LOCAL_BOUNDS=Object.freeze({minX:-7.55,maxX:7.55,minZ:-9.0,maxZ:9.5});
export function shopLocalWalkable(x,z){if(!((Math.abs(x)<=7.35&&z>=-8.9&&z<=8.35)||(Math.abs(x)<=1.10&&z>8.35&&z<=9.5)))return false;
 if([...SHOP_DEPARTMENTS.map(d=>d.counter),...decor].some(q=>Math.abs(x-q.x)<q.rx+.24&&Math.abs(z-q.z)<q.rz+.24))return false;
 return !SHOP_PLANTERS.some(q=>Math.hypot(x-q.x,z-q.z)<q.r+.26);
}
export function cityShopWalkable(x,z,phase='outside'){if(phase==='outside'||phase==='opening')return cityWalkable(x,z);const p=cityToShop(x,z);return shopLocalWalkable(p.x,p.z);}
export function cityShopRoute(a,b,phase='outside'){if(phase==='outside'||phase==='opening')return cityRoute(a,b);return worldRoute(cityToShop(a.x,a.z),cityToShop(b.x,b.z),shopLocalWalkable,SHOP_LOCAL_BOUNDS).map(p=>shopToCity(p.x,p.z));}
