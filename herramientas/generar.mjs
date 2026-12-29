/* Crea las páginas propias de cada píldora, tema y carrusel, la de videos y la de fotos, y deja el contenido
   del día escrito en index.html para que lo lean los buscadores. Se corre después de cambiar los datos:
   node herramientas/generar.mjs */
import fs from 'node:fs';import vm from 'node:vm';import path from 'node:path';import {fileURLToPath} from 'node:url';
const R=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),lee=f=>fs.readFileSync(path.join(R,f),'utf8');
const pon=(f,t)=>{const p=path.join(R,f);if(fs.existsSync(p)&&fs.readFileSync(p,'utf8')===t)return;fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,t);console.log('escrito',f)};
const hayPag=f=>fs.existsSync(path.join(R,f,'index.html'));
let ini=lee('index.html');
const datos=[...ini.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(t=>t.includes('const PIL='));
const {PIL,FICHAS,VIDS,IMG,NOT,CARR,P}=vm.runInNewContext(lee('js/pintar.js')+datos+';({PIL,FICHAS,VIDS,IMG,NOT,CARR,P:PINTAR})');
const e=P.e,W='https://mateojaramillo.co',MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const iso=t=>{const m=t.match(/(\d+) de (\S+) de (\d{4})/);return m?`${m[3]}-${String(MES.indexOf(m[2])+1).padStart(2,'0')}-${m[1].padStart(2,'0')}`:''};
const recorte=(t,n=158)=>t.length<=n?t:t.slice(0,n-3).replace(/\s+\S*$/,'')+'...';
/* menú y pie iguales a los de las otras páginas internas */
const base=lee('como-trabajo/index.html'),menu=base.slice(base.indexOf('<header class="top">'),base.indexOf('<main>')),pie=base.slice(base.indexOf('<footer'),base.indexOf('</footer>')+9);
const hoja=({dir,tit,desc,img='/img/hero.jpg',tipo='article',fecha,miga,cuerpo,js=''})=>`<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#0E1A2B">
<title>${e(tit)} | Mateo Jaramillo</title>
<meta name="description" content="${e(recorte(desc))}">
<link rel="canonical" href="${W+dir}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta property="og:type" content="${tipo}">
<meta property="og:locale" content="es_CO">
<meta property="og:title" content="${e(tit)}">
<meta property="og:description" content="${e(recorte(desc))}">
<meta property="og:image" content="${W+img}">
<meta property="og:url" content="${W+dir}">
<meta name="twitter:card" content="summary_large_image">
${fecha?`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'Article',headline:tit,datePublished:fecha,image:W+img,mainEntityOfPage:W+dir,author:{'@type':'Person',name:'Mateo Jaramillo Gallego',url:W+'/'}}).replace(/</g,'\\u003c')}</script>\n`:''}<link rel="preload" href="/fonts/anybody.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/familjen.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/marca.css?v=3">
<link rel="stylesheet" href="/css/sitio.css?v=6">
</head>
<body>
${menu}<main>
<section class="sec hoja"><div class="in">
  <p class="miga"><a href="/">Inicio</a> / ${miga}</p>
${cuerpo}
</div></section>
</main>

${pie}
<script src="/js/marca.js?v=3"></script>
${js}<script data-goatcounter="https://mateojaramillo.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>
</body>
</html>
`;
const mapa=[];

/* Píldoras: en index.html quedan las siete últimas; acá se guardan todas */
const ARCH='pildora/datos.json',arch=fs.existsSync(path.join(R,ARCH))?JSON.parse(lee(ARCH)):{};
PIL.forEach(p=>arch[p.id]=p);pon(ARCH,JSON.stringify(arch,null,1)+'\n');
const pils=Object.values(arch).sort((a,b)=>a.id<b.id?1:-1),li=p=>`<li><a href="/pildora/${p.id}/"><small>${e(p.dia.replace(/^\S+ /,''))}</small>${e(p.tit)}</a></li>`;
pils.forEach((p,i)=>{const dir=`/pildora/${p.id}/`,ot=[pils[i-1],pils[i+1],pils[i+2]].filter(Boolean);mapa.push([dir,p.id]);
 pon(dir.slice(1)+'index.html',hoja({dir,tit:recorte(p.tit,110),desc:p.tit,fecha:p.id,miga:`<a href="/pildora/">Píldora diaria</a> / ${e(p.dia)}`,js:'<script src="/js/copiar.js?v=1"></script>\n',
 cuerpo:`  <h1 class="pt">${e(p.tit)}</h1>\n  <div class="pd">${P.pildora(p,true)}</div>${ot.length?`\n  <h2>Otras píldoras</h2>\n  <ul class="otras">${ot.map(li).join('')}</ul>`:''}`}))});
