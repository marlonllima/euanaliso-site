"""Busca as manchetes de economia da Agencia Brasil e grava noticias.js.
Reproducao liberada com credito (gov.br, servico "acessar noticias em tempo real gratuitamente").
So titulo, hora e link: sem foto e sem o texto da materia."""
import json, pathlib, re, sys, urllib.request, xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime

FEED = "https://agenciabrasil.ebc.com.br/rss/economia/feed.xml"
MERCADO = r"d[oó]lar|bolsa|ibovespa|selic|juros|infla|ipca|banco central|copom|petrobras|vale|pib|fiscal|tesouro|dividendo|a[cç][oõ]es|mercado|imposto|d[ií]vida|c[aâ]mbio|poupan|invest|banco"

xml = urllib.request.urlopen(urllib.request.Request(FEED, headers={"User-Agent": "site-noticias/1.0"}), timeout=25).read()
itens = []
for i in ET.fromstring(xml).iter("item"):
    t, link = (i.findtext("title") or "").strip(), (i.findtext("link") or "").strip()
    if t and link.startswith("https://agenciabrasil.ebc.com.br/"):
        itens.append({"t": t, "link": link, "quando": parsedate_to_datetime(i.findtext("pubDate")).strftime("%d/%m %H:%M")})
if not itens:
    raise SystemExit("feed veio vazio; noticias.js mantido como estava")
# primeiro o que mexe com mercado, depois o resto
itens.sort(key=lambda x: 0 if re.search(MERCADO, x["t"], re.I) else 1)
destino = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else pathlib.Path(__file__).with_name("noticias.js")
destino.write_text("window.NOTICIAS = " + json.dumps(itens[:5], ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
print(len(itens[:5]), "manchetes:", *[x["t"] for x in itens[:5]], sep="\n- ")
