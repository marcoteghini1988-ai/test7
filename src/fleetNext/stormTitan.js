export const titanArt=(_rarity,view,root='/assets')=>
 root+'/support-machines/storm-titan/legendary-'+view+'.webp';

export const titanLines=it=>it?[
 'Quando il Titano viene distrutto, i fulmini',
 'mandano negli scarti dei rispettivi proprietari',
 'il Personaggio e tutte le carte Robot Attack',
 'attive sul campo avversario.'
]:[
 'When this support is destroyed,',
 'lightning sends the enemy’s active',
 'Character and all their active Robot Attack',
 'cards to their owners’ discard piles.'
];
