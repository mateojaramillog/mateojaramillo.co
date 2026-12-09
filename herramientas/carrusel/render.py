#!/usr/bin/env python3
"""Arma las láminas de un carrusel (1080 x 1350) a partir de un archivo JSON.

Uso:
  python3 herramientas/carrusel/render.py carruseles/AAAA-MM-DD-tema/carrusel.json

Escribe 01.png, 02.png... y carrusel.pdf en la misma carpeta del JSON.

Tipos de lámina:
  portada     {tipo, antes, titulo:[renglones], bajo}
  cifras      {tipo, titulo, items:[{num, txt, f}]}         (de 1 a 3 items)
  comparacion {tipo, titulo, filas:[[etiqueta, valor, destacar]], nota, f}
  cierre      {tipo, titulo, puntos:[...], pregunta}
Colores: "acento" del JSON (rojo, verde, amarillo).
"""
import json, sys, html, pathlib
from playwright.sync_api import sync_playwright
from PIL import Image

COL = {"rojo": "#E03034", "verde": "#01954A", "amarillo": "#FFC702"}
e = html.escape

CSS = """
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;background:#F3EFE6;color:#16181C;font-family:Montserrat,sans-serif;position:relative;overflow:hidden}
.top{position:absolute;top:0;left:0;right:0;height:22px;background:var(--a)}
.top::after{content:"";position:absolute;left:0;right:0;top:22px;height:10px;background:#16181C}
.wrap{position:absolute;inset:110px 90px 170px 90px;display:flex;flex-direction:column}
.k{font-weight:800;font-size:30px;letter-spacing:2px;text-transform:uppercase;color:var(--a);margin-bottom:26px}
h1,h2{font-family:Anton,sans-serif;font-weight:400;line-height:1.02;text-transform:uppercase}
.fr{display:block;width:fit-content;padding:8px 24px 14px;margin-bottom:14px;font-size:108px;white-space:nowrap;background:#16181C;color:#F3EFE6}
.fr.a{background:var(--a);color:#fff}
.fr.c{background:#fff;color:#16181C}
.portada{justify-content:center}.portada .bajo{font-size:42px;line-height:1.35;font-weight:600;margin-top:40px;max-width:860px}
.desl{position:absolute;right:90px;bottom:180px;font-weight:800;font-size:34px;letter-spacing:3px;color:var(--a)}
h2{font-size:92px;margin-bottom:50px}
.wrap.c{justify-content:center}
.solo .n{font-size:260px;min-width:0}.solo{flex-direction:column;gap:10px}.solo .t{font-size:44px}
.it{display:flex;gap:34px;align-items:flex-start;padding:30px 0;border-top:4px solid #16181C}
.it:last-child{border-bottom:4px solid #16181C}
.n{white-space:nowrap;font-family:Anton,sans-serif;font-size:132px;line-height:.95;color:var(--a);min-width:250px;flex-shrink:0}
.t{font-size:36px;line-height:1.33;font-weight:600;padding-top:8px}
.t small{display:block;font-size:22px;font-weight:500;color:#4A4F57;margin-top:10px}
.fila{display:flex;justify-content:space-between;align-items:center;font-size:40px;font-weight:700;padding:26px 34px;margin-bottom:14px;background:#fff}
.fila b{white-space:nowrap;margin-left:24px;font-family:Anton,sans-serif;font-weight:400;font-size:80px}
.fila.d{background:var(--a);color:#fff}
.nota{font-size:33px;line-height:1.4;font-weight:600;margin-top:26px}
.f{font-size:22px;color:#4A4F57;margin-top:22px;line-height:1.35}
ul{list-style:none;margin-top:6px}
li{font-size:42px;line-height:1.35;font-weight:600;padding:20px 0 20px 56px;position:relative;border-top:3px solid #DCD5C4}
li::before{content:"";position:absolute;left:0;top:32px;width:30px;height:30px;background:var(--a)}
.preg{margin-top:auto;background:#16181C;color:#fff;padding:40px 42px;font-size:46px;line-height:1.3;font-weight:700}
.preg span{display:block;color:var(--a2);font-size:28px;letter-spacing:2px;margin-top:14px;font-weight:800}
.pie{position:absolute;left:90px;right:90px;bottom:70px;display:flex;justify-content:space-between;align-items:flex-end;border-top:3px solid #16181C;padding-top:18px}
.firma{font-family:Anton,sans-serif;font-size:40px;text-transform:uppercase;letter-spacing:.5px}
.firma span{display:inline-block;background:#FFC702;color:#16181C;padding:0 10px;margin-left:8px}
.web{font-weight:700;font-size:26px}
.num{font-weight:800;font-size:26px;color:#4A4F57}
"""


