#!/usr/bin/env python3
"""Arma las láminas de un carrusel (1080 x 1350) a partir de un archivo JSON,
con la marca personal (azul noche, verde lima y blanco).

Uso:
  python3 herramientas/carrusel/render.py carruseles/AAAA-MM-DD-tema/carrusel.json

Escribe 01.png, 02.png... y carrusel.pdf en la misma carpeta del JSON, sin metadatos.

Tipos de lámina:
  portada     {tipo, antes, titulo:[renglones], bajo, f}
  cifras      {tipo, antes, titulo, items:[{num, txt, f}]}   (de 1 a 3 items)
  comparacion {tipo, antes, titulo, filas:[[etiqueta, valor, destacar]], nota, f}
  cierre      {tipo, titulo, puntos:[...], pregunta}

Color de la portada: campo "color" del JSON (noche, lima o blanco). Sigue el ciclo
del feed noche, lima, noche, blanco (ver el manual de marca). Las láminas
interiores van siempre en azul noche.
"""
import json, sys, html, pathlib, re
from playwright.sync_api import sync_playwright
from PIL import Image

RAIZ = pathlib.Path(__file__).resolve().parents[2]
NOCHE, LINEA, TX, TX2, TEN, LIMA, CMP, BLANCO, VERDE = (
    "#0E1A2B", "#26384F", "#EEF2F7", "#C3CDDA", "#9FB0C6", "#C6F432", "#5B7090", "#FFFFFF", "#7A9A00")
e = html.escape

ISOLOGO = (RAIZ / "img" / "isologo.svg").read_text(encoding="utf-8")
ISOTIPO = (RAIZ / "img" / "isotipo.svg").read_text(encoding="utf-8")


def isologo(montana, nombre):
    s = re.sub("#C6F432", montana, ISOLOGO, flags=re.I)
    return re.sub("#EEF2F7", nombre, s, flags=re.I)


def isotipo(color):
    return re.sub("#C6F432", color, ISOTIPO, flags=re.I)


# Portada: fondo, franja, letra de franja, texto, isologo, sello, línea del pie
PORTADA = {
    "noche":  (NOCHE, LIMA, NOCHE, TX, isologo(LIMA, TX), isotipo(LIMA), LINEA),
    "lima":   (LIMA, NOCHE, TX, NOCHE, isologo(NOCHE, NOCHE), isotipo(NOCHE), NOCHE),
    "blanco": (BLANCO, NOCHE, LIMA, NOCHE, isologo(VERDE, NOCHE), isotipo(VERDE), "#D5DCE5"),
}
INTERIOR = (NOCHE, LIMA, NOCHE, TX, isologo(LIMA, TX), isotipo(LIMA), LINEA)

