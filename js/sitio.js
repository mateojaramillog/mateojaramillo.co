/* Portada. Los datos (PIL, FICHAS, VIDS, IMG, NOT, FOTOS, CARR) están en index.html; acá solo se pintan. */
{
const num=v=>v.toLocaleString('es-CO',{maximumFractionDigits:3});
const fuente=f=>f.map(x=>x.u?`<a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.t)}</a>`:esc(x.t)).join('; ');
const suave=()=>QUIETO?'auto':'smooth';
const pestanas=(caja,L,fn)=>{caja.innerHTML=L.map((t,i)=>`<button class="tab" data-i="${i}" aria-pressed="${!i}">${esc(t)}</button>`).join('');caja.addEventListener('click',e=>{const b=e.target.closest('.tab');if(!b)return;caja.querySelectorAll('.tab').forEach(x=>x.setAttribute('aria-pressed',x===b));fn(+b.dataset.i,b.textContent)})};

/* Noticias */
const reparte=n=>{const S=[];while(n>0){const t=n===1?1:(n===2||n===4)?2:3;for(let i=0;i<t;i++)S.push(12/t);n-=t}return S};
const noticias=z=>{const L=NOT.filter(n=>z==='Todas'||n.z===z),S=reparte(L.length-4);
 $('#nots').innerHTML=L.map((n,i)=>`<a class="no${i?'':' p'}" style="--sp:${i<4?5:S[i-4]}" href="${esc(n.u)}" target="_blank" rel="noopener">${n.i?`<div class="fo"><img src="${esc(n.i)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.remove()"></div>`:''}<small>${esc(n.m)} <i>en ${esc(n.z)}</i></small><b>${esc(n.t)}</b><span>Leer la noticia</span></a>`).join('')};
pestanas($('#hoyBar'),['Todas','Medellín','Antioquia'],(i,t)=>noticias(t));noticias('Todas');

/* Píldora */
const cardTxt=c=>[c.k,c.num?c.num+' '+c.bajo:'',c.filas?c.filas.map(f=>f[0]+': '+String(f[1]).replace('.',',')).join(' / '):'',c.cita||'',c.txt,'Fuente: '+c.f.map(x=>x.t).join('; '),'mateojaramillo.co'].filter(Boolean).join('\n\n');
const propia=(c,f,j)=>/^Medell|^Antioquia/.test(f[0])||(!c.filas.some(g=>/^Medell|^Antioquia/.test(g[0]))&&!j);
const pildora=i=>{const p=PIL[i];$('#pilFecha').textContent=p.dia;$('#pilTit').textContent=p.tit;let q=0;const sol=p.cards.filter(c=>c.tipo!=='cita').length;
 $('#pilCards').innerHTML=p.cards.map((c,j)=>{const k=c.tipo==='cita'||(sol===3&&j===2)?'q':(q++%2?'c':'g');const mx=c.filas?Math.max(...c.filas.map(f=>f[1])):1;
  return `<article class="pc ${k}"><h3>${esc(c.k)}</h3>`+
   (c.num?`<div class="nu" data-n="${esc(c.num)}">${esc(c.num)}</div><p class="ba">${esc(c.bajo)}</p>`:'')+
   (c.filas?`<div class="brs" data-v>${c.filas.map((f,n)=>`<div class="br${propia(c,f,n)?' d':''}"><span>${esc(f[0])}</span><b>${num(f[1])}</b><i style="--w:${(f[1]/mx).toFixed(3)}"></i></div>`).join('')}</div><p class="ba">${esc(c.bajo)}</p>`:'')+
   (c.cita?`<p class="ci">«${esc(c.cita)}»</p><img class="firma-img" src="img/firma-noche.svg" alt="Mateo" width="150" height="45">`:'')+
   `<p class="tx">${esc(c.txt)}</p><p class="fu">Fuente: ${fuente(c.f)}</p><button class="cp" data-cp="${i}-${j}">Copiar para WhatsApp</button></article>`}).join('');mirar()};
pestanas($('#pilBar'),PIL.map((p,i)=>i?p.dia.replace(/^\S+ /,'').replace(/ de \d{4}$/,''):'Hoy'),i=>pildora(i));pildora(0);
$('#pilCards').addEventListener('click',async e=>{const b=e.target.closest('[data-cp]');if(!b)return;const [i,j]=b.dataset.cp.split('-').map(Number);
 try{await navigator.clipboard.writeText(cardTxt(PIL[i].cards[j]));b.textContent='Copiado';b.classList.add('ok')}catch(err){b.textContent='No se pudo copiar'}
 setTimeout(()=>{b.textContent='Copiar para WhatsApp';b.classList.remove('ok')},2200)});

/* Temas */
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');let tSel='Todos';
const fichas=()=>{const q=norm($('#tBus').value.trim());$('#fichas').innerHTML=FICHAS.filter(f=>(tSel==='Todos'||f.tema===tSel)&&(!q||norm(JSON.stringify(f)).includes(q))).map(f=>`<details><summary><small>${esc(f.tema)}</small><b>${esc(f.preg)}</b><u></u></summary><div class="cu"><div class="es">${f.esc.map(e=>`<div><small>${esc(e[0])}</small><b>${esc(e[1])}</b></div>`).join('')}</div><div class="dos"><div><h4>Qué mide</h4><p>${esc(f.mide)}</p><h4 style="margin-top:20px">Qué no mide</h4><ul class="nm" style="margin-top:0">${f.nomide.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><div><h4>Lo que digo</h4><p class="di">${esc(f.dice)}</p></div></div><p class="fu">Actualizada el ${esc(f.fecha)}. Fuentes: ${fuente(f.f)}</p></div></details>`).join('')||'<p class="lead" style="padding:30px 0">No hay temas con esa palabra todavía. Probá con otra o contanos qué tema querés que investiguemos.</p>'};
pestanas($('#tBar'),['Todos',...new Set(FICHAS.map(f=>f.tema))],(i,t)=>{tSel=t;fichas()});$('#tBus').addEventListener('input',fichas);fichas();

/* Videos: las portadas giran un poco al pasar */
$('#car').innerHTML=VIDS.map(v=>`<a class="vi" href="https://www.instagram.com/mateojaramillo.co/reel/${esc(v[1])}/" target="_blank" rel="noopener"><figure><img src="${esc(IMG[v[0]]||'')}" alt="Portada del video: ${esc(v[2])}" loading="lazy"></figure><p>${esc(v[2])}</p></a>`).join('');
{const f=$('#car');let on=false;const gira=()=>{on=false;const m=innerWidth/2;[...f.children].forEach(v=>{const r=v.getBoundingClientRect();if(r.right<-300||r.left>innerWidth+300)return;v.style.setProperty('--g',(Math.max(-1,Math.min(1,(r.left+r.width/2-m)/m))*-24).toFixed(1))})};
 if(!QUIETO){f.addEventListener('scroll',()=>{if(!on){on=true;requestAnimationFrame(gira)}},{passive:true});addEventListener('resize',gira);gira();setTimeout(gira,400)}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-mv]');if(!b)return;const [id,d]=b.dataset.mv.split(',');const f=document.getElementById(id);f.scrollBy({left:d*f.clientWidth*.8,behavior:suave()})});

/* Carruseles: uno grande a la vez y la lista de los demás. La dirección #c-<id> abre el que corresponde. */
const lam=(c,i)=>`carruseles/${c.id}/${String(i).padStart(2,'0')}.${c.ext||'png'}`;
let act=0,todos=false;const CORTA=5;
const FLE=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d>0?'M4 12h15M13 5l7 7-7 7':'M20 12H5M11 5l-7 7 7 7'}"/></svg>`;
const carrusel=k=>{act=k;const c=CARR[k];
 $('#crs').innerHTML=`<article class="cr" id="c-${esc(c.id)}"><div><time>${esc(c.fecha)}</time><h3 class="dis t-m">${esc(c.titulo)}</h3><p class="lead">${esc(c.resumen)}</p><div class="ac"><a class="btn" href="carruseles/${esc(c.id)}/carrusel.pdf" download="${esc(c.id)}.pdf">Descargar todo (PDF)</a>${c.video?`<a class="btn b2" href="https://www.instagram.com/mateojaramillo.co/reel/${esc(c.video)}/" target="_blank" rel="noopener">Ver el video</a>`:''}</div><details><summary>Fuentes</summary><ul>${c.fuentes.map(x=>`<li>${x.u?`<a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.t)}</a>`:esc(x.t)}</li>`).join('')}</ul></details><div class="nav2 mv"><button class="ar" data-mv="lams,-1" aria-label="Láminas anteriores">${FLE(-1)}</button><button class="ar" data-mv="lams,1" aria-label="Láminas siguientes">${FLE(1)}</button></div></div><div class="fila" id="lams" tabindex="0" aria-label="Láminas del carrusel">${Array.from({length:c.n},(_,i)=>`<figure class="la"><img src="${esc(lam(c,i+1))}" alt="Lámina ${i+1} de ${c.n}: ${esc(c.titulo)}" width="1080" height="1350"${i>1?' loading="lazy"':''}><a href="${esc(lam(c,i+1))}" download="${esc(c.id)}-${String(i+1).padStart(2,'0')}.${c.ext||'png'}">Descargar lámina ${i+1}</a></figure>`).join('')}</div></article>`;lista()};
