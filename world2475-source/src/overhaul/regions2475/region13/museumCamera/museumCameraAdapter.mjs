import {createGalleryView,beginGalleryPass} from './galleryView.mjs';

export function createMuseumCameraAdapter(T,getRing,hasMuseumAuthority){
 const gallery=createGalleryView(T);
 function compose(nativeView){
  return args=>{
   const original=nativeView?.(args);
   const ring=getRing(),state=ring?.userData;
   const view=gallery({...args,ringRoot:ring,room:state?.cryptRoom,
    indoor:!original&&hasMuseumAuthority()&&state?.cityInterior,courtyard:state?.cryptCourt});
   return original|| (view&&{...view,beginPass:()=>beginGalleryPass(ring,view,args.worldPosition,T)});
  };
 }
 return {compose,dispose:gallery.dispose};
}
