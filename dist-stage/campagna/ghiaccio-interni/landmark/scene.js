(()=>{
'use strict';
if(window.__eclissiStageStorage!==true)return;
const media=new URL('./',document.currentScript.src),reduced=matchMedia('(prefers-reduced-motion: reduce)'),KEY='eclissi.collaudo.ghiaccio.belvedere.v1';
const rooms=[
 {name:'Ilyra',role:'Ottica della cupola',line:'Da quando l’Idra Criogenica ha preso Nefelarca, la brina ha sigillato ogni passaggio. Dimostrami che puoi proteggere ciò che custodiamo.'},
 {name:'Boreas',role:'Meccanico del belvedere',line:'Ho bloccato l’ultimo ingranaggio per difendere il segreto dell’osservatorio. Se mi superi, libererò il passaggio verso la cupola.'},
 {name:'Veyra',role:'Astronoma custode',line:'La lente ha conservato una traccia celata dal gelo. Supera la mia ultima prova: ti consegnerò la gemma e il suo indizio.'}
];
const n=(tag,cls='',str='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=str;return e};
const url=name=>new URL('arte/'+name+'.webp',media).href;
const art=(name,cls='')=>Object.assign(n('img',cls),{src:url(name),alt:'',decoding:'async',draggable:false});
const button=(cls,label,text='')=>{const e=n('button',cls,text);e.type='button';e.setAttribute('aria-label',label);return e;};
const read=()=>{try{return Math.max(0,Math.min(3,Number(localStorage.getItem(KEY))||0))}catch{return 0}};
const persist=v=>localStorage.setItem(KEY,String(v));
const warm=[];if(new URLSearchParams(location.search).get('c')==='ghiaccio')for(const name of ['sala-1','sala-2','sala-3','custode-1','custode-2','custode-3','ritratto-1','ritratto-2','ritratto-3','anta','gemma']){const i=new Image();i.src=url(name);warm.push(i);void i.decode().catch(()=>{});}
let opened=false;
function open({onClose}={}){
 if(opened)return false;opened=true;
 let cleared=read(),i=Math.min(cleared,2),moving=false,talking=false,held=false,dead=false,tm,ctx,resize;
 const d=n('dialog','ice-belvedere');d.id='belvedere-del-prisma';d.setAttribute('aria-label','Belvedere del Prisma');
 const world=n('div','ib-world'),plate=n('div','ib-plate'),background=art('sala-'+(i+1),'ib-bg'),gate=n('div','ib-gate'),left=art('anta','ib-leaf left'),right=art('anta','ib-leaf right');gate.append(left,right);
 const actor=button('ib-actor','Parla al custode'),fig=art('custode-'+(i+1),'ib-person');actor.append(fig);
 const passage=button('ib-passage','Entra nella sala successiva');
 const gem=button('ib-gem','Raccogli Gemma Ghiaccio e indizio');gem.append(art('gemma','ib-fragment'));
 plate.append(background,gate,actor,passage,gem);world.append(plate);
 const top=n('header','ib-top'),exit=button('cgc-exit eclissi-room-return eclissi-room-return-corner','Torna al villaggio');exit.innerHTML='<svg viewBox="0 0 32 32" width="29" height="29" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 11 6 19v10h7v-7h4v7h7V19l-9-8Zm-11 9 11-11 12 11M13 4H3m4-3L3 4l4 4"/></svg>';top.append(exit,n('h2','','Belvedere del Prisma'));
 const caption=n('p','ib-caption');caption.role='status';
 const speech=n('section','fa-speech ib-dialogue'),portrait=art('ritratto-'+(i+1),'fa-speech-portrait ib-portrait'),copy=n('div','fa-speech-copy ib-copy'),name=n('h3'),role=n('small'),quote=n('p','fa-quote'),actions=n('div','ib-actions'),challenge=button('jade-key ib-action','Continua senza duello nella prova','Continua'),dismiss=button('jade-key ib-action','Chiudi','Chiudi');actions.append(challenge,dismiss);copy.append(name,role,quote,actions);speech.append(portrait,copy);
 const prize=n('section','ib-prize'),img=art('gemma','ib-receipt-gem'),label=n('h3','','Gemma Ghiaccio e indizio'),clue=n('p','','Un frammento enigmatico accompagna la gemma. L’indizio dell’anello sarà definito con gli altri nove.'),claim=button('jade-key ib-action','Raccogli','Raccogli'),finish=button('jade-key ib-action','Chiudi premio','Chiudi'),receipt=n('p','ib-receipt');prize.append(img,label,clue,claim,finish,receipt);
 d.append(world,top,caption,speech,prize);document.body.append(d);
 function sound(kind){try{if(localStorage.getItem('eclissi_muted_sfx')==='true'||document.hidden)return;ctx??=new AudioContext();void ctx.resume().catch(()=>{});const t=ctx.currentTime,osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='triangle';osc.frequency.setValueAtTime(kind==='gem'?490:80,t);osc.frequency.exponentialRampToValueAtTime(kind==='gem'?880:38,t+.68);gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(.055,t+.14);gain.gain.exponentialRampToValueAtTime(.001,t+.78);osc.connect(gain).connect(ctx.destination);osc.start(t);osc.stop(t+.8)}catch{}}
 function render(){
 const done=cleared>i,g=rooms[i],collected=window.EclissiAnelloCripta?.read().fragments.ghiaccio===true;
 d.dataset.room=String(i+1);d.dataset.action=moving?'moving':done?'cleared':'closed';
 background.src=url('sala-'+(i+1));fig.src=url('custode-'+(i+1));
 gate.hidden=i===2;actor.hidden=done||talking||moving;actor.setAttribute('aria-label','Parla con '+g.name);
 passage.hidden=!done||moving||i===2;gem.hidden=i!==2||!done||moving||held;
 speech.hidden=!talking;prize.hidden=!held;claim.hidden=collected;receipt.textContent=collected?'Gemma e indizio raccolti.':'';
 caption.hidden=talking||held||moving;caption.textContent=done?(i===2?'Tocca la gemma':'Entra nella sala successiva'):'Tocca il custode';
 }
 actor.onclick=()=>{if(moving||cleared>i)return;talking=true;const g=rooms[i];name.textContent=g.name;role.textContent=g.role;quote.textContent=g.line;portrait.src=url('ritratto-'+(i+1));render();challenge.focus({preventScroll:true})};
 dismiss.onclick=()=>{talking=false;render();actor.focus({preventScroll:true})};
 challenge.onclick=()=>{if(!talking||moving||cleared!==i)return;talking=false;moving=true;render();sound('gate');tm=setTimeout(()=>{if(dead)return;cleared=i+1;persist(cleared);moving=false;render();(i===2?gem:passage).focus({preventScroll:true})},reduced.matches?50:1850)};
 passage.onclick=async()=>{if(moving||cleared<=i||i>=2)return;moving=true;const next=i+1,imgs=[art('sala-'+(next+1)),art('custode-'+(next+1))];try{await Promise.all(imgs.map(x=>x.decode()))}catch{}if(dead)return;i=next;moving=false;render();actor.focus({preventScroll:true})};
 gem.onclick=()=>{if(i===2&&cleared===3&&!moving){held=true;render();(claim.hidden?finish:claim).focus({preventScroll:true})}};
 claim.onclick=()=>{if(!held||cleared!==3)return;if(window.EclissiAnelloCripta?.collect('ghiaccio')?.first)sound('gem');render();finish.focus({preventScroll:true})};
 finish.onclick=()=>{held=false;render();gem.focus({preventScroll:true})};
 function close(){if(dead)return;dead=true;opened=false;clearTimeout(tm);resize?.disconnect();if(ctx)void ctx.close().catch(()=>{});d.close();d.remove();onClose?.()}
 exit.onclick=close;d.oncancel=e=>{e.preventDefault();if(held)finish.click();else if(talking)dismiss.click();else close()};
 try{const h=window.parent.document.querySelector('.pull-home-hud .helios-thread'),f=frameElement;if(h&&f){const update=()=>d.style.setProperty('--ib-hud',Math.max(0,h.getBoundingClientRect().bottom-f.getBoundingClientRect().top)+'px');resize=new ResizeObserver(update);resize.observe(h);resize.observe(f);update()}}catch{}
 d.showModal();render();exit.focus({preventScroll:true});return true;
}
window.GhiaccioLandmark=Object.freeze({open});
})();