const lista=()=>{const L=CARR.map((c,k)=>[c,k]).filter(x=>todos||x[1]<=CORTA);
 $('#crl').innerHTML=L.map(([c,k])=>`<button data-k="${k}"${k===act?' aria-current="true"':''}><img src="${esc(lam(c,1))}" alt="" width="72" height="90" loading="lazy"><b>${esc(c.titulo)}</b><span>${esc(c.fecha)}</span></button>`).join('');
 const r=CARR.length-1-CORTA;$('#crMas').hidden=todos||r<1;$('#crMas').textContent=`Ver los ${r} carruseles anteriores`};
$('#crl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const c=CARR[+b.dataset.k];carrusel(+b.dataset.k);try{history.replaceState(null,'','#c-'+c.id)}catch(err){}$('.cr').scrollIntoView({block:'start',behavior:suave()})});
$('#crMas').onclick=()=>{todos=true;lista()};
carrusel(0);
const enlace=()=>{const h=decodeURIComponent(location.hash||'');if(h.indexOf('#c-')!==0)return;const k=CARR.findIndex(c=>'#c-'+c.id===h);if(k<0)return;if(k!==act||!$('.cr'))carrusel(k);const el=$('.cr'),va=()=>el.scrollIntoView({block:'start'});setTimeout(va,60);if(document.readyState!=='complete')addEventListener('load',va,{once:true})};
addEventListener('hashchange',enlace);enlace();

/* Mi recorrido */
const FOCO={auditorio:'50% 32%',circasia:'9% 50%',mapa2:'20% 50%',panaderia1:'50% 60%',panaderia3:'68% 50%',paro2021:'67% 50%',seguridad:'57% 50%',yolombo:'80% 50%'};/* en celular la foto se recorta: hacia dónde queda Mateo */
let gList=FOTOS,gI=0;const lb=$('#lb');
const galeria=g=>{gList=FOTOS.filter(f=>g==='Todas'||f[1]===g);$('#gal').innerHTML=gList.map((f,i)=>`<button data-foto="${i}"><img src="img/g/${esc(f[0])}.jpg" alt="${esc(f[2])}" loading="lazy"${FOCO[f[0]]?` style="--foco:${FOCO[f[0]]}"`:''}><span>${esc(f[2])}</span></button>`).join('');$('#gal').scrollLeft=0};
const foto=i=>{gI=(i+gList.length)%gList.length;const f=gList[gI];$('#lbImg').src='img/g/'+f[0]+'.jpg';$('#lbImg').alt=f[2];$('#lbTxt').textContent=f[2]+(f[3]?' ('+f[3]+')':'');if(!lb.open)lb.showModal()};
pestanas($('#galBar'),['Todas',...new Set(FOTOS.map(f=>f[1]))],(i,t)=>galeria(t));galeria('Todas');
$('#gal').addEventListener('click',e=>{const b=e.target.closest('[data-foto]');if(b)foto(+b.dataset.foto)});
$('#lbP').onclick=()=>foto(gI-1);$('#lbS').onclick=()=>foto(gI+1);
lb.addEventListener('keydown',e=>{if(e.key==='ArrowRight')foto(gI+1);if(e.key==='ArrowLeft')foto(gI-1)});
lb.addEventListener('click',e=>{if(e.target===lb)lb.close()});

/* Formulario */
const FORM_URL='https://script.google.com/macros/s/AKfycbyLKjpfwqXiaacjIO_Hqequ7GNPGc6nSHxhwORn0A5LMuyuJijqv-EahoHURPMdC48H/exec';
$('#fBa').addEventListener('submit',async e=>{e.preventDefault();const m=$('#baMsg'),btn=e.target.querySelector('button[type=submit]'),v=id=>document.getElementById(id).value.trim(),di=(t,mal)=>{m.textContent=t;m.classList.toggle('mal',!!mal)};
 if(!v('baLug')||!v('baTxt'))return di('Faltan datos: contanos el barrio o municipio y qué está pasando.',1);
 if(!$('#baOk').checked)return di('Para enviarlo necesitamos tu autorización de datos.',1);
 btn.disabled=true;di('Enviando...');
 try{await fetch(FORM_URL,{method:'POST',mode:'no-cors',body:new URLSearchParams({lugar:v('baLug'),texto:v('baTxt'),contacto:v('baCon'),autoriza:'si',web:v('baWeb')})});
  e.target.reset();di('Recibido. Gracias por contarnos: lo leemos todo y, si se puede medir, lo investigamos.')}
 catch(err){di('No se pudo enviar. Revisá tu conexión e intentá de nuevo.',1)}
 btn.disabled=false});
document.addEventListener('click',e=>{if(e.target.closest('[data-dlg]')){const d=$('#dlg');try{d.showModal()}catch(err){d.setAttribute('open','')}}});

/* Edad y carta */
{const n=new Date(1988,9,11),h=new Date();let e=h.getFullYear()-n.getFullYear();if(h<new Date(h.getFullYear(),9,11))e--;$$('.edad').forEach(x=>x.textContent=e)}
const abreCarta=()=>{$('#cartaMas').open=true};
$$('a[href="#carta"]').forEach(a=>a.addEventListener('click',abreCarta));if(location.hash==='#carta')abreCarta();

/* La ciudad: cuadros de una sola toma en 3D que avanzan al bajar. Solo se descargan si la portada está a la vista; en celular, la mitad de los cuadros y casi todos cuando ya se empezó a bajar. */
{const cv=$('#cv'),cx=cv.getContext('2d'),N=60,ini=$('.ini');
 const red=navigator.connection||{},poca=!!red.saveData||/2g|3g/.test(red.effectiveType||'');
 const vert=()=>innerHeight>innerWidth*1.05;let carp=vert()?'p':'h',F=[],p=0,ult=-1,viva=false,bajo=false,turno=0;
 const lotes=()=>{const s=poca?4:carp==='p'?2:1,T=[...Array(N).keys()].filter(i=>i%s===0||i===N-1),V=new Set();return[s*8,s*4,s*2,s].map(k=>T.filter(i=>!V.has(i)&&(i%k===0||i===N-1)&&V.add(i)))};
 const trae=(c,i,t)=>new Promise(ok=>{const im=new Image();im.onload=async()=>{try{await im.decode()}catch(e){}if(t===turno){F[i]=im;dib(true)}ok()};im.onerror=ok;im.src=`img/ciudad/${c}/${String(i+1).padStart(2,'0')}.webp`});
 const carga=async()=>{const t=++turno,c=carp;F=[];if(QUIETO)return;const L=lotes();for(let k=0;k<L.length;k++){if(k>1&&!bajo&&(carp==='p'||poca))await new Promise(ok=>{const v=()=>{if(bajo||scrollY>20){removeEventListener('scroll',v);ok()}};addEventListener('scroll',v,{passive:true})});if(t!==turno)return;const cola=L[k].slice();await Promise.all([0,1,2,3,4,5].map(async()=>{while(cola.length&&t===turno)await trae(c,cola.shift(),t)}))}};
 const pon=(im,a)=>{const W=cv.width,H=cv.height,s=Math.max(W/im.naturalWidth,H/im.naturalHeight),w=im.naturalWidth*s,h=im.naturalHeight*s;cx.globalAlpha=a;cx.drawImage(im,(W-w)/2,H-h,w,h)};
 const dib=f=>{const x=p*(N-1);if(!f&&Math.abs(x-ult)<.01)return;let a=Math.floor(x),b=a+1;while(a>=0&&!F[a])a--;while(b<N&&!F[b])b++;if(a<0&&b>=N)return;ult=x;ini.classList.add('fuera');cx.clearRect(0,0,cv.width,cv.height);
  const r=(x-a)/(b-a);if(a<0||b>=N||b-a>4){pon(a<0||(b<N&&r>.5)?F[b]:F[a],1);return}pon(F[a],1);if(r>.02)pon(F[b],r)};
 const talla=()=>{const d=Math.min(devicePixelRatio||1,1.75),b=cv.getBoundingClientRect(),w=Math.round(b.width*d),h=Math.round(b.height*d);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}const c=vert()?'p':'h';if(c!==carp){carp=c;ini.classList.remove('fuera');if(viva)carga()}dib(true)};
 const pasos=$$('[data-r]').map(e=>[e,...e.dataset.r.split(',').map(Number)]),lem=$('.vu .lema');SOL=()=>$('.vu').offsetHeight-120;
 escena('.vu',(q,r,h)=>{if(QUIETO){pasos[0][0].classList.add('v');return}if(q>.004)bajo=true;p=Math.min(1,q*1.04);dib();lem.style.setProperty('--h',(Math.max(0,q-.02)*150).toFixed(1));lem.style.setProperty('--o',Math.max(0,1-q*14).toFixed(2));pasos.forEach(([e,a,b])=>e.classList.toggle('v',q>=a&&q<b))});
 talla();addEventListener('resize',talla);
 setTimeout(()=>new IntersectionObserver((L,o)=>{if(L.some(x=>x.isIntersecting)){o.disconnect();viva=true;carga()}},{rootMargin:'40% 0px'}).observe($('.vu')),location.hash?900:0)}
mirar();pide();
}
