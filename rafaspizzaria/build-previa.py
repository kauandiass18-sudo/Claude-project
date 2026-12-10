"""Gera ../rafaspizzaria-previa.html: o site inteiro num arquivo só (CSS, JS, fontes e fotos embutidos).

Abre com dois cliques, sem servidor, e dá para mandar por WhatsApp ou e-mail para o cliente ver.
Rode de novo sempre que mudar o site:

    python3 rafaspizzaria/build-previa.py
"""
import base64
import pathlib
import re

d = pathlib.Path(__file__).parent
html = (d / "index.html").read_text()
config = (d / "assets/js/config.js").read_text()

MIME = {".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2"}


def data_url(caminho):
    arq = d / caminho
    return f"data:{MIME[arq.suffix]};base64," + base64.b64encode(arq.read_bytes()).decode()


# CSS, com as fontes dentro
css = (d / "assets/css/style.css").read_text()
css = re.sub(r'url\("\.\./fonts/([^"]+)"\)', lambda m: f'url("{data_url("assets/fonts/" + m.group(1))}")', css)
html = html.replace('<link rel="stylesheet" href="assets/css/style.css">', "<style>\n" + css + "</style>")

# o que era pré-carregado agora já está dentro do arquivo
html = re.sub(r'<link rel="preload"[^>]*>\n', "", html)
html = re.sub(r'<link rel="apple-touch-icon"[^>]*>\n', "", html)
html = html.replace('href="assets/img/favicon.png"', f'href="{data_url("assets/img/favicon.png")}"')

# imagens escritas direto no HTML (topo, logo, pizza do final)
for caminho in sorted(set(re.findall(r'src="(assets/img/[^"]+)"', html))):
    html = html.replace(f'src="{caminho}"', f'src="{data_url(caminho)}"')

# imagens que o JavaScript usa: as fotos listadas em "fotos" no config.js, nos dois tamanhos, e o logo
bloco = re.search(r"fotos:\s*\{(.*?)\}", config, re.S).group(1)
nomes = re.findall(r':\s*"([^"]+)"', bloco)
usadas = ["assets/img/logo-rafas.webp"]
for nome in nomes:
    for sufixo in (".webp", "-m.webp"):
        caminho = f"assets/img/sabores/{nome}{sufixo}"
        if (d / caminho).exists():
            usadas.append(caminho)
mapa = "window.RAFAS_IMG = {\n" + ",\n".join(f'  "{c}": "{data_url(c)}"' for c in usadas) + "\n};\n"

# scripts: as bibliotecas, o mapa de imagens, a configuração e o site
for nome in ("vendor/gsap.min", "vendor/ScrollTrigger.min", "vendor/lenis.min", "config", "app"):
    src = (d / f"assets/js/{nome}.js").read_text()
    if nome == "config":
        src = mapa + src
    tag = f'<script src="assets/js/{nome}.js"></script>'
    assert tag in html, tag
    html = html.replace(tag, "<script>\n" + src + "\n</script>")

sobra = re.findall(r'(?:src|href)="(?:assets/|\.\./)[^"]*"|url\("\.\./[^"]*"\)', html)
assert not sobra, f"sobrou caminho relativo: {sobra}"

saida = d.parent / "rafaspizzaria-previa.html"
saida.write_text(html)
print(f"{saida.name}: {len(html) / 1024 / 1024:.1f} MB")