CSS = """
@font-face{font-family:Anybody;src:url(%(f)s/anybody.woff2);font-weight:700 900}
@font-face{font-family:Familjen;src:url(%(f)s/familjen.woff2);font-weight:400 700}
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;background:var(--bg);color:var(--tx);font-family:Familjen,sans-serif;position:relative;overflow:hidden}
.wrap{position:absolute;left:80px;right:80px;top:96px;bottom:200px;display:flex;flex-direction:column}
.k{font:700 26px/1.2 Familjen;letter-spacing:.06em;text-transform:uppercase;color:var(--k)}
h1,h2{font-family:Anybody;font-weight:900;text-transform:uppercase;letter-spacing:-.01em}
h2{font-size:108px;line-height:.9;margin:14px 0 44px;max-width:720px;text-wrap:balance}
.portada .k{margin-top:60px}
.frs{margin-top:30px;display:flex;flex-direction:column;gap:14px}
.fr{display:inline-block;width:fit-content;background:var(--fr);color:var(--frt);font-size:150px;line-height:.9;padding:18px 28px 8px;white-space:nowrap}
.fr:nth-child(2){margin-left:70px}.fr:nth-child(3){margin-left:24px}
.bajo{font:600 36px/1.36 Familjen;margin-top:56px;max-width:880px}
.pf{font:500 20px Familjen;margin-top:18px;opacity:.8}
.desl{margin-top:auto;align-self:flex-end;font:900 40px Anybody;text-transform:uppercase}
.desl span{font-family:Familjen}
.it{display:flex;gap:36px;align-items:flex-start;border-top:2px solid var(--ln);padding:38px 0}
.n{font:900 136px/.86 Anybody;color:var(--ac);white-space:nowrap;flex-shrink:0;letter-spacing:-.02em}
.t{font:500 34px/1.34 Familjen}
.t small{display:block;font:500 19px/1.3 Familjen;color:%(ten)s;margin-top:10px}
.solo{flex-direction:column;gap:20px}.solo .n{font-size:240px}.solo .t{font-size:42px}
.fila{display:flex;align-items:center;gap:24px;margin-bottom:34px}
.fila .et{width:230px;font:500 32px Familjen;color:%(tx2)s}
.fila .ba{flex:1;height:88px}.fila .ba div{height:88px;background:%(cmp)s}
.fila .v{width:170px;text-align:right;font:900 92px/.9 Anybody}
.fila.d .et{font-weight:700;color:var(--ac)}.fila.d .ba div{background:var(--ac)}.fila.d .v{color:var(--ac)}
.nota{font:500 34px/1.34 Familjen;margin-top:14px}
.f{font:500 19px/1.3 Familjen;color:%(ten)s;margin-top:10px}
ul{list-style:none;margin-top:6px}
li{display:flex;gap:26px;border-top:2px solid var(--ln);padding:32px 0;font:500 40px/1.36 Familjen}
li::before{content:"";width:22px;height:22px;background:var(--ac);margin-top:14px;flex:none}
.preg{margin-top:auto;background:var(--ac);color:%(noche)s;padding:36px 40px;font:700 42px/1.2 Familjen}
.preg span{display:block;font:900 34px Anybody;text-transform:uppercase;margin-top:14px}
.sello{position:absolute;right:64px;top:56px;width:64px;height:64px}.sello svg{width:64px;height:64px}
.pie{position:absolute;left:80px;right:80px;bottom:72px;height:96px;border-top:2px solid var(--ln);display:flex;align-items:flex-end;justify-content:space-between;padding-top:22px}
.pie .iso svg{height:78px;width:auto;display:block}
.web,.num{font:700 24px Familjen}.num{opacity:.7}
""" % {"f": (RAIZ / "fonts").as_uri(), "ten": TEN, "tx2": TX2, "cmp": CMP, "noche": NOCHE}


def k(l):
    return f'<div class="k">{e(l["antes"])}</div>' if l.get("antes") else ""


def lamina(l, i, n):
    t = l["tipo"]
    if t == "portada":
        body = f'<div class="wrap portada">{k(l)}<h1 class="frs">' + \
            "".join(f'<span class="fr">{e(r)}</span>' for r in l["titulo"]) + \
            f'</h1><p class="bajo">{e(l.get("bajo", ""))}</p>' + \
            (f'<p class="pf">{e(l["f"])}</p>' if l.get("f") else "") + \
            '<div class="desl">Deslizá <span>&#8594;</span></div></div>'
    elif t == "cifras":
        solo = " solo" if len(l["items"]) == 1 else ""
        body = f'<div class="wrap">{k(l)}<h2>{e(l["titulo"])}</h2>' + "".join(
            f'<div class="it{solo}"><div class="n">{e(x["num"])}</div><div class="t">{e(x["txt"])}<small>{e(x.get("f", ""))}</small></div></div>'
            for x in l["items"]) + "</div>"
    elif t == "comparacion":
        vals = [float(re.sub(r"[^\d,]", "", r[1]).replace(",", ".") or 0) for r in l["filas"]]
        mx = max(vals) or 1
        body = f'<div class="wrap">{k(l)}<h2>{e(l["titulo"])}</h2><div style="margin-top:12px">' + "".join(
            f'<div class="fila{" d" if (len(r) > 2 and r[2]) else ""}"><div class="et">{e(r[0])}</div>'
            f'<div class="ba"><div style="width:{v / mx * 100:.1f}%"></div></div><div class="v">{e(r[1])}</div></div>'
            for r, v in zip(l["filas"], vals)) + \
            f'</div><p class="nota">{e(l.get("nota", ""))}</p><p class="f">{e(l.get("f", ""))}</p></div>'
    elif t == "cierre":
        body = f'<div class="wrap"><h2 style="margin-top:0">{e(l["titulo"])}</h2><ul>' + "".join(f"<li>{e(p)}</li>" for p in l["puntos"]) + \
            f'</ul><div class="preg">{e(l["pregunta"])}<span>Comentá y guardalo</span></div></div>'
    else:
        raise ValueError("tipo desconocido: " + t)
    return body


