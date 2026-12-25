// Prevent stale triangle indices from crossing revisions of fictional game art.
// Candidate path verification is explicit; the original calibration remains
// authoritative for all untouched authored game models.
export function selectMotherEmissionAnchors({kind,id,rarity,authored,artAssetPath},calibrations,candidate,corvoCalibrations=null,falcoCalibrations=null,nefelarcaCalibrations=null){
 if(kind!=='mother'||!authored)return null;
 if(id==='N00'&&artAssetPath?.includes('/voltillery-ram/N00-'))return null;
 const key=id+'-'+rarity;
 if(id==='E02'&&artAssetPath?.endsWith('/vortiluce-to3d/'+key+'.glb'))return null;
 if(id==='E01'&&nefelarcaCalibrations){
  if(artAssetPath?.endsWith('/nefelarca-to3d/'+key+'.glb'))return nefelarcaCalibrations[key]||null;
  if(artAssetPath?.endsWith('/mother-art-compact/'+key+'.glb'))return calibrations[key]||null;
  return null;
 }
 if(id==='R01'&&falcoCalibrations){
  if(artAssetPath?.endsWith('/falco-to3d/'+key+'.glb'))return falcoCalibrations[key]||null;
  if(artAssetPath?.endsWith('/mother-art-compact/'+key+'.glb'))return calibrations[key]||null;
  return null;
 }
 // A new sculpt uses its own sampled surface triangles, never historical indices.
 if(id==='C03'&&corvoCalibrations){
  if(artAssetPath?.endsWith('/corvo-to3d/'+key+'.glb'))return corvoCalibrations[key]||null;
  if(artAssetPath?.endsWith('/mother-art-compact/'+key+'.glb'))return calibrations[key]||null;
  return null;
 }
 if(id===candidate?.id&&rarity===candidate?.rarity){
  if(artAssetPath===candidate.asset)return candidate.anchors;
  if(artAssetPath==='/assets/mother-art-compact/'+key+'.glb')return calibrations[key]||null;
  // Unknown revision: never interpret old geometry indices as candidate art.
  return null;
 }
 if(artAssetPath===candidate?.asset)return null;
 return calibrations[key]||null;
}
