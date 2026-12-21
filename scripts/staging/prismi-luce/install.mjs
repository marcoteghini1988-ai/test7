import {easyGestures} from './gesti.mjs';
import {readFile,writeFile,mkdir,copyFile,access} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
import {fileURLToPath} from 'node:url';
const here=fileURLToPath(new URL('.',import.meta.url));
const root=resolve(process.argv[2]||'.');
if(process.env.ECLISSI_STAGE_ONLY!=='1'||basename(root)!=='dist-staging')throw Error('Camera dei Quattro Prismi: solo nel collaudo.');
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Quattro Prismi: aggancio non univoco: '+a.slice(0,120));return s.replace(a,()=>b);};
const out=join(root,'campagna/prismi');
await mkdir(out,{recursive:true});
await copyFile(join(here,'solstizio-carta.webp'),join(out,'solstizio-carta.webp'));
for(const room of ['sinistra','centro','destra','quarta'])await copyFile(join(here,'riflessi-'+room+'.webp'),join(out,'riflessi-'+room+'.webp'));
const common='M50 8 82 26 82 67 50 91 18 67 18 26Z',rare='M50 3 62 32 91 20 80 46 99 53 73 60 77 87 56 74 50 97 40 77 16 87 25 61 2 50 29 42 17 20 38 31Z';
const lightColors=[['#eefcf8','#5dd5da','#1a657b','#c4fffb'],['#fff6ce','#f7a94d','#944722','#ffffc4']];
for(const [id,pal,shape] of [['comune',lightColors[0],common],['speciale',lightColors[1],rare]]){
 const [shine,mid,shadow,edge]=pal;
 for(const socket of [false,true]){
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><defs><linearGradient id="frame" x2="1" y2="1"><stop stop-color="#fff5c8"/><stop offset=".29" stop-color="#bc934d"/><stop offset=".6" stop-color="#725432"/><stop offset="1" stop-color="#dfc17a"/></linearGradient><linearGradient id="stone" x1="0" x2="1" y1="0" y2="1"><stop stop-color="${shine}"/><stop offset=".5" stop-color="${mid}"/><stop offset="1" stop-color="${shadow}"/></linearGradient><clipPath id="gem"><path d="${shape}"/></clipPath></defs>${socket?'<path d="'+shape+'" fill="#1e3036" stroke="url(#frame)" stroke-width="10" stroke-linejoin="round"/><path d="'+shape+'" fill="#102126" stroke="#fefad3" stroke-opacity=".52" stroke-width="2"/><path d="M37 50h26m-13-13v26" stroke="'+mid+'" stroke-opacity=".35" stroke-width="3"/>':'<path d="'+shape+'" fill="url(#stone)" stroke="'+edge+'" stroke-width="2" stroke-linejoin="round"/><g clip-path="url(#gem)"><path d="M0 0 50 46 46 0Zm100 0L50 46 100 27ZM0 100l50-54-13 54ZM100 100 50 46 81 100Z" fill="'+shine+'" opacity=".65"/><path d="M50 46 84 15l16 21-40 64L50 46 7 77 30 88Z" fill="'+shadow+'" opacity=".6"/><path d="M0 19 50 46 100 10M50 46 46 100" fill="none" stroke="'+edge+'" stroke-opacity=".67"/></g>'}</svg>`;
  await writeFile(join(out,(socket?'alloggio':'prisma')+'-'+id+'.svg'),svg);
 }
}
const pack='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 360"><defs><linearGradient id="case" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#0f4556"/><stop offset=".46" stop-color="#298197"/><stop offset="1" stop-color="#092b41"/></linearGradient><radialGradient id="light"><stop stop-color="#f8f6c4"/><stop offset=".45" stop-color="#eeb96f"/><stop offset="1" stop-color="#b48141"/></radialGradient></defs><path d="M4 3h232v354H4z" fill="url(#case)" stroke="#d3ac69" stroke-width="7"/><path d="M18 18h204v324H18z" fill="none" stroke="#edcd93" stroke-width="2"/><path d="M25 42h190M25 316h190M22 30h196M22 329h196" stroke="#cbab73" stroke-width="4"/><circle cx="120" cy="177" r="63" fill="none" stroke="#edd2a0" stroke-width="3"/><path transform="translate(69 126) scale(1.59)" d="M32 1L39 20L55 9L44 25L63 32L44 39L55 55L39 44L32 63L25 44L9 55L20 39L1 32L20 25L9 9L25 20Z M32 21L42 32L32 43L22 32Z" fill="url(#light)" fill-rule="evenodd" stroke="#fff4c4" stroke-width="1.25"/><path d="m42 78 8-8 8 8-8 8Zm140 0 8-8 8 8-8 8ZM42 276l8-8 8 8-8 8Zm140 0 8-8 8 8-8 8Z" fill="#ddbc78"/></svg>';
await writeFile(join(out,'pacchetto-luce.svg'),pack);

let scene=await readFile(join(root,'fulmine/frammento/scene.js'),'utf8');
scene=one(scene,"const mapRoom=(s,n)=>s.index===2&&['alloggio','frammento'].includes(n)?'quarta-'+n+'.webp':n==='sala'&&s.index!==0?'sala-'+s.id+'.webp':n+'.webp';",`const mapRoom=(s,n)=>n==='sala'?'riflessi-'+s.id+'.webp':n==='alloggio'?'alloggio-'+(s.index===2?'speciale':'comune')+'.svg':n==='frammento'?'prisma-'+(s.index===2?'speciale':'comune')+'.svg':n==='pacchetto'?'pacchetto-luce.svg':'../../fulmine/frammento/'+n+'.webp';`);
scene=one(scene,"fetch(ref(name+'.ogg'))","fetch(ref('../../fulmine/frammento/'+name+'.ogg'))");
scene=one(scene,"'use strict';","'use strict';\nif(window.__eclissiStageStorage!==true||new URLSearchParams(location.search).get('c')!=='luce')return;");
scene=one(scene,"const wallet=window.VolteraEconomia;",`const mockKeys=new Set();
 const mockClaims=new Set();
 const wallet=params.preview?{
    commonFragments:()=>3-[...mockKeys].filter(x=>x!=='quarta').length,
    lockOpen:id=>mockKeys.has(id),
    openLock(id){mockKeys.add(id);return{ok:true};}
  }:params.wallet;
 if(!wallet)return false;`);
scene=one(scene,"function open({onClose,centralOnline,claimFourth,reservesClaimed}={}){","function open(params={}){\n const {onClose,eco,onUpdate,preview=false,switchPreview}=params;\n const centralOnline=preview?()=>true:params.centralOnline;");
scene=one(scene," const rewardClaimed=spec=>spec.index===1?reservesClaimed?.()===true:\n  ledger()?.claimed?.(spec.id)===true;",` const rewardClaimed=spec=>preview?mockClaims.has(spec.id):spec.index===1?eco.market.prismiLuceClaimed('destra'):
   spec.index===-1?eco.market.prismiLuceClaimed('sinistra')&&ledger()?.claimed?.(spec.id)===true:
   ledger()?.claimed?.(spec.id)===true;`);
scene=one(scene," const hasFragment=()=>{try{"," const hasFragment=()=>{if(preview)return true;try{");
scene=one(scene," const el=label(create('dialog','f1-room'),'Sale delle quattro serrature');",` const el=label(create('dialog','f1-room'),'Camera dei Quattro Prismi');el.dataset.lucePrismi='';
 const heading=create('header','lp-heading'),name=create('h2','');name.textContent='Camera dei Quattro Prismi';
 const selectedName=create('p','');heading.append(name,selectedName);el.append(heading);
 if(typeof switchPreview==='function'){const change=makeButton('lp-preview',preview?'Esci dall’anteprima':'Anteprima ricompense');
  change.textContent=preview?'Esci dall’anteprima':'Anteprima ricompense';
  change.onclick=()=>{if(el.dataset.lucePremio)return;el.dataset.lpSwitch='true';el.close();};el.append(change);}
 if(preview){el.dataset.luceAnteprima='true';const badge=create('b','lp-preview-note');badge.textContent='Anteprima ricompense · nessun premio accreditato';el.append(badge);}

 const seats=create('nav','lp-steps');seats.setAttribute('aria-label','Sale dei prismi');
 const steps=chamberSpecs.map((s,i)=>{const b=makeButton('lp-step','Vai a '+s.label);b.textContent=String(i+1);b.onclick=()=>show(s.index);seats.append(b);return b;});el.append(seats);`);
scene=one(scene,"const geometry={","const geometry={");
scene=one(scene,"piece:[.742,.899,.085],socket:[.50,.427,.12],seated:[.50+(.12*(204/433-.5)),.427+(.12*1024/1536*440/433*(212/440-.5)),.12*112/433],pit:[.50,.775,.535,.096],","piece:[.50,.835,.084],socket:[.50,.218,.092],seated:[.50,.218,.070],pit:[.50,.775,.535,.096],");
scene=one(scene,"geometry:{seated:[.50+.12*(216/433-.5),.427+.12*(1024/1536)*440/433*(212/440-.5),.12*176/433]}","geometry:{seated:[.50,.218,.072]}");
scene=one(scene,"lift:[.50,.849,.52],chest:[.50,.700,.42],display:[.50,.56,.67],","lift:[.50,.778,.33],chest:[.50,.757,.235],display:[.50,.58,.67],");
const oldScenery=scene.slice(scene.indexOf('  const [hx,hy,hw,hh]=g.pit;'),scene.indexOf('  const seat=makeButton'));
scene=one(scene,oldScenery,`  const frame=create('div','lp-frame');frame.setAttribute('aria-hidden','true');
  const reflector=create('div','lp-reflector'),inside=create('div','lp-through');
  const ghost=spec.index===2?raster(spec,'pacchetto','lp-ghost'):spec.index===0?img(publicArt('deck-backs/neutral_starter.png'),'lp-ghost'):raster(spec,'baule-chiuso','lp-ghost');
  reflector.append(inside,ghost);
  const mirror=create('div','lp-mirror');mirror.append(create('i','lp-sheen'));frame.append(mirror);
  frame.prepend(reflector);plate.append(frame);
  const crop=create('div','f1-lift-crop lp-prize-surface'),assembly=create('div','f1-assembly');
  const deck=create('div','f1-lift lp-platform');position(deck,g.lift);assembly.append(deck);crop.append(assembly);plate.append(crop);
  const chest=makeButton('f1-object f1-baule',spec.index===2?'Prendi il pacchetto da sette carte':spec.index===0?'Prendi la carta':'Apri il baule del riflesso');position(chest,g.chest);chest.disabled=true;
  chest.append(...(spec.index===2?[raster(spec,'pacchetto','f1-chiuso lp-raised-pack')]:spec.index===0?[img(publicArt('deck-backs/neutral_starter.png'),'f1-chiuso lp-raised-card')]:[raster(spec,'baule-chiuso','f1-chiuso'),raster(spec,'baule-aperto','f1-aperto')]));assembly.append(chest);
`);
scene=one(scene,"if(text&&active===spec.index)announcing(text);","if(text&&active===spec.index)announcing(text);");
scene=one(scene,"later(720*scale,()=>{set('apertura','Il portello nel pavimento si apre.');play(spec.index,'pavimento');});","later(795*scale,()=>{set('apertura','Lo specchio si è voltato.');play(spec.index,'pavimento');});");
scene=one(scene,"later(1560*scale,()=>{set('salita');play(spec.index,'pedana');});","later(930*scale,()=>{set('salita','Il premio esce dallo specchio.');play(spec.index,'pedana');});");
scene=one(scene,"  receiving=true;\n   try{if(spec.index===1){const r=claimFourth?.();return r?.ok?{...r,received:{central:30,resource:30}}:{ok:false};}return await ledger()?.claim(spec.id)||{ok:false};}\n   catch{return {ok:false};}\n   finally{receiving=false;}",`  receiving=true;el.dataset.lucePremio=spec.id;
   try{
    if(preview){
     const result=await ledger()?.preview?.(spec.id);
     if(!result?.ok)return {ok:false};
     mockClaims.add(spec.id);
     if(spec.index===2&&result.reserved){
      const draft={id:'weapon100-radiant-10',name:result.reserved+' · bozza',rarity:'Leggendaria',path:ref('solstizio-carta.webp')};
      return {...result,reserved:null,received:{...result.received,cards:[...result.received.cards,draft]}};
     }
     return result;
    }
    if(spec.index===1){const r=eco.market.creditLucePrismi('destra');onUpdate?.();return r?.ok?{...r,received:{central:30,resource:30}}:{ok:false};}
    const result=await ledger()?.claim(spec.id);
    if(!result?.ok)return {ok:false};
    if(spec.index===-1){const credit=eco.market.creditLucePrismi('sinistra');if(!credit?.ok)return{ok:false};onUpdate?.();return {...result,already:result.already&&credit.already,received:{...result.received,central:100}};}
    return result;
   }catch{return{ok:false};}
   finally{receiving=false;delete el.dataset.lucePremio;}`);
scene=one(scene,"liberaHud();session=null;el.remove();cityAudio(false);onClose?.();",`liberaHud();session=null;el.remove();cityAudio(false);if(el.dataset.lpSwitch==='true')switchPreview?.(!preview);else onClose?.();`);
scene=scene.replace(/^   if\(spec.index===-1&&result\.received\?\.credits\)\{.*treasure:left-normal.*\}\n/m,'');
scene=one(scene,"  announcing(rooms[active+1].spec.label+'. '+(rooms[active+1].state==='inizio'?'Porta il frammento nell’alloggio sulla parete.':''));",`  selectedName.textContent=rooms[active+1].spec.label;
  steps.forEach((item,i)=>{item.setAttribute('aria-current',i===active+1?'step':'false');});
  announcing(rooms[active+1].spec.label+'. '+(rooms[active+1].state==='inizio'?'Porta il prisma nell’incavo.':''));`);
scene=scene.replace("const announcing=text=>{status.textContent=text;};",`const localStatus=create('p','lp-status');el.append(localStatus);
 const announcing=text=>{status.textContent=text;localStatus.textContent=text;};`);
scene=scene.replace("root.dispatchEvent(new Event('fulmine:presenza'));","root.dispatchEvent(new Event('luce:presenza'));");
scene=one(scene,"const exit=makeButton('f1-return','Torna a Città Fulmine');exit.title='Torna a Città Fulmine';exit.innerHTML=doorSvg;","const exit=makeButton('f1-return eclissi-room-return','Torna in città');exit.title='Torna in città';exit.innerHTML='<svg viewBox=\"0 0 32 32\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M15 11 6 19v10h7v-7h5v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4\"/></svg>';");
scene=scene.replaceAll('fulmineRoomPrizes','luceRoomPrizes').replaceAll('eclissi.collaudo.fulmine.frammento-quarto.v1','eclissi.collaudo.luce.frammento-quarto.v1').replaceAll('FulmineFrammento','LuceQuattroPrismi').replaceAll('quattro-serrature','quattro-prismi')
 .replaceAll('Frammento speciale a due punte','Prisma speciale a quattro punte').replaceAll('frammento speciale a due punte','prisma speciale a quattro punte')
 .replaceAll('frammento di Fulmine comune','prisma di Luce comune').replaceAll('Frammento Fulmine comune','Prisma Luce comune').replaceAll('frammento Fulmine','prisma Luce').replaceAll('Frammento selezionato','Prisma selezionato').replaceAll('frammento di Fulmine','prisma di Luce').replaceAll('frammento comune','prisma comune').replaceAll('frammento non','prisma non').replaceAll('frammento nell’alloggio sulla parete','prisma nell’incavo dello specchio').replaceAll('quarto frammento','quarto prisma')
 .replaceAll('Centrale elettrica di Fulmine','Centrale delle Tre Lampade').replaceAll('Stanza delle decisioni','Sala delle Scelte')
 .replaceAll('pacchetto Fulmine','pacchetto Luce').replaceAll('Pacchetto Fulmine','Pacchetto Luce').replaceAll('carte Fulmine','carte Luce')
 .replaceAll('Crediti Fulmine della Centrale','Crediti Luce').replaceAll('Energia Fulmine della Centrale','Energia Luce')
 .replaceAll("new URL('../centrale/modulo-risorsa.webp',base)","new URL('../centrali/luce/modulo-energia-luce.webp',base)").replaceAll("new URL('../centrale/modulo-crediti.webp',base)","new URL('../centrali/luce/modulo-crediti-luce.webp',base)");
scene=scene.replace("set('pronto','La pedana è salita. Il baule si può aprire.')","set('pronto',spec.index===2?'Tocca il pacchetto sul piatto.':spec.index===0?'Tocca la carta sul piatto.':'Tocca il baule uscito dallo specchio.')")
 .replace("set('solleva','Il baule si apre.')","set('solleva',spec.index===2?'Il pacchetto è pronto.':spec.index===0?'La carta si rivela.':'Il baule si apre.')")
 .replace("set('aperto','Baule aperto.')","set('aperto','Premio rivelato.')")
 .replace("set('scarica');play(spec.index,'scarica');","set('scarica','Lo specchio ruota.');play(spec.index,'scarica');");
scene=scene.replaceAll('Camera dei Quattro Prismi','Camera dei Quattro Riflessi')
 .replaceAll('Sale dei prismi','Sale degli specchi')
 .replaceAll('Prisma speciale','Frammento speciale').replaceAll('prisma speciale','frammento speciale')
 .replaceAll('Prisma Luce','Frammento di Luce').replaceAll('prisma Luce','frammento di Luce')
 .replaceAll('prisma di Luce','frammento di Luce').replaceAll('quarto prisma','quarto frammento')
 .replaceAll('Prisma selezionato','Frammento selezionato').replaceAll('il prisma','il frammento').replaceAll('Il prisma','Il frammento').replaceAll('del prisma','del frammento').replaceAll('Questo prisma','Questo frammento');
scene=one(scene,"    const result=await ledger()?.claim(spec.id);", `    if(spec.index===2&&!ledger()?.claimed?.(spec.id))return {ok:false,reason:'legendary_pending'};
    const result=await ledger()?.claim(spec.id);`);
scene=one(scene,"unlockSound();chest.disabled=true;set('solleva',",`if(spec.index===2&&!preview&&!ledger()?.claimed?.(spec.id)){
    announcing('Pacchetto non riscattabile: la Robot Attack leggendaria esclusiva è da integrare. Puoi provare l’apertura in anteprima.');return;
   }
   unlockSound();chest.disabled=true;set('solleva',`);
scene=one(scene,"   plate.append(display);\n  }\n  function showReceipt",`   if(r.reserved){
    const reserved=create('span','lp-reserved');reserved.textContent='Leggendaria riservata · '+r.reserved+' (non ancora giocabile)';
    mini.append(reserved);
   }
   if(preview)caption.textContent=single?'Carta in anteprima':'Pacchetto in anteprima';
   plate.append(display);
  }
  function showReceipt`);
scene=one(scene,"note.textContent=r.already?'Già riscattati':'Premi ricevuti';","note.textContent=preview?'Anteprima dei premi':r.already?'Già riscattati':'Premi ricevuti';");
await writeFile(join(out,'scene.js'),easyGestures(scene));

const css=await readFile(join(root,'fulmine/frammento/scene.css'),'utf8');
const overlay=await readFile(join(here,'specchi-prisma.css'),'utf8');
await writeFile(join(out,'scene.css'),css+'\n'+overlay);
const territory=join(root,'campagna/territorio.js'),html=join(root,'campagna/territorio.html'),economy=join(root,'campagna/economia.js'),battle=join(root,'campagna/ponte-battaglie.js');
let [city,page,eco,bridge]=await Promise.all([territory,html,economy,battle].map(p=>readFile(p,'utf8')));
city=one(city,' function inspect(it){',` let earnedLuceStars={};
 const lucePrismiLocks='eclissi.collaudo.luce.prismi-locks.v1';
 function readLucePrismi(){try{return JSON.parse(localStorage.getItem(lucePrismiLocks)||'{}')||{};}catch{return {};}}
 const isLuceCentralOnline=()=>eco?.lucePlant?.snapshot()?.active===true;
 const lucePrismiWallet=Object.freeze({
  commonFragments(){const used=Object.values(readLucePrismi()).filter(v=>v==='comune').length;return Math.max(0,[1,2,3].filter(id=>earnedLuceStars[id]>=3).length-used);},
  lockOpen(id){return Object.hasOwn(readLucePrismi(),id);},
  openLock(id,kind){
   if(!['sinistra','centro','destra','quarta'].includes(id)||kind!==(id==='quarta'?'speciale':'comune'))return {ok:false};
   if((id==='destra'||id==='quarta')&&!isLuceCentralOnline())return {ok:false};
   const saved=readLucePrismi();if(saved[id]===kind)return{ok:true,already:true};
   if(kind==='comune'&&this.commonFragments()<1)return {ok:false};
   try{
    if(kind==='speciale'&&localStorage.getItem('eclissi.collaudo.luce.frammento-quarto.v1')!=='trovato')return{ok:false};
    localStorage.setItem(lucePrismiLocks,JSON.stringify({...saved,[id]:kind}));return {ok:true};
   }catch{return {ok:false};}
  }
 });
 function inspect(it){
   if(slug==='luce'&&arenaStage()&&it.id==='locks'&&window.LuceQuattroPrismi){
     const openPrismi=(preview=false,startIndex=0)=>{
       const opts={wallet:lucePrismiWallet,eco,centralOnline:isLuceCentralOnline,preview,startIndex,switchPreview:openPrismi,
          onUpdate:()=>{refreshEconomy();updateMarkers();},
          onClose:()=>{sceneToMap();choose('building',it.id,true,false);}};
       if(!window.LuceQuattroPrismi.open(opts))return false;
       room=it;app.dataset.scena='ispezione';app.dataset.interno=it.id;
       jade.hide();stage.hidden=true;plate.hidden=true;return true;
     };
     if(openPrismi())return;
   }`);
city=one(city,"||(it.role==='workshop'&&officinaStage?.staged)?'enter':'inspect',fire:()=>inspect(it)", "||(it.role==='workshop'&&officinaStage?.staged)||(slug==='luce'&&it.id==='locks'&&arenaStage())?'enter':'inspect',fire:()=>inspect(it)");
city=one(city,' ponte?.subscribe(snapshot=>{',' ponte?.subscribe(snapshot=>{\n   if(slug===\'luce\')earnedLuceStars=snapshot.stars||{};');
city=one(city,"   if(slug==='luce'&&it.role==='arena'&&window.LuceArena?.opened){","   if(slug==='luce'&&it.id==='locks'&&document.querySelector('dialog[data-luce-prismi][open]'))return;\n   if(slug==='luce'&&it.role==='arena'&&window.LuceArena?.opened){");
bridge=one(bridge,"    won:Array.isArray(source.won)?[...new Set(source.won.filter(valid))]:[],","    won:Array.isArray(source.won)?[...new Set(source.won.filter(valid))]:[],\n    stars:Object.fromEntries(Object.entries(source.stars||{}).filter(([id,n])=>valid(Number(id))&&Number.isInteger(n)&&n>=0&&n<=3)),");
page=one(page,'<script defer src="./territorio.js?ed=mercati1"></script>','<link rel="stylesheet" href="./prismi/scene.css"><script defer src="./prismi/scene.js"></script><script defer src="./territorio.js?ed=mercati1"></script>');
eco=one(eco,'   isStageArenaRestored(){return read().stageArenaRestored===true;},',`   prismiLuceClaimed(id){return isLuce&&read().stageLucePrismiClaims?.[id]===true;},
   creditLucePrismi(id){
    if(!isLuce||!storage||!['sinistra','destra'].includes(id))return null;
    const s=read(), claims=s.stageLucePrismiClaims||{};
    if(claims[id]===true)return {ok:true,already:true};
    let locks;
    try{locks=JSON.parse(storage.getItem('eclissi.collaudo.luce.prismi-locks.v1')||'{}');}
    catch{return null;}
    if(locks?.[id]!=='comune'||(id==='destra'&&!s.level))return null;
    const credits=id==='sinistra'?100:30,energy=id==='destra'?30:0;
    return write({...s,credits:s.credits+credits,energy:s.energy+energy,stageLucePrismiClaims:{...claims,[id]:true},revision:s.revision+1})
      ?{ok:true,already:false}:null;
   },
   isStageArenaRestored(){return read().stageArenaRestored===true;},`);
const cityJson=join(root,'campagna/citta/luce/city.json');
const c=JSON.parse(await readFile(cityJson,'utf8'));
const landmark=c.landmarks.find(x=>x.id==='locks');if(!landmark)throw Error('Manca la camera di Luce.');
landmark.name='Camera dei Quattro Riflessi';
landmark.description='Quattro specchi custodiscono un premio ciascuno. Tre accettano lo stesso frammento di Luce, il quarto ha un incavo speciale.';
await Promise.all([[territory,city],[html,page],[economy,eco],[battle,bridge],[cityJson,JSON.stringify(c,null,2)+'\n']].map(([p,s])=>writeFile(p,s)));
