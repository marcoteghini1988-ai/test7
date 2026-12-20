import {readFile,writeFile} from 'node:fs/promises';
import {basename,join,resolve} from 'node:path';
const root=resolve(process.argv[2]||'.');
if(process.env.ECLISSI_STAGE_ONLY!=='1'||basename(root)!=='dist-staging')throw Error('Solo nel gioco di collaudo.');
const file=join(root,'collaudo/officine/index.html');
let s=await readFile(file,'utf8');
if(s.includes('data-camera-ottica'))throw Error('Camera ottica già installata.');
const one=(before,after)=>{if(s.split(before).length!==2)throw Error('Camera ottica: aggancio non univoco '+before.slice(0,100));s=s.replace(before,()=>after);};
one("    near.append(windowScan);\n   }",`    near.append(windowScan);
   }
   const chamber=document.createElement('div');
   chamber.className='luce-camera-ottica';chamber.setAttribute('aria-hidden','true');
   chamber.append(
    image('luce-caustica.webp','luce-camera-fondo'),
    image('luce-raggi.webp','luce-camera-raggio luce-camera-dx'),
    image('luce-raggi.webp','luce-camera-raggio luce-camera-sx'),
    image('luce-taratura.webp','luce-camera-anello luce-camera-a'),
    image('luce-taratura.webp','luce-camera-anello luce-camera-b')
   );
   near.prepend(chamber);`);
one('</head>',`<style data-camera-ottica>
/* Near optical volume sits above the machine but below each untouched wall
   panel/hardware layer. Use the same projected rail dimensions as those panels.
   Both the frame aperture and its contents are clipped to the inner chamber. */
#inside .bay-cell[data-element=luce] .luce-camera-ottica{
 position:absolute;display:none;pointer-events:none;z-index:18;
 left:50%;top:calc(var(--crown) + var(--span) * .09);
 width:calc(var(--half) * 1.73);height:calc(var(--span) * .77);
 transform:translateX(-50%);overflow:hidden;
 clip-path:ellipse(50% 49% at 50% 50%);
 mask-image:radial-gradient(ellipse 52% 50% at center,#000 58%,#000b 82%,transparent 100%);
}
#inside .bay-cell[data-element=luce][data-parete-chiusa=true][data-taratura-luce][aria-hidden=false] .luce-camera-ottica{
 display:block;
}
#inside .luce-camera-ottica img{
 position:absolute;display:block;object-fit:fill;pointer-events:none;mix-blend-mode:screen;
}
#inside .luce-camera-ottica .luce-camera-fondo{
 width:91%;height:64%;top:24%;left:4.5%;
 filter:brightness(1.33) saturate(.91);
 animation:camera-luce-rifrazione 3.2s ease-in-out infinite;
}
#inside .luce-camera-ottica .luce-camera-raggio{
 width:75%;height:67%;top:7%;
 filter:brightness(1.48) saturate(.9);
 animation:camera-luce-convergenza 3.2s ease-in-out infinite;
}
#inside .luce-camera-ottica .luce-camera-dx{left:31%;--camera-lato:-1;--camera-scan:10%}
#inside .luce-camera-ottica .luce-camera-sx{left:-6%;--camera-lato:1;--camera-scan:-10%;animation-delay:-.39s}
#inside .luce-camera-ottica .luce-camera-anello{
 width:87%;height:39%;left:6.5%;top:15%;
 filter:brightness(1.73) drop-shadow(0 0 4px #f4c985c0);
}
#inside .luce-camera-ottica .luce-camera-a{animation:camera-luce-onda 3.2s ease-in-out infinite}
#inside .luce-camera-ottica .luce-camera-b{
 filter:hue-rotate(7deg) brightness(1.5) drop-shadow(0 0 3px #fff0c568);
 animation:camera-luce-onda 3.2s ease-in-out -1.6s infinite reverse;
}
@keyframes camera-luce-rifrazione{
 0%,100%{opacity:.52;transform:translateY(-8%) scale(.91)}
 40%{opacity:.9;transform:translateY(13%) scale(1.035)}
 68%{opacity:.7;transform:translateY(6%) scale(.99)}
}
@keyframes camera-luce-convergenza{
 0%,100%{opacity:.27;transform:translateX(var(--camera-scan)) scaleX(var(--camera-lato))}
 39%,53%{opacity:.95;transform:translateX(0) scaleX(var(--camera-lato))}
}
@keyframes camera-luce-onda{
 0%{opacity:0;transform:translateY(-70%) scaleX(.70)}
 21%{opacity:.96;transform:translateY(-22%) scaleX(.94)}
 73%{opacity:.98;transform:translateY(102%) scaleX(1)}
 100%{opacity:0;transform:translateY(154%) scaleX(.8)}
}
@media (prefers-reduced-motion:reduce){
 #inside .luce-camera-ottica img{animation:none!important}
 #inside .luce-camera-ottica .luce-camera-fondo{opacity:.78}
 #inside .luce-camera-ottica .luce-camera-raggio{transform:scaleX(var(--camera-lato));opacity:.84}
 #inside .luce-camera-ottica .luce-camera-a{transform:translateY(-3%);opacity:.97}
 #inside .luce-camera-ottica .luce-camera-b{transform:translateY(80%);opacity:.71}
}
</style></head>`);
await writeFile(file,s);
