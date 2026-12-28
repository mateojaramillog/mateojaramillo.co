/* Botón «Copiar para WhatsApp» de las tarjetas de la píldora */
document.addEventListener('click',async e=>{const b=e.target.closest('[data-txt]');if(!b)return;
 try{await navigator.clipboard.writeText(b.dataset.txt);b.textContent='Copiado';b.classList.add('ok')}catch(err){b.textContent='No se pudo copiar'}
 setTimeout(()=>{b.textContent='Copiar para WhatsApp';b.classList.remove('ok')},2200)});
