'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawn,spawnSync}=require('node:child_process'),vm=require('node:vm');
const {validate,metrics}=require('../backend/core');
const root=path.resolve(__dirname,'..');
const form={kind:'survey',visitor_id:'test-visitor-id',request_id:'test-survey-id',nombre:'Prueba',apellido:'Técnica',correo:'prueba@example.invalid',consentimiento:'si',q1:'29900',q2:'Respuesta de prueba',q3:'Editor',q4:'Nada (prueba)',q5:'Comercio de productos',q6:'Falta de tiempo',q7:'Ocasionalmente',q8:'Plantillas de redes sociales',q9:'4',q10:'Biblioteca web'};
test('valida las diez preguntas y los campos obligatorios',()=>{
 const r=validate(form);assert.equal(r.q1,29900);assert.equal(r.q10,'Biblioteca web');assert.throws(()=>validate({...form,q1:''}));
 assert.throws(()=>validate({...form,correo:'sin-correo'}));assert.throws(()=>validate({...form,consentimiento:''}));assert.throws(()=>validate({...form,q9:'10'}));assert.throws(()=>validate({...form,q4:''}));
 assert.equal(validate({...form,q1:'0'}).q1,0);
 assert.equal(metrics([r]).formulariosValidos,1);
});
test('servidor local: páginas, persistencia, deduplicación, privacidad y exportación',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'impulso-test-'));const port=21000+Math.floor(Math.random()*10000);
 const server=spawn(process.execPath,['backend/server.js'],{cwd:root,env:{...process.env,PORT:String(port),IMPULSO_DATA_DIR:dir},stdio:'ignore'});const url='http://127.0.0.1:'+port;
 try{
  let found=false;for(let i=0;i<45;i++){try{const r=await fetch(url+'/api/health');if(r.ok&&(await r.json()).service==='impulso-digital'){found=true;break;}}catch{}await new Promise(r=>setTimeout(r,80));}
  assert.ok(found,'Servidor responde');
  for(const page of ['/','/encuesta.html','/editor.html','/privacidad.html','/assets/css/style.css','/assets/js/app.js','/assets/recursos/guia-marketing.pdf','/assets/img/emprendedora.webp'])assert.equal((await fetch(url+page)).status,200,page);
  const post=(data)=>fetch(url+'/api/submit',{method:'POST',body:new URLSearchParams(data)});
  assert.equal((await post({kind:'visit',visitor_id:'test-visitor-id',request_id:'test-visit-id'})).status,204);
  assert.equal((await post({kind:'download',visitor_id:'test-visitor-id',request_id:'test-download-id',resource:'calendario'})).status,204);
  assert.equal((await post({kind:'lead',visitor_id:'test-visitor-id',request_id:'test-lead-id',nombre:'Prueba',correo:'prueba@example.invalid',plan:'Kit gratuito',consentimiento:'si'})).status,200);
  const survey=await post(form);assert.equal(survey.status,200);assert.match(await survey.text(),/respuestas se guardaron correctamente/);
  const duplicate=await post({...form,request_id:'another-survey-id'});assert.match(await duplicate.text(),/Registro ya recibido/);
  assert.equal((await post({...form,correo:'invalid',request_id:'invalid-test-id'})).status,400);
  const rows=fs.readFileSync(path.join(dir,'respuestas.jsonl'),'utf8').trim().split('\n').map(JSON.parse);assert.equal(rows.length,4);assert.equal(rows.filter(r=>r.kind==='survey').length,1);
  for(const privateFile of ['/data/respuestas.jsonl','/backend/server.js','/data/exportaciones/evidencias.html'])assert.equal((await fetch(url+privateFile)).status,404);
  const exp=spawnSync(process.execPath,['backend/export.js'],{cwd:root,env:{...process.env,IMPULSO_DATA_DIR:dir}});assert.equal(exp.status,0);assert.equal(JSON.parse(fs.readFileSync(path.join(dir,'exportaciones/metricas.json'))).formulariosValidos,1);
  assert.match(fs.readFileSync(path.join(dir,'exportaciones/evidencias.html'),'utf8'),/Formulario 1/);
 }finally{await new Promise(resolve=>{server.once('exit',resolve);server.kill();setTimeout(resolve,1000)});fs.rmSync(dir,{recursive:true,force:true});}
});
test('Apps Script: se valida el mismo formulario y no incluye respuesta pública',()=>{
 const code=fs.readFileSync(path.join(root,'backend/Code.gs'),'utf8');const context=vm.createContext({Date,console});vm.runInContext(code,context);
 const res=context.parse_(form);assert.equal(res[0],'Validacion');assert.equal(res[1].length,17);assert.equal(res[1][6],29900);
 assert.throws(()=>context.parse_({...form,consentimiento:''}));assert.throws(()=>context.parse_({...form,q9:'0'}));
});
