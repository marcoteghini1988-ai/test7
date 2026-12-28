
globalThis.__r137QA={
 prepare(){let ship=ji(),m=ship.cards.find(c=>c.shipId==="N00"&&c.rarita==="Comune");if(!m){ship=SE(ship,"N00","Comune");m=ship.cards.at(-1)}I7({...ship,loadout:[m.instanceId,...ship.loadout.filter(id=>id!==m.instanceId)].slice(0,3)});let inv=Pt(),lvl=Ep(m.shipId,m.rarita);const ids=["balanced","offensive","defensive"].map(style=>pie(style,m.shipId).cards);for(const d of ids)if(!r142DeckReport(d).ok)throw Error("combined QA deck invalid "+JSON.stringify(r142DeckReport(d)));let owned={...inv.owned};for(const d of ids){const counts={};for(const id of d)counts[id]=(counts[id]||0)+1;for(const [id,count] of Object.entries(counts))owned[id]=Math.max(owned[id]||0,count)}inv=va({...inv,owned,village:{...inv.village,tracks:{...inv.village.tracks,arena:{level:4,job:null},deckSlots:{level:3,job:null},hangar:{level:3,job:null}}}});for(let i=0;i<ids.length;i++){const save=Py(inv,i,ids[i]);if(!save.ok)throw Error(save.reason);inv=va(save.inventory)}inv=va(cie(inv,0).inventory);localStorage.setItem(tie,JSON.stringify(ids[0]));window.dispatchEvent(new Event("eclissi-shop-changed"));const auto=mr.flatMap(g=>Yt.map(r=>({mother:g.motherId,rarity:r,exclusive:fq(g.motherId,Ep(g.motherId,r))})));return {decks:ids,legacy:ids[0],auto,active:Di(inv).village.activeDeckSlot}},
 state(){const i=Pt(),d=Di(i);return {active:d.village.activeDeckSlot,deck:d.activeDeck,slots:d.village.savedDecks,legacy:iie(),owned:i.owned,credits:i.credits}},
 inspect(obj){const b=obj?.battle;if(!b)return {error:obj?.error};const a=b.sides.A;return {mode:b.mode,local:b.localArena?.city||null,mother:a.ships[0].id,hand:a.hand,draw:a.deck,discard:a.discard,cards:[...a.hand,...a.deck,...a.discard],enemy:b.sides.B.hand.length+b.sides.B.deck.length}},
 probe(){const d=this.state(),pvp=this.inspect(DWe({mode:"pvp",sectorNumber:1})),local=this.inspect(DWe({mode:"adventure",sectorNumber:1,localArena:{city:"fulmine",opponent:9}})),practice=this.inspect(DWe({mode:"campaign",approvedEncounterId:Zs.fulmine.guardian.bossEncounterId,campaignCityBoss:true,arenaPractice:true})),preboss=this.inspect(DWe({mode:"campaign",approvedEncounterId:Zs.fulmine.encounters[0].approvedId}));return {state:d,pvp,local,practice,preboss}},
 select(slot){const inv=Pt();va(cie(inv,slot).inventory);return this.state()},
 invalid(){const inv=Pt(),s=Di(inv).village.activeDeckSlot;const save=Py(inv,s,[]);if(!save.ok)throw Error(save.reason);va(save.inventory);return this.probe()}
};