pon('pildora/index.html',hoja({dir:'/pildora/',tipo:'website',tit:'Píldora diaria',desc:'Un dato al día sobre Medellín y Antioquia, con su fecha y su fuente.',miga:'Píldora diaria',cuerpo:`  <h1>Píldora diaria</h1>\n  <p class="lead">Un dato al día sobre Medellín y Antioquia.</p>\n  <ul class="otras">${pils.map(li).join('')}</ul>`}));mapa.push(['/pildora/',pils[0].id]);

/* Temas */
FICHAS.forEach(f=>{const s=P.slug(f.preg),dir=`/temas/${s}/`,ot=FICHAS.filter(x=>x!==f).sort((a,b)=>(b.tema===f.tema)-(a.tema===f.tema)).slice(0,3);
 pon(dir.slice(1)+'index.html',hoja({dir,tit:f.preg,desc:f.esc.slice(0,2).map(x=>x[0]+': '+x[1]).join('. '),fecha:iso(f.fecha),miga:`<a href="/temas/">Temas de ciudad</a> / ${e(f.tema)}`,
 cuerpo:`  <h1 class="pt">${e(f.preg)}</h1>\n  ${P.cuerpoFicha(f)}\n  <h2>Otros temas</h2>\n  <ul class="otras">${ot.map(x=>`<li><a href="/temas/${P.slug(x.preg)}/"><small>${e(x.tema)}</small>${e(x.preg)}</a></li>`).join('')}</ul>`}))});

/* Todos los temas, con buscador */
pon('temas/index.html',hoja({dir:'/temas/',tipo:'website',tit:'Temas de ciudad',desc:'Preguntas sobre Medellín y Antioquia respondidas con datos: niñez, vivienda, movilidad, salud, seguridad y presupuesto, con sus fuentes.',miga:'Temas de ciudad',js:'<script src="/js/temas.js?v=1"></script>\n',
 cuerpo:`  <div class="cab"><h1>Temas de ciudad</h1><input class="bus" id="tBus" type="search" aria-label="Buscar un tema" placeholder="Buscá: arriendo, deuda, pólvora"></div>
  <div class="tabs des" id="tBar" role="group" aria-label="Filtrar por tema">${['Todos',...new Set(FICHAS.map(f=>f.tema))].map((t,i)=>`<button class="tab" aria-pressed="${!i}">${e(t)}</button>`).join('')}</div>
  <div class="tm" id="fichas">${FICHAS.map(f=>P.ficha(f,[P.slug(f.preg)])).join('')}</div>
  <p class="lead" id="tNada" style="padding:30px 0" hidden>No hay temas con esa palabra todavía. Probá con otra o <a href="/#contacto">contanos qué tema querés que investiguemos</a>.</p>
  <p class="af-m"><a href="/temas/vivienda/">Arriendos, casa propia y vivienda turística en Medellín</a><a href="/como-trabajo/">Cómo trabajo los datos</a><a href="/correcciones/">Correcciones</a></p>`}));mapa.push(['/temas/',FICHAS.map(f=>iso(f.fecha)).sort().at(-1)]);

/* Carruseles */
pon('carruseles/index.html',hoja({dir:'/carruseles/',tipo:'website',tit:'Carruseles',desc:'Las cifras que no cupieron en cada video, con sus fuentes, para leer y descargar.',miga:'Carruseles',cuerpo:`  <h1>Carruseles</h1>\n  <p class="lead">Las cifras que no cupieron en cada video, con sus fuentes, para leer y descargar.</p>\n  <ul class="otras">${CARR.map(c=>`<li><a href="/carruseles/${c.id}/"><small>${e(c.fecha)}</small>${e(c.titulo)}</a></li>`).join('')}</ul>`}));mapa.push(['/carruseles/',iso(CARR[0].fecha)]);
CARR.forEach(c=>{const dir=`/carruseles/${c.id}/`,x=c.ext||'png',lam=i=>`${dir}${String(i).padStart(2,'0')}.${x}`;mapa.push([dir,iso(c.fecha)]);
 pon(dir.slice(1)+'index.html',hoja({dir,tit:c.titulo,desc:c.resumen,img:lam(1),fecha:iso(c.fecha),miga:`<a href="/carruseles/">Carruseles</a> / ${e(c.fecha)}`,
 cuerpo:`  <h1>${e(c.titulo)}</h1>\n  <p class="lead">${e(c.resumen)}</p>\n  <div class="ac"><a class="btn" href="${dir}carrusel.pdf" download="${e(c.id)}.pdf">Descargar todo (PDF)</a>${c.video?`<a class="btn b2" href="https://www.instagram.com/mateojaramillo.co/reel/${e(c.video)}/" target="_blank" rel="noopener">Ver el video</a>`:''}</div>\n  <div class="lams">${Array.from({length:c.n},(_,i)=>`<img src="${lam(i+1)}" alt="Lámina ${i+1} de ${c.n}: ${e(c.titulo)}" width="1080" height="1350" style="height:auto"${i>2?' loading="lazy"':''}>`).join('')}</div>\n  <h2>Fuentes</h2>\n  <ul class="fl">${c.fuentes.map(f=>`<li>${P.enl(f)}</li>`).join('')}</ul>`}))});

