// Solid scenery, not the transparent silhouette. Tree roots, rocks, furniture
// and actual structural footprints stop the moving avatar.
export function propCollisionRadius(p){const h=p.height??1;if(/oak|cypress|magnolia|tree/.test(p.kind||''))return Math.max(.32,h*.105);if(/rock|mesa|arch/.test(p.kind||''))return Math.max(.35,h*.58);if(/fountain/.test(p.kind||''))return 1.55;if(/bench/.test(p.kind||''))return .65;if(/signpost|lamp/.test(p.kind||''))return .24;if(/garden|flower/.test(p.kind||''))return .50;return 0;}
export const physicalPropColliders=spots=>spots.map(p=>({x:p.x,z:p.z,r:propCollisionRadius(p)})).filter(p=>p.r>0);
export function physicalPositionClear(x,z,colliders=[],avatarRadius=.20){return !colliders.some(p=>Math.hypot(x-p.x,z-p.z)<p.r+avatarRadius);}
export function validGroundStep(current,next,{ability=false,maxRise=.22,maxDrop=.30}={}){return ability||Number.isFinite(current)&&Number.isFinite(next)&&next-current<=maxRise&&current-next<=maxDrop;}
