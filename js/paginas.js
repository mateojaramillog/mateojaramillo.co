/* Páginas internas: marca en el índice la parte que se está leyendo */
{const L=$$('.indice a[href^="#"]').map(a=>[a,document.getElementById(a.getAttribute('href').slice(1))]).filter(x=>x[1]);
if(L.length)ESC.push([document.querySelector('.cuerpo'),(q,r,h)=>{let a=null;L.forEach(x=>{if(x[1].getBoundingClientRect().top<h*.35)a=x[0]});L.forEach(x=>x[0].classList.toggle('on',x[0]===a))}]);pide()}
