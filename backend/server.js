'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {validate,InputError,safe}=require('./core');
const root=path.resolve(__dirname,'..');
const dataDir=process.env.IMPULSO_DATA_DIR||path.join(root,'data');
const dataFile=path.join(dataDir,'respuestas.jsonl');
const port=Number(process.env.PORT||3000);
const host=process.env.HOST||'127.0.0.1';
fs.mkdirSync(dataDir,{recursive:true,mode:0o700});
function loadRecords(){
 if(!fs.existsSync(dataFile))return [];
 return fs.readFileSync(dataFile,'utf8').split(/\r?\n/).filter(Boolean).map(line=>JSON.parse(line));
}
let records=loadRecords();
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.webp':'image/webp','.pdf':'application/pdf','.csv':'text/csv; charset=utf-8','.ttf':'font/ttf','.txt':'text/plain; charset=utf-8'};
function send(res,status,html){res.writeHead(status,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});res.end(html)}
function responsePage(title,detail){
 return '<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+safe(title)+' · Impulso Digital</title><link rel="stylesheet" href="/assets/css/style.css"><body class="inner-page"><main class="container result-page"><a class="brand" href="/"><span class="brand-symbol"><span>↗</span></span><span>Impulso <b>Digital</b></span></a><h1 style="margin-top:25px">'+safe(title)+'</h1><p>'+safe(detail)+'</p><div class="result-actions"><a class="btn btn-primary" href="/#recursos">Explorar recursos</a><a class="btn btn-outline" href="/encuesta.html">Encuesta de validación</a><a class="btn btn-outline" href="/">Inicio</a></div></main></body></html>';
}
const server=http.createServer(async(req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');res.setHeader('X-Frame-Options','DENY');
 try{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/api/health'&&req.method==='GET'){res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});return res.end(JSON.stringify({service:'impulso-digital',mode:'local'}));}
  if(url.pathname==='/api/submit'&&req.method==='POST'){
   let size=0,body='';for await(const chunk of req){size+=chunk.length;if(size>30000){return send(res,413,responsePage('Envío demasiado grande','Reduce el texto de las respuestas.'));}body+=chunk.toString('utf8');}
   const params=Object.fromEntries(new URLSearchParams(body));
   let r;try{r=validate(params)}catch(e){if(e instanceof InputError)return send(res,400,responsePage('Revisa tus datos',e.message));throw e;}
   const duplicate=records.some(x=>x.request_id===r.request_id||(r.kind==='survey'&&x.kind==='survey'&&x.correo===r.correo)||(r.kind==='lead'&&x.kind==='lead'&&x.correo===r.correo&&x.plan===r.plan));
   if(!duplicate){fs.appendFileSync(dataFile,JSON.stringify(r)+'\n',{encoding:'utf8',mode:0o600});records.push(r);}
   if(r.kind==='visit'||r.kind==='download'){res.writeHead(204);return res.end();}
   return send(res,200,responsePage(duplicate?'Registro ya recibido':'¡Gracias por participar!',duplicate?'Ya existe un registro con esos datos. No se añadió un duplicado.':r.kind==='survey'?'Tus respuestas se guardaron correctamente. Gracias por contribuir a la validación.':'Tu interés quedó guardado. Puedes empezar a usar el kit gratuito.'));
  }
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end('Método no permitido');}
  let name=decodeURIComponent(url.pathname).replace(/^\/+/, '')||'index.html';
  if(!/^(index\.html|encuesta\.html|privacidad\.html|editor\.html|config\.js|assets\/(?!.*\.\.)[a-zA-Z0-9_./-]+)$/.test(name)){res.writeHead(404);return res.end('No encontrado');}
  const dest=path.resolve(root,name);
  if(!dest.startsWith(root+path.sep)||!fs.existsSync(dest)||!fs.statSync(dest).isFile()){res.writeHead(404);return res.end('No encontrado');}
  const type=mime[path.extname(dest)]||'application/octet-stream';
  res.writeHead(200,{'Content-Type':type,'Cache-Control':name==='config.js'?'no-store':'public, max-age=60'});
  if(req.method==='HEAD')return res.end();fs.createReadStream(dest).pipe(res);
 }catch(error){console.error('Error de procesamiento:',error.message);if(!res.headersSent)send(res,500,responsePage('No se pudo completar el envío','Intenta de nuevo. No confirmamos el registro si el guardado no se completa.'));else res.end();}
});
server.listen(port,host,()=>console.log('Impulso Digital: http://'+host+':'+port+'\nDatos privados: '+dataFile+'\nPara exportarlos: npm run export'));
