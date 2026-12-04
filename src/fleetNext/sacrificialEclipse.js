// L01 is Legendary only. Use the same artwork in collection, battle and fusion.
export const eclipseArt=(_rarity,view,root='/assets')=>
 root+'/support-machines/sacrificial-eclipse/legendary-'+view+'.webp';

export const eclipseLines=it=>it?[
 'Durante i tuoi 30 secondi, se ha almeno',
 'l’80% degli HP, puoi sacrificarla. Colpisce',
 'subito la Madre avversaria. Danno base',
 'pari al 25% degli HP massimi del bersaglio.'
]:[
 'During your 30-second turn, you may',
 'sacrifice this support at 80% HP or more.',
 'It hits the enemy Mother Machine instantly.',
 'Base damage is 25% of the target’s max HP.'
];
