// Explicitly LOCAL simulated classifications. The nine rivals are deterministic
// AI benchmark scores, NOT accounts, online opponents, or human players.
const clamp=(v,min,max)=>Math.max(min,Math.min(max,Math.floor(Number(v)||0)));
const hash=s=>Array.from(String(s)).reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619),2166136261)>>>0;
export function competitionDay(now=Date.now()){
 const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(now));
 const get=k=>p.find(x=>x.type===k)?.value;return get('year')+'-'+get('month')+'-'+get('day');
}
export function competitionWeek(now=Date.now()){
 const d=new Date(competitionDay(now)+'T00:00:00Z');d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+6)%7));return d.toISOString().slice(0,10);
}
const objectives=Object.freeze([
 {id:'tempo',name:'Assalto rapido',description:'Vinci entro 8 round.',test:(t,w)=>w==='A'&&t.rounds<=8,score:t=>700+(8-t.rounds)*34+Math.round(t.hp*50)},
 {id:'hull',name:'Scafo protetto',description:'Vinci con la Madre ad almeno il 50% HP.',test:(t,w)=>w==='A'&&t.hp>=.5,score:t=>500+Math.round(t.hp*500)},
 {id:'systems',name:'Sistemi intatti',description:'Vinci conservando tutti i componenti della Madre integri.',test:(t,w)=>w==='A'&&t.intact,score:t=>650+Math.round(t.hp*350)},
 {id:'damage',name:'Potenza controllata',description:'Infliggi almeno 180 HP alla Madre avversaria.',test:t=>t.damage>=180,score:(t,w)=>Math.min(1000,t.damage*2+(w==='A'?200:0))},
 {id:'endurance',name:'Resistenza tattica',description:'Completa almeno 6 round senza perdere la battaglia.',test:(t,w)=>t.rounds>=6&&w!=='B',score:t=>500+Math.min(300,t.rounds*25)+Math.round(t.hp*200)}
]);
export const DAILY_RANKING_PRIZES=Object.freeze([200,120,70]);
export const WEEKLY_RANKING_PRIZES=Object.freeze([500,300,175]);
export const ELITE_RANKING_PRIZES=Object.freeze([750,450,250]);
export function dailyChallengeFor(day){
 const o=objectives[hash(day+':daily-objective')%objectives.length];
 return {id:o.id,name:o.name,description:o.description,day};
}
export function emptyCompetition(){return {daily:{},weekly:{},elite:{}};}
export function normalizeCompetition(value){
 const result=emptyCompetition();
 for(const [key,r] of Object.entries(value?.daily||{}))if(/^\d{4}-\d{2}-\d{2}$/.test(key))result.daily[key]={attempts:clamp(r?.attempts,0,10000),best:clamp(r?.best,0,1000),successful:clamp(r?.successful,0,10000)};
 for(const kind of ['weekly','elite'])for(const [key,r] of Object.entries(value?.[kind]||{}))if(/^\d{4}-\d{2}-\d{2}$/.test(key))result[kind][key]={points:clamp(r?.points,0,30000),matches:clamp(r?.matches,0,10000),wins:clamp(r?.wins,0,10000),draws:clamp(r?.draws,0,10000)};
 return result;
}
function normalizedTelemetry(t){return {rounds:clamp(t.rounds??t.turnsElapsed,0,100),hp:Math.max(0,Math.min(1,Number(t.motherHpPct)||0)),damage:clamp(t.damageDealt,0,5000),intact:t.allMotherComponentsIntact===true};}
export function recordCompetitionResult(value,battle,winner,telemetry,now=Date.now()){
 const c=normalizeCompetition(value),t=normalizedTelemetry(telemetry);
 if(battle.mode!=='pvp'||!t.rounds||battle.competition==='training')return c;
 if(battle.competition==='daily'){
  const day=battle.competitionPeriod||competitionDay(now),o=objectives.find(x=>x.id===dailyChallengeFor(day).id);
  const existing=c.daily[day]||{attempts:0,best:0,successful:0};
  const success=o.test(t,winner),score=success?clamp(o.score(t,winner),1,1000):0;
  c.daily[day]={attempts:existing.attempts+1,best:Math.max(existing.best,score),successful:existing.successful+(success?1:0)};
 }else{
  const kind=battle.competition==='elite'?'elite':'weekly',week=battle.competitionPeriod||competitionWeek(now),existing=c[kind][week]||{points:0,matches:0,wins:0,draws:0};
  c[kind][week]={points:existing.points+(winner==='A'?3:winner==='draw'?1:0),matches:existing.matches+1,wins:existing.wins+(winner==='A'?1:0),draws:existing.draws+(winner==='draw'?1:0)};
 }
 return c;
}
export function localRanking(value,kind,period,nickname='Tu'){
 const c=normalizeCompetition(value),record=c[kind]?.[period];
 const ai=Array.from({length:9},(_,i)=>{
  const n=i+1,seed=hash(kind+':'+period+':'+n);
  return {id:'ai-'+n,name:'Benchmark IA '+String(n).padStart(2,'0'),isAi:true,score:kind==='daily'?300+(seed%580):3+(seed%25),tie:n};
 });
 const player={id:'player',name:nickname,isAi:false,score:kind==='daily'?(record?.best||0):(record?.points||0),tie:99,
  participated:kind==='daily'?(record?.attempts||0)>0:(record?.matches||0)>0};
 return [...ai,player].sort((a,b)=>b.score-a.score||a.tie-b.tie).map((r,i)=>({...r,rank:i+1}));
}
export function competitionReward(value,kind,period,now=Date.now()){
 if(!['daily','weekly','elite'].includes(kind))return null;
 const current=kind==='daily'?competitionDay(now):competitionWeek(now);
 if(typeof period!=='string'||period>=current)return null;
 const player=localRanking(value,kind,period).find(r=>r.id==='player');
 if(!player?.participated||player.score<=0||player.rank>3)return null;
 return {kind,period,rank:player.rank,credits:(kind==='daily'?DAILY_RANKING_PRIZES:kind==='elite'?ELITE_RANKING_PRIZES:WEEKLY_RANKING_PRIZES)[player.rank-1],key:'ranking:'+kind+':'+period};
}
export function competitionView(value,claimed=[],now=Date.now(),nickname='Tu'){
 const c=normalizeCompetition(value),day=competitionDay(now),week=competitionWeek(now),pending=[];
 for(const kind of ['daily','weekly','elite'])for(const period of Object.keys(c[kind])){
  const reward=competitionReward(c,kind,period,now);
  if(reward&&!claimed.includes(reward.key))pending.push(reward);
 }
 return {day,week,dailyChallenge:dailyChallengeFor(day),dailyRecord:c.daily[day]||{attempts:0,best:0,successful:0},weeklyRecord:c.weekly[week]||{points:0,matches:0,wins:0,draws:0},eliteRecord:c.elite[week]||{points:0,matches:0,wins:0,draws:0},
  dailyRows:localRanking(c,'daily',day,nickname),weeklyRows:localRanking(c,'weekly',week,nickname),eliteRows:localRanking(c,'elite',week,nickname),pending:pending.sort((a,b)=>b.period.localeCompare(a.period))};
}
