import {readFile, writeFile, copyFile} from 'node:fs/promises';
import {basename,join} from 'node:path';

const [root]=process.argv.slice(2);
if(!root||!/stag|collaud/i.test(basename(root)))throw Error('La pedana Fulmine è destinata al solo collaudo.');
const room='collaudo/officine';
const page=join(root,room,'index.html');
let src=await readFile(page,'utf8');
if(!src.includes('eclissi.staging.officine-github.collaudo.v1')||!src.includes('mountPhysicalFixture')||src.includes('data-fulmine-service-bay'))throw Error('Attesa la copia completa del collaudo, non il gioco ufficiale.');
const match="  mountPhysicalFixture(cell,m,side,id);";
if(src.split(match).length!==2||!src.includes('</style>'))throw Error('Punto di inserimento della pedana non univoco.');
src=src.replace(match,match+`
  if(id==='fulmine')cell.querySelector('.workshop-room').src=new URL('./fulmine-pedana.webp',location.href);
`);
const cssAt=src.lastIndexOf('</style>');
src=src.slice(0,cssAt)+`
/* Fulmine: pedana portante incassata nel pavimento, non sovrapposta. Coordinate della
   piastra dipinta: x 50%, y 64.5%, estensione 74% × 15%. Tutto scala col vano. */
#inside .bay-track:has(.bay-cell[data-element=fulmine]){width:min(max(100cqw,66.6667cqh),111cqw)}
#inside .bay-cell[data-element=fulmine]{--machine-x:50%;--fixture-y:64.5%}
#inside .bay-cell[data-element=fulmine] .physical-fixture,
#inside .bay-cell[data-element=fulmine] .physical-light,
#inside .bay-cell[data-element=fulmine] .local-model-fx{display:none}
#inside .bay-cell[data-element=fulmine] .bay-hauler{filter:none}
#inside #motherCell[data-element=fulmine]{--service-span:57%;--service-height:26%;--service-foot:61.5%}
#inside #supportCell[data-element=fulmine]{--service-span:34%;--service-height:24%;--service-foot:63%}
#inside .bay-cell[data-element=fulmine][data-dock-mode] .bay-machine[data-empty=false]{
 left:50%;top:var(--service-foot);width:var(--service-span);height:var(--service-height);
 aspect-ratio:auto;transform:translate(-50%,-100%);
}
#inside .bay-cell[data-element=fulmine][data-dock-mode] .bay-machine[data-empty=false] img{
 object-fit:contain;object-position:center bottom;filter:drop-shadow(0 3px 4px #0f182381);
}
#inside .bay-cell[data-element=fulmine] .bay-hauler>.physical-shadow{
 left:50%;top:64.8%;width:32%;height:4.7%;
 background:radial-gradient(ellipse,#151315b5 0%,#1a151370 34%,transparent 73%);
}
#inside #supportCell[data-element=fulmine] .bay-hauler>.physical-shadow{width:24%;height:4%;top:65.3%}
#inside .bay-cell[data-element=fulmine][data-dock-mode] .bay-machine[data-empty=true]{
 left:50%;top:61.2%;
}
#inside .bay-cell[data-element=fulmine][data-energized=true] .bay-machine img{animation:none}
#inside .bay-cell[data-element=fulmine] .fx-fulmine-coerente :is(.power,.active-edge,.floor-rebound){display:none}
`+src.slice(cssAt);
src=src.replace('<html lang="it">','<html lang="it" data-fulmine-service-bay="1">');
if(!src.includes('data-fulmine-service-bay'))throw Error('Firma della versione assente.');
await copyFile(new URL('./fulmine-pedana.webp',import.meta.url),join(root,room,'fulmine-pedana.webp'));
await writeFile(page,src);
