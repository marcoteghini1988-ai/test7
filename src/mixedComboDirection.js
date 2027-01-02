// Calibrated against the actual authored transparent flight images.
// Angles are in image coordinates, clockwise from right. Head is the leading
// visible point in normalized texture coordinates; symmetric fields stay upright.
const deg=x=>x*Math.PI/180;
const asset=(degrees,headX=.5,headY=.5,worldAligned=false)=>Object.freeze({nativeHeading:deg(degrees),headX,headY,worldAligned});
export const MIXED_FLIGHT_CALIBRATION=Object.freeze({
 'acqua-01':asset(0,.92,.52), 'acqua-05':asset(0,.88,.53), 'acqua-09':asset(0,.89,.34),
 'fulmine-arc':asset(72,.64,.91),
 'fuoco-02':asset(90,.52,.87), 'fuoco-07':asset(-66,.80,.14),'fuoco-08':asset(180,.10,.53),
 'ghiaccio-06':asset(-45,.94,.06),'ghiaccio-08':asset(-17,.91,.14),
 'gravita-05':asset(0,.5,.5,true),'gravita-06':asset(0,.5,.5,true),
 'luce-09':asset(36,.94,.86),
 'metallo-02':asset(0,.88,.46),'metallo-07':asset(0,.92,.50),
 'ombra-04':asset(164,.14,.67),
 'terra-02':asset(39,.89,.83),'terra-04':asset(-37,.96,.08),'terra-05':asset(-48,.79,.13),
 'vento-03':asset(-45,.94,.07),'vento-06':asset(180,.08,.53),'vento-09':asset(0,.86,.51)
});
export const isNewMixedCombo=row=>row?.group==='miste'&&row.index>=4&&row.index<=12;
export function mixedDirectedRoute(p,to){
 const dx=to.x-p.x,dy=to.y-p.y,d=Math.hypot(dx,dy),ux=d>.001?dx/d:0,uy=d>.001?dy/d:0;
 // Start from the side of the projected machine facing the *actual* recipient;
 // friendly shield moves backwards if necessary, preparation is lateral.
 const edge=Math.min((p.width||100)*.29,d*.35);
 return {from:{x:p.x+ux*edge,y:p.y+uy*edge},to,heading:Math.atan2(dy,dx),ux,uy};
}
export function mixedFlightTransform(visual,heading){
 const a=MIXED_FLIGHT_CALIBRATION[visual];if(!a)return null;
 return {...a,rotation:a.worldAligned?0:heading-a.nativeHeading};
}
