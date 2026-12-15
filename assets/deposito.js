import {box,rail,stairs,contact,stone,light,slate,metal,glass,copper,lamp} from './common.js';
export function deposito(g){
 contact(g,6);box(g,stone,7.9,.57,6.3,0,.27,0);
 box(g,stone,7.1,3.25,5.7,0,2.06,0);box(g,slate,7.5,.28,6.06,0,3.8,0);
 const roof=box(g,metal,7.75,.23,5.75,-.1,4.19,-.17);roof.rotation.z=-.13;
 for(const x of [-2.9,-2.08,1.94,2.76]){box(g,glass,.65,1.38,.034,x,2.64,2.87);box(g,copper,.07,1.41,.054,x-.30,2.65,2.89)}
 box(g,slate,1.47,2.07,.07,0,1.58,2.89);box(g,light,2.75,.18,1.50,0,2.8,3.37);
 for(const x of [-1.22,1.22])rail(g,metal,[x,.41,3.92],[x,2.8,3.92],.067);
 box(g,lamp,.42,.13,.11,0,3.01,2.92);stairs(g,2.43,4,4.18)
}
