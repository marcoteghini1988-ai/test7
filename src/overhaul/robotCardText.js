// Dynamic localized engraving for the cards whose gameplay timing changes.
import {robotPlan,robotCardTiming} from './robotBalance.js';
import {robotIndependentHitProposal} from './robotHitPlan.js';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
function wrap(text,width){
 const lines=[];let line='';
 for(const word of String(text||'').split(/\s+/)){if(line&&line.length+word.length+1>width){lines.push(line);line=word;}else line+=(line?' ':'')+word;}
 if(line)lines.push(line); return lines;
}
export function robotCardFieldsOverride(id,locale='en',original={},options={}){
 const p=robotPlan(id),t=robotCardTiming(id,locale);if(!p?.enabled)return null;
 const it=String(locale).toLowerCase().startsWith('it'),title=wrap(String(original?.name||p.name).toUpperCase(),22);
 const out=[];
 const field=(text,x,y,size,maxWidth)=>out.push({text,x,y,size,maxWidth});
 title.forEach((l,i)=>field(l,1536,title.length===1?460:400+i*100,100,1660));
 field('ROBOT ATTACK',1536,2925,88,850);
 field(original?.rarity||p.rarity,1536,4250,88,820);
 field(it?'DURATA':'DURATION',1536,3250,82,1650);
 field(t.durationLabel.toUpperCase(),1536,3375,105,2050);
 field(it?'DANNO NOMINALE PER TURNO':'NOMINAL DAMAGE BY TURN',1536,3540,78,2000);
 field(t.damageByTurn||'—',1536,3670,98,2050);
 const independent=options.independentHits&&robotIndependentHitProposal(id);
 const label=independent?(it?'FINO A '+independent.plannedCount+' COLPI REALI / TURNO':'UP TO '+independent.plannedCount+' REAL HITS / TURN'):p.trueHitsPerActivation>1?(it?p.trueHitsPerActivation+' COLPI INDIPENDENTI / TURNO':p.trueHitsPerActivation+' INDEPENDENT HITS / TURN'):
 p.pattern==='sweep'||p.mode==='sweep-shot'?(it?'TUTTI I BERSAGLI OPERATIVI':'ALL OPERATIONAL TARGETS'):
 p.pattern==='spread'?(it?'COLPI DISTRIBUITI':'DISTRIBUTED HITS'):(it?'1 ATTIVAZIONE PER TURNO':'1 ACTIVATION PER TURN');
 field(label,1536,3840,72,2050);
 field(independent?(it?'DIFESE PER OGNI COLPO':'DEFENCE PER INDIVIDUAL HIT'):(it?'DIFESE E AFFINITÀ SI APPLICANO':'DEFENCE & AFFINITY APPLY'),1536,3975,68,2050);
 return out;
}
export function robotCardSvgOverride(id,locale='en',unique='robot-overhaul',original={},options={}){
 const fields=robotCardFieldsOverride(id,locale,original,options); if(!fields)return null;
 const prefix=String(unique).replace(/[^\w-]/g,'_');
 const nodes=fields.map(f=>'<text x="'+f.x+'" y="'+f.y+'" font-size="'+Math.min(f.size,Math.floor(f.maxWidth/(Math.max(1,String(f.text).length)*.64)))+'">'+esc(f.text)+'</text>').join('');
 return '<defs><linearGradient id="'+prefix+'-robot-metal" x2="0" y2="1"><stop stop-color="#fff9e8"/><stop offset="1" stop-color="#c0ccd5"/></linearGradient></defs><g font-family="Eclissi Vettore, sans-serif" text-anchor="middle" dominant-baseline="middle" fill="url(#'+prefix+'-robot-metal)" stroke="#111927" stroke-width="6" paint-order="stroke fill">'+nodes+'</g>';
}
