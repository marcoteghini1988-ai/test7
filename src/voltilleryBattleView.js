// Only the common Mother uses the original two illustrations in battle.
// The separate N00 support, collection models and other rarities are unchanged.
export function voltilleryBattleView(id,rarity,side){
 if(id!=='N00'||rarity!=='Comune')return undefined;
 return side==='player'?'rear':side==='enemy'?'front':undefined;
}

// The bright emitter on each 1000 × 1000 original. Project through the
// live SVG to include its aspect ratio, hover motion and the arena scale.
export function voltilleryEmitter(hull){
 const view=hull?.dataset.voltilleryView;
 if(view!=='front'&&view!=='rear')return null;
 const image=hull.querySelector('.fleet-ship-img[data-loaded="true"]');
 const matrix=image?.getScreenCTM();
 if(!matrix)return null;
 const y=view==='rear'?110:800;
 return {x:500*matrix.a+y*matrix.c+matrix.e,y:500*matrix.b+y*matrix.d+matrix.f};
}
