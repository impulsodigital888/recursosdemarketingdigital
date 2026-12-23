/*
 * Conector de Google Apps Script. Copia ESTE archivo en el proyecto de
 * Apps Script de tu Google Sheet. Completa el ID de la hoja y el sitio.
 * La hoja debe permanecer privada. No se devuelven respuestas por HTTP.
 */
const SETTINGS = {
  SPREADSHEET_ID: '19NpxUwj-IO5cmsloaHJseffGOh59DoUpLX8Vd0XhtZc',
  PUBLIC_SITE_URL: 'https://impulsodigital888.github.io/recursosdemarketingdigital/'
};
const Q = [
 '¿Cuánto pagarías por esto? (COP/mes)','¿Cómo resuelves este problema hoy?','¿Qué es lo que MÁS te gusta?','¿Qué cambiarías?',
 '¿A qué tipo de negocio te dedicas?','¿Cuál es tu mayor dificultad al crear contenido?','¿Con qué frecuencia publicas contenido para tu negocio?',
 '¿Qué recurso usarías con mayor frecuencia?','¿Qué tan probable es que contrates el plan mensual? (1–5)','¿Cómo preferirías recibir y acceder a los recursos?'
];
const CHOICES={
 q5:['Comercio de productos','Servicios profesionales','Alimentos y gastronomía','Belleza y bienestar','Emprendimiento digital','Aún estoy emprendiendo','Otro'],
 q6:['Falta de tiempo','No sé qué publicar','No sé diseñar','Presupuesto limitado','No sé medir resultados','Otra'],
 q7:['Todos los días','2 a 4 veces por semana','Una vez por semana','Ocasionalmente','Nunca'],
 q8:['Plantillas de redes sociales','Calendario de contenido','Guías y tutoriales','Herramientas de diseño','Todos los anteriores'],
 q9:['1','2','3','4','5'],
 q10:['Biblioteca web','Correo electrónico','WhatsApp (enlace de descarga)','Ambos: biblioteca web y correo','Otro']
};
const HEADERS={
 Visitas:['Fecha','Identificador de navegador','ID de registro'],
 Descargas:['Fecha','Identificador de navegador','ID de registro','Recurso'],
 Registros:['Fecha','Identificador de navegador','ID de registro','Nombre','Correo','Plan','Consentimiento'],
 Validacion:['Fecha','Identificador de navegador','ID de registro','Nombre','Apellido','Correo',...Q,'Consentimiento']
};
function prepararHojas(){
 const book=SpreadsheetApp.openById(SETTINGS.SPREADSHEET_ID);
 Object.keys(HEADERS).forEach(name=>{
  let sheet=book.getSheetByName(name);if(!sheet)sheet=book.insertSheet(name);
  if(sheet.getLastRow()===0){
   sheet.getRange(1,1,1,HEADERS[name].length).setValues([HEADERS[name]]);
   sheet.setFrozenRows(1);
   sheet.getRange(1,1,1,HEADERS[name].length).setBackground('#5924b4').setFontColor('#ffffff').setFontWeight('bold').setWrap(true);
  }
 });
}
function doGet(){return HtmlService.createHtmlOutput('<p>Impulso Digital: endpoint de registro activo. No muestra información privada.</p>');}
function parse_(p){
 const read=(k,max=1000)=>{let v=String(p[k]||'').trim();if(v.length>max)throw Error('Campo demasiado largo.');return v;};
 const kind=read('kind',20),id=read('visitor_id',100),rid=read('request_id',100);
 if(!['lead','survey','visit','download'].includes(kind)||!/^[-\w]{8,100}$/.test(id)||!/^[-\w]{8,100}$/.test(rid)||read('website'))throw Error('Envío inválido.');
 const base=[new Date(),id,rid];if(kind==='visit')return ['Visitas',base,null];
 if(kind==='download'){const resource=read('resource',50);if(!['editor','calendario','guia'].includes(resource))throw Error('Recurso inválido.');return ['Descargas',base.concat([resource]),null];}
 const nombre=read('nombre',100),correo=read('correo',160).toLowerCase();
 if(!nombre||!/^\S+@[^\s@]+\.[^\s@]+$/.test(correo)||read('consentimiento')!=='si')throw Error('Nombre, correo y consentimiento son obligatorios.');
 if(kind==='lead'){
  const plan=read('plan',80);if(!['Kit gratuito','Impulso mensual'].includes(plan))throw Error('Plan inválido.');
  return ['Registros',base.concat([nombre,correo,plan,'si']),{correo,plan}];
 }
 const apellido=read('apellido',100),amount=read('q1',12);if(!apellido||!/^\d+$/.test(amount)||Number(amount)>10000000)throw Error('Completa tu apellido y un precio válido.');
 const answers=[Number(amount)];
 for(let i=2;i<=10;i++){const k='q'+i,v=read(k);if(!v||(CHOICES[k]&&!CHOICES[k].includes(v)))throw Error('Revisa la pregunta '+i+'.');answers.push(v);}
 return ['Validacion',base.concat([nombre,apellido,correo],answers,['si']),{correo}];
}
function safeCell_(v){return typeof v==='string'&&/^[=+\-@\t\r]/.test(v)?"'"+v:v;}
function esc_(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function result_(title,detail){
 const site=/^https:\/\/[\w.-]+(?:\/[^"'<>\s]*)?$/.test(SETTINGS.PUBLIC_SITE_URL)?SETTINGS.PUBLIC_SITE_URL.replace(/\/?$/,'/'):'';
 const btn=site?'<a href="'+esc_(site)+'#recursos" target="_top">Volver a los recursos</a><a class="secondary" href="'+esc_(site)+'encuesta.html" target="_top">Encuesta</a>':'<p>Vuelve a la landing mediante el botón Atrás del navegador.</p>';
 return HtmlService.createHtmlOutput('<!doctype html><html lang="es"><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Impulso Digital</title><style>body{background:#f4f0fb;font:16px Arial;color:#211939;padding:20px;margin:0}main{max-width:640px;background:white;margin:50px auto;padding:30px;border-radius:18px}h1{font-size:32px;color:#5725ae}p{line-height:1.5}a{display:inline-block;background:#6426bd;color:white;padding:12px 16px;margin:5px;border-radius:9px;text-decoration:none}.secondary{background:#e8dafa;color:#4e278d}</style></head><body><main><b>IMPULSO DIGITAL</b><h1>'+esc_(title)+'</h1><p>'+esc_(detail)+'</p>'+btn+'</main></body></html>');
}
function doPost(e){
 let parsed;try{parsed=parse_(e.parameter||{});}catch(err){return result_('Revisa tus respuestas',err.message);}
 const lock=LockService.getScriptLock();
 try{
  lock.waitLock(15000);const book=SpreadsheetApp.openById(SETTINGS.SPREADSHEET_ID);
  const [name,row,identity]=parsed;const sheet=book.getSheetByName(name);if(!sheet)throw Error('Ejecuta prepararHojas primero.');
  const last=sheet.getLastRow();let duplicate=false;
  if(last>1){
   const existing=sheet.getRange(2,1,last-1,HEADERS[name].length).getValues();
   duplicate=existing.some(r=>String(r[2])===row[2]||(identity&&name==='Validacion'&&String(r[5]).toLowerCase()===identity.correo)||(identity&&name==='Registros'&&String(r[4]).toLowerCase()===identity.correo&&r[5]===identity.plan));
  }
  if(!duplicate){sheet.appendRow(row.map(safeCell_));SpreadsheetApp.flush();}
  if(name==='Visitas'||name==='Descargas')return ContentService.createTextOutput('ok');
  return result_(duplicate?'Registro ya recibido':'¡Gracias por participar!',duplicate?'Ya existe un registro con esos datos. No se añadió un duplicado.':name==='Validacion'?'Tus respuestas se guardaron correctamente.':'Tu interés se guardó correctamente. Puedes explorar el kit gratuito.');
 }catch(err){console.error(err.message);return result_('No se pudo confirmar el envío','Por favor intenta nuevamente. Revisa también la configuración de la conexión.');}
 finally{if(lock.hasLock())lock.releaseLock();}
}
function actualizarMetricas(){
 const book=SpreadsheetApp.openById(SETTINGS.SPREADSHEET_ID);
 const get=name=>{const s=book.getSheetByName(name);if(!s||s.getLastRow()<2)return [];return s.getRange(2,1,s.getLastRow()-1,HEADERS[name].length).getValues();};
 const visits=get('Visitas'),leads=get('Registros'),surveys=get('Validacion'),downloads=get('Descargas');
 const amounts=surveys.map(r=>Number(r[6])).sort((a,b)=>a-b),n=amounts.length,median=n?(amounts[Math.floor((n-1)/2)]+amounts[Math.ceil((n-1)/2)])/2:'Sin datos';
 const good=surveys.filter(r=>Number(r[14])>=4).length;
 const rows=[['Indicador','Resultado'],['Visitas registradas',visits.length],['Navegadores únicos aproximados',new Set(visits.map(r=>r[1])).size],['Correos únicos de interesados',new Set(leads.map(r=>r[4])).size],['Formularios únicos',new Set(surveys.map(r=>r[5])).size],['Descargas registradas',downloads.length],['Mediana precio COP/mes',median],['Intención probable/muy probable',good],['Porcentaje de intención probable',n?Math.round(good/n*1000)/10+'%':'Sin datos']];
 let sheet=book.getSheetByName('Metricas');if(!sheet)sheet=book.insertSheet('Metricas');sheet.clear();sheet.getRange(1,1,rows.length,2).setValues(rows);sheet.autoResizeColumns(1,2);sheet.getRange(1,1,1,2).setBackground('#5924b4').setFontColor('white').setFontWeight('bold');
}
function crearEvidencias(){
 const book=SpreadsheetApp.openById(SETTINGS.SPREADSHEET_ID),src=book.getSheetByName('Validacion');
 const rows=src.getLastRow()>1?src.getRange(2,1,src.getLastRow()-1,HEADERS.Validacion.length).getValues():[];
 let sheet=book.getSheetByName('Evidencias');if(!sheet)sheet=book.insertSheet('Evidencias');sheet.clear();
 const out=[];rows.forEach((r,i)=>{out.push(['Formulario '+(i+1),'Respuesta'],['Fecha',r[0]],['Nombre(s)',r[3]],['Apellido(s)',r[4]],['Correo',r[5]]);Q.forEach((q,j)=>out.push([q,safeCell_(r[6+j])]));out.push(['Consentimiento',r[16]],['','']);});
 if(!out.length)out.push(['Aún no hay respuestas reales','']);
 sheet.getRange(1,1,out.length,2).setValues(out);sheet.setColumnWidth(1,410);sheet.setColumnWidth(2,470);sheet.getDataRange().setWrap(true);
 for(let i=1;i<=out.length;i+=17){sheet.getRange(i,1,1,2).setBackground('#5924b4').setFontColor('white').setFontWeight('bold');}
}
