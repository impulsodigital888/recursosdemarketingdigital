(() => {
  'use strict';
  const cfg=window.IMPULSO_CONFIG||{};
  const money=(n)=>new Intl.NumberFormat('es-CO',{style:'currency',currency:'COP',maximumFractionDigits:0}).format(n);
  document.querySelectorAll('[data-price]').forEach(e=>e.textContent=money(Number(cfg.precioMensual)||29900));
  const contact=document.getElementById('privacy-contact');
  if(contact&&cfg.correoContacto){ contact.textContent=' a través de '+cfg.correoContacto; }
  const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('#navmenu');
  if(menu&&nav){const hide=()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false')};menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',hide));}
  document.querySelectorAll('.choose-plan').forEach(a=>a.addEventListener('click',()=>{const field=document.getElementById('lead-plan');if(field)field.value=a.dataset.plan;}));
  // Únicamente testimonios reales, autorizados. Se inserta texto, nunca HTML.
  const proof=document.getElementById('testimonios');
  if(proof&&Array.isArray(cfg.testimonios)&&cfg.testimonios.some(t=>t&&t.texto&&t.nombre)){
    proof.replaceChildren();const title=document.createElement('h3');title.textContent='Experiencias de usuarios del piloto';proof.append(title);
    cfg.testimonios.filter(t=>t&&t.texto&&t.nombre).forEach(t=>{const quote=document.createElement('blockquote');quote.textContent='“'+t.texto+'”';const cite=document.createElement('cite');cite.textContent=t.nombre;quote.append(cite);proof.append(quote);});
  }
  const uuid=()=>globalThis.crypto?.randomUUID?.() || 'id-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
  let visitorId;
  try{visitorId=localStorage.getItem('impulso-visitor-v1');if(!visitorId){visitorId=uuid();localStorage.setItem('impulso-visitor-v1',visitorId);}}catch{visitorId=uuid()}
  const forms=[...document.querySelectorAll('.app-form')];
  forms.forEach(f=>{f.elements.visitor_id.value=visitorId;f.elements.request_id.value=uuid();});
  let backend='', mode='preview';
  const ready=(async()=>{
    const url=(cfg.backendUrl||'').trim();
    if(url&&/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url)){backend=url;mode='apps-script';}
    else if(url){mode='invalid';}
    else if(['localhost','127.0.0.1','[::1]'].includes(location.hostname)){
      try{const res=await fetch('/api/health',{cache:'no-store'});const info=await res.json();if(res.ok&&info.service==='impulso-digital'){backend='/api/submit';mode='local';}}catch{}
    }
    for(const f of forms){
      f.action=backend||'#';
      if(mode==='preview'||mode==='invalid'){
        const notice=document.createElement('div');notice.className='connection-message';
        notice.textContent='Formularios sin conexión: inicia el servidor local con npm start o configura el enlace de Google Apps Script antes de compartir esta página.';
        f.prepend(notice);
      }
    }
    if(backend&&(/\/(?:index\.html)?$/.test(location.pathname)||location.pathname.endsWith('/index.html'))) sendEvent('visit');
  })();
  function sendEvent(kind,resource=''){
    if(!backend)return;
    const body=new URLSearchParams({kind,visitor_id:visitorId,request_id:uuid(),resource});
    fetch(backend,{method:'POST',body,mode:mode==='apps-script'?'no-cors':'same-origin',keepalive:true}).catch(()=>{});
  }
  window.ImpulsoTrack=(name)=>{ready.then(()=>sendEvent('download',name));};
  document.querySelectorAll('.track-resource').forEach(a=>a.addEventListener('click',()=>window.ImpulsoTrack(a.dataset.resource)));
  forms.forEach(f=>f.addEventListener('submit',async(e)=>{
    e.preventDefault();
    if(!f.reportValidity())return;
    await ready;
    const status=f.querySelector('.form-status');
    if(!backend){status.textContent='No se enviaron ni guardaron datos. Configura la conexión o inicia el servidor local.';status.className='form-status error';return;}
    if(!f.checkValidity())return;
    const button=f.querySelector('button[type=submit]');
    if(button)button.disabled=true;
    status.textContent='Enviando…';status.className='form-status';
    // POST HTML estándar: no requiere CORS para el envío principal. El servidor confirma el guardado.
    HTMLFormElement.prototype.submit.call(f);
  }));
  const form=document.getElementById('survey-form'),progress=document.getElementById('survey-progress'),progressText=document.getElementById('progress-text');
  if(form&&progress){
    const fields=[...form.querySelectorAll('[required]')];const update=()=>{const n=fields.filter(x=>x.type==='checkbox'?x.checked:x.value.trim()!==''&&x.validity.valid).length;const pct=Math.round(n/fields.length*100);progress.value=pct;progressText.textContent=pct+'%';};
    form.addEventListener('input',update);form.addEventListener('change',update);update();
  }
})();
