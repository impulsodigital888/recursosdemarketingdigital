'use strict';
const fs=require('node:fs'),path=require('node:path'),{QUESTIONS,csvCell,metrics,safe}=require('./core');
const data=process.env.IMPULSO_DATA_DIR||path.resolve(__dirname,'../data'),input=path.join(data,'respuestas.jsonl'),dest=path.join(data,'exportaciones');
fs.mkdirSync(dest,{recursive:true,mode:0o700});
const records=fs.existsSync(input)?fs.readFileSync(input,'utf8').split(/\r?\n/).filter(Boolean).map(JSON.parse):[];
function csv(file,rows){fs.writeFileSync(path.join(dest,file),'\ufeff'+rows.map(r=>r.map(csvCell).join(';')).join('\r\n'),{mode:0o600});}
const surveys=records.filter(r=>r.kind==='survey'),leads=records.filter(r=>r.kind==='lead');
csv('encuestas.csv',[['Fecha','Nombre','Apellido','Correo',...QUESTIONS,'Consentimiento'],...surveys.map(s=>[s.fecha,s.nombre,s.apellido,s.correo,...Array.from({length:10},(_,i)=>s['q'+(i+1)]),s.consentimiento])]);
csv('registros.csv',[['Fecha','Nombre','Correo','Plan','Consentimiento'],...leads.map(s=>[s.fecha,s.nombre,s.correo,s.plan,s.consentimiento])]);
fs.writeFileSync(path.join(dest,'metricas.json'),JSON.stringify(metrics(records),null,2),{mode:0o600});
const blocks=surveys.map((s,i)=>'<article><h2>Formulario '+(i+1)+'</h2><p><b>Fecha:</b> '+safe(s.fecha)+'<br><b>Nombre(s):</b> '+safe(s.nombre)+'<br><b>Apellido(s):</b> '+safe(s.apellido)+'<br><b>Correo:</b> '+safe(s.correo)+'</p>'+QUESTIONS.map((q,j)=>'<p><b>'+safe(q)+'</b><br>'+safe(s['q'+(j+1)])+'</p>').join('')+'</article>').join('');
fs.writeFileSync(path.join(dest,'evidencias.html'),'<!doctype html><html lang="es"><meta charset="utf-8"><title>Evidencias privadas</title><style>body{font:16px Arial;max-width:900px;margin:30px auto;color:#252037}article{padding:22px;border:1px solid #ccc;border-radius:10px;margin:20px 0;break-after:page}h2{color:#632eae}p{white-space:pre-wrap;overflow-wrap:anywhere;margin:12px 0}@media print{article{break-after:page;border:0}}</style><h1>Evidencias privadas de validación</h1><p>No publicar este documento. Contiene información de participantes.</p>'+(blocks||'<p>Aún no hay respuestas reales guardadas.</p>')+'</html>',{mode:0o600});
console.log('Exportaciones privadas: '+dest+'\nEncuestas: '+surveys.length+'\nRegistros: '+leads.length);
