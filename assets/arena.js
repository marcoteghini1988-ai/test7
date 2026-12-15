import {T,mesh,box,cyl,rail,stairs,contact,mat,stone,light,slate,dark,copper,metal,lamp} from './common.js';
export function arena(g){
 contact(g,14);cyl(g,stone,11.3,11.7,.75,0,.3,0,64);cyl(g,slate,10.7,11,1.3,0,1.07,0,64);cyl(g,dark,9.5,9.52,.1,0,1.77,0,64);
 const floor=mat(0x8d9996),step=mat(0x617071),blue=mat(0x374f66,.50,.53);
 cyl(g,floor,8.7,8.7,.26,0,1.83,0,80);
 for(let j=0;j<3;j++){const a=mesh(new T.RingGeometry(8.4+j*.61,9.0+j*.61,96,1,.21,5.86),j%2?metal:step,g,0,1.93+j*.26,0);a.geometry.rotateZ(-Math.PI/2);a.rotation.x=-Math.PI/2}
 for(let i=0;i<30;i++){const a=i/30*6.283;if(i===7||i===8)continue;const x=10.62*Math.cos(a),z=10.62*Math.sin(a),s=box(g,i%3?slate:stone,1.96,1.36,.54,x,1.57,z);s.rotation.y=-a-Math.PI/2;const sill=box(g,metal,1.93,.12,.63,x,2.25,z);sill.rotation.y=s.rotation.y;if(i%2===0){const q=box(g,copper,.10,1.45,.68,x,1.6,z);q.rotation.y=s.rotation.y}}
 for(let k=0;k<8;k++){const a=.33+k*.77,x=8.85*Math.cos(a),z=8.85*Math.sin(a),h=4.0+(k%4===0?.85:0);
  cyl(g,blue,.36,.60,h,x,2.2+h/2,z,7);cyl(g,copper,.29,.43,.42,x,2.2+h,z,8);rail(g,metal,[x*.88,2.1,z*.88],[x,2.2+h,z],.14)}
 // Structural ring is open at the back; no roof or surface fills the interior.
 const ring=mesh(new T.TorusGeometry(9.25,.115,10,147,Math.PI*2-.55),copper,g,0,6.45,.1);
 ring.rotation.x=Math.PI/2;ring.geometry.rotateZ(1.86);ring.scale.y=.92;
 const trim=mesh(new T.TorusGeometry(9.28,.074,8,147,Math.PI*2-.55),metal,g,0,6.64,.1);trim.rotation.copy(ring.rotation);trim.geometry.rotateZ(1.86);trim.scale.y=.92;
 for(const [x,z,h,r] of [[.85,-.8,11.9,.85],[-1.85,-.15,8.85,.56],[2.5,-1.7,7.85,.54],[-.32,1.18,7.2,.43],[3.25,.55,5.25,.38]]){
  cyl(g,stone,r*1.55,r*1.67,.42,x,2.07,z,6);
  cyl(g,blue,r*.36,r,h*.76,x,2.2+h*.38,z,5);cyl(g,metal,.03,r*.44,h*.27,x,2.2+h*.88,z,5);
  rail(g,copper,[x-r*.83,2.5,z+r*.39],[x-r*.18,2.1+h*.89,z+r*.12],.11);
  rail(g,lamp,[x+r*.23,2.65,z+r*.64],[x+r*.12,2.2+h*.78,z+r*.29],.057);
 }
 box(g,stone,5.4,.62,3.8,0,.32,10.7);stairs(g,4.2,6,12.53);
 for(const x of [-2.18,2.18]){box(g,stone,.65,2.85,.86,x,1.56,10.76);box(g,copper,.72,.15,.93,x,2.98,10.76);box(g,lamp,.13,.8,.025,x,2.03,11.2);rail(g,metal,[x,.71,12.2],[x,1.7,10.95],.07)}
 const gate=new T.Group();gate.position.set(0,.61,10.79);g.add(gate);
 for(let x=-1.85;x<=1.85;x+=.31)box(gate,dark,.084,2.22,.10,x,1.13,0);box(gate,metal,3.89,.1,.13,0,1.95,0);box(gate,metal,3.89,.1,.13,0,.5,0);
 return gate
}
