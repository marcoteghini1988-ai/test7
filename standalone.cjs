/* Build a self-contained offline copy from exactly the same assets and scripts as the GitHub demo. */
const fs=require('node:fs');
const {join}=require('node:path');
const src=__dirname, out=process.argv[2]||join(src,'Citta-Fulmine-villaggio.html');
const read=f=>fs.readFileSync(join(src,f),'utf8');
const art={};for(const name of fs.readdirSync(join(src,'art'))){
 if(['base.webp','abitanti-artigiani.webp','panorama.webp','panorama-restauri.webp','biblioteca-helios.webp','base-tempesta.webp','veduta-tempesta.webp','base-terrazza.webp','citta-larga.webp'].includes(name))continue;
 if(!/\.(webp|png)$/.test(name))continue;
 art[name]='data:image/'+name.split('.').at(-1)+';base64,'+fs.readFileSync(join(src,'art',name)).toString('base64');
}
const models={};for(const name of fs.readdirSync(join(src,'art','modelli')))if(name.endsWith('.glb'))models[name]='data:application/octet-stream;base64,'+fs.readFileSync(join(src,'art','modelli',name)).toString('base64');
const css=(read('stile.css')+'\n'+read('home-prova.css')).replace(/url\('\.\/art\/[a-z0-9-]+\.webp'\)/g,'none');
const appStyle='<style>'+css+'</style><style id="offline-assets"></style>';
const js='<script>globalThis.__MODELLI_FULMINE__='+JSON.stringify(models)+';globalThis.__SIX_ART__='+JSON.stringify(art)+';for(const img of document.querySelectorAll("img[data-local]")) img.src=globalThis.__SIX_ART__[img.dataset.local];const assets=__SIX_ART__;document.getElementById("offline-assets").textContent=\u0060:root{--home-valle-bg:url(${assets["home-valle.webp"]});--ampio-url:url(${assets["citta-natura.webp"]});--base-plate-url:url(${assets["base-natura.webp"]});--veduta-url:url(${assets["veduta-parte-alta.webp"]});--camera-url:url(${assets["sala-serrature.webp"]})}\u0060;</script>'+['regole.js','restauri.js','home-prova.js','prova.js','registro-moto.js','tempesta.js','nuvole.js','piante.js','vita.js','personaggi3d.js','suono.js'].map(n=>'<script>'+read(n)+'</script>').join('');
const html=read('index.html').replace('<link rel="stylesheet" href="./stile.css"><link rel="stylesheet" href="./home-prova.css">',()=>appStyle).replace(/src="\.\/art\/([a-z0-9-]+\.webp)"/g,'data-local="$1"').replace(/<script src="\.\/regole\.js".*<\/body>/,()=>js+'</body>');
if(/<script src=/.test(html))throw Error('script non incorporato');
fs.writeFileSync(out,html);
