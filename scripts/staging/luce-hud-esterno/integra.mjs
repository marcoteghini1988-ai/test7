import {readFile,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const one=(source,from,to)=>{
 const result=source.match(new RegExp(from.source,from.flags.includes('g')?from.flags:from.flags+'g'));
 if(result?.length!==1)throw Error('HUD Luce: aggancio sorgente non univoco: '+from);
 return source.replace(from,to);
};
export function patchParent(source){
 // Use exactly the existing HomeMapPull transparency and iframe full-frame
 // behavior. The historical name of the private flag is kept for compatibility.
 const update=/setVolteraExterior\(active\s*===\s*'fulmine'\s*&&\s*exterior\)/g;
 source=one(source,update,"setVolteraExterior((active==='fulmine'||active==='luce')&&exterior)");
 const vals=source.match(/volteraExterior\s*&&\s*active\s*===\s*'fulmine'|active\s*===\s*'fulmine'\s*&&\s*volteraExterior/g);
 if(vals?.length!==2)throw Error('HUD Luce: mancano i due agganci React di trasparenza e viewport');
 source=source.replaceAll(/volteraExterior\s*&&\s*active\s*===\s*'fulmine'|active\s*===\s*'fulmine'\s*&&\s*volteraExterior/g,"volteraExterior&&(active==='fulmine'||active==='luce')");
 // Keep the generic locale logic and semantic name, but never let its text replacement destroy the icon.
 source=one(source,/if\(back\s*&&\s*active\s*!==\s*'fulmine'\)/g,"if(back&&active!=='fulmine'&&active!=='luce')");
 return source;
}

export function patchTerritory(js){
 // The transparent HUD makes this iframe taller. Retain the existing
 // panorama in the Fold aspect it covered before filling the screen.
 js=one(js,/const wide=matchMedia\('\(min-aspect-ratio: 9\/10\)'\);/g,"const wide=matchMedia('(min-aspect-ratio: 9/10)'),luceWide=matchMedia('(min-aspect-ratio: 4/5)');");
 js=one(js,/const useWide=wide\.matches&&!!cfg\.wideBackground,/g,"const useWide=(slug==='luce'?luceWide.matches:wide.matches)&&!!cfg.wideBackground,");
 return one(js,/wide\.addEventListener\('change',updateAmbient\);/g,"wide.addEventListener('change',updateAmbient);luceWide.addEventListener('change',()=>{if(slug==='luce')updateAmbient();});");
}

export const skin=`
/* Staging only: Luce town scene uses the official shared player HUD. */
#app[data-citta=luce][data-scena=citta] #hud{
 inset:calc(clamp(58px,16.92vw,84.6px) + max(9px,env(safe-area-inset-top))) 0 auto;
 display:block;padding:0 0 0 max(9px,env(safe-area-inset-left));background:none;pointer-events:none;
}
#app[data-citta=luce][data-scena=citta] #hud :is(.identita,#saldo,#apri-sfidanti),
#app[data-citta=luce][data-scena=citta] #guida{
 display:none!important
}
#app[data-citta=luce][data-scena=citta] #hud .hud-strumenti{display:block}
#app[data-citta=luce][data-scena=citta] #apri-home{
 appearance:none;box-sizing:border-box;display:grid;place-items:center;
 width:44px;height:44px;min-width:44px;min-height:44px;padding:0;margin:0;
 border-radius:50%;border:1px solid #c9a972aa;color:#f2d69f;background:#10212dcc;
 box-shadow:0 2px 6px #0008;filter:none;position:relative;
 pointer-events:auto;touch-action:manipulation;cursor:pointer;font-size:0;
}
#app[data-citta=luce][data-scena=citta] #apri-home:focus-visible{outline:2px solid #fff3c7;outline-offset:3px}
#app[data-citta=luce][data-scena=citta] #apri-home span,#app[data-citta=luce][data-scena=citta] #apri-home>svg:not(.luce-ritorno-ufficiale){display:none}
#app[data-citta=luce][data-scena=citta] #apri-home .luce-ritorno-ufficiale{
 display:block;width:24px;height:24px;pointer-events:none;
}
#apri-home .luce-ritorno-ufficiale[aria-hidden=true]{position:absolute}
#app:not([data-citta=luce][data-scena=citta]) #apri-home .luce-ritorno-ufficiale{display:none}
`;
export function patchHtml(html,fulmine){
 const base=fulmine.match(/<button\b[^>]*\bid="apri-home"[^>]*>\s*(<svg[^>]*>[\s\S]*?<\/svg>)\s*<\/button>/)?.[1];
 if(!base||!base.includes('M15 11 6 19v10'))throw Error('HUD Luce: disegno nativo ritorno Fulmine assente');
 const icon=base.replace('<svg','<svg class="luce-ritorno-ufficiale"');
 const patched=one(html,/<button\b[^>]*\bid="apri-home"[^>]*>[\s\S]*?<\/button>/g,match=>match.replace('</button>',icon+'</button>'));
 return one(patched,/<\/head>/g,'<style>'+skin+'</style></head>');
}
async function main(){
 if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo nel collaudo.');
 const mode=process.argv[2], root=resolve(process.argv[3]||'.');
 if(mode==='source'){
  const file=join(root,'src/overhaul/CampagnaCollaudo.jsx');
  await writeFile(file,patchParent(await readFile(file,'utf8')));
 }else if(mode==='dist'){
  const file=join(root,'campagna/territorio.html'),fulmine=join(root,'fulmine/index.html');
  const js=join(root,'campagna/territorio.js');
  const output=patchHtml(await readFile(file,'utf8'),await readFile(fulmine,'utf8')), cityJs=patchTerritory(await readFile(js,'utf8'));
  await Promise.all([writeFile(file,output),writeFile(js,cityJs)]);
 }else throw Error('Uso: integra.mjs source <checkout> | dist <dist-staging>');
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url)await main();
