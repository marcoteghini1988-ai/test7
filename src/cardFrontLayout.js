// Shared 2:3 vector template. All text anchors are centres except the category label.
export const CARD_VIEWBOX='0 0 650 975';
export const ICON_SLOTS=Object.freeze({
 category:{x:57.5,y:47.5,size:55},element:{x:589,y:47,size:48}
});
// x, y, maximum width, normal font size, miniature font size (0 hides a secondary line)
const slots={
 category:[98,48,436,21,36],title:[325,106,592,30,39],
 primary:[325,777,560,42,91],
 unit:[325,864,560,0,60],
 effect:[325,825,584,26,0],exception:[325,855,584,26,0],
 cost:[248,896,135,21,0],duration:[402,896,135,21,0],rarity:[325,943,526,29,47]
};
// Extended effect text keeps the same hand layout and illustration.
const extendedSlots={
 ...slots,primary:[325,669,560,42,91],
 effect:[325,717,600,25,0],exception:[325,749,600,25,0],
 extra:[325,787,600,25,0],bonus:[325,819,604,25,0],remain:[325,851,600,25,0]
};
// Keep the action and all five detail rows fixed, regardless of translation length.
const fixedSlots={
 category:[98,48,436,21,36],title:[325,106,592,31,39],
 context:[325,640,590,23,0],primary:[325,686,586,41,88],
 effect:[325,727,596,26,0],exception:[325,759,596,26,0],
 extra:[325,791,596,26,0],bonus:[325,823,596,26,0],remain:[325,855,596,26,0],
 unit:[325,795,570,0,59],cost:[248,896,135,21,0],duration:[402,896,135,21,0],
 rarity:[325,943,526,29,47]
};
export function cardFrontLayout(fields,mini=false){
 const content={
  category:fields.category,title:fields.name.toUpperCase(),primary:mini&&fields.miniPrimary||fields.primary,context:fields.context,unit:fields.unit,
  effect:fields.lines?.[0],exception:fields.lines?.[1],cost:fields.cost,
  extra:fields.lines?.[2],bonus:fields.lines?.[3],remain:fields.lines?.[4],
  duration:fields.duration,rarity:fields.rarity
 };
 const layout=!mini&&fields.lines?.length===5?extendedSlots:slots;
 return Object.entries(fields.combo?{...fixedSlots,cost:[202,896,280,21,0],duration:[452,896,130,21,0]}:fields.fixed?fixedSlots:!mini&&fields.context?{...layout,context:[325,721,584,26,0]}:layout).flatMap(([slot,[x,y,width,normal,small]])=>{
  const size=mini?small:normal,value=content[slot];
  return size&&value?[{slot,x,y,width,size,value,anchor:slot==='category'?'start':'middle'}]:[];
 });
}
