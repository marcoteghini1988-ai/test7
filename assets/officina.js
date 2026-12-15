import {T,mesh,box,cyl,rail,stairs,contact,mat,light,stone,slate,metal,glass,dark,copper,lamp,seeded} from './common.js';
export function officina(g,repaired){
 contact(g,8);box(g,stone,10.9,.57,7.9,0,.27,0);box(g,light,10.55,.16,7.7,0,.61,0);
 box(g,stone,2.2,4,6.8,-3.85,2.58,0);box(g,slate,1.55,3.5,6.8,4.12,2.3,0);box(g,stone,8.6,4,.5,0,2.6,-3.3);
 box(g,dark,7.6,.18,5.8,0,.72,.02);
 for(const x of [-4.6,-2.65,2.45,4.55])box(g,light,.37,4.5,.57,x,2.74,3.22);
 for(const x of [-3.32,3.24]){box(g,glass,1.36,1.17,.23,x,3.15,3.34);box(g,metal,.08,1.16,.25,x,3.15,3.48)}
 function roof(x,len){const s=box(g,slate,len,.26,4.02,x,4.58,-1.55);s.rotation.x=.22;const t=box(g,metal,len,.27,3.91,x,4.63,1.63);t.rotation.x=-.22}
 if(repaired){roof(0,10.4);box(g,stone,5.27,1.0,.43,0,4.52,3.33);box(g,metal,4.81,2.68,.17,0,2.03,3.35);for(let i=0;i<12;i++)box(g,slate,4.83,.027,.039,0,.83+i*.22,3.46);box(g,copper,5.1,.20,.27,0,3.45,3.44);box(g,lamp,2.1,.14,.12,0,3.52,3.61)}
 else {
 roof(-3.85,2.45);roof(3.88,2.1);const beam=box(g,metal,5.55,.25,.25,-.45,3.41,2.68);beam.rotation.z=-.42;const deck=box(g,slate,2.8,.22,2.1,-.34,1.21,.55);deck.rotation.set(.33,0,.44);
 rail(g,copper,[-2.65,4.8,2],[-.6,2.7,3.16],.14);rail(g,metal,[2.45,4.8,2],[.84,3.66,2.75],.11);
 const rnd=seeded(941);for(let i=0;i<44;i++){const x=(rnd()-.5)*6.7,z=1.1+rnd()*3.92,s=.13+rnd()*.43;const o=mesh(new T.DodecahedronGeometry(s,0),i%4?stone:dark,g,x,.60+s*.42,z);o.rotation.set(rnd()*3,rnd()*3,rnd()*3);o.scale.set(1.4,.63,1);}
 }
 for(const x of [-4.43,4.72]){cyl(g,copper,.17,.17,3.57,x,2.61,-2.51,10);rail(g,slate,[x,1.05,-2.49],[x,1.05,2.79],.1)}
 stairs(g,4.74,5,4.95)
}
