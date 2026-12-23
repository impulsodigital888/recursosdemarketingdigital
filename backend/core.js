'use strict';
const QUESTIONS=[
 '¿Cuánto pagarías por esto? (COP/mes)',
 '¿Cómo resuelves este problema hoy?',
 '¿Qué es lo que MÁS te gusta?',
 '¿Qué cambiarías?',
 '¿A qué tipo de negocio te dedicas?',
 '¿Cuál es tu mayor dificultad al crear contenido?',
 '¿Con qué frecuencia publicas contenido para tu negocio?',
 '¿Qué recurso usarías con mayor frecuencia?',
 '¿Qué tan probable es que contrates el plan mensual? (1–5)',
 '¿Cómo preferirías recibir y acceder a los recursos?'
];
const options={
 q5:['Comercio de productos','Servicios profesionales','Alimentos y gastronomía','Belleza y bienestar','Emprendimiento digital','Aún estoy emprendiendo','Otro'],
 q6:['Falta de tiempo','No sé qué publicar','No sé diseñar','Presupuesto limitado','No sé medir resultados','Otra'],
 q7:['Todos los días','2 a 4 veces por semana','Una vez por semana','Ocasionalmente','Nunca'],
 q8:['Plantillas de redes sociales','Calendario de contenido','Guías y tutoriales','Herramientas de diseño','Todos los anteriores'],
 q9:['1','2','3','4','5'],
 q10:['Biblioteca web','Correo electrónico','WhatsApp (enlace de descarga)','Ambos: biblioteca web y correo','Otro']
};
class InputError extends Error{}
function validate(raw){
 const get=(k,max=1000)=>{const v=String(raw[k]??'').trim();if(v.length>max)throw new InputError('El campo '+k+' supera el límite permitido.');return v;};
 const kind=get('kind',20),visitor_id=get('visitor_id',100),request_id=get('request_id',100);
 if(!['lead','survey','visit','download'].includes(kind))throw new InputError('Tipo de registro inválido.');
 if(!/^[\w-]{8,100}$/.test(visitor_id)||!/^[\w-]{8,100}$/.test(request_id))throw new InputError('Identificador inválido. Recarga la página.');
 if(get('website'))throw new InputError('El envío no es válido.');
 const record={kind,visitor_id,request_id,fecha:new Date().toISOString()};
 if(kind==='visit')return record;
 if(kind==='download'){const resource=get('resource',50);if(!['calendario','guia','editor'].includes(resource))throw new InputError('Recurso inválido.');return {...record,resource};}
 const nombre=get('nombre',100),correo=get('correo',160).toLowerCase();
 if(!nombre||!/^\S+@[^\s@]+\.[^\s@]+$/.test(correo))throw new InputError('Completa tu nombre y correo electrónico válido.');
 if(get('consentimiento')!=='si')throw new InputError('Se requiere aceptar el aviso de privacidad.');
 Object.assign(record,{nombre,correo,consentimiento:'si'});
 if(kind==='lead'){
  const plan=get('plan',80);if(!['Kit gratuito','Impulso mensual'].includes(plan))throw new InputError('Selecciona el plan de interés.');
  return {...record,plan};
 }
 const apellido=get('apellido',100);if(!apellido)throw new InputError('Completa tu apellido.');
 record.apellido=apellido;
 const rawAmount=get('q1',12);if(!/^\d+$/.test(rawAmount)||Number(rawAmount)>10000000)throw new InputError('Escribe un valor mensual válido en COP, incluido 0.');
 record.q1=Number(rawAmount);
 for(let i=2;i<=10;i++){const k='q'+i;const v=get(k,1000);if(!v)throw new InputError('Completa la pregunta '+i+'.');if(options[k]&&!options[k].includes(v))throw new InputError('Respuesta inválida en la pregunta '+i+'.');record[k]=v;}
 return record;
}
const safe=(s)=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const csvCell=(s)=>{let v=String(s??'');if(/^[=+\-@\t\r]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"';};
function metrics(records){
 const visits=records.filter(x=>x.kind==='visit'),leads=records.filter(x=>x.kind==='lead'),surveys=records.filter(x=>x.kind==='survey'),downloads=records.filter(x=>x.kind==='download');
 const unique=(rows,key)=>new Set(rows.map(x=>x[key])).size;
 const amounts=surveys.map(x=>Number(x.q1)).sort((a,b)=>a-b);
 const median=amounts.length?(amounts[Math.floor((amounts.length-1)/2)]+amounts[Math.ceil((amounts.length-1)/2)])/2:null;
 const intent=surveys.filter(s=>Number(s.q9)>=4).length;
 return {visitasRegistros:visits.length,navegadoresUnicos:unique(visits,'visitor_id'),correosUnicos:unique(leads,'correo'),formulariosValidos:unique(surveys,'correo'),descargas:downloads.length,intencionProbable:intent,porcentajeIntencion:surveys.length?Math.round(intent/surveys.length*1000)/10:null,medianaPrecioCOP:median,precioPromedioCOP:amounts.length?Math.round(amounts.reduce((a,b)=>a+b,0)/amounts.length):null,nota:'Visitas aproximadas por navegador; no equivalen necesariamente a personas. Las respuestas son registros reales capturados por este servidor.'};
}
module.exports={QUESTIONS,validate,InputError,safe,csvCell,metrics};
