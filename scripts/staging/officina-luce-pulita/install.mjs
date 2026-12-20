import {readFile,writeFile} from 'node:fs/promises';
import {basename,join,resolve} from 'node:path';

const root=resolve(process.argv[2]||'.');
if(process.env.ECLISSI_STAGE_ONLY!=='1'||basename(root)!=='dist-staging')throw Error('Solo nel gioco di collaudo.');
const roomPath=join(root,'collaudo','officine','index.html');
const one=(source,oldText,newText,label)=>{
 if(source.split(oldText).length!==2)throw Error('Officina delle Lenti: aggancio non univoco: '+label);
 return source.replace(oldText,()=>newText);
};
let room=await readFile(roomPath,'utf8');
room=one(room,'</style></head>',`</style><style id="luce-officina-intestazione">
 #luce-workshop-title{display:none}
 #inside[data-app-luce] .approved-village-panel-head{display:flex;align-items:center;gap:10px;right:max(9px,env(safe-area-inset-right));pointer-events:none}
 #inside[data-app-luce] #exit{flex:none;pointer-events:auto}
 #inside[data-app-luce] #luce-workshop-title{
  display:block;margin:0;color:#ffebbe;font:700 clamp(16px,4.2vw,22px)/1.15 Georgia,serif;
  text-shadow:0 2px 6px #21170d,0 1px 3px #20160a;overflow-wrap:normal;
 }
 #inside[data-app-luce] :is(.helios-tools,.bay-caption){display:none!important}
 </style></head>`,'stile della sala');
room=one(room,'</svg></button></div>\n<div class="helios-tools">','</svg></button><h1 id="luce-workshop-title">Officina delle Lenti</h1></div>\n<div class="helios-tools">','nome ufficiale');
room=one(room," $('inside').querySelector('.machine-bay').setAttribute('aria-label','Officina di '+cfg.title);",` $('inside').toggleAttribute('data-app-luce',id==='luce');
 $('inside').querySelector('.machine-bay').setAttribute('aria-label',id==='luce'?'Officina delle Lenti':'Officina di '+cfg.title);`,'ambito Luce');
await writeFile(roomPath,room);
