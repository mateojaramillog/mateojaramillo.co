/* Todos los temas: buscador y filtros */
{const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),L=$$('#fichas details').map(d=>[d,d.querySelector('small').textContent,norm(d.textContent)]);let sel='Todos';
const filtra=()=>{const q=norm($('#tBus').value.trim());let n=0;L.forEach(([d,t,x])=>{const si=(sel==='Todos'||t===sel)&&(!q||x.includes(q));d.hidden=!si;n+=si});$('#tNada').hidden=n>0};
$('#tBus').addEventListener('input',filtra);
$('#tBar').addEventListener('click',e=>{const b=e.target.closest('.tab');if(!b)return;$$('#tBar .tab').forEach(x=>x.setAttribute('aria-pressed',x===b));sel=b.textContent;filtra()})}
