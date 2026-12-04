import {risanestroGrade,escortRarity} from './risanestro.js';

export const relayRarity=r=>r==='Epica'||r==='Leggendaria'?r:'Rara';
export const relayArt=(r,view,root='/assets')=>
 root+'/support-machines/ion-relay/'+risanestroGrade(relayRarity(r))+'-'+view+'.webp';
export const relayRank=r=>r==='Leggendaria'?2:r==='Epica'?1:0;
export function relayLines(r,it){
 const rank=relayRank(r);
 const lines=it?['Se attivo, riduce di 1 turno il raffreddamento','del colpo potente della Madre (minimo 1 turno).']:
  ['While active, your Mother Machine’s heavy attack','cools down 1 turn sooner (minimum 1 turn).'];
 if(rank)lines.push(it?'Recupera 1 delle 4 carte Energia spese':'Return 1 of the 4 Energy cards spent',
  it?(rank===1?'e riprendila in mano.':'e rimettila pronta nello slot Energia.'):
     (rank===1?'to your hand.':'to your Energy slot, ready to use.'));
 return lines;
}
export const bestRelay=escorts=>escorts.reduce((a,b)=>
 !a||relayRank(escortRarity(b))>relayRank(escortRarity(a))?b:a,null);