/* Videos */
pon('videos/index.html',hoja({dir:'/videos/',tipo:'website',tit:'Videos sobre Medellín y Antioquia',desc:'Todos los videos de Mateo Jaramillo Gallego sobre Medellín y Antioquia: vivienda, movilidad, seguridad, niñez e historia de la ciudad.',miga:'Videos',cuerpo:`  <h1>Videos</h1>\n  <div class="parr">${VIDS.map(v=>P.video(v,IMG)).join('')}</div>`}));mapa.push(['/videos/',iso(CARR[0].fecha)]);

/* Fotos */
const AR=d=>`<button class="ar" ${d}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d.includes('Anterior')||d.includes('anterior')?'M20 12H5M11 5l-7 7 7 7':'M4 12h15M13 5l7 7-7 7'}"/></svg></button>`;
pon('recorrido/index.html',hoja({dir:'/recorrido/',tipo:'website',tit:'Mi recorrido',desc:'Fotos de los años de Mateo Jaramillo Gallego en lo público: escuchando, en la calle, con mapas sobre la mesa y en los municipios.',miga:'<a href="/#quien">Quién soy</a> / Mi recorrido',js:'<script src="/js/recorrido.js?v=1"></script>\n',
 cuerpo:`  <h1>Mi recorrido</h1>
${lee('herramientas/recorrido.html')}
  <div class="cab" style="margin-top:clamp(60px,8vw,110px)"><div><h2 style="margin-top:0">Las fotos</h2><p class="lead">Mis años en lo público: escuchando, en la calle, con mapas sobre la mesa y en los municipios.</p></div><div class="nav2">${AR('data-mv="gal,-1" aria-label="Anteriores"')}${AR('data-mv="gal,1" aria-label="Siguientes"')}</div></div>
  <div class="tabs des" id="galBar" role="group" aria-label="Filtrar fotos" style="margin-bottom:24px"></div>
  <div class="fila gl" id="gal" tabindex="0" aria-label="Fotos"></div>
  <dialog id="lb"><img id="lbImg" alt=""><p id="lbTxt"></p><div class="lb-n"><div class="nav2">${AR('id="lbP" aria-label="Foto anterior"')}${AR('id="lbS" aria-label="Foto siguiente"')}</div><form method="dialog"><button class="btn b2">Cerrar</button></form></div></dialog>`}));mapa.push(['/recorrido/','2026-12-29']);

/* Qué páginas existen, para que la portada solo enlace las que ya están */
const temas=fs.readdirSync(path.join(R,'temas')).filter(d=>hayPag('temas/'+d));
temas.forEach(t=>{const f=FICHAS.find(x=>P.slug(x.preg)===t);mapa.push([`/temas/${t}/`,f?iso(f.fecha):t==='vivienda'?'2026-12-28':''])});
pon('js/paginas-datos.js',`/* Lo escribe herramientas/generar.mjs */\nconst HAY=${JSON.stringify({pil:pils.map(p=>p.id),temas})};\n`);

/* index.html: el contenido del día queda escrito en la página; sitio.js lo vuelve a pintar al abrirla */
const mete=(id,html)=>{const a=ini.search(new RegExp(`<(div|p|h3)[^>]*id="${id}"`)),ab=ini.indexOf('>',a)+1,tag=ini.slice(a+1).match(/^\w+/)[0];if(a<0)throw Error('falta '+id);
 const M=`<!--g-->`,F=`<!--/g-->`;let fin=ini.startsWith(M,ab)?ini.indexOf(F,ab)+F.length:ab;if(!ini.startsWith(`</${tag}>`,fin))throw Error('contenido inesperado en '+id);ini=ini.slice(0,ab)+M+html+F+ini.slice(fin)};
mete('nots',P.noticias(NOT.slice(0,3)));mete('pilFecha',e(PIL[0].dia));mete('pilTit',e(PIL[0].tit));mete('pilCards',P.pildora(PIL[0],true));
mete('fichas',FICHAS.slice(0,4).map(f=>P.ficha(f,temas)).join(''));mete('car',P.inicioVideos(VIDS,IMG,CARR));
mete('crs',`<ul class="otras">${CARR.map(c=>`<li><a href="/carruseles/${c.id}/"><small>${e(c.fecha)}</small>${e(c.titulo)}</a></li>`).join('')}</ul>`);
pon('index.html',ini);

const hoy=new Date().toLocaleDateString('sv-SE',{timeZone:'America/Bogota'});
mapa.unshift(['/',hoy],['/como-trabajo/','2026-12-27'],['/correcciones/','2026-12-28']);
pon('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${mapa.map(([u,d])=>`  <url><loc>${W+u}</loc>${d?`<lastmod>${d}</lastmod>`:''}</url>`).join('\n')}\n</urlset>\n`);
console.log(`${pils.length} píldoras, ${temas.length} temas, ${CARR.length} carruseles, ${VIDS.length} videos`);
