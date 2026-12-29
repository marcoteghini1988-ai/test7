from pathlib import Path
import re,sys
ROOT=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).parent/'candidate'
def swap(t,a,b):
    if t.count(a)!=1: raise RuntimeError(f'anchor {a[:100]} count {t.count(a)}')
    return t.replace(a,b)
def update(path,fn):
    p=ROOT/path
    p.write_text(fn(p.read_text()))
# Shared live receipt visuals, including parent documents whose HUD is not a .helios-thread descendant.
def fx(t):
    t=swap(t,"assetto:'.helios-thread .collaudo2040-zaino,#filo-dotazione',inventory:'.helios-thread .kit53-inventory-trigger,#filo-inventario'","assetto:'.collaudo2040-zaino,#filo-dotazione',inventory:'.kit53-inventory-trigger,#filo-inventario'")
    t=swap(t,"else if(card.matches('.f1-card'))source=card.dataset.girata==='true'?card.querySelector('img.f1-card-front'):card.querySelector('img.f1-card-back');","else if(card.matches('.f1-card')){const face=card.querySelector(card.dataset.girata==='true'?'.f1-card-front':'.f1-card-back');source=face?.matches('img,svg,.case-back')?face:face?.querySelector('img,svg,.case-back');}")
    # Map real iframe source coordinates through each ancestor (Fold may scale the iframe).
    t=swap(t,"let w=window,dx=0,dy=0;","let w=window,dx=0,dy=0,sx=1,sy=1;")
    t=swap(t,"return {doc,node,rect:r,dx,dy};","return {doc,node,rect:r,dx,dy,sx,sy};")
    t=swap(t,"const f=w.frameElement,r=f.getBoundingClientRect();dx+=r.left+f.clientLeft;dy+=r.top+f.clientTop;w=w.parent;","const f=w.frameElement,r=f.getBoundingClientRect(),fx=r.width/f.offsetWidth||1,fy=r.height/f.offsetHeight||1;dx=r.left+(f.clientLeft+dx)*fx;dy=r.top+(f.clientTop+dy)*fy;sx*=fx;sy*=fy;w=w.parent;")
    t=swap(t,"return{item,dest,kind,left:r.left+dest.dx,top:r.top+dest.dy,w:r.width,h:r.height};","return{item,dest,kind,left:r.left*dest.sx+dest.dx,top:r.top*dest.sy+dest.dy,w:r.width*dest.sx,h:r.height*dest.sy};")
    t=swap(t,"wrap.append(item);(doc.fullscreenElement||doc.body).append(wrap);","wrap.append(item);(targetNode.closest('dialog[open]')||doc.fullscreenElement||doc.body).append(wrap);")
    # Replayed receipts never fake a new credit. Preview only provides explicit training; no earned destination flight.
    t=swap(t,"if(delivery==='replay')return; // do not simulate storing already-collected rewards.","if(delivery==='replay'||delivery==='preview')return; // never simulate storing unearned or already-collected rewards.")
    return t
update(Path('r80-rewards/reward-fx.js'),fx)
# Scope the single reward to the real, raised chest. The wallet verifies its own city/receipt and catalog.
def conch(t):
    return swap(t,"if(i===0)return {ok:true,cards:[ordinary[3]],note:'Anteprima: carta da definire. Nessun accredito.'};",
       "if(i===0){const r=await window.frameElement?.r160SingleReward?.claim();if(!r?.ok)return r||{ok:false,reason:'portafoglio'};return {ok:true,cards:[ordinary[3]],already:r.already===true,note:r.already?'Carta già riscattata.':'Carta ricevuta.'};}")
update(Path('campagna/conchiglia/preziosi.js'),conch)
def conchscene(t):
    t=swap(t,"if(a[0]?.cards?.some(c=>c.id==='weapon-designed-refrigerant-bassa-marea')&&/anteprima/i.test(a[0].note||''))a[0]={...a[0],preview:true,note:'Anteprima: carta da definire. Nessun accredito.'};","if(a[0]?.preview||/anteprima|preview/i.test(a[0]?.note||''))delete a[0];")
    t=swap(t,"caption.textContent=single?'Carta in anteprima':'Carte del baule ricevute'","caption.textContent=single?'Carta del baule ricevuta':'Carte del baule ricevute'")
    # Both the initial claim and old preview revisits have the same explicit scope.
    t=swap(t,"const r=await reward(i);\n   if(dead","if(i===0)d.dataset.r160Claim='single';let r;try{r=await reward(i);}finally{delete d.dataset.r160Claim;}\n   if(dead")
    t=swap(t,"try{r=await reward(i);}catch{r={ok:false,reason:'salvataggio'};}","if(i===0)d.dataset.r160Claim='single';try{r=await reward(i);}catch{r={ok:false,reason:'salvataggio'};}")
    t=swap(t,"finally{delete d.dataset.caricoInRiscossione;}","finally{delete d.dataset.caricoInRiscossione;delete d.dataset.r160Claim;}")
    return t
