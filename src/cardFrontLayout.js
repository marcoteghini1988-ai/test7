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
export function cardFrontLayout(fields,mini=false){
 const content={
  category:fields.category,title:fields.name.toUpperCase(),primary:fields.primary,unit:fields.unit,
  effect:fields.lines?.[0],exception:fields.lines?.[1],cost:fields.cost,
  duration:fields.duration,rarity:fields.rarity
 };
 return Object.entries(slots).flatMap(([slot,[x,y,width,normal,small]])=>{
  const size=mini?small:normal,value=content[slot];
  return size&&value?[{slot,x,y,width,size,value,anchor:slot==='category'?'start':'middle'}]:[];
 });
}
