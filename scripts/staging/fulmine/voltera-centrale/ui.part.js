 const levelsSeen=[null,null];
 const timeLabel=ms=>{
  const seconds=Math.ceil(ms/1000);return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
 };
 const msg={
  inactive:'La Centrale comincia a produrre dopo la ricostruzione.',
  credits:'Non hai abbastanza Crediti Fulmine.',
  prisms:'Non hai abbastanza Prismi.',
  'in-progress':'Il miglioramento è già in corso.',
  storage:'Non è stato possibile salvare. Riprova.',
 };
 function render(){
  const {id,title,description}=rooms[active],snapshot=plant.status(),on=snapshot.active;
  el.dataset.deposit=id;el.dataset.produzione=on?'attiva':'ferma';heading.textContent=title;
  panes.forEach(({pane,props,effects,current,command,quote,speed},i)=>{
   const key=rooms[i].id,deposit=snapshot.deposits[key], level=deposit.level, opened=i===active;
   pane.inert=!opened;pane.setAttribute('aria-hidden',String(!opened));
   pane.dataset.miglioramento=String(level);pane.toggleAttribute('data-in-lavorazione',deposit.remaining>0);
   if(levelsSeen[i]!==null&&level>levelsSeen[i]){
    const token={timer:null,target:level};busy[i]=token;
    if(opened){void audio.upgrade();setStatus(rooms[i].title+': miglioramento completato.');}
    token.timer=setTimeout(()=>{if(!ended&&busy[i]===token){busy[i]=null;render();}},reduced?90:1130);
   }
   levelsSeen[i]=level;
   pane.toggleAttribute('data-caricamento',busy[i]?.target===level);
   props.forEach((img,j)=>{
    img.toggleAttribute('data-attiva',on&&level>=j);
    img.toggleAttribute('data-inserzione',busy[i]?.target===j&&level===j);
   });
   effects.forEach(({feed,cell,surge},j)=>{
    feed.toggleAttribute('data-attiva',on&&level>=j);cell.toggleAttribute('data-attiva',on&&level>=j);
    surge.toggleAttribute('data-innesto',busy[i]?.target===j&&level===j);
   });
   const unit=i===0?'Crediti Fulmine':'Energia Fulmine';
   current.textContent=on?unit+' '+deposit.balance+'/'+deposit.capacity+' · +'+deposit.rate+'/ora':'Centrale non ancora ripristinata';
   const working=deposit.remaining>0,finished=level>=3;
   quote.textContent=!on?'Produzione ferma.':working?'Miglioramento '+(level+1)+' di 3 · '+timeLabel(deposit.remaining):finished?'Deposito al massimo':'Miglioramento '+(level+1)+' di 3 · '+deposit.nextCost+' Crediti Fulmine · '+deposit.nextMinutes+' min';
   command.hidden=!on||working||finished;
   speed.hidden=!on||!working;
   command.textContent='Migliora il deposito';
   speed.textContent='Accelera · '+deposit.prisms+(deposit.prisms===1?' Prisma':' Prismi');
   command.setAttribute('aria-disabled',String(snapshot.credits<deposit.nextCost));
   command.setAttribute('aria-label','Migliora '+rooms[i].title.toLowerCase()+' per '+deposit.nextCost+' Crediti Fulmine');
   speed.setAttribute('aria-label',speed.textContent);
   arrows[i].hidden=opened;
  });
  return description;
 }
 function selectRoom(i,focus){
  if(i===active||i<0||i>1||ended)return;
  clearTimeout(transition);el.dataset.transizione=i>active?'destra':'sinistra';active=i;
  setStatus(rooms[i].title+'. '+render());
  transition=setTimeout(()=>delete el.dataset.transizione,reduced?0:340);
  if(focus){
   const {command,speed}=panes[i];(command.hidden?(speed.hidden?exit:speed):command).focus({preventScroll:true});
  }
 }
 panes.forEach(({command,speed,issue},i)=>{
  let messageTimer;
  const action=(operation)=>()=>{
   if(ended||i!==active||performance.now()<mutedClickUntil)return;
   const result=plant[operation](rooms[i].id);
   clearTimeout(messageTimer);
   issue.textContent=result.ok?'':(msg[result.reason]??'Azione non disponibile.');
   if(result.ok)setStatus(operation==='start'?'Miglioramento iniziato.':'Miglioramento completato.');
   render();
   if(result.ok)(operation==='start'?speed:exit).focus({preventScroll:true});
   else messageTimer=setTimeout(()=>issue.textContent='',4000);
  };
  command.addEventListener('click',action('start'));speed.addEventListener('click',action('speed'));
 });
