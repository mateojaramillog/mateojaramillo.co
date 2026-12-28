/* Portada. Los datos (PIL, FICHAS, VIDS, IMG, NOT, FOTOS, CARR) están en index.html y las plantillas en pintar.js. HAY dice qué páginas propias existen: lo escribe herramientas/generar.mjs. */
{
const suave=()=>QUIETO?'auto':'smooth';
const pestanas=(caja,L,fn)=>{caja.innerHTML=L.map((t,i)=>`<button class="tab" data-i="${i}" aria-pressed="${!i}">${esc(t)}</button>`).join('');caja.addEventListener('click',e=>{const b=e.target.closest('.tab');if(!b)return;caja.querySelectorAll('.tab').forEach(x=>x.setAttribute('aria-pressed',x===b));fn(+b.dataset.i,b.textContent)})};

/* Noticias */
let zN='Todas',todasN=false;const CUANTAS=3;
const noticias=()=>{const L=NOT.filter(n=>zN==='Todas'||n.z===zN);$('#nots').innerHTML=PINTAR.noticias(todasN?L:L.slice(0,CUANTAS));
 const r=L.length-CUANTAS,b=$('#notMas');b.hidden=todasN||r<1;b.textContent=r===1?'Ver una noticia más':`Ver ${r} noticias más`};
$('#notMas').onclick=()=>{todasN=true;noticias();$('#nots').children[CUANTAS]?.focus({preventScroll:true})};
pestanas($('#hoyBar'),['Todas','Medellín','Antioquia'],(i,t)=>{zN=t;todasN=false;noticias()});noticias();

/* Píldora */
const pildora=i=>{const p=PIL[i],e=$('#pilEnl'),hay=HAY.pil.includes(p.id);$('#pilFecha').textContent=p.dia;$('#pilTit').textContent=p.tit;$('#pilCards').innerHTML=PINTAR.pildora(p,hay);e.hidden=!hay;e.href=`/pildora/${p.id}/`;mirar()};
pestanas($('#pilBar'),PIL.map(p=>p.id===new Date().toLocaleDateString('sv-SE',{timeZone:'America/Bogota'})?'Hoy':p.dia.replace(/^\S+ /,'').replace(/ de \d{4}$/,'')),i=>pildora(i));pildora(0);

/* Temas */
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');let tSel='Todos';
const fichas=()=>{const q=norm($('#tBus').value.trim());$('#fichas').innerHTML=FICHAS.filter(f=>(tSel==='Todos'||f.tema===tSel)&&(!q||norm(JSON.stringify(f)).includes(q))).map(f=>PINTAR.ficha(f,HAY.temas)).join('')||'<p class="lead" style="padding:30px 0">No hay temas con esa palabra todavía. Probá con otra o contanos qué tema querés que investiguemos.</p>'};
pestanas($('#tBar'),['Todos',...new Set(FICHAS.map(f=>f.tema))],(i,t)=>{tSel=t;fichas()});$('#tBus').addEventListener('input',fichas);fichas();

/* Videos: las portadas giran un poco al pasar */
$('#car').innerHTML=VIDS.slice(0,6).map(v=>PINTAR.video(v,IMG)).join('');$('#vidMas').textContent=`Ver los ${VIDS.length} videos`;
{const f=$('#car');let on=false;const gira=()=>{on=false;const m=innerWidth/2;[...f.children].forEach(v=>{const r=v.getBoundingClientRect();if(r.right<-300||r.left>innerWidth+300)return;v.style.setProperty('--g',(Math.max(-1,Math.min(1,(r.left+r.width/2-m)/m))*-24).toFixed(1))})};
 if(!QUIETO){f.addEventListener('scroll',()=>{if(!on){on=true;requestAnimationFrame(gira)}},{passive:true});addEventListener('resize',gira);gira();setTimeout(gira,400)}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-mv]');if(!b)return;const [id,d]=b.dataset.mv.split(',');const f=document.getElementById(id);f.scrollBy({left:d*f.clientWidth*.8,behavior:suave()})});

/* Carruseles: uno grande a la vez y la lista de los demás. La dirección #c-<id> abre el que corresponde. */
const lam=(c,i)=>`carruseles/${c.id}/${String(i).padStart(2,'0')}.${c.ext||'png'}`;
let act=0,todos=false;const CORTA=3;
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
 escena('.vu',(q,r,h)=>{if(QUIETO){pasos[0][0].classList.add('v');return}if(q>.004)bajo=true;p=Math.min(1,q*1.04);dib();lem.style.setProperty('--h',(Math.max(0,q-.05)*62).toFixed(1));lem.style.setProperty('--o',Math.max(0,1-q*5).toFixed(2));pasos.forEach(([e,a,b])=>e.classList.toggle('v',q>=a&&q<b))});
 talla();addEventListener('resize',talla);
 setTimeout(()=>new IntersectionObserver((L,o)=>{if(L.some(x=>x.isIntersecting)){o.disconnect();viva=true;carga()}},{rootMargin:'40% 0px'}).observe($('.vu')),location.hash?900:0)}
