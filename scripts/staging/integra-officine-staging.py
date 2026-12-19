#!/usr/bin/env python3
"""Patch only an already-built disposable staging tree, never source or main."""
from pathlib import Path
import argparse, json, re

HERE=Path(__file__).resolve().parent

def once(src,old,new):
    seen=src.count(old)
    if seen!=1:
        raise ValueError(f'Staging patch expected one match ({seen}): {old[:120]}')
    return src.replace(old,new,1)

def before_script(src,script,path):
    found=re.search(r'<script\b[^>]*\bsrc="[^"]*'+re.escape('/'+script)+r'(?:\?[^"]*)?"[^>]*>\s*</script>',src)
    if not found: raise ValueError(f'Script marker absent: {script}')
    return src[:found.start()]+f'<script defer data-stage="eclissi-officine" src="{path}"></script>'+src[found.start():]

def change_generic(src):
    src=once(src,' const ponte=window.CampagnaPonte;',' const ponte=window.CampagnaPonte;\n const officinaStage=window.CampagnaOfficina;')
    src=once(src,"if(!wonBoss){failure('locked');return false;}","if(!wonBoss&&!officinaStage?.staged){failure('locked');return false;}")
    src=once(src,"   restored.add(it.id);updateMarkers();refreshEconomy();","""   if(officinaStage?.staged&&it.role==='workshop'&&!eco.workshop.restore()){
     if(demo.restoreCost)eco.credit(demo.restoreCost);
     failure('invalid');return false;
   }
   restored.add(it.id);updateMarkers();refreshEconomy();""")
    src=once(src,"(it.role==='shop'&&eco.market.isRestored()))restored.add(it.id);","(it.role==='shop'&&eco.market.isRestored())||(officinaStage?.staged&&it.role==='workshop'&&eco.workshop.isRestored()))restored.add(it.id);")
    src=once(src,"arena=it.role==='arena', open=!arena||wins.size===9;","arena=it.role==='arena', open=!arena||wins.size===9||officinaStage?.staged;")
    src=once(src,"!done&&!wonBoss&&repairable(it)?","!done&&!wonBoss&&!officinaStage?.staged&&repairable(it)?")
    src=once(src,"if(!done&&wonBoss&&repairable(it)){","if(!done&&(wonBoss||officinaStage?.staged)&&repairable(it)){")
    src=once(src,"arena||(it.role==='shop'&&done)?'enter'","arena||(it.role==='shop'&&done)||(it.role==='workshop'&&officinaStage?.staged)?'enter'")
    src=once(src,"!done&&!wonBoss?words.boss:","!done&&!wonBoss&&!officinaStage?.staged?words.boss:")
    src=once(src,"text(money,status.credits);text(supply,status.energy+'/'+status.capacity);","text(money,status.unlimited?'∞':status.credits);text(supply,status.unlimited?'∞':status.energy+'/'+status.capacity);")
    src=once(src,"if(it.role==='arena'&&wins.size!==9){failure('locked');return;}","""if(it.role==='arena'&&wins.size!==9&&!officinaStage?.staged){failure('locked');return;}
   if(it.role==='workshop'&&officinaStage?.staged){
     const opened=officinaStage.open({city:slug,label:CityJade.name(slug,it.id,it.name),onClose:()=>choose('building',it.id,true,false)});
     if(!opened)failure('invalid');
     return;
   }""")
    return src

