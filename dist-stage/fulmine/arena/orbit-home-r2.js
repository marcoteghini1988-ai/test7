import {nativeOrbit as before} from './orbit-hd.js';
import {renderHome} from '../../campagna/arene-elementali/orbit-home-r2.mjs';
const load=async u=>{const im=new Image();im.src=u;await im.decode();return im;};
export async function nativeOrbit(canvas,base){
 const p=f=>load(new URL(f,base).href);const [old,wall,rail,floor,sky,...gates]=await Promise.all([before(canvas,base),p('gradinate.webp'),p('traliccio.webp'),p('pista.webp'),p('home-r2-cielo.webp'),p('arena-interceptors.webp'),p('arena-bastions.webp'),p('arena-aerie.webp')]);
 const door=canvas.closest('dialog').querySelector('.fa-door');const restored=renderHome(canvas,{wall,rail,floor,sky,gates},box=>{if(box){const [l,t,w,h]=box;door.style.cssText=`left:${100*l}%;top:${100*t}%;width:${100*w}%;height:${100*h}%;transform:none;`;}});return (point,phase='prima')=>phase==='aperta'?restored(point-1,Math.abs(point-Math.round(point))<.002):old(0,phase);
}
