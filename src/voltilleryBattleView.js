// Mother only. Directional renders share the same composition at all tiers.
export function voltilleryBattleView(id,rarity,side){
 if(id!=='N00'||!['Comune','Rara','Epica','Leggendaria'].includes(rarity))return undefined;
 return side==='player'?'rear':side==='enemy'?'front':undefined;
}

// Horn centre on each 1000 × 1000 original. Project through the
// live SVG to include its aspect ratio, hover motion and the arena scale.
export function voltilleryEmitter(hull){
 const view=hull?.dataset.voltilleryView;
 if(view!=='front'&&view!=='rear')return null;
 const slot=hull.querySelector('.fleet3d-model-slot--ready canvas');
 if(slot){const b=slot.getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height*(view==='rear'?.26:.38)}}
 const image=hull.querySelector('.fleet-ship-img');
 const matrix=image?.getScreenCTM();
 if(!matrix)return null;
 const y=view==='rear'?205:345;
 return {x:500*matrix.a+y*matrix.c+matrix.e,y:500*matrix.b+y*matrix.d+matrix.f};
}