def lamina(l, i, n):
    t = l["tipo"]
    if t == "portada":
        cls = ["", "a", "c"]
        body = f'<div class="wrap portada">{f"<div class=k>{e(l.get("antes", ""))}</div>" if l.get("antes") else ""}<h1>' + \
            "".join(f'<span class="fr {cls[j % 3]}">{e(r)}</span>' for j, r in enumerate(l["titulo"])) + \
            f'</h1><p class="bajo">{e(l.get("bajo", ""))}</p></div><div class="desl">DESLIZÁ &#8594;</div>'
    elif t == "cifras":
        solo = " solo" if len(l["items"]) == 1 else ""
        body = f'<div class="wrap c">{f"<div class=k>{e(l.get("antes", ""))}</div>" if l.get("antes") else ""}<h2>{e(l["titulo"])}</h2>' + "".join(
            f'<div class="it{solo}"><div class="n">{e(x["num"])}</div><div class="t">{e(x["txt"])}<small>{e(x.get("f", ""))}</small></div></div>' for x in l["items"]) + "</div>"
    elif t == "comparacion":
        body = f'<div class="wrap c">{f"<div class=k>{e(l.get("antes", ""))}</div>" if l.get("antes") else ""}<h2>{e(l["titulo"])}</h2>' + "".join(
            f'<div class="fila{" d" if (len(r) > 2 and r[2]) else ""}"><span>{e(r[0])}</span><b>{e(r[1])}</b></div>' for r in l["filas"]) + \
            f'<p class="nota">{e(l.get("nota", ""))}</p><p class="f">{e(l.get("f", ""))}</p></div>'
    elif t == "cierre":
        body = f'<div class="wrap"><h2>{e(l["titulo"])}</h2><ul>' + "".join(f"<li>{e(p)}</li>" for p in l["puntos"]) + \
            f'</ul><div class="preg">{e(l["pregunta"])}<span>COMENTÁ Y GUARDALO</span></div></div>'
    else:
        raise ValueError("tipo desconocido: " + t)
    return body + f'<div class="pie"><div class="firma">Mateo Jaramillo<span>MJ</span></div><div class="web">mateojaramillo.co</div><div class="num">{i}/{n}</div></div>'


def main(ruta):
    ruta = pathlib.Path(ruta)
    spec = json.loads(ruta.read_text(encoding="utf-8"))
    a = COL.get(spec.get("acento", "rojo"), "#E03034")
    a2 = "#FFC702" if a != "#FFC702" else "#E03034"
    L = spec["laminas"]
    salida = ruta.parent
    pngs = []
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={"width": 1080, "height": 1350})
        for i, l in enumerate(L, 1):
            doc = f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body style="--a:{a};--a2:{a2}"><div class="top"></div>{lamina(l, i, len(L))}</body></html>'
            pg.set_content(doc)
            pg.evaluate("document.fonts.ready")
            # Ajustar renglones de portada y números grandes para que nada se salga
            pg.evaluate("""()=>{const W=900;document.querySelectorAll('.fr').forEach(e=>{let f=parseFloat(getComputedStyle(e).fontSize);while(e.getBoundingClientRect().width>W&&f>40){f-=2;e.style.fontSize=f+'px'}});
            document.querySelectorAll('.it').forEach(it=>{const n=it.querySelector('.n');let f=parseFloat(getComputedStyle(n).fontSize);while(n.scrollWidth>520&&f>60){f-=4;n.style.fontSize=f+'px'}});
            const w=document.querySelector('.wrap');if(w){let k=1;while(w.scrollHeight>w.clientHeight+2&&k>0.7){k-=0.04;w.style.zoom=k}}}""")
            pg.wait_for_timeout(250)
            f = salida / f"{i:02d}.png"
            pg.screenshot(path=str(f))
            # Guardar limpio, sin metadatos de la herramienta
            im = Image.open(f).convert("RGB")
            limpio = Image.new("RGB", im.size)
            limpio.paste(im)
            limpio.save(f, optimize=True)
            pngs.append(limpio)
        b.close()
    pngs[0].save(salida / "carrusel.pdf", save_all=True, append_images=pngs[1:], resolution=150)
    print(f"{len(pngs)} láminas en {salida}")


if __name__ == "__main__":
    main(sys.argv[1])
