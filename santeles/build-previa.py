"""Gera ../santeles-previa.html: a página inteira num único arquivo.

CSS, JavaScript, fontes e fotos vão embutidos, então o arquivo abre direto no
navegador, sem servidor. Serve para mostrar o site antes de publicar.
Rode de novo depois de mudar qualquer coisa:  python3 build-previa.py
"""
import base64
import json
import pathlib
import re

d = pathlib.Path(__file__).resolve().parent


def dados(rel, tipo):
    return "data:%s;base64,%s" % (tipo, base64.b64encode((d / rel).read_bytes()).decode())


html = (d / "index.html").read_text(encoding="utf-8")


def troca(velho, novo):
    global html
    assert html.count(velho) == 1, "não encontrei no index.html: " + velho
    html = html.replace(velho, novo)


# CSS embutido, com as fontes em data URI
css = (d / "assets/css/style.css").read_text(encoding="utf-8")
css, n = re.subn(
    r"""url\(\s*["']?\.\./fonts/([\w.-]+\.woff2)["']?\s*\)""",
    lambda m: 'url("%s")' % dados("assets/fonts/" + m.group(1), "font/woff2"),
    css,
)
assert n >= 4, "fontes não encontradas no CSS"
troca('<link rel="stylesheet" href="assets/css/style.css">', "<style>\n" + css + "\n</style>")
html = re.sub(r"\n\s*<link rel=\"preload\"[^>]*>", "", html)
html = re.sub(r"\n\s*<link rel=\"apple-touch-icon\"[^>]*>", "", html)
html = re.sub(r"\n\s*<link rel=\"manifest\"[^>]*>", "", html)
troca('href="assets/img/favicon.svg"', 'href="%s"' % dados("assets/img/favicon.svg", "image/svg+xml"))

# Fotos fixas do HTML (topo e "A casa"): só o WebP, embutido
for nome in ("corte", "barbeiro"):
    troca('<source type="image/webp" srcset="assets/img/%s.webp">' % nome, "")
    troca('src="assets/img/%s.jpg"' % nome, 'src="%s"' % dados("assets/img/%s.webp" % nome, "image/webp"))
html = re.sub(r"<picture>\s*\n\s*<img", "<picture>\n            <img", html)

# Fotos montadas pelo app.js: ele lê window.SANTELES_IMG quando existe.
# As que já estão no HTML são reaproveitadas para não repetir os dados.
fotos = {}
for f in sorted((d / "assets/img").glob("*.webp")):
    if f.stem not in ("corte", "barbeiro"):
        fotos[f.stem + ".webp"] = dados("assets/img/" + f.name, "image/webp")
mapa = (
    "<script>\n(function () {\n"
    "  var I = window.SANTELES_IMG = " + json.dumps(fotos) + ";\n"
    '  var topo = document.querySelector(".hero__moldura img");\n'
    '  var casa = document.querySelector(".impresso img");\n'
    '  if (topo) I["corte.webp"] = topo.getAttribute("src");\n'
    '  if (casa) I["barbeiro.webp"] = casa.getAttribute("src");\n'
    '  Object.keys(I).forEach(function (k) { I[k.replace(/\\.webp$/, ".jpg")] = I[k]; });\n'
    "})();\n</script>\n  "
)

# Scripts embutidos, na mesma ordem
for rel in (
    "assets/js/config.js",
    "assets/js/vendor/gsap.min.js",
    "assets/js/vendor/ScrollTrigger.min.js",
    "assets/js/vendor/lenis.min.js",
    "assets/js/app.js",
):
    src = (d / rel).read_text(encoding="utf-8")
    assert "</script" not in src.lower(), rel
    antes = mapa if rel.endswith("app.js") else ""
    troca('<script src="%s"></script>' % rel, antes + "<script>\n" + src + "\n</script>")

assert not re.search(r"""(?:src|href|srcset)=["'](?:assets/|site\.webmanifest)|url\(["']?\.\./""", html), "sobrou caminho relativo para assets/"
saida = d.parent / "santeles-previa.html"
saida.write_text(html, encoding="utf-8")
print("%s  %.0f KB" % (saida.name, saida.stat().st_size / 1024))