def change_economy(src):
    """Finite safe-integer sentinel for existing renderers; no resource deduction."""
    src=once(src," const centralKey='eclissi-2040-centrale-v1:';"," if(root.__eclissiStageStorage!==true)return;\n const centralKey='eclissi-stage-2040-centrale-v1:';\n const STAGE_FUNDS=1_000_000_000;")
    src=once(src,'return {credits:Math.floor(s.credits+1e-8),capacity:rates.creditCapacity,rate:rates.creditsPerMinute,revision:s.revision,receipt:copy(s.receipt??null)};', 'return {credits:STAGE_FUNDS,capacity:rates.creditCapacity,rate:rates.creditsPerMinute,revision:s.revision,receipt:copy(s.receipt??null),unlimited:true};')
    src=once(src,'if(!s.level||s.revision!==revision||Math.floor(s.credits+1e-8)<cost)return null;', 'if(!s.level||s.revision!==revision)return null;')
    src=once(src,'const next={...s,credits:Math.max(0,s.credits-cost),revision:s.revision+1,receipt:saved};','const next={...s,revision:s.revision+1,receipt:saved};')
    src=once(src,'credits:Math.min(rates.creditCapacity,get()),energy:Math.floor(s.energy+1e-8),...rates,','credits:STAGE_FUNDS,energy:STAGE_FUNDS,...rates,unlimited:true,')
    src=once(src,"function spendCredits(amount){if(!safeInt(amount))return result(false,'invalid');if(get()<amount)return result(false,'credits');set(get()-amount);return result(true);}","function spendCredits(amount){return safeInt(amount)?result(true):result(false,'invalid');}")
    src=once(src,"   if(get()<cost)return result(false,'credits');\n",'')
    src=once(src,'   set(get()-cost);return result(true);','   return result(true);')
    src=once(src,"   if(get()<cost.credits)return result(false,'credits');\n   if(s.energy+1e-8<cost.energy)return result(false,'energy');\n   if(!write({...s,energy:Math.max(0,s.energy-cost.energy)}))return result(false,'invalid');\n   set(get()-cost.credits);inventory[kind]++;","   if(!write({...s}))return result(false,'invalid');\n   inventory[kind]++;")
    src=once(src,"   if(s.energy+1e-8<amount)return result(false,'energy');\n   return write({...s,energy:Math.max(0,s.energy-amount)})?result(true):result(false,'invalid');","   return result(true);")
    return src

def change_fulmine(src):
    src=once(src,'function entraOfficina(){','''const officinaStage=window.CampagnaOfficina;
function entraOfficina(){
 if(officinaStage?.staged){
  officinaStage.open({city:'fulmine',label:'Officina di Fulmine',onClose:()=>{scegli('hangar');jade.focus();}});
  return;
 }''')
    src=once(src,"else if(!stato.boss){kind='bloccato';","else if(!stato.boss&&!officinaStage?.staged){kind='bloccato';")
    src=once(src,"locked=sel==='arena'&&!R.arenaAperta(stato);","locked=sel==='arena'&&!R.arenaAperta(stato)&&!officinaStage?.staged;")
    src=once(src,"if(sel==='torre'||(sel==='arena'&&!locked)||(!central&&done&&!locked)){","if(sel==='torre'||(sel==='arena'&&!locked)||(!central&&done&&!locked)||(sel==='hangar'&&officinaStage?.staged)){")
    src=once(src,"if(!done&&stato.boss){","if(!done&&(stato.boss||officinaStage?.staged)){")
    src=once(src,"if(!R.ripara(stato,id))return;","if(!R.ripara(stato,id,officinaStage?.staged===true))return;")
    src=once(src,"!done&&!stato.boss?words.boss:","!done&&!stato.boss&&!officinaStage?.staged?words.boss:")
    src=once(src,"else if(e.credits<costo){kind='bloccato';","else if(!officinaStage?.staged&&e.credits<costo){kind='bloccato';")
    src=once(src,".textContent=stato.crediti+' crediti Fulmine';",".textContent=(officinaStage?.staged?'∞':stato.crediti)+' crediti Fulmine';")
    src=once(src,"disabled:stato.crediti<R.costo,fire:","disabled:!officinaStage?.staged&&stato.crediti<R.costo,fire:")
    src=once(src,"stato.riparati.delete(id);stato.crediti+=R.costo;","stato.riparati.delete(id);if(!officinaStage?.staged)stato.crediti+=R.costo;")
    src=once(src,"!done&&stato.crediti<R.costo?words.low:","!done&&!officinaStage?.staged&&stato.crediti<R.costo?words.low:")
    return src