update(Path('campagna/conchiglia/conchiglia.js'),conchscene)
regional={
 'campagna/caveau-metallo/scene.js':'caveauWallet',
 'campagna/ghiaccio-interni/locks/scene.js':'ghiaccioWallet',
 'campagna/vento-interni/locks.js':'ventoWallet',
 'campagna/dischi-rame/scene.js':'fuocoWallet',
 'campagna/terra-interiors/locks.js':'terraWallet',
 'campagna/cassaforte-gravita/scene.js':'gravitaWallet'
}
for path,w in regional.items():
    def region(t):
        if w=='ghiaccioWallet':
            t=swap(t,"const packPreviewOnly=!['trovato','usato'].includes(localStorage.getItem(Key)), originalPhases=[st[0],st[1]];","const packPreviewOnly=true, originalPhases=[st[0],st[1]];")
        # Do not erase a legitimately won single in save or receipt persistence.
        t=t.replace("durable[0]=originalPhases[0];","")
        t=t.replace("delete receipts[0];","if(receipts[0]?.preview||/anteprima|preview/i.test(receipts[0]?.note||''))delete receipts[0];")
        t=t.replace("delete durable[0];","")
        # Other 3 cities previously stored preview receipts. Revalidate each.
        if "if(receipts[0]?.preview" not in t:
            t=swap(t,"let receipts;try{receipts=JSON.parse(localStorage.getItem(RK)||'[]')}catch{receipts=[]}","let receipts;try{receipts=JSON.parse(localStorage.getItem(RK)||'[]')}catch{receipts=[]}\n if(receipts[0]?.preview||/anteprima|preview/i.test(receipts[0]?.note||''))delete receipts[0];")
        start=t.index("if(i===0){",t.index("const reward=async i=>"))
        end=t.index("if(i===2)",start)
        t=t[:start]+"""if(i===0){d.dataset.r160Claim='single';let r;try{r=await frameElement?.r160SingleReward?.claim();}finally{delete d.dataset.r160Claim;}return r?.ok?{...r,note:r.already?'Carta già riscattata.':'Carta ricevuta.'}:r||{ok:false,reason:'catalogo'};}
  """+t[end:]
        return t
    update(Path(path),region)
# Raised chest may be tapped again during an asynchronous wallet transaction.
# Keep the busy latch through the receipt transaction, not just lid animation;
# otherwise a second tap can replace the earned receipt with a replay before Fatto.
def latch(t):
    start=t.index("async function claim(i)")
    end=t.index("\n",start)
    claim=t[start:end]
    assert "st[i]=3;save();busy=false;refresh();" in claim
    claim=claim.replace("st[i]=3;save();busy=false;refresh();","st[i]=3;save();refresh();")
    claim=claim.replace("if(i===1){const el=steps[i].el;","if(i===1){busy=false;refresh();const el=steps[i].el;")
    assert "busy=false;refresh();const el" in claim
    claim=claim.replace("if(!r?.ok){st[i]=2;","busy=false;if(!r?.ok){st[i]=2;")
    claim=claim.replace("remember(i,r);onUpdate?.();receipt(r,i);","refresh();remember(i,r);onUpdate?.();receipt(r,i);")
    assert "busy=false;if(!r?.ok)" in claim
    return t[:start]+claim+t[end:]
for path in list(regional)+['campagna/suggelli-ombra/scene.js']:
    update(Path(path),latch)
# Do not dismiss a native receipt while a wallet transaction is in flight.
# A pending pack is still cancellable before the transaction begins; thereafter
# wait the few milliseconds for the receipt so its Fatto can deliver the flight.
def settle_guard(t):
    t=swap(t,"let r;try{r=receipts[1]?{...receipts[1],already:true}:await reward(1);}catch{r={ok:false};}if(dead||packHost!==host)return;",
      "d.dataset.r160Settling='true';let r;try{r=receipts[1]?{...receipts[1],already:true}:await reward(1);}catch{r={ok:false};}finally{delete d.dataset.r160Settling;}if(dead||packHost!==host)return;")
    t=swap(t,"const hide=()=>{removePack();","const hide=()=>{if(d.dataset.r160Settling)return;removePack();")
    t=swap(t,"function close(){if(dead)return;","function close(){if(dead||busy||d.dataset.r160Settling)return;")
    # Conchiglia legacy preview recovery is a wallet operation too.
    if "mode='receipt';const close=show('Ricompensa del baule');" in t:
        t=swap(t,"if(i===0)d.dataset.r160Claim='single';let r;try{r=await reward(i);}finally{delete d.dataset.r160Claim;}","d.dataset.r160Settling='true';if(i===0)d.dataset.r160Claim='single';let r;try{r=await reward(i);}finally{delete d.dataset.r160Claim;delete d.dataset.r160Settling;}")
    return t