globalThis.__r138QA={
  plan:null,history:[],caseName:null,initialPly:null,
  fixture(result){
   if(!result?.battle)throw Error('Real DWe start failed: '+result?.error);
   const name=sessionStorage.getItem('r138Case')||'ordinary';
   const initial=result.battle,stamp=Date.now();const roster=[...initial.sides.A.hand,...initial.sides.A.deck,...initial.sides.A.discard];const original=Di(Pt()).activeDeck;const same=(a,b)=>JSON.stringify(a.slice().sort())===JSON.stringify(b.slice().sort());if(!r142DeckReport(roster).ok||!same(roster,original))throw Error('Actual battle deck differs from equipped legal 40: '+JSON.stringify({roster,original,report:r142DeckReport(roster)}));this.deckReport=r142DeckReport(roster);
   if(initial.turn!=='A')throw Error('Unexpected starting side '+initial.turn);
   const ids=Object.keys(Qa).filter(id=>{const c=ue(id);return c?.effectSpec&&Pb(id)&&id!=='strategy-40'});
   const type=(id)=>ue(id)?.effectSpec?.type;
   const by=(f)=>ids.filter(id=>f(ue(id).effectSpec,ue(id)));
   const terrains=by((s,c)=>['terrain','elementalTerrain'].includes(s.type)&&c.rarita==='Comune');
   const strats=by((s,c)=>s.type==='approvedStrategy'&&s.number!==40&&[1,2,3,4,5,7,8,11,14,21,23,26,27,28,29,30,31,34,35,36,37,38].includes(s.number));
   const counters=by((s,c)=>['elementalCounter','counterRemainder','trap','systemModifier'].includes(s.type)&&c.rarita==='Comune');
   const energies=by((s,c)=>s.type==='energy'&&c.rarita==='Comune');
   const robots=by((s,c)=>s.type==='deployMachine'&&c.rarita==='Comune');
   const pick=(xs,n)=>xs[((n%xs.length)+xs.length)%xs.length];
   const planDFS=(b,count,mode,trail=[])=>{
    if(!count){
     const n=b.sides.A;
     if(mode==='pending'){
      for(let i=0;i<n.hand.length;i++){
       const id=n.hand[i];if(id!=='strategy-02')continue;
       const fail=iO(b,'A',i,{},stamp+100);
       if(fail.ok||!/Scelta necessaria/.test(fail.reason))continue;
       for(const value of n.hand.filter((_,j)=>j!==i)){
        const ok=iO(b,'A',i,{strategyChoices:{[id]:{discard:value}}},stamp+100);
        if(ok.ok)return {path:trail,target:{id,kind:'choice',value},end:ok.battle};
       }
      }
      return null;
     }
     return {path:trail,end:b};
    }
    const a=b.sides.A;
    for(let i=0;i<a.hand.length;i++){
     const id=a.hand[i],t=type(id);
     const allow=mode==='generator'&&trail.length<2?t==='energy':!['energy','deployMachine'].includes(t);
     if(!allow||!Pb(id)||id==='strategy-40')continue;
     const r=iO(b,'A',i,{},stamp+100);
     if(!r.ok||r.battle.turn!=='A'||r.battle.phase!=='playing'||r.battle.ply!==b.ply)continue;
     if(mode!=='generator'&&r.battle.sides.A.energyPile?.length>1)continue;
     const next=planDFS(r.battle,count-1,mode,[...trail,id]);if(next)return next;
    }
    return null;
   };
   let b,plan;
   for(let n=0;n<45&&!plan;n++){
    b=structuredClone(initial);const a=b.sides.A;
    b.scouting=null;b.deadlineMs=stamp+(name==='timeout'?5000:['ordinary','five','pending','generator','opencommands','unlimited'].includes(name)?60000:30000);
    b.turnStartedAtMs=stamp;
    // QA only: same real engine, selected deck and machine; a deterministic
    // opening hand of legal existing card IDs. No production fixture.
    a.energyPile=[];a.sequentialPlayed=[];delete a.characterPlayed;
    const remaining=roster.slice(),chosen=[];function pickOwned(role,offset){const options=remaining.filter(role);if(!options.length)return;const id=pick(options,offset);chosen.push(id);remaining.splice(remaining.indexOf(id),1)}
    const typeset=(names)=>id=>names.includes(type(id))&&Pb(id);
    pickOwned(typeset(['terrain','elementalTerrain']),n);
    pickOwned(id=>strats.includes(id),n*2);pickOwned(id=>strats.includes(id),n*2+1);
    pickOwned(typeset(['elementalCounter','counterRemainder','trap','systemModifier']),n);
    pickOwned(typeset(['elementalCounter','counterRemainder','trap','systemModifier']),n+1);
    pickOwned(id=>robots.includes(id),n);pickOwned(id=>energies.includes(id),n);
    while(chosen.length<7)pickOwned(()=>true,n+chosen.length);a.hand=chosen;a.deck=remaining;a.discard=[];if(!same([...a.hand,...a.deck],roster))throw Error("fixture deck changed");
    if(name==='unlimited')a.hand=[pick(terrains,n),pick(strats,n*2),'strategy-40',pick(counters,n),pick(counters,n+1),pick(robots,n),pick(energies,n)].filter(Boolean);
    if(name==='pending')a.hand=[pick(terrains,n),pick(strats,n*2), 'strategy-02',pick(counters,n),pick(counters,n+1),pick(robots,n),pick(energies,n)].filter(Boolean);
    if(name==='generator')a.hand=[pick(energies,n),pick(energies,n+1),pick(terrains,n),pick(strats,n),pick(counters,n),pick(robots,n),pick(counters,n+1)].filter(Boolean);
    if(name==='five')a.counterRemainderTacticalPly=b.ply;
    const count=name==='timeout'?0:name==='manual'?1:name==='pending'?3:name==='five'?5:4;
    const mode=name==='pending'?'pending':name==='generator'?'generator':'ordinary';
    const candidate=planDFS(b,count,mode);
    if(candidate){
     const last=candidate.end.sides.A;
     const expected=name==='five'?5:count+(name==='pending'?1:0);
     if((last.sequentialPlayed?.length||0)!==expected)continue;
     if(['ordinary','five','pending'].includes(name)&&Ux(candidate.end,'A',Uy(last,[],{cards:[]}))>0)continue;
     if(name==='unlimited'){const j=last.hand.indexOf('strategy-40');if(j<0||!iO(candidate.end,'A',j,{},stamp+100).ok)continue;}
     plan={...candidate,end:undefined};
    }
   }
   if(!plan)throw Error('Could not prepare real card engine fixture '+name);
   this.caseName=name;this.plan=plan;this.initialPly=b.ply;this.history=[];
   const probes=[];
   for(let n=0;n<45;n++){
    let cpu=structuredClone(initial);cpu.turn="B";cpu.scouting=null;cpu.deadlineMs=stamp+60000;cpu.turnStartedAtMs=stamp;
    const c=cpu.sides.B;c.commander=null;c.energyPile=[];c.sequentialPlayed=[];delete c.characterPlayed;delete c.counterRemainderTacticalPly;delete c.chaos;
    c.hand=[pick(terrains,n),pick(strats,n*2),pick(strats,n*2+1),pick(counters,n),pick(counters,n+1),pick(robots,n),pick(energies,n)].filter(Boolean);
    const played=[];let result;
    for(let k=0;k<8;k++){result=EUe(cpu,"B",stamp+100);if(!result?.ok)break;cpu=result.battle;played.push(...(result.shot?.played||[]));if(cpu.turn!=="B"||cpu.phase!=="playing")break}
    const used=cpu.sides.B.sequentialPlayed?.length||0;
    if(used===4&&!result&&cpu.turn==="B"&&Ux(cpu,"B",Uy(cpu.sides.B))===0){
      const ended=rO(cpu,"B",Xoe(cpu,"B"),stamp+100);
      if(ended.ok&&ended.battle.turn==="A"){this.cpu={used,played,remaining:Ux(cpu,"B",Uy(cpu.sides.B)),turned:ended.battle.turn};break;}
    }
    probes.push({n,used,remaining:Ux(cpu,"B",Uy(cpu.sides.B)),result:!!result});
   }
   if(!this.cpu)throw Error("CPU four legal plays not verified "+JSON.stringify(probes));
   console.log("CPU REAL",JSON.stringify(this.cpu));
   console.log('R138 fixture',name,JSON.stringify({hand:b.sides.A.hand,path:plan.path,target:plan.target,ply:b.ply,deadline:b.deadlineMs}));
   return {...result,battle:b};
  },
  observe(b,busy,chosen,hydra){
   if(!b)return;
   const a=b.sides.A;
   const state={cpuUsed:(b.sides.B.characterPlayed?1:0)+(b.sides.B.sequentialPlayed?.length||0),cpuLast:b.sides.B.lastPlayed,ply:b.ply,turn:b.turn,phase:b.phase,used:(a.characterPlayed?1:0)+(a.sequentialPlayed?.length||0),hand:[...a.hand],played:[...(a.sequentialPlayed||[])],busy,chosen:[...chosen],hydra:!!hydra,deadline:b.deadlineMs,at:Date.now()};
   const key=JSON.stringify([state.ply,state.turn,state.used,state.busy,state.chosen,state.hydra]);
   if(this.history.at(-1)?.key!==key){this.history.push({...state,key});if(this.history.length>250)this.history.shift();}
   this.current=state;
  },
  status(){return {cpu:this.cpu,deckReport:this.deckReport,caseName:this.caseName,plan:this.plan,initialPly:this.initialPly,current:this.current,history:this.history}},
  setCase(name){sessionStorage.setItem('r138Case',name);return name}
};
