/* Plantillas de noticias, píldora, temas, videos y carruseles. Las usan la portada (sitio.js) y herramientas/generar.mjs. */
const PINTAR=(()=>{
const e=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=v=>v.toLocaleString('es-CO',{maximumFractionDigits:3});
const enl=x=>x.u?`<a href="${e(x.u)}" target="_blank" rel="noopener">${e(x.t)}</a>`:e(x.t);
const fuente=f=>f.map(enl).join('; ');
const slug=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
/* las tres primeras noticias van juntas; las demás se reparten en filas de dos o tres */
const reparte=n=>{const S=[];while(n>0){const t=n===1?1:(n===2||n===4)?2:3;for(let i=0;i<t;i++)S.push(12/t);n-=t}return S};
const noticias=L=>{const S=reparte(L.length-3);return L.map((n,i)=>`<a class="no${i?'':' p'}" style="--sp:${i<3?5:S[i-3]}" href="${e(n.u)}" target="_blank" rel="noopener">${n.i?`<div class="fo"><img src="${e(n.i)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.remove()"></div>`:''}<small>${e(n.m)} <i>en ${e(n.z)}</i></small><b>${e(n.t)}</b><span>Leer la noticia</span></a>`).join('')};
const copia=(c,dir)=>[c.k,c.num?c.num+' '+c.bajo:'',c.filas?c.filas.map(f=>f[0]+': '+num(f[1])).join(' / '):'',c.cita||'',c.txt,'Fuente: '+c.f.map(x=>x.t).join('; '),dir].filter(Boolean).join('\n\n');
const propia=(c,f,j)=>/^Medell|^Antioquia/.test(f[0])||(!c.filas.some(g=>/^Medell|^Antioquia/.test(g[0]))&&!j);
const pildora=(p,hay)=>{let q=0;const sol=p.cards.filter(c=>c.tipo!=='cita').length,dir='mateojaramillo.co'+(hay?`/pildora/${p.id}`:'');
 return p.cards.map((c,j)=>{const k=c.tipo==='cita'||(sol===3&&j===2)?'q':(q++%2?'c':'g'),mx=c.filas?Math.max(...c.filas.map(f=>f[1])):1;
  return `<article class="pc ${k}"><h3>${e(c.k)}</h3>`+
   (c.num?`<div class="nu" data-n="${e(c.num)}">${e(c.num)}</div><p class="ba">${e(c.bajo)}</p>`:'')+
   (c.filas?`<div class="brs" data-v>${c.filas.map((f,n)=>`<div class="br${propia(c,f,n)?' d':''}"><span>${e(f[0])}</span><b>${num(f[1])}</b><i style="--w:${(f[1]/mx).toFixed(3)}"></i></div>`).join('')}</div><p class="ba">${e(c.bajo)}</p>`:'')+
   (c.cita?`<p class="ci">«${e(c.cita)}»</p><img class="firma-img" src="/img/firma-noche.svg" alt="Mateo" width="150" height="45">`:'')+
   `<p class="tx">${e(c.txt)}</p><p class="fu">Fuente: ${fuente(c.f)}</p><button class="cp" data-txt="${e(copia(c,dir))}">Copiar para WhatsApp</button></article>`}).join('')};
const cuerpoFicha=f=>`<div class="es">${f.esc.map(x=>`<div><small>${e(x[0])}</small><b>${e(x[1])}</b></div>`).join('')}</div><div class="dos"><div><h4>Qué mide</h4><p>${e(f.mide)}</p><h4 style="margin-top:20px">Qué no mide</h4><ul class="nm" style="margin-top:0">${f.nomide.map(x=>`<li>${e(x)}</li>`).join('')}</ul></div><div><h4>Lo que digo</h4><p class="di">${e(f.dice)}</p></div></div><p class="fu">Actualizada el ${e(f.fecha)}. Fuentes: ${fuente(f.f)}</p>`;
const ficha=(f,hay=[])=>{const s=slug(f.preg);return `<details><summary><small>${e(f.tema)}</small><b>${e(f.preg)}</b><u></u></summary><div class="cu">${cuerpoFicha(f)}${hay.includes(s)?`<p class="fu"><a href="/temas/${s}/">Abrir este tema en su página</a></p>`:''}</div></details>`};
const video=(v,IMG)=>`<a class="vi" href="https://www.instagram.com/mateojaramillo.co/reel/${e(v[1])}/" target="_blank" rel="noopener"><figure><img src="/${e(IMG[v[0]]||'')}" alt="Portada del video: ${e(v[2])}" loading="lazy"></figure><p>${e(v[2])}</p></a>`;
/* en la portada: tres videos y la entrada a los carruseles */
const inicioVideos=(V,IMG,CARR)=>V.slice(0,3).map(v=>video(v,IMG)).join('')+`<a class="vi vc" href="/carruseles/"><span><b>Los datos completos, en carruseles</b><small>Las cifras que no cupieron en cada video, con sus fuentes, para leer y descargar.</small></span><p>Ver los ${CARR.length} carruseles</p></a>`;
return{e,num,enl,slug,noticias,pildora,cuerpoFicha,ficha,video,inicioVideos}})();
