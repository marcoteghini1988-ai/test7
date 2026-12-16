import http from 'node:http';
import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
const types={html:'text/html; charset=utf-8',js:'application/javascript; charset=utf-8',css:'text/css; charset=utf-8',webp:'image/webp',png:'image/png',glb:'model/gltf-binary'};
const base=new URL('./',import.meta.url);
const arg=(name)=>{const i=process.argv.indexOf(name);return i>=0?process.argv[i+1]:undefined;};
const port=Number(arg('--port')||process.env.PORT)||4173;
const host=arg('--host')||'0.0.0.0';
http.createServer(async(req,res)=>{
  let pathname;
  try { pathname=new URL(req.url,'http://127.0.0.1').pathname; } catch {res.writeHead(400).end();return;}
  if(pathname==='/')pathname='/index.html';
  if(!/^\/(?:index\.html|stile\.css|prova\.js|regole\.js|restauri\.js|vita\.js|registro-moto\.js|tempesta\.js|nuvole\.js|piante\.js|suono\.js|personaggi3d\.js|home-prova\.js|home-prova\.css|art\/modelli\/character-general-0[1-9]\.glb|art\/[a-z\d-]+\.(?:webp|png))$/.test(pathname)){res.writeHead(404).end();return;}
  const path=new URL('.'+pathname,base);
  try {const info=await stat(path);if(!info.isFile())throw Error('not file');res.writeHead(200,{'Content-Type':types[pathname.split('.').at(-1)],'Content-Length':info.size,'X-Content-Type-Options':'nosniff'});createReadStream(path).pipe(res);}
  catch{res.writeHead(404).end();}
}).listen(port,host,()=>console.log('Città Fulmine: http://localhost:'+port));
