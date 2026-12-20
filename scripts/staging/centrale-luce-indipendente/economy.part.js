  // Dedicated Luce plant, provisional trial parameters copied from the approved Voltèra template.
  // Both balances remain in the native Luce ledger; only the timing/track fields are new.
  const isLuce=label==='Luce';
  const luceCap=[100,200,300,400],luceEnergy=[8,14,22,32],luceWork=[30,45,60];
  const luceCosts={crediti:[35,75,125],energia:[25,50,90]};
  const luceLevels=(s,id)=>id==='crediti'?s.level:s.luceEnergyLevel;
  const luceDue=(s,id)=>s.luceJobs[id];
  const luceLimit=(level)=>luceCap[Math.max(0,level-1)];
  const ratesFor=s=>{
   if(!isLuce)return LEVELS[s.level];
   return {creditCapacity:s.level?luceLimit(s.level):LEVELS[0].creditCapacity,
    capacity:s.level?luceLimit(s.luceEnergyLevel??s.level):0,
    creditsPerMinute:s.level?luceLimit(s.level)/5760:0,
    energyPerMinute:s.level?luceEnergy[(s.luceEnergyLevel??s.level)-1]/60:0,
    nextUpgrade:s.level?luceCosts.crediti[s.level-1]??null:null};
  };
  function settleLuce(s,current){
   // Import the current shared level as both unlocked levels, preserve the
   // exact saved quantities, and grandfather balances above new tank caps.
   const energyLevel=s.luceEnergyLevel??s.level;
   const jobs=s.luceJobs??{crediti:null,energia:null};
   const end=Math.round(current*1000), start=Math.round(s.last*1000);
   function track(id,level,qty){
    let due=jobs[id],from=start;
    if(!level)return {level,qty,due:null};
    const add=(a,b,l)=>{
     const cap=luceLimit(l);
     if(qty>=cap||b<=a)return;
     if(id==='crediti')qty=accruingCredits(qty,cap,b-a);
     else qty=Math.min(cap,(Math.round(qty*3600000)+(b-a)*luceEnergy[l-1])/3600000);
    };
    if(Number.isFinite(due)&&due<=end&&level<4){
     add(from,due,level);from=Math.max(from,due);level++;due=null;
    }
    add(from,end,level);
    return {level,qty,due};
   }
   const c=track('crediti',s.level,s.credits),e=track('energia',energyLevel,s.energy);
   return {...s,level:c.level,luceEnergyLevel:e.level,luceJobs:{crediti:c.due,energia:e.due},
    credits:c.qty,energy:e.qty,last:current};
  }
  function luceDeposit(s,id){
   const level=luceLevels(s,id), due=luceDue(s,id);
   const capacity=id==='crediti'?ratesFor(s).creditCapacity:ratesFor(s).capacity;
   const balance=Math.floor(id==='crediti'?s.credits:s.energy);
   const remaining=due?Math.max(0,due-Math.round(s.last*1000)):0;
   return {level,capacity,balance,rate:!level?0:id==='crediti'?capacity/96:luceEnergy[level-1],
    nextCost:level?luceCosts[id][level-1]??null:null,nextMinutes:level?luceWork[level-1]??null:null,remaining,finishAt:due};
  }
  function luceQuote(id,s=read()){
   if(!isLuce||!Object.hasOwn(luceCosts,id))return result(false,'invalid');
   const d=luceDeposit(s,id);
   if(!s.level)return result(false,'inactive');
   if(d.remaining)return result(false,'running');
   if(d.nextCost===null)return result(false,'max');
   const credits=Math.min(d.nextCost,Math.floor(s.credits)),missing=d.nextCost-credits;
   return {ok:true,id,from:d.level,cost:d.nextCost,credits,missing,prisms:Math.ceil(missing/2),revision:s.revision,minutes:d.nextMinutes};
  }
  function luceStart(id,accepted){
   const s=read(),q=luceQuote(id,s);
   if(!q.ok)return q;
   if(!accepted||!['id','from','cost','credits','missing','prisms','revision'].every(k=>accepted[k]===q[k]))
    return {...q,ok:false,reason:'quote'};
   // Prismi illimitati in this isolated trial, the same native policy used
   // by generic city/Market. Normal or elemental credits are never invented.
   const next={...s,luceJobs:{...s.luceJobs,[id]:Math.round(s.last*1000)+q.minutes*60000},
    credits:s.credits-q.credits,revision:s.revision+1};
   return write(next)?q:result(false,'storage');
  }
  const lucePlant=isLuce?Object.freeze({
   quote:luceQuote,start:luceStart,
   snapshot(){const s=read();return {active:!!s.level,credits:Math.floor(s.credits),
    deposits:{crediti:luceDeposit(s,'crediti'),energia:luceDeposit(s,'energia')}};}
  }):undefined;
