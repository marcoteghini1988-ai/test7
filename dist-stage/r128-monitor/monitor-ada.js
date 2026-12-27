(()=>{'use strict';
if(window.parent!==window||window.__eclissiStageStorage!==true||window.__eclissiR128Ada)return;
window.__eclissiR128Ada=true;
const base='/test7/collaudo-gioco/r128-monitor/', key='eclissi.collaudo.home-guide.monitor-ada.v1';
const words={
it:['Ada · Addetta al monitor','Parla con Ada','Da questo monitor puoi consultare le classifiche mondiali delle modalità PvP che hai sbloccato.','Le classifiche saranno disponibili quando sarà collegato il servizio online.','Ho capito'],
en:['Ada · Monitor attendant','Talk to Ada','On this monitor you can consult the world rankings for the PvP modes you have unlocked.','Rankings will be available when the online service is connected.','Got it'],
de:['Ada · Monitorbetreuerin','Mit Ada sprechen','Auf diesem Monitor kannst du die Weltranglisten der freigeschalteten PvP-Modi einsehen.','Die Ranglisten werden verfügbar, sobald der Onlinedienst verbunden ist.','Verstanden'],
es:['Ada · Encargada del monitor','Hablar con Ada','En este monitor puedes consultar las clasificaciones mundiales de los modos JcJ que has desbloqueado.','Las clasificaciones estarán disponibles cuando se conecte el servicio en línea.','Entendido'],
fr:['Ada · Responsable du moniteur','Parler à Ada','Ce moniteur te permet de consulter les classements mondiaux des modes JcJ que tu as débloqués.','Les classements seront disponibles lorsque le service en ligne sera connecté.','Compris'],
zh:['艾达 · 显示器管理员','与艾达交谈','你可以在此显示器查看已解锁的 PvP 模式的世界排行榜。','联网服务接通后，排行榜将可用。','明白了']
};
let seen=false;try{seen=localStorage.getItem(key)==='1'}catch{}let arrivalPlayed=seen;
const actor=document.createElement('button');actor.type='button';actor.className='r128-monitor-ada';actor.hidden=true;actor.setAttribute('aria-label',words.it[1]);
const portrait=new Image;portrait.src=base+'ada-parla.webp';portrait.alt='';portrait.draggable=false;
const watching=new Image;watching.src=base+'ada-osserva.webp';watching.alt='';watching.draggable=false;
actor.append(portrait,watching);document.body.append(actor);let modal=null,timer=0,current=words.it,last='';
function pose(){actor.dataset.pose=modal?'talk':seen?'watch':'talk';actor.dataset.unread=String(!seen&&!modal)}
pose();
function close(mark=true){if(!modal)return;modal.remove();modal=null;if(mark){seen=true;try{localStorage.setItem(key,'1')}catch{}}pose();if(!actor.hidden)actor.focus({preventScroll:true})}
function open(){if(modal||actor.hidden)return;modal=document.createElement('div');modal.className='r128-monitor-ada-guide';modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-labelledby','r128-ada-title');
const panel=document.createElement('section'),art=new Image,title=document.createElement('h2'),copy=document.createElement('div'),line=document.createElement('p'),note=document.createElement('small'),done=document.createElement('button');
art.src=portrait.src;art.alt='Ada';title.id='r128-ada-title';title.textContent=current[0];line.textContent=current[2];note.textContent=current[3];done.type='button';done.className='jade-key';done.textContent=current[4];done.addEventListener('click',()=>close(true));copy.append(title,line,note,done);panel.append(art,copy);modal.append(panel);modal.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close(true)}else if(e.key==='Tab'){e.preventDefault();done.focus({preventScroll:true})}});document.body.append(modal);pose();done.focus({preventScroll:true})}
actor.addEventListener('click',open);
function hide(){actor.hidden=true;last='';if(modal)close(false)}
function locate(){const home=document.querySelector('.approved-village-home[data-r128-monitor-home="true"]:not([hidden])');
if(!home||Number(home.dataset.r128MonitorLevel)<3||document.querySelector('.pull-grip[aria-expanded=true],.pull-sheet[data-open=true]'))return hide();
current=words[home.dataset.r128MonitorLang]||words.it;actor.setAttribute('aria-label',current[1]);
let plot=null,native=false,x0=0,y0=0,sx=1,sy=1;
const fb=home.querySelector('.r112-fallback:not([inert])');if(fb)plot=fb.querySelector('button[data-edificio-home="challenges"]');
else {const frame=home.querySelector('iframe.approved-village-city:not([inert])');if(!frame)return hide();try{const doc=frame.contentDocument;plot=doc?.querySelector('main:not(.interior) button[data-edificio-home="challenges"]');if(!plot||!plot.style.left||!plot.style.top)return hide();const fr=frame.getBoundingClientRect();sx=fr.width/(frame.clientWidth||1);sy=fr.height/(frame.clientHeight||1);x0=fr.left;y0=fr.top;native=true}catch{return hide()}}
if(!plot||plot.closest('[hidden],[inert]')||plot.hidden||!plot.getClientRects().length)return hide();
const b=plot.getBoundingClientRect(),bw=b.width*sx,bh=b.height*sy;if(bw<35||bh<25)return hide();
const left=x0+b.left*sx,bottom=y0+b.bottom*sy;
const imageH=Math.max(58,Math.min(82,bh*.96)),h=imageH,w=Math.max(42,imageH*.62);
const x=left-Math.max(w*.65,bw*.17),y=bottom+bh*(native?.42:.12);
if(x-w/2<0||y>innerHeight-8)return hide();
const signature=[x,y,w,h,imageH,native].map(v=>typeof v==='number'?Math.round(v*10)/10:v).join();
if(signature!==last){last=signature;Object.assign(actor.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});actor.style.setProperty('--ada-image-height',imageH+'px');actor.dataset.anchor=native?'native':'fallback'}
actor.hidden=false;
if(!arrivalPlayed&&!seen){arrivalPlayed=true;actor.dataset.arriving='true';setTimeout(()=>{delete actor.dataset.arriving},1850)}
}
const schedule=()=>{if(!timer)timer=requestAnimationFrame(()=>{timer=0;locate()})};
new MutationObserver(records=>{if(records.some(r=>r.target!==actor&&!actor.contains(r.target)&&(!modal||r.target!==modal&&!modal.contains(r.target))))schedule()}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','inert','hidden','data-r128-monitor-home','data-r128-monitor-level','data-r128-monitor-lang','aria-expanded']});
window.addEventListener('resize',schedule);setInterval(schedule,350);schedule();
})();
