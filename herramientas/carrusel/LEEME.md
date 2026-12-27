# Carruseles del sitio

Cada video (reel) tiene su carrusel: 6 láminas de 1080 x 1350 con cifras del mismo tema que el video no alcanzó a contar. Se publican en la sección «Carruseles» de mateojaramillo.co, donde la gente las puede ver y descargar. Si además se suben a Instagram o TikTok se decide aparte.

## Cómo se arma uno

1. Crear la carpeta `carruseles/AAAA-MM-DD-tema/` (fecha en que se publica el carrusel).
2. Escribir `carrusel.json` copiando la estructura de `carruseles/2026-12-14-trancon/carrusel.json`:
   - `id` (igual al nombre de la carpeta), `fecha` en palabras, `titulo`, `resumen` de una línea, `video` (código del reel en Instagram, si ya está publicado; si no, cadena vacía), `color` de la portada (noche, lima o blanco, según el turno del ciclo del feed: noche, lima, noche, blanco) y `fuentes` con título y enlace real.
   - `laminas`: una portada, de tres a cuatro láminas de cifras o comparaciones y un cierre con lo que necesitamos y una pregunta para comentar. Los tipos y sus campos están al comienzo de `render.py`.
3. Correr (necesita playwright, Pillow y pypdf) `python3 herramientas/carrusel/render.py carruseles/AAAA-MM-DD-tema/carrusel.json`. Eso crea 01.png a 06.png y carrusel.pdf, sin metadatos, con la marca personal: portada en el color del turno, láminas interiores en azul noche con cifras en lima, isologo completo abajo a la izquierda e isotipo de sello arriba a la derecha. Los logos salen de img/isologo.svg e img/isotipo.svg, y las letras de fonts/.
4. Mirar las láminas (que nada se salga ni se corte) y agregar la entrada a `CARR` en index.html, justo debajo de `/* === NUEVO CARRUSEL AQUÍ === */`, con los campos id, fecha, titulo, resumen, video, fuentes y n (número de láminas).

## Reglas

- Solo cifras verificadas, cada una con su fuente en la lámina y con enlace en `fuentes`. Nada de cifras pendientes o que se contradigan entre fuentes sin decirlo.
- Cuidado con el lenguaje: un conteo no es una tasa, «el que más subió» no es «el más caro», y todo promedio dice qué se promedia.
- Sitio personal: nada de partidos, logos de partido ni la palabra candidato.
- Ni nombres ni fotos de menores o de víctimas. En suicidio, nunca método ni lugar; en consumo, nunca nombres de colegios.
- Español colombiano, voseo al lector, sin rayas largas, punto medio ni comillas curvas.

## Carruseles rehechos el 27 de diciembre de 2026

Los de autorizaciones, abuelos, colegio, top 10, celulares, drogas, pólvora y motos se rehicieron con la marca nueva. No se vuelven a correr con `render.py`, ya que algunos traen tipos de lámina que ese programa no conoce (por ejemplo `cambio`, el de antes y ahora en motos).
