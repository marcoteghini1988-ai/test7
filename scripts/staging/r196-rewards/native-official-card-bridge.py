#!/usr/bin/env python3
import sys
from pathlib import Path
# Additive generic native renderer: same official component and CSS as acquired fragment packs.
bridge=r'''
/* R197 official chest card rendering. No inventory mutations and no substitute artwork. */
function r197InstallRewardFace(frame,city){
 const element={fulmine:'ionic',luce:'radiant',acqua:'refrigerant',ombra:'void',metallo:'metallic',ghiaccio:'cryogenic',vento:'aerial',fuoco:'plasma',terra:'mineral',gravita:'gravity'}[city];
 if(!element||!yXe()||frame.r197RewardFace)return;
 const mounted=new Map();let watcher=null,installedDocument=null;
 function canFace(id){try{const card=ue(id),f=mc(id,'en');return typeof id==='string'&&id.length<120&&!!card&&card.id===id&&card.elementId===element&&card.playable!==false&&!card.archiveOnly&&!!Td(id,'en')&&!!f&&!!f.name&&Number(Pt().owned[id]||0)>0}catch{return false}}
 class RewardFaceGuard extends ni.Component{constructor(p){super(p);this.state={failed:false}}static getDerivedStateFromError(){return{failed:true}}render(){return this.state.failed?null:this.props.children}}
 function clean(){for(const [el,item] of mounted){mounted.delete(el);item.root.unmount()}watcher?.disconnect();watcher=null;installedDocument=null}
 function setup(doc){if(installedDocument===doc)return;if(installedDocument)clean();installedDocument=doc;
  if(!doc.getElementById('r197-reward-native-style')){const st=doc.createElement('style');st.id='r197-reward-native-style';st.textContent=qz+'\n'+Pz+'\n[data-r197-native-face]>.full-bleed-face{width:100%!important;height:100%!important;max-height:none!important;margin:0!important;aspect-ratio:2/3;display:block}[data-r197-native-face]>.full-bleed-face>img{width:100%!important;height:100%!important;object-fit:contain;display:block}';doc.head.append(st)}
  watcher=new MutationObserver(()=>{for(const [el,item] of mounted)if(!el.isConnected){mounted.delete(el);item.root.unmount()}});watcher.observe(doc.body,{childList:true,subtree:true});doc.defaultView?.addEventListener('pagehide',clean,{once:true});
 }
 function mountFace(host,id){let doc;try{doc=frame.contentDocument;if(!doc||host?.ownerDocument!==doc||frame.hidden||!frame.isConnected||!canFace(id))return false;setup(doc)}catch{return false}
  host.dataset.r197NativeFace=id;host.dataset.r197CardId=id;
  queueMicrotask(()=>{if(!host.isConnected||frame.hidden||!frame.isConnected||!canFace(id))return;try{let item=mounted.get(host);if(!item){item={root:mv.createRoot(host)};mounted.set(host,item)}item.root.render(ni.createElement(RewardFaceGuard,{key:id},ni.createElement(kl,{cardId:id,language:'en',fallback:null}))) }catch{host.dataset.r197NativeError='true'}});return true;
 }
 frame.r197RewardFace=Object.freeze({canFace,mountFace});
}
'''
def patch(src):
 marker='/* R160 four-lock single rewards: native wallet, one canonical receipt per city. */'
 assert src.count(marker)==1
 src=src.replace(marker,bridge+'\n'+marker,1)
 target='r160InstallLockSingle(B,z)):d.current.delete(z)'
 assert src.count(target)==1
 src=src.replace(target,'r160InstallLockSingle(B,z),r197InstallRewardFace(B,z)):d.current.delete(z)',1)
 targets=['frontFor:e=>Vz(e,"it")||uN(e)','frontFor:e=>e===s5?"/test7/collaudo-gioco/fulmine/frammento/quervaldissio.webp":Vz(e,"it")||uN(e)']
 for old in targets:
  assert src.count(old)==1,old
  src=src.replace(old,'frontFor:e=>Td(e,"en")&&mc(e,"en")?Td(e,"en"):null',1)
 return src
if __name__=='__main__':
 a,b=map(Path,sys.argv[1:]);b.write_text(patch(a.read_text()))