def change_workshop(shell):
    shell=once(shell,'let territoryToken=0, territoryReady=false, territoryFailed=false;','''let territoryToken=0, territoryReady=false, territoryFailed=false;
const requestedEmbedding=new URLSearchParams(location.search).get('incorporata')==='1';
const embeddedWorkshop=(()=>{
 if(!requestedEmbedding||window.__eclissiStageStorage!==true||parent===window||!document.referrer)return false;
 try{
  const ref=new URL(document.referrer), root=new URL('../../',location.href);
  return [new URL('fulmine/index.html',root),new URL('fulmine/',root),new URL('campagna/territorio.html',root)].some(url=>url.origin===ref.origin&&url.pathname===ref.pathname);
 }catch{return false;}
})();
function leaveEmbeddedWorkshop(){
 if(!embeddedWorkshop)return false;
 audioLeave();parent.postMessage({type:'officina-collaudo:exit',city:id},location.origin);return true;
}''')
    shell=once(shell,"$('exit').onclick=()=>showExterior(true);","$('exit').onclick=()=>{if(!leaveEmbeddedWorkshop())showExterior(true);};")
    shell=once(shell,"$('outside-choose').onclick=()=>{chooserFrom=$('outside-choose');$('chooser').showModal()};","""$('outside-choose').onclick=()=>{chooserFrom=$('outside-choose');$('chooser').showModal()};
 if(embeddedWorkshop){
  $('outside-choose').textContent='Torna alla città';
  $('outside-choose').onclick=leaveEmbeddedWorkshop;
 }""")
    shell=once(shell,"  indicateTerritory('ready');","  indicateTerritory('ready');\n  if(embeddedWorkshop)enterWorkshop();")
    shell=once(shell,'eclissi.officine-github.collaudo.v1','eclissi.staging.officine-github.collaudo.v1')
    shell=once(shell,"p==='docked'&&j&&d.balance>=j.price","p==='docked'&&j")
    shell=once(shell,"  d.balance-=j.price;d[k]=","  d[k]=")
    shell=once(shell,"d.balance+' crediti di prova'","'∞ crediti di collaudo'")
    shell=once(shell,"go.disabled=d.balance<j.price;","go.disabled=false;")
    return shell

def stage(tree):
    out={}
    def mod(name,f):
        source=tree/name
        out[name]=f(source.read_text())
    mod('campagna/territorio.html',lambda s:before_script(s,'territorio.js','./officine-ingresso-staging.js'))
    mod('fulmine/index.html',lambda s:before_script(s,'prova.js','../campagna/officine-ingresso-staging.js'))
    mod('campagna/territorio.js',change_generic)
    mod('campagna/economia.js',change_economy)
    mod('fulmine/prova.js',change_fulmine)
    mod('fulmine/regole.js',lambda s:once(s,'function ripara(s,k){if(!keys.includes(k)||!s.boss||s.riparati.has(k)||s.crediti<costo)return false;s.riparati.add(k);s.crediti-=costo;return true;}','function ripara(s,k,stage=false){if(!keys.includes(k)||(!s.boss&&!stage)||s.riparati.has(k)||(!stage&&s.crediti<costo))return false;s.riparati.add(k);if(!stage)s.crediti-=costo;return true;}'))
    mod('collaudo/officine/index.html',change_workshop)
    out['campagna/officine-ingresso-staging.js']=(HERE/'officine-ingresso-staging.js').read_text()
    return out

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('tree',type=Path,help='an isolated release output directory, never public/main')
    parser.add_argument('--apply-staging-only',action='store_true',help='write the exact checked staging patch')
    parser.add_argument('--qa-stdout',action='store_true',help='write candidate patched files as JSON to stdout without changing the tree')
    ns=parser.parse_args()
    tree=ns.tree.resolve()
    if ns.apply_staging_only and ('stag' not in tree.name.lower() and 'collaud' not in tree.name.lower()):
        raise SystemExit('Refusing to edit a directory not named staging or collaudo.')
    out=stage(tree)
    if ns.qa_stdout:
        print(json.dumps(out,ensure_ascii=False))
    elif ns.apply_staging_only:
        for name,src in out.items(): (tree/name).write_text(src)
        print('Patched staging only: '+', '.join(out))
    else:
        print('Check only: '+', '.join(out))
