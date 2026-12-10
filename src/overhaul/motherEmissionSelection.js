// Prevent stale triangle indices from crossing revisions of fictional game art.
// Candidate path verification is explicit; the original calibration remains
// authoritative for all untouched authored game models.
export function selectMotherEmissionAnchors({kind,id,rarity,authored,artAssetPath},calibrations,candidate){
 if(kind!=='mother'||!authored)return null;
 const key=id+'-'+rarity;
 if(id===candidate?.id&&rarity===candidate?.rarity){
  if(artAssetPath===candidate.asset)return candidate.anchors;
  if(artAssetPath==='/assets/mother-art-compact/'+key+'.glb')return calibrations[key]||null;
  // Unknown revision: never interpret old geometry indices as candidate art.
  return null;
 }
 if(artAssetPath===candidate?.asset)return null;
 return calibrations[key]||null;
}
