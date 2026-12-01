import texts from './fleetNext/windCardTexts.json' with {type:'json'};
import fontMetrics from './fleetNext/cardTextFontMetrics.json' with {type:'json'};

export const WIND_APPROVED_CARD_IDS=Object.freeze(Object.keys(texts));
const colors={comune:['#e5edf1','#a9b9c4','#d0dce2'],rara:['#fff0d6','#d38c5b','#f3c393'],
 epica:['#ffffff','#8799a9','#e4edf4'],leggendaria:['#ffffff','#74dafa','#d99ff3']};
const xml=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export const windCardWords=(id,locale='en')=>texts[id]?.[locale==='it'?'it':'en']||null;

// Positions are the original Wind review layout on the approved HD frame.
// Both locales are rendered over the same byte-identical, text-free art.
export function windCardFields(id,locale='en'){
 const t=windCardWords(id,locale);if(!t)return null;
 const values=[
  [1536,415,t.titleSize||106,t.title[0],''],[1536,504,t.titleSize||106,t.title[1],''],
  [1536,2925,92,t.category,''],[1536,4250,92,t.rarity,''],
  [1060,3202,85,t.elementLabel,'minor'],[1160,3355,104,t.element,'strong'],
  [2024,3202,88,t.durationLabel,'minor'],[2010,3355,128,t.duration,'number'],
  [1042,3547,83,t.damageLabel,'minor'],[1130,3700,155,t.damage,'number'],
  [2056,3547,78,t.defenseLabel,'minor'],[2056,3700,120,t.defense,'strong'],
  [1115,3933,111,t.target,'strong'],[2056,3933,108,t.shot,'strong']
 ];
 const widths=[1710,1710,800,800,900,900,900,1000,900,1010,1000,1000,990,1000];
 return values.map(([x,y,size,text,weight],i)=>{
  const spacing=weight==='minor'?4:1,stroke=weight==='number'?12:weight==='strong'?9:7;
  const advance=[...text].reduce((n,c)=>n+(fontMetrics.advances[c]??fontMetrics.advances.M),0)/fontMetrics.unitsPerEm;
  const fitted=Math.min(size,(widths[i]-stroke*2-spacing*Math.max(0,text.length-1))/advance);
  return {x,y,size:Number(fitted.toFixed(3)),text,weight,maxWidth:widths[i]};
 });
}
export function windCardSvgContents(id,locale='en',unique='wind'){
 const fields=windCardFields(id,locale);if(!fields)return '';
 const rarity={COMMON:'comune',RARE:'rara',EPIC:'epica',LEGENDARY:'leggendaria'}[texts[id].en.rarity];
 const color=colors[rarity],prefix='card-text-'+unique.replace(/[^a-zA-Z0-9_-]/g,''),gradient=prefix+'-material',shadow=prefix+'-shadow';
 const prism=rarity==='leggendaria',stops=prism?'<stop stop-color="#ffffff"/><stop offset=".2" stop-color="#80e5ff"/><stop offset=".46" stop-color="#ffffff"/><stop offset=".78" stop-color="#e5b4fa"/><stop offset="1" stop-color="#ffffff"/>':
  `<stop stop-color="${color[0]}"/><stop offset=".52" stop-color="${color[1]}"/><stop offset="1" stop-color="${color[2]}"/>`;
 return `<defs><linearGradient id="${gradient}" x1="0" y1="0" x2=".35" y2="1">${stops}</linearGradient><filter id="${shadow}"><feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#070e17" flood-opacity=".85"/></filter></defs>`+
  `<g filter="url(#${shadow})" font-family="Eclissi Vettore, sans-serif" font-weight="600" text-anchor="middle" dominant-baseline="middle" fill="url(#${gradient})" stroke="#121a23" stroke-width="7" paint-order="stroke fill" letter-spacing="1px">`+
  fields.map(f=>`<text x="${f.x}" y="${f.y}" font-size="${f.size}"${f.weight==='minor'?' letter-spacing="4px"':''}${f.weight==='strong'?' stroke-width="9"':''}${f.weight==='number'?' stroke-width="12"':''}>${xml(f.text)}</text>`).join('')+
  `<path d="M655 3482H2417M660 3817H2412" fill="none" stroke="${color[2]}" stroke-width="5" opacity=".57"/></g>`;
}