for path in list(regional)+['campagna/suggelli-ombra/scene.js','campagna/conchiglia/conchiglia.js']:
    update(Path(path),settle_guard)
# Bundle source can be patched on top of any other candidate using the same stable anchors.
def main(t):
    insertion="""
/* R160 four-lock single rewards: native wallet, one canonical receipt per city. */
function r160InstallLockSingle(frame,city){
 const config={acqua:['camera-della-conchiglia','refrigerant','conchigliaWallet'],metallo:['caveau-delle-leghe','metallic','caveauWallet'],ghiaccio:['cassaforte-del-permafrost','cryogenic','ghiaccioWallet'],vento:['camera-rosa-venti','aerial','ventoWallet'],fuoco:['camera-dischi-rame','plasma','fuocoWallet'],terra:['cassaforte-faglia','mineral','terraWallet'],gravita:['cassaforte-gravita','gravity','gravitaWallet']}[city];
 if(!config||!yXe()||frame.r160SingleReward)return;
 const [dialog,elt,wallet]=config,prefix='stage-r160-lock-single:'+city+':',entitlement='stage-r160-lock-single:'+city,scope=()=>{try{return !frame.hidden&&frame.isConnected&&!!frame.contentDocument?.querySelector('#'+dialog+'[open][data-room="1"][data-r160-claim="single"]')}catch{return false}};
 const available=id=>{try{const c=ue(id);return !!c&&c.elementId===elt&&c.rarita==='Rara'&&!!Td(id,'en')&&!!mc(id,'en')}catch{return false}};
 const descriptor=id=>{const c=ue(id),detail=mc(id,'it');return{id,name:detail?.name||c?.nome||c?.name||id,rarity:c?.rarita,path:Td(id,'en')||Gf(id)||Hh(id)}};
 function receive(){
   if(!scope())return{ok:false,reason:'scope'};
   const inv=Pt();
   if(inv.claimedRewards.includes(entitlement)){
     const prior=inv.claimedRewards.find(key=>key.startsWith(prefix)),id=prior?.slice(prefix.length);
     return id&&available(id)?{ok:true,already:true,cards:[descriptor(id)]}:{ok:false,reason:'ricevuta'};
   }
   let id;
   if(city==='acqua')id='weapon-designed-refrigerant-bassa-marea';
   else {const sample=frame[wallet]?.previewSingle?.();id=sample?.ok&&sample.cards?.length===1?sample.cards[0].id:null;}
   if(!available(id)||prefix.length+id.length>=120)return{ok:false,reason:'catalogo'};
   const mark=mp(inv,entitlement,0);if(!mark.ok)return{ok:false,reason:mark.reason};
   const owned={...mark.inventory.owned},limit=cv(ue(id)),before=owned[id]||0;if(before>=limit)return{ok:false,reason:'inventory_limit'};owned[id]=before+1;
   const saved=va({...mark.inventory,owned,claimedRewards:[...mark.inventory.claimedRewards,prefix+id]});
   if(!saved.claimedRewards.includes(entitlement)||!saved.claimedRewards.includes(prefix+id)||saved.owned[id]!==owned[id])return{ok:false,reason:'salvataggio'};
   return{ok:true,already:false,cards:[descriptor(id)]};
 }
 frame.r160SingleReward=Object.freeze({async claim(){if(!scope())return{ok:false,reason:'scope'};try{const r=navigator.locks?.request?await navigator.locks.request(In,receive):receive();if(r.ok)window.dispatchEvent(new Event('eclissi-shop-changed'));return r}catch{return{ok:false,reason:'salvataggio'}}}});
}
"""
    t=swap(t,"/* R155 Rimessa actual island reward wallet; preserves one-time receipts. */",insertion+"/* R155 Rimessa actual island reward wallet; preserves one-time receipts. */")
    t=swap(t,"AXe(B,z),fXe(B,z),lXe(B,z)","AXe(B,z),fXe(B,z),lXe(B,z),r160InstallLockSingle(B,z)")
    # Match the established inventory capacity of this trial (999) rather than
    # limiting reward additions to the deck-copy limit; keep exclusive L unique.
    for exclusive in ('Gn','Dn'):
        t=swap(t,f'const y=g==={exclusive}?1:i(g).category==="Robot Attack"?12:n(g);',f'const y=g==={exclusive}?1:cv(i(g));')
    t=swap(t,'const d=c===hr?1:i(c).category==="Robot Attack"?12:n(c);','const d=c===hr?1:cv(i(c));')
    t=swap(t,'y[f]=Math.min(12,(y[f]||0)+1);','if((y[f]||0)>=cv(ue(f)))return{ok:!1,reason:"inventory_limit"};y[f]=(y[f]||0)+1;')

    return t
update(Path('assets/index-4C3M3Nce.js'),main)
