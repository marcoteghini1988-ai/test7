/* Entry isolata: profilo usa-e-getta su dominio della prova, mai quello di produzione. */
try {
 if(!localStorage.getItem('eclissi_profile'))localStorage.setItem('eclissi_profile',JSON.stringify({nickname:'Pilota'}));
 localStorage.setItem('eclissi_lang','it');
}catch{}
const root=document.getElementById('root');
const entry=new MutationObserver(()=>{
 const splash=root.firstElementChild;
 if(splash&&splash.textContent.includes('ECLISSI')&&splash.textContent.includes('TOCCA OVUNQUE PER ENTRARE')) {
  entry.disconnect();splash.click();
 }
});
entry.observe(root,{childList:true,subtree:true});
