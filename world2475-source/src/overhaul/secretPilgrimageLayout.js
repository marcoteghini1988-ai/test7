// Environmental route design for the 2475 hidden city. The twelve unique
// machines are mandatory even where two share an affinity. No rectangular
// hallway, portal warp or painted block is involved in the design.
export const PILGRIMAGE_ORDER=Object.freeze(['L03','L01','C02','N00','C01','C03','R01','R02','R04','E01','E02','L04']);
const entry=(shipId,biome,gesture,terrain,center,width,gateZ)=>({shipId,biome,gesture,terrain,center,width,gateZ});
export const PILGRIMAGE_STAGES=Object.freeze([
 entry('L03','crypt-rockfall','push-boulder','Massive wedged rockfall at ancient crypt cave mouth',[[0,12],[1,5],[-2,-4]],3.2,3),
 entry('L01','natural-cave','guide-light','Winding vaulted cave, light follows walking explorer', [[-2,-4],[-6,-11],[-8,-19],[-4,-28]],4.1,-10),
 entry('C02','geothermal-valley','extinguish','Fire vents cut actual footbridge over geothermal stream', [[-4,-28],[2,-36],[7,-45],[8,-51]],4.6,-40),
 entry('N00','old-hydroelectric-station','restart-gate','Weathered powerless floodgate integrated in old station', [[8,-51],[14,-57],[17,-66],[13,-72]],3.8,-61),
 entry('C01','frozen-mountain-road','thaw-road','Real icy slope and frozen rock trail', [[13,-72],[8,-79],[3,-88],[0,-94]],4.2,-82),
 entry('C03','shadowed-ravine','reveal-shadow-path','A natural dark ravine with an optical shadow veil', [[0,-94],[-8,-102],[-14,-111],[-13,-118]],3.4,-105),
 entry('R01','metal-bridge-ravine','rebuild-bridge','Real broken steel bridge above a mountain stream', [[-13,-118],[-17,-126],[-12,-135],[-7,-142]],3.1,-130),
 entry('R02','submerged-cavern','counter-current','Walk from shore into submerged tunnels of strong current', [[-7,-142],[-1,-150],[5,-159],[6,-165]],4.8,-153),
 entry('R04','landslide-road','clear-ancient-road','Rockfall buries the continuous old curved road', [[6,-165],[13,-173],[15,-181],[12,-189]],4.1,-176),
 entry('E01','alpine-river','freeze-water-bridge','Broad water channel between two frozen banks', [[12,-189],[8,-196],[1,-205],[-2,-212]],4.5,-200),
 entry('E02','high-pass','carry-in-flight','A deep natural gorge with broken causeway and real endpoints', [[-2,-212],[-9,-221],[-15,-230],[-12,-239]],3.8,-225),
 entry('L04','hidden-valley-gate','align-prismatic-seals','Ancient actual arch into the hidden valley, seals in architecture', [[-12,-239],[-6,-247],[0,-256],[6,-266]],4.7,-252)
].map((g,i)=>Object.freeze({...g,index:i+1})));
export const PILGRIMAGE_BOUNDS=Object.freeze({minX:-29,maxX:29,minZ:-268,maxZ:14});
export const pilgrimageStart={x:0,z:11},pilgrimageExit={x:6,z:-266};
export function stageAt(z){return PILGRIMAGE_STAGES.find(s=>z<=s.center[0][1]+.00001&&z>=s.center.at(-1)[1]-.00001)||null;}
export function pathCenterAt(z){
 const s=stageAt(z);if(!s)return null;
 for(let i=1;i<s.center.length;i++){const[a,b]=[s.center[i-1],s.center[i]];if(z<=a[1]&&z>=b[1]){const t=(a[1]-z)/(a[1]-b[1]);return a[0]+(b[0]-a[0])*t;}}
 return s.center.at(-1)[0];
}
export function gateApproach(stage){const z=stage.gateZ+1.2;return {x:pathCenterAt(z),z};}
export function gateBeyond(stage){const z=stage.gateZ-1.3;return {x:pathCenterAt(z),z};}
export function prefixLength(passed=[]){
 const s=new Set(passed);let n=0;for(const id of PILGRIMAGE_ORDER){if(!s.has(id))break;n++;}return n;
}
export function pilgrimageWalkable(x,z,passed=[]){
 const stage=stageAt(z);if(!stage)return false;
 const center=pathCenterAt(z);const half=stage.width*.5;
 if(Math.abs(x-center)>half)return false;
 // Narrow footbridge has rails and a real ravine alongside. Cross only the deck.
 if(stage.shipId==='C02'&&z<=-38.95&&z>=-41.75&&Math.abs(x-center)>1.25)return false;
 // The station gate opens a real doorway, not a full-width invisible gate.
 if(stage.shipId==='N00'&&z<=-60.3&&z>=-61.75&&Math.abs(x-pathCenterAt(-61))>1.36)return false;
 const next=PILGRIMAGE_STAGES[prefixLength(passed)];
 // The scenery itself is continuous, but no walkable land exists past a still
 // unperformed obstacle. Prevent skipping stages by joining arbitrary rewards.
 if(next&&z<next.gateZ+.22)return false;
 return true;
}
export function routeLength(points){return points.slice(1).reduce((n,p,i)=>n+Math.hypot(p[0]-points[i][0],p[1]-points[i][1]),0);}
export function pilgrimageRoute(from,to,passed=[]){
 if(!pilgrimageWalkable(from.x,from.z,passed)||!pilgrimageWalkable(to.x,to.z,passed))return [];
 // Sample the actual connected mountain trail, avoiding long chords over cliffs.
 const out=[],dir=Math.sign(to.z-from.z),length=Math.abs(to.z-from.z),n=Math.ceil(length/.4);
 for(let i=1;i<=n;i++){const z=from.z+dir*Math.min(length,i*.4),x=pathCenterAt(z);if(x==null||!pilgrimageWalkable(x,z,passed))return [];out.push({x,z});}
 out.push(to);return out;
}
