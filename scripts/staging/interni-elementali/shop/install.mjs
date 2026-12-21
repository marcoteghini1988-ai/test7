import {copyFile,mkdir,readFile,readdir,writeFile} from 'node:fs/promises';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const here=dirname(fileURLToPath(import.meta.url));
function once(input,from,to) {
 if(input.split(from).length!==2)throw new Error('Aggancio Mercati non univoco: '+from);
 return input.replace(from,to);
}
export function planIngress(input,cities){
 const known=JSON.stringify(cities);
 const installed=/const panoramaMercatoLocale=window\.__eclissiStageStorage===true&&\[[^\r\n]*?\]\.includes\(city\)/.exec(input)?.[0];
 if(installed)return once(input,installed,'const panoramaMercatoLocale=window.__eclissiStageStorage===true&&'+known+'.includes(city)');
 return once(input,'  frame.campaignMarket=Object.freeze({city,snapshot:',`  const panoramaMercatoLocale=window.__eclissiStageStorage===true&&${known}.includes(city)
   ? new URL('./locali/'+city+'.webp',scriptUrl).href
   : null;
  frame.campaignMarket=Object.freeze({city,...(panoramaMercatoLocale?{panoramaMercatoLocale}:{}),snapshot:`);
}
export function planBundle(input){
 if(input.includes('.panoramaMercatoLocale'))return input;
 const bridge=/\b([\w$]+)=\([^;]{0,80}?\)\s*==null\?void 0:[\w$]+\.campaignMarket/.exec(input)?.[1];
 const offer=/panorama:[\w$]+\+"campagna\/mercati\/panorami\/"\+[\w$]+\+"\.webp"/.exec(input)?.[0];
 if(!bridge||!offer)throw Error('Impossibile identificare il bundle mercato senza ambiguità.');
 return once(input,offer,'panorama:'+bridge+'.panoramaMercatoLocale||('+offer.slice('panorama:'.length)+')');
}
export async function install(root,local=join(here,'locali')){
 const markets=join(root,'campagna','mercati'),assets=join(root,'assets');
 const common=join(root,'campagna','ui-comune','comune.css');
 const [engine,keys,css]=await Promise.all([readFile(join(markets,'ingresso.js'),'utf8'),readdir(assets),readFile(common,'utf8')]);
 const spacing=`
/* local-markets: reserve the official room-title and exit row above the product ledger. */
[data-citta-market][data-citta-uniforme] .market-room>.ledger{top:calc(var(--citta-interior-hud,0px) + 60px)!important}
[data-citta-market] .market-room>header{inset:auto 0 max(3vh,calc(env(safe-area-inset-bottom,0px) + 10px));display:block;min-height:0;margin:0;padding:0;border:0;background:none;box-shadow:none;text-align:center;pointer-events:none;color:#f8e5c4;font:500 12px/1.35 system-ui}
[data-citta-market] .market-room>header b,[data-citta-market] .market-room:has(.ledger)>header{display:none}
[data-citta-market] .market-room .station-caption small{visibility:hidden}
[data-citta-market]:has(.market-world>img[src$="/mercati/locali/metallo.webp"]) .market-room .market-world [data-stall=packs]{top:40.7%}
[data-citta-market]:has(.market-world>img[src$="/mercati/locali/ghiaccio.webp"]) .market-room .market-world [data-stall=packs]{top:37.2%;height:19.2%}
[data-citta-market]:has(.market-world>img[src$="/mercati/locali/ghiaccio.webp"]) .market-room .market-world [data-stall=decks],
[data-citta-market]:has(.market-world>img[src$="/mercati/locali/ghiaccio.webp"]) .market-room .market-world [data-stall=singles],
[data-citta-market]:has(.market-world>img[src$="/mercati/locali/ghiaccio.webp"]) .market-room .market-world [data-stall=swap]{top:41.5%}
 /* local-markets-end */
`;
 const names=(await readdir(local)).filter(x=>/^(acqua|fuoco|ombra|metallo|ghiaccio|vento|terra|gravita)\.webp$/.test(x)).sort();
 if(!names.length)throw Error('Nessuna illustrazione locale da installare.');
 const bundles=keys.filter(k=>/^TerritoryMarketScreen-[-\w]+\.js$/.test(k));if(bundles.length!==1)throw Error('Bundle Mercato unico non trovato.');
 const p=join(assets,bundles[0]);
 const [eng,newBundle]=[planIngress(engine,names.map(x=>x.slice(0,-5))),planBundle(await readFile(p,'utf8'))];
 await mkdir(join(markets,'locali'),{recursive:true});
 await Promise.all(names.map(n=>copyFile(join(local,n),join(markets,'locali',n))));
 await Promise.all([writeFile(join(markets,'ingresso.js'),eng),writeFile(p,newBundle),writeFile(common,css.replace(/\n\/\* local-markets:[^]*?\/\* local-markets-end \*\/\n/g,'').replace(/\n\/\* local-markets:[^\n]+\n\[data-citta-market\][^\n]+\n/g,'')+spacing)]);
 return names;
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 if(!process.argv[2])throw Error('Uso: node install.mjs <dist-stage>');
 console.log('Panorami mercato:',await install(resolve(process.argv[2])));
}
