/* Mi recorrido: fotos con filtro y visor */
{
const FOTOS=[
 ["aranjuez","Escuchar","Mesa de Derechos Humanos de la comuna 4, Aranjuez.","Aranjuez, comuna 4, Medellín"],
 ["seguridad","Escuchar","Reunión con la Federación de Comerciantes de Medellín.","Comuna 7, Medellín"],
 ["auditorio","Escuchar","Actualización del PBOT (Plan Básico de Ordenamiento Territorial) en Copacabana.","Copacabana, Antioquia"],
 ["paro2021","La calle","Mediación entre manifestantes e instituciones.","Medellín"],
 ["prensa","La calle","Hablando con la prensa en medio de las protestas.","Medellín"],
 ["panaderia1","La calle","Conversación con vecinos en la panadería del barrio.","Colinas de Calasanz, comuna 12"],
 ["panaderia2","La calle","Los temas del barrio, contados por los vecinos.","Colinas de Calasanz, comuna 12"],
 ["panaderia3","La calle","Reunión de vecinos, a puerta abierta y en la calle.","Colinas de Calasanz, comuna 12"],
 ["mapa2","El territorio","Mapas sobre la mesa: la gente dice dónde están los problemas.","Calarcá, Quindío"],
 ["mapa3","El territorio","Planear el territorio con quienes lo viven.","Calarcá, Quindío"],
 ["yolombo","El territorio","Camino a una vereda, después de una trocha de barro.","Yolombó, Antioquia"],
 ["barbosa","Los municipios","En el Concejo Municipal de Barbosa.","Barbosa, Antioquia"],
 ["concejo","Los municipios","En el recinto de un concejo municipal de Antioquia.","Girardota, Antioquia"],
 ["circasia","Los municipios","Taller de cartografía social en Circasia, Quindío.","Circasia, Quindío"],
 ["entrevista","Contarlo","Respondiendo preguntas en la calle.","Calarcá, Quindío"],
 ["tv","Contarlo","En el set de «Más allá de la noticia».","Medellín"]
];
const FOCO={auditorio:'50% 32%',circasia:'9% 50%',mapa2:'20% 50%',panaderia1:'50% 60%',panaderia3:'68% 50%',paro2021:'67% 50%',seguridad:'57% 50%',yolombo:'80% 50%'};/* en celular la foto se recorta: hacia dónde queda Mateo */
let gList=FOTOS,gI=0;const lb=$('#lb');
const galeria=g=>{gList=FOTOS.filter(f=>g==='Todas'||f[1]===g);$('#gal').innerHTML=gList.map((f,i)=>`<button data-foto="${i}"><img src="/img/g/${esc(f[0])}.jpg" alt="${esc(f[2])}" loading="lazy"${FOCO[f[0]]?` style="--foco:${FOCO[f[0]]}"`:''}><span>${esc(f[2])}</span></button>`).join('');$('#gal').scrollLeft=0};
const foto=i=>{gI=(i+gList.length)%gList.length;const f=gList[gI];$('#lbImg').src="/img/g/"+f[0]+'.jpg';$('#lbImg').alt=f[2];$('#lbTxt').textContent=f[2]+(f[3]?' ('+f[3]+')':'');if(!lb.open)lb.showModal()};
$('#gal').addEventListener('click',e=>{const b=e.target.closest('[data-foto]');if(b)foto(+b.dataset.foto)});
$('#lbP').onclick=()=>foto(gI-1);$('#lbS').onclick=()=>foto(gI+1);
lb.addEventListener('keydown',e=>{if(e.key==='ArrowRight')foto(gI+1);if(e.key==='ArrowLeft')foto(gI-1)});
lb.addEventListener('click',e=>{if(e.target===lb)lb.close()});

const pestR=(caja,L,fn)=>{caja.innerHTML=L.map((t,i)=>`<button class="tab" aria-pressed="${!i}">${esc(t)}</button>`).join('');caja.addEventListener('click',e=>{const b=e.target.closest('.tab');if(!b)return;caja.querySelectorAll('.tab').forEach(x=>x.setAttribute('aria-pressed',x===b));fn(b.textContent)})};
pestR($('#galBar'),['Todas',...new Set(FOTOS.map(f=>f[1]))],galeria);galeria('Todas');
document.addEventListener('click',e=>{const b=e.target.closest('[data-mv]');if(!b)return;const [id,d]=b.dataset.mv.split(','),f=document.getElementById(id);f.scrollBy({left:d*f.clientWidth*.8,behavior:QUIETO?'auto':'smooth'})});
}
