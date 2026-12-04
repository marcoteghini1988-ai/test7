// Staged generic counter families. Not released until bilateral visual approval.
const grades={C:'Comune',R:'Rara',E:'Epica',L:'Leggendaria'};
const make=(family,grade,name,nome,turns,description,descriptionIt,extra={})=>Object.freeze({
 id:'counter-'+family.toLowerCase()+'-'+grade.toLowerCase(),name,nome,category:'Counter',categoria:'Counter',sottotipo:'Counter scoperta',kind:'defense',counterMode:'open',counterFamily:family,rarita:grades[grade],element:'neutral',elementId:null,playable:true,previewOnly:true,nativeFace:true,description,descriptionIt,effectProposed:descriptionIt,
 effectSpec:Object.freeze({type:'elementalCounter',family,element:'neutral',elementId:null,turns,...extra})
});
export const GENERIC_COUNTER_CARDS=Object.freeze([
 make('D04','E','Adaptive Plating','Corazza adattiva',1,'During the next enemy turn, each allied machine takes the first hit normally. Subsequent hits on the same machine deal half damage.','Nel prossimo turno avversario ogni macchina alleata subisce il primo colpo normalmente; i successivi sulla stessa macchina infliggono metà danno.'),
 ...[['E',25],['L',30]].map(([grade,start])=>make('D05',grade,'Degrading Armor','Corazza a decadimento',5,`Reduces all damage for 5 enemy turns: ${[0,1,2,3,4].map(i=>(start-i*5)+'%').join(' / ')}.`,`Riduce tutti i danni per 5 turni nemici: ${[0,1,2,3,4].map(i=>(start-i*5)+'%').join(' / ')}.`,{reduction:start,decay:5})),
 ...[['C',10],['R',30],['E',60],['L',100]].map(([grade,reduction])=>make('D17',grade,'Progressive Deflection','Deviazione progressiva',3,`Deflects ${reduction}% of incoming Mother damage from the first 1, 2 and 3 hits in the next three enemy turns, respectively.`,`Devia il ${reduction}% del danno alla Madre ricevuto nei primi 1, 2 e 3 colpi nei successivi tre turni avversari, rispettivamente.`,{reduction})),
 make('D22','E','Tactical Restriction','Restrizione tattica',2,'For 2 enemy turns, the opponent may play at most one new card from each category per turn. Cards already active continue normally.','Per 2 turni avversari il nemico può giocare al massimo una nuova carta per categoria per turno. Le carte già attive continuano normalmente.'),
 ...[['C',10],['R',12],['E',15],['L',20]].map(([grade,heal])=>make('D23',grade,'Reactive Regeneration','Rigenerazione reattiva',2,`For 2 enemy turns, every newly played enemy Robot Attack restores ${heal}% of maximum HP to each living allied machine, including the Mother.`,`Per 2 turni avversari ogni nuova Robot Attack nemica giocata ripristina il ${heal}% degli HP massimi di ogni macchina alleata viva, Madre compresa.`,{heal}))
]);
export const GENERIC_COUNTER_BY_ID=Object.freeze(Object.fromEntries(GENERIC_COUNTER_CARDS.map(c=>[c.id,c])));