def main(ruta):
    ruta = pathlib.Path(ruta).resolve()
    spec = json.loads(ruta.read_text(encoding="utf-8"))
    color = spec.get("color", "noche")
    L = spec["laminas"]
    salida = ruta.parent
    pngs = []
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--allow-file-access-from-files"])
        pg = b.new_page(viewport={"width": 1080, "height": 1350})
        for i, l in enumerate(L, 1):
            bg, ac, frt, tx, iso, sello, ln = PORTADA[color] if l["tipo"] == "portada" else INTERIOR
            fr = ac
            kcol = NOCHE if bg in (LIMA, BLANCO) else TEN
            vars_ = f"--bg:{bg};--ac:{ac};--fr:{fr};--frt:{frt};--tx:{tx};--ln:{ln};--k:{kcol}"
            # Los porcentajes no se parten de su número
            cuerpo = re.sub(r"(\d) %", "\\1&nbsp;%", lamina(l, i, len(L)))
            doc = (f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head>'
                   f'<body style="{vars_}"><div class="sello">{sello}</div>{cuerpo}'
                   f'<div class="pie"><div class="iso">{iso}</div><div class="web">mateojaramillo.co</div>'
                   f'<div class="num">{i}/{len(L)}</div></div></body></html>')
            tmp = salida / "_lamina.html"
            tmp.write_text(doc, encoding="utf-8")
            pg.goto(tmp.as_uri())
            pg.evaluate("document.fonts.ready")
            # Ajustar títulos, franjas y cifras para que nada se salga
            pg.evaluate("""()=>{const W=900;document.querySelectorAll('.fr').forEach(e=>{let f=parseFloat(getComputedStyle(e).fontSize);while(e.getBoundingClientRect().right>1000&&f>60){f-=4;e.style.fontSize=f+'px'}});
            document.querySelectorAll('.it:not(.solo) .n').forEach(n=>{let f=parseFloat(getComputedStyle(n).fontSize);while(n.scrollWidth>440&&f>60){f-=4;n.style.fontSize=f+'px'}});
            let mw=0;document.querySelectorAll('.it:not(.solo) .n').forEach(n=>mw=Math.max(mw,n.getBoundingClientRect().width));
            document.querySelectorAll('.it:not(.solo) .n').forEach(n=>n.style.minWidth=(mw+20)+'px');
            const w=document.querySelector('.wrap');if(w){let k=1;while(w.scrollHeight>w.clientHeight+2&&k>0.7){k-=0.03;w.style.zoom=k}}}""")
            pg.wait_for_timeout(250)
            f = salida / f"{i:02d}.png"
            pg.screenshot(path=str(f))
            tmp.unlink()
            # Guardar limpio, sin metadatos de la herramienta
            im = Image.open(f).convert("RGB")
            limpio = Image.new("RGB", im.size)
            limpio.paste(im)
            limpio.save(f)
            pngs.append(limpio)
        b.close()
    pdf = salida / "carrusel.pdf"
    pngs[0].save(pdf, save_all=True, append_images=pngs[1:], resolution=150)
    # Reescribir el PDF sin la línea ni los datos del programa que lo generó
    try:
        from pypdf import PdfReader, PdfWriter
    except ImportError:
        import subprocess
        subprocess.run([sys.executable, "-m", "pip", "install", "-q", "--break-system-packages", "pypdf"], check=True)
        from pypdf import PdfReader, PdfWriter
    w = PdfWriter()
    for pagina in PdfReader(pdf).pages:
        w.add_page(pagina)
    w._info = None
    with open(pdf, "wb") as fh:
        w.write(fh)
    print(f"{len(pngs)} láminas en {salida}")


if __name__ == "__main__":
    main(sys.argv[1])
