#!/usr/bin/env python3
"""Checagens rápidas do site estático, sem dependências.

Confere metadados das páginas, links internos e o orçamento de peso das
páginas leves (que não devem carregar mercado.js no início).
Rode da raiz do repositório: python3 tests/check_site.py
"""

import pathlib
import re
import sys
import urllib.parse

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
PAGINAS_LEVES = {"404.html", "calculadoras.html", "glossario.html"}

erros = []


def erro(msg):
    erros.append(msg)


for pagina in sorted(SITE.rglob("*.html")):
    rel = pagina.relative_to(ROOT)
    html = pagina.read_text(encoding="utf-8")

    titulo = re.search(r"<title>(.*?)</title>", html)
    if not titulo or not titulo.group(1).startswith("Euanaliso | "):
        erro(f"{rel}: título deve começar com 'Euanaliso | ' (marca, barra vertical e inicial maiúscula)")
    for padrao, nome in [
        (r'<meta name="description" content="[^"]+">', "meta description"),
        (r'<meta name="viewport"', "meta viewport"),
        (r'<meta name="theme-color"', "meta theme-color"),
        (r'<meta property="og:title"', "og:title"),
        (r'<meta property="og:description"', "og:description"),
        (r'<meta name="twitter:card"', "twitter:card"),
    ]:
        if not re.search(padrao, html):
            erro(f"{rel}: falta {nome}")

    if pagina.name in PAGINAS_LEVES and 'src="mercado.js"' in html:
        erro(f"{rel}: página leve não deve carregar mercado.js no início")

    for url in re.findall(r'(?:href|src)="([^"]+)"', html):
        if url.startswith(("http://", "https://", "//", "#", "mailto:", "tel:", "data:")):
            continue
        if any(c in url for c in " '\"+<>{}"):  # montado por JavaScript inline
            continue
        caminho = urllib.parse.unquote(url.split("#")[0].split("?")[0])
        if not caminho or caminho == "/":
            continue
        destino = (pagina.parent / caminho).resolve()
        if destino.is_dir():
            destino = destino / "index.html"
        if not destino.exists():
            erro(f"{rel}: link interno quebrado -> {url}")

layout = (SITE / "layout.js").read_text(encoding="utf-8")
if 'class="proto"' not in layout:
    erro("site/layout.js: faixa de aviso (proto) não é renderizada")
if "carregarMercado" not in layout:
    erro("site/layout.js: carregamento sob demanda de mercado.js sumiu")

if erros:
    print("Problemas encontrados:")
    for e in erros:
        print(" -", e)
    sys.exit(1)

print("check_site: tudo certo")
