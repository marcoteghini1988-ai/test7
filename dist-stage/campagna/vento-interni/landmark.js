(()=>{
'use strict';
if(window.__eclissiStageStorage!==true)return;
const title='Belvedere delle Arpe Eolie',media=new URL('./arte/',document.currentScript.src),root=document.querySelector('#app'),key='eclissi.collaudo.vento.belvedere.v1',reduce=matchMedia('(prefers-reduced-motion: reduce)');
const guardian=[{name:'Ilyra',role:'Custode della Brezza',line:'Ascolta il suono della prima arpa. Le correnti non obbediscono a chi le vuole dominare, ma a chi sa comprenderle.'},{name:'Teren',role:'Custode delle Raffiche',line:'Ho imparato a custodire le arpe quando il valico è stato isolato. Se superi la mia prova, anche il secondo suono tornerà libero.'},{name:'Maevra',role:'Custode del Maestrale',line:'Le tre arpe risuonano insieme solo per chi ha saputo domare il vento. Affrontami: ciò che cerchi attende il suo ultimo accordo.'}];
const el=(tag,cls='',str='')=>{let e=document.createElement(tag);e.className=cls;e.textContent=str;return e};
const art=(name,cls='')=>Object.assign(el('img',cls),{src:new URL(name+'.webp',media).href,alt:'',decoding:'async',draggable:false});
const button=(cls,label,text='')=>{let b=el('button',cls,text);b.type='button';b.setAttribute('aria-label',label);return b};
const icon='<svg viewBox="0 0 32 32" width="29" height="29" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 11 6 19v10h7v-7h5v7h7V19l-10-8Zm-11 9 11-11 12 11M13 4H3m4-3L3 4l4 4"/></svg>';
let openNow=false;
function open({onClose,onUpdate}={}){
 if(openNow||!root)return false;openNow=true;
 let wins=[];try{wins=JSON.parse(localStorage.getItem(key))||[]}catch{};wins=[...new Set(wins)].filter(i=>Number.isInteger(i)&&i>=0&&i<3);
 let busy=false,dialogue=false,held=false,timer,observer,ctx,dead=false;
 const d=el('dialog','wind-landmark');d.id='belvedere-arpe-eolie';d.setAttribute('aria-label',title);
 const world=el('div','wl-world'),base=art('belvedere','wl-bg'),actors=[],harps=[],aria=el('p','wl-status');aria.setAttribute('role','status');
 const prize=button('wl-altar','Raccogli Gemma Vento e indizio');prize.append(art('gemma','wl-gem'),art('indizio','wl-note'));
 const top=el('header','wl-top'),exit=button('cgc-exit eclissi-room-return eclissi-room-return-corner','Torna al villaggio');exit.innerHTML=icon;top.append(exit,el('h2','',title));
 const speech=el('section','fa-speech wl-vignetta'),portrait=art('ritratto-1','fa-speech-portrait wl-portrait'),copy=el('div','fa-speech-copy'),speaker=el('h3'),role=el('small'),line=el('p','fa-quote'),actions=el('div','wl-actions'),challenge=button('jade-key','Sfida il custode senza duello nel collaudo','Sfida'),dismiss=button('jade-key','Chiudi dialogo','Chiudi');
 actions.append(challenge,dismiss);copy.append(speaker,role,line,actions);speech.append(portrait,copy);
 const loot=el('section','wl-prize wl-r7-reward'),lootArt=el('div','wl-loot-art');lootArt.append(art('gemma'),art('indizio'));const claim=button('jade-key','Raccogli Gemma Vento e indizio','Raccogli'),finish=button('jade-key','Chiudi ricompensa','Chiudi');loot.append(lootArt,el('h3','','Gemma Vento'),el('p','','Un nuovo frammento di indizio accompagna la gemma.'),claim,finish);
 function play(type){if(document.hidden||localStorage.getItem('eclissi_muted_sfx')==='true')return;try{ctx??=new AudioContext();void ctx.resume().catch(()=>{});const t=ctx.currentTime;for(const [i,h] of (type==='gem'?[440,550,660]:[330,440,550]).entries()){const o=ctx.createOscillator(),g=ctx.createGain(),a=t+i*.1;o.type='sine';o.frequency.value=h;g.gain.setValueAtTime(.0001,a);g.gain.linearRampToValueAtTime(.045,a+.06);g.gain.exponentialRampToValueAtTime(.0001,a+1.1);o.connect(g).connect(ctx.destination);o.start(a);o.stop(a+1.1)}}catch{}}
 let active=-1;
 function paint(){d.dataset.vinti=String(wins.length);d.dataset.busy=String(busy);speech.hidden=!dialogue;loot.hidden=!held;const collected=window.EclissiAnelloCripta?.read().fragments.vento===true;
 harps.forEach((h,i)=>{h.disabled=busy||dialogue||held||i!==wins.length;h.hidden=wins.includes(i);h.dataset.active=String(i===wins.length)});actors.forEach((a,i)=>a.hidden=active!==i||held);prize.hidden=wins.length!==3||held||collected;claim.hidden=collected;aria.textContent=wins.length===3?(collected?'Gemma e indizio raccolti.':'Le tre arpe risuonano: raccogli la gemma.'):dialogue?'':busy?'Il custode percorre il belvedere.':'Tocca l’arpa che risuona.';}
 function talk(i){if(i!==wins.length||busy||dialogue||held)return;active=i;busy=true;paint();play('harp');actors[i].classList.remove('leave');actors[i].classList.add('appear');timer=setTimeout(()=>{if(dead)return;busy=false;actors[i].classList.remove('appear');dialogue=true;const g=guardian[i];speaker.textContent=g.name;role.textContent=g.role;line.textContent=g.line;portrait.src=new URL('ritratto-'+(i+1)+'.webp',media);paint();challenge.focus()},reduce.matches?20:2400)}
 guardian.forEach((g,i)=>{const h=button('wl-harp','Tocca arpa '+(i+1));h.dataset.i=i;h.onclick=()=>talk(i);harps.push(h);const a=el('div','wl-actor wl-r7-walk');a.dataset.i=i;a.setAttribute('aria-hidden','true');a.append(art('custode-'+(i+1),'wl-body'));const walking=el('div','wl-cycle');for(let f=0;f<4;f++){const step=art('custode-'+(i+1)+'-walk-'+(f+1),'wl-step');step.dataset.f=f;step.decoding='sync';step.loading='eager';walking.append(step);}a.append(walking);actors.push(a)});
 challenge.onclick=()=>{if(!dialogue||active!==wins.length)return;dialogue=false;busy=true;const i=active;actors[i].classList.remove('appear');actors[i].classList.add('leave');play('harp');timer=setTimeout(()=>{if(dead)return;wins.push(i);localStorage.setItem(key,JSON.stringify(wins));actors[i].classList.remove('leave');active=-1;busy=false;paint();onUpdate?.()},reduce.matches?20:2400);paint()};
 dismiss.onclick=()=>{if(!dialogue||busy||active<0)return;const i=active;dialogue=false;busy=true;actors[i].classList.remove('appear');actors[i].classList.add('leave');paint();timer=setTimeout(()=>{if(dead)return;actors[i].classList.remove('leave');active=-1;busy=false;paint()},reduce.matches?20:2400)};prize.onclick=()=>{if(wins.length!==3||busy)return;held=true;paint();claim.focus()};
 claim.onclick=()=>{if(!held||wins.length!==3)return;if(window.EclissiAnelloCripta?.collect('vento')){play('gem');onUpdate?.()}paint();finish.focus()};finish.onclick=()=>{held=false;paint()};
 world.append(base,...harps,...actors,prize);d.append(world,top,aria,speech,loot);d.dataset.cittaUniforme='';exit.dataset.cittaRoomBack='';top.querySelector('h2').dataset.cittaRoomTitle='';document.body.append(d);
 try{const hdr=parent.document.querySelector('.pull-home-hud .helios-thread'),f=frameElement;if(hdr&&f){const update=()=>d.style.setProperty('--citta-interior-hud',Math.max(0,hdr.getBoundingClientRect().bottom-f.getBoundingClientRect().top)+'px');observer=new ResizeObserver(update);observer.observe(hdr);observer.observe(f);update()}}catch{}
 function close(){if(busy)return;dead=true;clearTimeout(timer);observer?.disconnect();if(ctx)void ctx.close().catch(()=>{});d.close();d.remove();openNow=false;onClose?.()}
 exit.onclick=close;d.oncancel=e=>{e.preventDefault();if(held){held=false;paint()}else if(dialogue)dismiss.click();else close()};d.showModal();paint();exit.focus({preventScroll:true});return true
}
window.VentoLandmark=Object.freeze({open});
})();
