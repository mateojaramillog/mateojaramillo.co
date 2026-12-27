/* Lo que comparten todas las páginas: menú, encabezado, conteo de cifras y movimiento al bajar */
document.documentElement.classList.add('js');
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const QUIETO=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* menú de celular */
const men=$('.men'),mb=$('.mb');
const abreMenu=v=>{if(!men)return;men.classList.toggle('ab',v);mb.textContent=v?'Cerrar':'Menú';mb.setAttribute('aria-expanded',v);document.body.style.overflow=v?'hidden':''};
if(men){mb.onclick=()=>abreMenu(!men.classList.contains('ab'));men.addEventListener('click',e=>{if(e.target.closest('a'))abreMenu(false)});document.addEventListener('keydown',e=>{if(e.key==='Escape')abreMenu(false)})}
/* conteo de cifras: el número escrito en data-n sube desde cero cuando se ve */
const cuenta=el=>{const f=el.dataset.n;if(QUIETO||el.dataset.ok)return;el.dataset.ok=1;const m=f.match(/^([^\d]*)([\d.]+(?:,\d+)?)(.*)$/);if(!m)return;const dec=(m[2].split(',')[1]||'').length,to=parseFloat(m[2].replace(/\./g,'').replace(',','.'));if(!isFinite(to))return;const t0=performance.now(),dur=1300;
 const paso=t=>{const k=Math.min(1,(t-t0)/dur),z=1-(1-k)**4;el.textContent=m[1]+(to*z).toLocaleString('es-CO',{minimumFractionDigits:dec,maximumFractionDigits:dec,useGrouping:m[2].includes('.')})+m[3];if(k<1)requestAnimationFrame(paso);else el.textContent=f};requestAnimationFrame(paso)};
const ojo=new IntersectionObserver(L=>L.forEach(x=>{if(!x.isIntersecting)return;x.target.classList.add('v');if(x.target.dataset.n)cuenta(x.target);ojo.unobserve(x.target)}),{threshold:.25,rootMargin:'0px 0px -6% 0px'});
const mirar=()=>$$('[data-v],[data-n]').forEach(e=>{if(!e.classList.contains('v'))ojo.observe(e)});
/* escenas: cada una recibe su avance de 0 a 1 mientras se baja */
const ESC=[];const escena=(sel,fn)=>{const el=$(sel);if(el)ESC.push([el,fn])};
let SOL=()=>80,pend=false;
const enlaces=$$('.top nav a[href^="#"]');
const nav=()=>{let a=null,m=-1e9;enlaces.forEach(l=>{const s=$(l.getAttribute('href')),t=s?s.getBoundingClientRect().top:1e9;if(t<innerHeight*.4&&t>m){m=t;a=l}});enlaces.forEach(l=>l.classList.toggle('on',l===a))};
const mide=()=>{pend=false;const h=innerHeight;$('.top').classList.toggle('sol',scrollY>SOL());ESC.forEach(([el,fn])=>{const r=el.getBoundingClientRect();if(r.bottom<-h||r.top>h*2)return;fn(Math.min(1,Math.max(0,-r.top/Math.max(1,r.height-h))),r,h)});nav()};
const pide=()=>{if(!pend){pend=true;requestAnimationFrame(mide)}};
$$('[data-riz]').forEach(e=>ESC.push([e,(q,r,h)=>e.style.setProperty('--p',Math.min(1,Math.max(0,(h-r.top)/(h+r.height))).toFixed(3))]));
addEventListener('scroll',pide,{passive:true});addEventListener('resize',pide);addEventListener('load',pide);
mirar();setTimeout(pide,0);