/* Casitas en las montañas que separan las secciones: se van prendiendo al bajar */
$$('[data-casas]').forEach((el,num)=>{const cv=document.createElement('canvas'),cx=cv.getContext('2d');el.append(cv);
 const pts=s=>[...el.querySelector(s).getAttribute('d').matchAll(/L([\d.]+) ([\d.]+)/g)].map(m=>+m[2]),A=pts('.r1'),B=pts('.r2'),en=(P,x)=>{const k=Math.min(P.length-1,x*(P.length-1)),i=Math.floor(k);return P[i]+((P[i+1]??P[i])-P[i])*(k-i)};
 const fr=el.dataset.casas==='frente';/* la montaña de adelante tapa a la de atrás: las casas van sobre la que se vea */let C=[],W=0,H=0,ult=-1;
 const arma=()=>{const d=Math.min(devicePixelRatio||1,2);W=el.clientWidth;H=el.clientHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);let z=7+num*5021;const az=()=>(z=(z*16807)%2147483647)/2147483647;C=[];
  const u=W<821?4:6,n=Math.round(W*H/(u*u)/1.5);for(let i=0;i<n;i++){const x=az(),f=az()**.75,m=.5+.5*Math.sin(x*23+1+num*2.1)*Math.sin(x*9+2+num*1.3);if(az()>(.06+.94*m*m)*(.25+.75*f))continue;const g=.6+.55*f;C.push({x,f,w:g*u*(.8+az()*.5),h:g*u*(.9+az()*.8),c:['#2B456B','#35517A','#4A5673','#6B5560','#23395B'][Math.floor(az()*5)],l:az(),t:az()})}
  C.sort((a,b)=>a.f-b.f);ult=-1};
 const dib=q=>{if(Math.abs(q-ult)<.004)return;ult=q;cx.clearRect(0,0,W,H);const e=H/180;C.forEach(c=>{const ya=(en(A,c.x)+q*46)*e,yb=(en(B,c.x)+(1-q)*34)*e,y1=fr?Math.min(ya,yb):ya,y=y1+7+c.f*Math.max(0,H-y1),x=c.x*W;if(!fr&&y>yb)return;
   const b=Math.min(1,(H-y)/(H*.16));if(b<=0)return;cx.globalAlpha=.9*b;cx.fillStyle=c.c;cx.fillRect(x,y-c.h,c.w,c.h);if(c.l<.62&&q>.12+c.t*.4){cx.globalAlpha=b;cx.fillStyle=c.l<.025?'#C6F432':c.l<.3?'#FFE9C4':'#FFC56E';const v=Math.max(1.4,c.w*.38);cx.fillRect(x+c.w*.3,y-c.h*.7,v,v)}})};
 arma();addEventListener('resize',()=>{arma();pide()});ESC.push([el,(q,r,h)=>dib(QUIETO?.6:Math.min(1,Math.max(0,(h-r.top)/(h+r.height))))])});
mirar();pide();
}
