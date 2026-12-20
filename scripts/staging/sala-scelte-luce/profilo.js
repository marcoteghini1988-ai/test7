  // Optional profile path, independent of the cooperative chests and key.
  const profileKey='eclissi.collaudo.luce.scelte.profilo.v1';
  const profiles={
   attacco:{name:'Attacco',detail:'Prendi l’iniziativa e costringi l’avversario a reagire.'},
   difesa:{name:'Difesa',detail:'Leggi la minaccia e prepari una risposta prima che arrivi il colpo.'},
   strategia:{name:'Strategia',detail:'Prepari risorse e combinazioni per far pesare le prossime mosse.'},
  };
  const prompts=[
   ['Il duello è appena iniziato. Che cosa prepari?',[
    ['attacco','Metto pressione con il primo Robot Attack.'],['difesa','Tengo pronta una risposta al primo colpo.'],['strategia','Preparo una combinazione per il prossimo turno.']]],
   ['L’avversario ti lascia un turno tranquillo. Come lo usi?',[
    ['strategia','Sistemo la mano e le risorse.'],['attacco','Attacco prima che possa organizzarsi.'],['difesa','Proteggo la mia macchina più esposta.']]],
   ['Manca poco alla fine. Su cosa fai affidamento?',[
    ['difesa','Su una buona contromossa.'],['strategia','Sul piano che ho preparato nei turni precedenti.'],['attacco','Su un ultimo attacco decisivo.']]],
  ];
  const shelf=profileBoxes.map((bounds,i)=>{
   const id=Object.keys(profiles)[i],btn=pos(button('',()=>{const result=readProfile();if(result)showResult(result);else showIntro();},'fd-display'),bounds);
   btn.dataset.tipo=id;
   btn.setAttribute('aria-label','Teca '+profiles[id].name);
   world.append(btn);return btn;
  });
  const quiz=button('Parla con la custode',showIntro,'fd-action fd-profile-start');
  footer.prepend(quiz);
  const keeper=pos(button('',showIntro,'fd-custode-hit'),keeperBox);
  keeper.setAttribute('aria-label','Parla alla custode seduta');world.append(keeper);

  let profilePending=false;
  function readProfile(){
   try{const id=localStorage.getItem(profileKey);return Object.hasOwn(profiles,id)?id:null;}
   catch{return null;}
  }
  function markProfile(id){
   if(id){el.dataset.profilo=id;el.dataset.lucePremio='profilo-'+id;}
   else{delete el.dataset.profilo;delete el.dataset.lucePremio;}
   for(const b of shelf)b.dataset.lit=String(b.dataset.tipo===id);
  }
  function showIntro(){
   if(closing||mode!=='owner')return;
   const result=readProfile();if(result){showResult(result);return;}
   showPanel('profile','La custode dei riflessi','Tre domande, nessuna risposta giusta. Una delle teche si illuminerà in base a come scegli di giocare.');
   const go=button('Inizia il test',()=>question(0,{attacco:0,difesa:0,strategia:0}));
   panel.append(go);closePanel('Torna nella stanza',quiz);go.focus();
  }
  function question(i,scores){
   if(i===prompts.length){
    const high=Math.max(...Object.values(scores));
    const tied=Object.keys(scores).filter(id=>scores[id]===high);
    if(tied.length===1){pick(tied[0]);return;}
    showPanel('profile','Quale scelta ti rappresenta di più?','Hai espresso più di un modo di giocare. Scegli quello che useresti nel prossimo duello.');
    for(const id of tied)panel.append(button(profiles[id].name,()=>pick(id)));
    closePanel('Torna nella stanza',quiz);panel.querySelector('button').focus();return;
   }
   const [q,options]=prompts[i];
   showPanel('profile','Domanda '+(i+1)+' di '+prompts.length,q);
   for(const [id,label] of options)panel.append(button(label,()=>question(i+1,{...scores,[id]:scores[id]+1}),'fd-action fd-answer'));
   closePanel('Interrompi il test',quiz);panel.querySelector('button').focus();
  }
  function pick(id){
   try{localStorage.setItem(profileKey,id);}
   catch{toast('Impossibile salvare il profilo. Riprova.');return;}
   showResult(id);
  }
  function showResult(id){
   const profile=profiles[id];
   if(!profile||closing)return;
   markProfile(id);ding('incastro');
   showPanel('profile','Profilo · '+profile.name,profile.detail+' Si è accesa la teca che ti corrisponde.');
   const claimId='profilo-'+id;
   const obtain=button('Apri la teca',async()=>{
    if(profilePending||closing)return;
    const ledger=window.frameElement?.luceRoomPrizes;
    if(!ledger?.claim){toast('Il premio si ritira entrando dalla mappa del gioco.');return;}
    profilePending=true;obtain.disabled=true;
    try{
     const reward=await ledger.claim(claimId);if(closing)return;
     const card=reward?.received?.cards?.[0];
     if(!reward?.ok||!card){toast('Premio non disponibile. Riprova.');return;}
     showPanel('profile-card',reward.already?'Carta già ricevuta':'Carta della teca',card.name+(card.rarity?' · '+card.rarity:''));
     if(card.path){const art=node('img','fd-card-art');art.alt=card.name;art.src=card.path;panel.append(art);}
     closePanel('Torna nella stanza',quiz).focus();
    }catch{if(!closing)toast('Premio non disponibile. Riprova.');}
    finally{profilePending=false;obtain.disabled=false;}
   });
   panel.append(obtain);closePanel('Torna nella stanza',quiz);obtain.focus();
  }
  markProfile(readProfile());
