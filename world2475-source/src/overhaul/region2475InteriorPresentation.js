// Presentation only: the active navigation authority selects a single interior camera.
// Never select a camera from a neighbouring loaded region or rotate the exterior world.
export function regionalInteriorPresentation({enabled=false,region01CompositionC=false,finalRegionalArt=false,nearCity=false,civicVisible=false,activeRegion=null,registry,args}={}){
 const regionalView=finalRegionalArt||(region01CompositionC&&activeRegion===1);
 if((!enabled&&!regionalView)||nearCity||civicVisible||!Number.isInteger(activeRegion)||activeRegion<1||activeRegion>12)return null;
 const result=registry?.result?.(activeRegion),data=result?.group?.userData;
 if(!result?.group?.visible||!data||!(regionalView||data.cityInterior||data.villageInteriorRoom||data.interiorCamera))return null;
 return typeof data.renderView==='function'?data.renderView(args)||null:null;
}
