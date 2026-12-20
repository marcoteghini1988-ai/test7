import {readFile,writeFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';

const root=resolve(process.argv[2]||'.');
if(process.env.ECLISSI_STAGE_ONLY!=='1'||basename(root)!=='dist-staging')throw Error('Arena Luce: solo collaudo.');
const room=join(root,'campagna','arena-luce','room.js');
const style=join(root,'campagna','arena-luce','room.css');
const territory=join(root,'campagna','territorio.js');
const one=(s,a,b)=>{
 if(s.split(a).length!==2)throw Error('Arena Luce: ancoraggio inatteso: '+a.slice(0,100));
 return s.replace(a,()=>b);
};

let s=await readFile(room,'utf8');
if(s.includes('fa-luce-steps'))throw Error('Arena Luce: interfaccia già installata.');
s=one(s," const commands=create('div','fa-commands');commands.append(infoBtn,action);\n roster.append(opponent,detail,status,commands);el.append(roster);",` const steps=create('div','fa-luce-steps');steps.setAttribute('aria-hidden','true');
 const jewels=plans.slice(1).map(()=>{const mark=create('i','','◇');steps.append(mark);return mark;});
 const commands=create('div','fa-commands');commands.append(action);
 roster.append(steps,opponent,detail,status,commands);el.append(roster);
 const swipeHint=create('span','fa-luce-swipe','Scorri a sinistra o a destra');swipeHint.setAttribute('aria-hidden','true');swipeHint.hidden=true;el.append(swipeHint);`);
s=one(s,"create('p','','Puoi sfidare Soreno dopo gli incontri richiesti. Non c’è un ordine obbligatorio.'),","create('p','','Puoi sfidare Vamor dopo gli incontri richiesti. Non c’è un ordine obbligatorio.'),");
s=one(s,"  roster.hidden=talking||(intro&&!!figures&&can&&!figuresError);", "  roster.hidden=intro;swipeHint.hidden=!rotating;steps.hidden=!rotating;\n  jewels.forEach((j,i)=>{j.textContent=i===selected-1?'◆':'◇';j.dataset.lit=String(i===selected-1);});");
s=one(s,"const actionLabel=canTry?(p.id==='boss'?'Prova il boss':'Prova la sfida'):p.action;", "const actionLabel=rotating?'Entra':p.action;");
s=one(s,"  opponent.textContent=f==='rovina'?'Arena da ricostruire':p.name;","  opponent.textContent=f==='rovina'?'Arena da ricostruire':rotating?'Sfida '+p.tier.toLowerCase():p.name;");
s=one(s,"  if(!mock&&s.elementArena&&p.id!=='boss'&&f==='aperta')detail.textContent=p.note+' · Vittoria: +'+({1:15,5:30,9:45}[p.id])+' Crediti Luce, entro la capienza del deposito.';", "  if(rotating)detail.textContent='Vittoria: +'+({1:15,5:30,9:45}[p.id])+' Crediti Luce';");
s=one(s,"  if(intro){\n   modelStatus.hidden=talking||(!figuresError&&!!figures)||!roster.hidden;", "  if(rotating)status.textContent=notice||s.arenaNotice||'';\n  status.hidden=rotating&&!status.textContent;\n  if(intro){");
s=one(s," infoBtn.onclick=()=>showInfo(true);rulesClose.onclick=()=>showInfo(false);exit.onclick=close;", " rulesClose.onclick=()=>showInfo(false);exit.onclick=close;");
s=one(s,"crossCity:r.crossCity,available:[1,5,9].filter(o.available),elementArena:true", "crossCity:r.crossCity,available:[1,5,9].filter(o.available),elementArena:true,arenaNotice:r.arenaNotice");
s=one(s,"  duelSent=true;if(typeof onSorenoDuel==='function')onSorenoDuel();else challenge('boss');line=-1;refresh();", "  duelSent=true;close();if(typeof onSorenoDuel==='function')onSorenoDuel();else challenge('boss');");
await writeFile(room,s);

let c=await readFile(style,'utf8');
c=one(c,'.arena-luce-native .fa-action{display:none!important}','');
c=one(c,'.arena-luce-native[data-fase=aperta] .fa-rostrum{pointer-events:none}','');
c+=`
/* Same affordances as the confirmed Home arena. Use Fulmine's three-phase controller and Luce's art. */
.arena-luce-native[data-fase=aperta] .fa-panorama::after{background:linear-gradient(180deg,#131e2160,transparent 28% 60%,#14232c74 77%,#101d27f5 100%);background-size:auto}
.arena-luce-native .fa-luce-swipe{position:absolute;z-index:2;pointer-events:none;top:calc(var(--arena-hud-clear,env(safe-area-inset-top,0px)) + 57px);left:50%;transform:translateX(-50%);white-space:nowrap;color:#fff4db;font:700 clamp(.76rem,3.8vw,1.02rem)/1.2 system-ui,sans-serif;text-shadow:0 2px 6px #101f26}
.arena-luce-native .fa-luce-swipe::after{content:'';display:block;width:52px;height:2px;margin:6px auto 0;background:#f8df9c;box-shadow:0 1px 5px #0e222a}
.arena-luce-native .fa-luce-steps{display:flex;justify-content:center;gap:.45rem;margin:0 0 .45rem;font:600 .85rem/1 Georgia,serif;color:#f7d67c}
.arena-luce-native .fa-luce-steps i{font-style:normal}
.arena-luce-native .fa-luce-steps [data-lit=true]{color:#aef7e4;text-shadow:0 0 7px #43ebef,0 1px 3px #142b30}
.arena-luce-native[data-fase=aperta] .fa-rostrum{background:none;border-radius:0;width:min(93%,32rem);bottom:max(.9rem,env(safe-area-inset-bottom));padding:0 .4rem;pointer-events:none}
.arena-luce-native[data-fase=aperta] .fa-name{font:500 clamp(1.25rem,5.6vw,1.75rem)/1.12 system-ui,sans-serif;color:#fff4dc;margin:0 0 .22rem}
.arena-luce-native[data-fase=aperta] .fa-detail{font-family:system-ui,sans-serif;color:#c1edea}
.arena-luce-native[data-fase=aperta] .fa-commands{margin-top:.55rem;pointer-events:auto}
.arena-luce-native[data-fase=aperta] button.fa-action{width:min(66vw,16rem);font-size:clamp(.88rem,3.6vw,1.02rem);border:2px solid #e6c27b;background:linear-gradient(180deg,#1e6569,#093b45);box-shadow:0 3px 0 #755733,0 5px 9px #0a161c;color:#fff0c8}
.arena-luce-native[data-fase=aperta] button.fa-action:not(:disabled):active{transform:translateY(2px);box-shadow:0 1px 0 #755733}
.arena-luce-native[data-fase=aperta] .fa-door-name{display:none}
`;
await writeFile(style,c);
let t=await readFile(territory,'utf8');
t=one(t,"wonCount:wins.size,crossCity:!!ponte?.active}),","wonCount:wins.size,crossCity:!!ponte?.active,arenaNotice}),");
await writeFile(territory,t);
