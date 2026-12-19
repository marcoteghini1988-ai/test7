export const BALANCE=40;
export const bay={
 support:{title:'Supporto',name:'Velo Risanestro',jobs:[{label:'Taratura della riparazione',cost:5,seconds:10},{label:'Evoluzione di rarità',cost:8,seconds:14}]},
 mother:{title:'Madre',name:'Voltillery',jobs:[{label:'Modulo Robot Attack Fulmine',cost:8,seconds:14},{label:'Modulo Recupero Strategico',cost:7,seconds:12},{label:'Evoluzione di rarità',cost:10,seconds:17}]}
};
const blank=()=>({stage:'empty',job:null,due:0});
export const fresh=()=>({balance:BALANCE,last:'support',support:blank(),mother:blank()});
export function view(s,k,now){const b=s[k];return b.stage==='working'&&now>=b.due?'ready':b.stage}
export function act(s,k,action,now,index=0){
 if(!bay[k]) return null;const p=view(s,k,now);
 if(action==='deposit'&&p==='empty'){s[k]={...blank(),stage:'docked'};return 'Macchina sulla piattaforma.'}
 if(action==='start'&&p==='docked'){const j=bay[k].jobs[index];if(!j||s.balance<j.cost)return null;s.balance-=j.cost;s[k]={stage:'working',job:index,due:now+j.seconds*1000};return 'Lavoro avviato.'}
 if(action==='collect'&&p==='ready'){s[k]=blank();return 'Macchina ritirata.'}
 if(action==='remove'&&p==='docked'){s[k]=blank();return 'Macchina ritirata senza costi.'}
 return null;
}
