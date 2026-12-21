import {readFile,mkdir,cp,writeFile} from 'node:fs/promises';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const here=dirname(fileURLToPath(import.meta.url));
function once(source,old,replacement,label){
 if(source.split(old).length!==2)throw new Error('Arene elementali: riferimento non univoco ('+label+')');
 return source.replace(old,replacement);
}
function patchEncounter(s){
 if(s.includes('localEncounter.models'))return s;
 s=once(s,'async function makeEncounter(canvas,base,signal){','async function makeEncounter(canvas,base,signal,localEncounter){','firma motore 3D');
 s=once(s,'new DirectionalLight(\'#8fcfff\',1.32)','new DirectionalLight(localEncounter?.ink||\'#8fcfff\',1.32)','riflessi elemento');
 s=once(s,`  ].map(async ([file,x,y,z,height,angle,hover])=>{`,`  ].map(async ([file,x,y,z,height,angle,hover],i)=>{
   if(localEncounter){file=localEncounter.models[i];if(i===1){x=.055;y=.025;z=floorDepth.soreno+.005;}}`,'modelli locali');
 s=once(s,` function resize(width,height,ratio){
  if(disposed||!width||!height)return;
  const focal=Math.max(height*.59,width*.41);
  camera.aspect=width/height;
  camera.fov=2*Math.atan(height/(2*focal))*180/Math.PI;
  camera.setViewOffset(width,height,0,height*.285,width,height);
  camera.updateProjectionMatrix();`,` function resize(width,height,ratio,placement){
  if(disposed||!width||!height)return;
  const focal=placement?placement.height*(camera.position.z-floorDepth.soreno)/.174:Math.max(height*.59,width*.41);
  camera.aspect=width/height;
  camera.fov=2*Math.atan(height/(2*focal))*180/Math.PI;
  camera.setViewOffset(width,height,0,height*.285,width,height);
  camera.updateProjectionMatrix();
  if(placement&&mixers[0]){
   const root=mixers[0].root,foot=new Vector3(root.position.x,0,root.position.z).project(camera);
   camera.setViewOffset(width,height,(foot.x+1)*width/2-placement.x,height*.285+(1-foot.y)*height/2-placement.y,width,height);
   camera.updateProjectionMatrix();
  }`,'ancoraggio al pavimento');
 return s;
}
function patchCity(s){
 if(s.includes('window.CampagnaArena?.open'))return s;
 const opening=`   if(slug==='luce'&&arenaStage()&&it.role==='arena'&&window.LuceArena?.open({`;
 s=once(s,opening,`   // The native battle/settlement bridge remains the sole authority.
   if(arenaStage()&&it.role==='arena'&&window.CampagnaArena?.open({
     slug,element:cfg.element,accent:cfg.accent,title:it.name,boss:cfg.boss,tiers:arenaTiers,
     interior:it.interior,restoredInterior:it.restoredInterior,
     state:()=>({won:wonBoss,restored:wonBoss&&restored.has(it.id),wonCount:wins.size,arenaNotice}),
     available:id=>id==='boss'?!wonBoss&&wins.size===9&&!!ponte?.active&&ponte.available('boss'):earnedArenaReady()&&ponte.available(id),
     challenge:id=>{if(id==='boss'){if(!wonBoss&&wins.size===9&&ponte?.active&&ponte.available('boss'))ponte.challenge('boss');}else startEarnedArena(id);},
     close:()=>{sceneToMap();choose('building',it.id,true,false);}
   })){
     room=it;app.dataset.scena='ispezione';app.dataset.interno=it.id;
     jade.hide();stage.hidden=true;plate.hidden=true;return;
   }
`+opening,'apertura stanza');
 const refreshing=`   if(slug==='luce'&&it.role==='arena'&&window.LuceArena?.opened)`;
 return once(s,refreshing,`   if(it.role==='arena'&&window.CampagnaArena?.opened){window.CampagnaArena.refresh();return;}
`+refreshing,'aggiornamento stanza');
}
function patchHTML(s){
 if(s.includes('./arene-elementali/room.js'))return s;
 return once(s,`<script defer src="./arena-luce/room.js"></script>`,`<script defer src="./arena-luce/room.js"></script><link rel="stylesheet" href="./arene-elementali/room.css"><script defer src="./arene-elementali/room.js"></script>`,'risorse');
}
export async function install(root){
 const d=join(resolve(root),'campagna'), job=[['territorio.js',patchCity],['territorio.html',patchHTML],['arena-luce/encounter3d.js',patchEncounter]];
 const writes=await Promise.all(job.map(async([n,fn])=>{const dest=join(d,n);return [dest,fn(await readFile(dest,'utf8'))];}));
 await mkdir(join(d,'arene-elementali'),{recursive:true});
 await cp(join(here,'campagna/arene-elementali'),join(d,'arene-elementali'),{recursive:true});
 await Promise.all(writes.map(([p,s])=>writeFile(p,s)));
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 if(!process.argv[2])throw new Error('Uso: node install.mjs <dist-stage>');
 if(process.env.STAGE_NATIVE_UNLOCKS!=='1')throw new Error('Arene elementali: solo collaudo.');
 await install(process.argv[2]);
}
