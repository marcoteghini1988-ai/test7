import {bay,fresh,view,act} from './state.js';
const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const hosted=params.get('incorporata')==='1'&&window.parent!==window;
const key='eclissi.officina.fulmine.collaudo.v1';
let s=fresh();try{const x=JSON.parse(localStorage.getItem(key));if(x&&bay[x.last]&&x.support&&x.mother&&Number.isFinite(x.balance))s=x}catch{}
const save=()=>{try{localStorage.setItem(key,JSON.stringify(s))}catch{}};
let current=s.last,inside=false,expanded=false,lastRender='',chosen={support:0,mother:0},noteTimer,resetUntil=0,origin,swipedAt=0;
function note(v){clearTimeout(noteTimer);$('notice').textContent=v;noteTimer=setTimeout(()=>$('notice').textContent='',2500)}
$('reset').onclick=()=>{if(Date.now()<resetUntil){s=fresh();current='support';chosen={support:0,mother:0};save();resetUntil=0;$('reset').textContent='Prova azzerata';return}resetUntil=Date.now()+3600;$('reset').textContent='Conferma azzeramento';setTimeout(()=>{$('reset').textContent='Azzera la prova'},3800)};
function place(k){if(!bay[k]||!inside||current===k)return;current=k;s.last=k;expanded=false;save();$('notice').textContent='';draw(true)}
function enter(){inside=true;expanded=false;$('town').hidden=true;$('inside').hidden=false;draw(true)}
function leave(){if(hosted){window.parent.postMessage({type:'officina-fulmine:exit'},location.origin);return}inside=false;$('inside').hidden=true;$('town').hidden=false;$('notice').textContent='';$('enter').focus({preventScroll:true})}
$('enter').onclick=$('building').onclick=enter;$('exit').onclick=leave;
$('supportTab').onclick=()=>place('support');$('motherTab').onclick=()=>place('mother');
for(const k of Object.keys(bay))$(k+'Machine').onclick=()=>{if(k!==current||Date.now()-swipedAt<220)return;expanded=!expanded;draw(true)};
function button(label,action){
 const el=document.createElement('button');el.className='jade-key';el.textContent=label;
 el.onclick=()=>{if(action==='leave'){leave();return}const m=act(s,current,action,Date.now(),chosen[current]);if(m){save();expanded=action!=='collect'&&action!=='remove';draw(true);note(m)}};
 return el;
}
function draw(force=false){
 if(!inside)return;const now=Date.now(),cfg=bay[current],b=s[current],p=view(s,current,now),sig=current+':'+p+':'+expanded;
 if(force||lastRender!==sig){lastRender=sig;
 $('track').style.setProperty('--position',current==='support'?'0%':'-100%');
 $('supportTab').hidden=current==='support';$('motherTab').hidden=current==='mother';
 $('bayLabel').textContent='Officina Fulmine · '+cfg.title;$('balance').textContent=s.balance+' crediti di prova';
 for(const k of Object.keys(bay)){
  const state=view(s,k,now),cell=$(k+'Cell'),m=$(k+'Machine'),empty=state==='empty';
  cell.setAttribute('aria-hidden',String(k!==current));cell.inert=k!==current;m.tabIndex=k===current?0:-1;m.dataset.empty=String(empty);m.dataset.wide=String(k==='mother'&&!empty);m.dataset.cellWorking=String(state==='working');m.setAttribute('aria-expanded',String(k===current&&expanded));
  m.setAttribute('aria-label',empty?'Usa la postazione '+bay[k].title:bay[k].name+' sulla piattaforma');m.querySelector('span').hidden=!empty;m.querySelector('img').hidden=empty;
 }
 $('name').textContent=p==='empty'?'Postazione libera':cfg.name;
 const c=$('controls');c.replaceChildren();$('progress').hidden=p!=='working';$('description').textContent='';
 if(p==='empty'&&expanded){$('description').textContent='Scegli la macchina da lasciare.';c.append(button('Posiziona '+cfg.name,'deposit'))}
 if(p==='docked'&&expanded){
  const sel=document.createElement('select');sel.setAttribute('aria-label','Scegli il lavoro');
  cfg.jobs.forEach((j,i)=>{const a=document.createElement('option');a.value=i;a.textContent=j.label;sel.append(a)});sel.value=chosen[current];
  const go=button('Avvia','start');const update=()=>{const j=cfg.jobs[chosen[current]];$('description').textContent=j.cost+' crediti · '+j.seconds+' s di prova'+(s.balance<j.cost?' · crediti insufficienti':'');go.disabled=s.balance<j.cost};sel.onchange=()=>{chosen[current]=Number(sel.value);update()};update();c.append(sel,go,button('Riprendi','remove'));
 }
 if(p==='working'&&expanded)c.append(button('Esci e torna dopo','leave'));
 if(p==='ready'){$('description').textContent='Pronta per il ritiro';if(expanded)c.append(button('Ritira '+cfg.name,'collect'))}
 }
 if(p==='working'){const j=cfg.jobs[b.job],ms=Math.max(0,b.due-now);$('description').textContent=j.label+' · '+Math.ceil(ms/1000)+' s';$('progress').value=1-ms/(j.seconds*1000)}
}
const stage=$('stage');
stage.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0||e.target.closest('.bay-arrow'))return;origin={id:e.pointerId,x:e.clientX,y:e.clientY};});
stage.addEventListener('pointermove',e=>{if(!origin||origin.id!==e.pointerId)return;const dx=e.clientX-origin.x,dy=e.clientY-origin.y;if(Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy)*1.2)stage.setPointerCapture(e.pointerId)});
stage.addEventListener('pointerup',e=>{if(!origin||origin.id!==e.pointerId)return;const dx=e.clientX-origin.x,dy=e.clientY-origin.y;origin=null;if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy)*1.2){swipedAt=Date.now();place(dx<0?'mother':'support')}});
stage.addEventListener('pointercancel',()=>origin=null);stage.addEventListener('dragstart',e=>e.preventDefault());
addEventListener('keydown',e=>{if(!inside||e.target instanceof HTMLSelectElement)return;if(e.key==='ArrowRight')place('mother');if(e.key==='ArrowLeft')place('support');if(e.key==='Escape')leave()});
if(hosted||params.get('prova')==='1')enter();
setInterval(draw,200);document.addEventListener('visibilitychange',()=>draw(true));
