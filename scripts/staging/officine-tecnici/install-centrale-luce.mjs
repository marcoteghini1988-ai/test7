import {readFile,writeFile} from 'node:fs/promises';
import {basename,join,resolve} from 'node:path';
const root=resolve(process.argv[2]||'.');
if(process.env.ECLISSI_STAGE_ONLY!=='1'||basename(root)!=='dist-staging')throw Error('Solo nel gioco di collaudo.');
const dir=join(root,'campagna/centrali/luce');
const js=join(dir,'luce.js'),css=join(dir,'luce.css');
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Centrale Luce: aggancio non univoco '+a);return s.replace(a,b);};
let code=await readFile(js,'utf8');
code=one(code,"  operator.append(el('span','luce-tecnico'));",`  operator.append(el('span','luce-tecnico luce-tecnico-corpo'),
   el('span','luce-tecnico luce-tecnico-testa'),el('span','luce-tecnico luce-tecnico-mano'));`);
code=one(code,"querySelector('.pull-home-hud');","querySelector('.pull-home-hud .helios-thread');");
const original=await readFile(css,'utf8');
if(original.includes('luce-tecnico-corpo'))throw Error('Animazioni Centrale già installate.');
await Promise.all([writeFile(js,code),writeFile(css,original+`
/* Same location as the other entrances: native Back and the current deposit
   title share the strip immediately below the transparent player HUD. */
.luce-plant .cgc-heading{top:max(calc(var(--luce-hud-bottom) + 7px),env(safe-area-inset-top));min-height:46px;display:grid;align-content:center}
:root body .luce-plant button.cgc-exit.eclissi-room-return.eclissi-room-return-corner:not([hidden]){
 top:max(calc(var(--luce-hud-bottom) + 7px),env(safe-area-inset-top))!important
}
/* Registered crops of the approved portraits. Cart, feet and cast shadow stay
   planted. Workers check the gauge then return their eyes to the hand tool. */
.luce-plant [data-view=crediti] .luce-tecnico{
 --head-notch: polygon(0 0,34% 0,34% 12.5%,35.6% 14.7%,40% 17.1%,46% 17.1%,54% 17.1%,54% 0,100% 0,100% 100%,0 100%);
 --head-cut: polygon(34% 0,54% 0,54% 17.1%,46% 17.1%,40% 17.1%,35.6% 14.7%,34% 12.5%);
 --head-origin: 40% 15%; --sweep: 4.2deg;
 --hand-cut: polygon(31% 35%,37% 35%,46% 38%,51.8% 38%,55.8% 39%,56.5% 42.8%,55.5% 45.7%,50% 46.3%,44% 43.6%,39% 42%,34.4% 40%);
 --hand-origin: 34% 38%; --hand-travel: -1.7deg;
}
.luce-plant [data-view=energia] .luce-tecnico{
 --head-notch: polygon(0 0,44.5% 0,44.5% 12%,46% 15.4%,48% 17.6%,54.6% 18.5%,61.3% 18.5%,61.3% 0,100% 0,100% 100%,0 100%);
 --head-cut: polygon(44.5% 0,61.3% 0,61.3% 18.5%,54.6% 18.5%,48% 17.6%,46% 15.4%,44.5% 12%);
 --head-origin: 50.5% 17%; --sweep: 5.2deg;
 --hand-cut: polygon(44.3% 34.7%,45.4% 32.7%,49% 31.7%,49.6% 28.7%,53.8% 27.1%,56.7% 29%,56.4% 31.8%,52.3% 34.2%,49.4% 35.5%,46.8% 36.3%);
 --hand-origin: 44.8% 34.7%; --hand-travel: -5deg;
}
.luce-plant .luce-tecnico-corpo{clip-path:var(--head-notch)}
.luce-plant .luce-tecnico-testa{clip-path:var(--head-cut);transform-origin:var(--head-origin)}
.luce-plant .luce-tecnico-mano{clip-path:var(--hand-cut);transform-origin:var(--hand-origin)}
.luce-plant [data-attiva] .luce-tecnico-testa{animation:luce-legge-misura 7.3s ease-in-out infinite}
.luce-plant [data-attiva] .luce-tecnico-mano{animation:luce-controlla-strumento 7.3s ease-in-out infinite}
@keyframes luce-legge-misura{
 0%,12%,63%,100%{transform:none}
 35%,46%{transform:rotate(var(--sweep)) translateX(-.2%)}
 81%,83%{transform:rotate(-2.2deg)}
}
@keyframes luce-controlla-strumento{
 0%,19%,64%,100%{transform:none}
 38%,50%{transform:rotate(var(--hand-travel))}
}
@media(prefers-reduced-motion:reduce){
 .luce-plant [data-attiva] :is(.luce-tecnico-testa,.luce-tecnico-mano){animation:none}
}
`)]); 
