import {readFile,writeFile,copyFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
import {pathToFileURL} from 'node:url';
const one=(source,from,to)=>{
 if(source.split(from).length!==2)throw Error('Hook Officina Voltèra mancante o duplicato: '+from.slice(0,105));
 return source.replace(from,to);
};
export function patchOfficina(source,glue){
 if(!source.includes('data-fulmine-service-bay="1"')||!source.includes("'eclissi.staging.officine-evoluzione.v1'"))
  throw Error('Applica soltanto al collaudo con Officina Fulmine approvata');
 source=one(source,'<meta charset="utf-8">','<meta charset="utf-8"><script src="./voltera-evoluzione.js"></script>');
 source=one(source,'const approvedCosts=',glue+'\nconst approvedCosts=');
 source=one(source,'ms:({Rara:12000,Epica:16000,Leggendaria:20000})[to]','ms:useVolteraOfficina()?APPROVED_MACHINE_EVOLUTION_MINUTES[to]*60000:({Rara:12000,Epica:16000,Leggendaria:20000})[to]');
 source=one(source,"function action(x){return evolutionAction(x);}","function action(x){const b=D()[active];return useVolteraOfficina()&&(x==='start'||x==='rush'||x==='collect'&&b.voltera)?void runVolteraEvolution(x):evolutionAction(x);}");
 source=one(source,"$('balance').textContent='∞ minerale · collaudo';","if(!useVolteraOfficina())$('balance').textContent='∞ minerale · collaudo';");
 source=one(source,"$('controls').replaceChildren();$('progress').hidden=p!=='working';$('description').textContent='';","$('controls').replaceChildren();volteraRushButton=null;volteraStartButton=null;$('progress').hidden=p!=='working';$('description').textContent='';");
 source=one(source,"description.textContent=s.from+' → '+s.to+' · '+s.price+' minerale · '+s.nativeMinutes/60+' h (prova '+s.ms/1000+' s). La collezione completa resta invariata.';",`
    if(useVolteraOfficina()){
     const cost=volteraService.recipe(s.from,s.to);
     if(cost){
      description.textContent=s.from+' → '+s.to+' · '+cost.credits+' Crediti Fulmine + '+cost.energy+' Energia Fulmine · '+cost.minutes/60+' h.';
      volteraStartButton=go;go.disabled=!bypassQuote(s);
     }
    }else description.textContent=s.from+' → '+s.to+' · '+s.price+' minerale · '+s.nativeMinutes/60+' h (prova '+s.ms/1000+' s). La collezione completa resta invariata.';`);
 source=one(source,"}else if(p==='ready'){","}else if(p==='working'&&job.voltera&&!job.volteraRushed){volteraRushButton=make('Accelera',()=>action('rush'));c.append(volteraRushButton);\n  }else if(p==='ready'){");
 source=one(source," const t=clock(),d=D(),job=d[active],p=phase(job,t),main=machine(active),cfg=C();",`
 const t=clock(),d=D(),job=d[active],p=phase(job,t),main=machine(active),cfg=C();
 const real=useVolteraOfficina(), balances=real?volteraService.snapshot():null;
 const bypassQuote=s=>job.volteraTicket||volteraService.quote(s.from,s.to).ok===true;
 if(real){
  const label=Number.isFinite(balances.credits)?balances.credits+' Crediti Fulmine · '+balances.energy+' Energia Fulmine · '+(balances.prisms??'—')+' Prismi':'Risorse di Voltèra non disponibili';
  if($('balance').textContent!==label)$('balance').textContent=label;
  if(p==='ready'&&job.voltera&&!job.volteraRushed)volteraService.finish(active,job.selection,job.evolution);
 }
 `);
 source=one(source," if(p==='working'){\n  const j=jobs(active)[job.job]"," if(real&&volteraStartButton&&job.selection)volteraStartButton.disabled=!bypassQuote(job.selection);\n if(p==='working'){\n  const j=jobs(active)[job.job]");
 source=one(source,"$('description').textContent=j.label+' · '+Math.ceil(ms/1000)+' s';$('progress').value=1-ms/j.ms;",`
  $('description').textContent=j.label+' · '+(job.voltera?officeClock(ms):Math.ceil(ms/1000)+' s');
  $('progress').value=Math.min(1,Math.max(0,1-ms/j.ms));
  if(real&&volteraRushButton){
   const n=volteraService.rushCost(job.evolution.readyAt-t), label='Accelera · '+n+' Prismi';
   if(volteraRushButton.textContent!==label)volteraRushButton.textContent=label;
   volteraRushButton.disabled=!n||!Number.isFinite(balances.prisms)||balances.prisms<n;
  }
 `);
 return source;
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const root=resolve(process.argv[2]||'.');
 if(!/stag|collaud/i.test(basename(root)))throw Error('Destinazione riservata al collaudo');
 const folder=join(root,'collaudo','officine'),file=join(folder,'index.html');
 const [html,glue]=await Promise.all([readFile(file,'utf8'),readFile(new URL('./aggancia.js',import.meta.url),'utf8')]);
 const patched=patchOfficina(html,glue);
 await copyFile(new URL('./evoluzione.js',import.meta.url),join(folder,'voltera-evoluzione.js'));
 await writeFile(file,patched);
 console.log('Voltèra collaudo: 2 postazioni originali, costo locale, 3/6/12 ore, Prismi opzionali; produzione e altri territori intatti.');
}
