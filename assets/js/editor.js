(() => {
  const canvas=document.getElementById('post-canvas');if(!canvas)return;
  const ctx=canvas.getContext('2d');
  const brand=document.getElementById('brand-name'),headline=document.getElementById('headline'),call=document.getElementById('call'),palette=document.getElementById('palette');
  const colors={lila:['#ebd9fd','#3c1d59','#bc92e0','#ffffff'],durazno:['#ffdfc8','#713c31','#e7a08d','#fff7ed'],azul:['#dfe7ff','#232d71','#8d9fe5','#f8fbff'],verde:['#d1f2df','#104a35','#81cfa8','#f5fff8']};
  const wrap=(str,max,sz)=>{ctx.font='700 '+sz+'px Inter, Arial';const lines=[];let line='';for(const word of str.split(/\s+/)){const words=ctx.measureText(word).width>max?[...word]:[word];for(const w of words){const next=line?(words.length===1?line+' '+w:line+w):w;if(ctx.measureText(next).width>max&&line){lines.push(line);line=w}else line=next;}}if(line)lines.push(line);return lines;};
  function draw(){
    const [bg,ink,accent,paper]=colors[palette.value]||colors.lila;ctx.fillStyle=bg;ctx.fillRect(0,0,1080,1080);ctx.fillStyle=accent;ctx.beginPath();ctx.arc(1040,70,340,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(0,1080,230,0,Math.PI*2);ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=5;ctx.strokeRect(78,78,924,924);
    ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='700 39px Inter, Arial';let brandText=(brand.value.trim()||'TU MARCA').toUpperCase();while(ctx.measureText(brandText).width>850&&brandText.length>1)brandText=brandText.slice(0,-1);ctx.fillText(brandText,540,153);ctx.fillStyle=paper;ctx.fillRect(132,250,816,515);ctx.fillStyle=ink;
    const message=headline.value.trim()||'Tu mensaje aquí';let size=115,lines=wrap(message,710,size);while(lines.length>4&&size>46){size-=5;lines=wrap(message,710,size)}ctx.font='700 '+size+'px Inter, Arial';const leading=size*1.1;lines.forEach((l,i)=>ctx.fillText(l,540,507+(i-(lines.length-1)/2)*leading));
    let cta=call.value.trim()||'Conoce más';ctx.fillStyle=ink;ctx.beginPath();ctx.roundRect(160,820,760,100,50);ctx.fill();ctx.fillStyle=paper;let small=41;ctx.font='700 '+small+'px Inter, Arial';while(ctx.measureText(cta+'  ↗').width>680&&small>22){small--;ctx.font='700 '+small+'px Inter, Arial'}ctx.fillText(cta+'  ↗',540,870);
  }
  [brand,headline,call,palette].forEach(e=>{e.addEventListener('input',draw);e.addEventListener('change',draw)});document.fonts.ready.then(draw);draw();
  document.getElementById('download-image').addEventListener('click',()=>{draw();canvas.toBlob(blob=>{if(!blob)return;const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='publicacion-impulso-digital.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500);window.ImpulsoTrack?.('editor');document.getElementById('editor-status').textContent='Descarga preparada.'},'image/png');});
})();
