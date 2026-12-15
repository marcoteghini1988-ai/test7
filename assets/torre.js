import {T,box,cyl,rail,stairs,contact,stone,light,slate,copper,metal,glass,lamp,dark} from './common.js';
export function torre(g){
 contact(g,7.7,.83);cyl(g,stone,4.8,5.55,.65,0,.295,0,8);cyl(g,light,4.75,4.95,.28,0,.69,0,8);
 cyl(g,stone,2.02,2.75,9.3,0,5.1,0,8);cyl(g,slate,2.17,2.28,.55,0,8.45,0,8);cyl(g,slate,2.22,2.49,.62,0,3.10,0,8);
 for(let k=0;k<8;k++){const a=k*Math.PI/4,x=Math.sin(a),z=Math.cos(a);rail(g,stone,[x*2.72,.8,z*2.72],[x*2.05,9.52,z*2.05],.21);
 const m=box(g,glass,.6,1.35,.17,x*2.45,5.65,z*2.45);m.rotation.y=a;}
 cyl(g,copper,3.67,2.42,.84,0,9.57,0,8);cyl(g,metal,3.65,3.68,.22,0,10.04,0,8);
 const r=3.35;for(let k=0;k<8;k++){const a=(k+.5)*Math.PI/4,wx=Math.sin(a)*r,wz=Math.cos(a)*r;
 const pane=box(g,glass,2.49,2.4,.13,wx,11.34,wz);pane.rotation.y=a;const mid=box(g,metal,.12,2.4,.18,wx,11.34,wz);mid.rotation.y=a;
 const x=Math.sin(k*Math.PI/4)*3.61,z=Math.cos(k*Math.PI/4)*3.61;box(g,slate,.24,2.65,.24,x,11.34,z);}
 cyl(g,slate,3.84,3.82,.38,0,12.68,0,8);cyl(g,copper,2.3,3.82,.54,0,13.07,0,8);
 cyl(g,metal,.1,.14,2.55,0,14.55,0,10);cyl(g,lamp,.16,.16,.19,0,15.78,0,10);
 box(g,slate,1.65,2.35,.18,0,1.96,2.59);box(g,copper,1.88,.18,.28,0,3.13,2.52);box(g,lamp,.1,.72,.04,.62,1.99,2.7);
 stairs(g,2.8,6,6);
 for(const x of [-1.6,1.6])rail(g,metal,[x,.77,5.7],[x,1.46,3.45],.054)
}
