import {readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
const one=(s,a,b)=>{
 if(s.split(a).length!==2)throw new Error('Basi mercati: aggancio non univoco: '+a.slice(0,100));
 return s.replace(a,b);
};
export function patchShop(s){
 if(s.includes('function TerritoryDeckSleeve('))return s;
 s=one(s,'function Foil({rarity,mixed,label,market}){',`function TerritoryDeckSleeve({market,id,eager}){
 const themed=market&&market.city!=='fulmine'&&market.glyph;
 return <span className="deck-spine" data-territory-sleeve={themed?market.element:undefined}>
  <Face id={id} eager={eager}/>
  {themed&&<svg className="territory-deck-mark" viewBox="0 0 64 64" aria-hidden="true"><path d={market.glyph}/></svg>}
 </span>;
}
function Foil({rarity,mixed,label,market}){`);
 s=one(s,'display.map(d=><span className="deck-spine" key={d.id}><Face id={d.cards[0]} eager/></span>)','display.map(d=><TerritoryDeckSleeve key={d.id} market={market} id={d.cards[0]} eager/>)');
 return one(s,'<span className="deck-spine"><Face id={d.cards[0]}/></span>','<TerritoryDeckSleeve market={market} id={d.cards[0]}/>');
}
export function patchCSS(s){
 if(s.includes('.territory-deck-mark'))return s;
 return s+`\n/* Same Home deck sleeve; only the approved local-element stamp and rim differ. */
.market-room .deck-spine[data-territory-sleeve]{position:relative;box-shadow:2px 1px #392518,4px 2px var(--market-rim,#d9b588),6px 3px #342318,7px 4px var(--market-spark,#edcc90),9px 6px 4px #140c08}
.market-room .territory-deck-mark{position:absolute;height:19%;width:28%;bottom:3%;right:3%;padding:1px;color:var(--market-spark,#c9f3ff);fill:currentColor;filter:drop-shadow(0 1px 2px #111);pointer-events:none}
`;
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 if(process.env.STAGE_NATIVE_UNLOCKS!=='1')throw Error('Solo sorgente di collaudo.');
 const d=join(resolve(process.argv[2]||'.'),'src','overhaul');
 const inputs=[['ShopTrialRoom.jsx',patchShop],['TerritoryMarketScreen.css',patchCSS]];
 const values=await Promise.all(inputs.map(async([n,f])=>[join(d,n),f(await readFile(join(d,n),'utf8'))]));
 await Promise.all(values.map(([p,s])=>writeFile(p,s)));
}
