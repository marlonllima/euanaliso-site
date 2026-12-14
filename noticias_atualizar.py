"""Grava noticias.js. Primeiro as noticias de mercado da brapi.dev (plano Pro): titulo, hora e link para a
materia original do veiculo citado. Sem chave ou sem resposta, usa o feed de economia da Agencia Brasil
(reproducao liberada com credito). So titulo, hora e link: sem foto e sem o texto da materia."""
import datetime as dt, json, pathlib, re, sys, urllib.request, xml.etree.ElementTree as ET
import publicos_atualizar as P
from email.utils import parsedate_to_datetime

FEED = "https://agenciabrasil.ebc.com.br/rss/economia/feed.xml"
MERCADO = r"d[oó]lar|bolsa|ibovespa|selic|juros|infla|ipca|banco central|copom|petrobras|vale|pib|fiscal|tesouro|dividendo|a[cç][oõ]es|mercado|imposto|d[ií]vida|c[aâ]mbio|poupan|invest|banco"

def da_brapi():
    itens = []
    for n in P.brapi("/api/v2/news/market", limit=40)["results"]:
        s = (n.get("sources") or [{}])[0]
        titulo, link = (n.get("title") or "").strip(), (s.get("url") or "")
        if titulo and link.startswith("https://") and s.get("name"):
            quando = dt.datetime.fromisoformat(n["publishedAt"].replace("Z", "+00:00")).astimezone(P.HOJE.tzinfo)
            itens.append({"t": titulo, "link": link, "quando": quando.strftime("%d/%m %H:%M"), "fonte": s["name"]})
    return itens


def da_agencia_brasil():
    xml = urllib.request.urlopen(urllib.request.Request(FEED, headers={"User-Agent": "site-noticias/1.0"}), timeout=25).read()
    itens = []
    for i in ET.fromstring(xml).iter("item"):
        t, link = (i.findtext("title") or "").strip(), (i.findtext("link") or "").strip()
        if t and link.startswith("https://agenciabrasil.ebc.com.br/"):
            itens.append({"t": t, "link": link, "quando": parsedate_to_datetime(i.findtext("pubDate")).strftime("%d/%m %H:%M"),
                          "fonte": "Agência Brasil"})
    return itens


itens = []
destino = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else pathlib.Path(__file__).with_name("noticias.js")
if not P.CHAVE and P.da_brapi_recente(destino, 10):
    print("mantidas: manchetes da brapi enviadas pelo computador")
    raise SystemExit(0)
if P.CHAVE:
    try:
        itens = da_brapi()
    except Exception as e:
        print("brapi sem noticias:", type(e).__name__)
itens = itens or da_agencia_brasil()
if not itens:
    raise SystemExit("feed veio vazio; noticias.js mantido como estava")
# primeiro o que mexe com mercado, depois o resto
itens.sort(key=lambda x: 0 if re.search(MERCADO, x["t"], re.I) else 1)
destino.write_text((P.marca() if itens[0]["fonte"] != "Agência Brasil" else "") + "window.NOTICIAS = " + json.dumps(itens[:12], ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
print(len(itens[:12]), "manchetes de", sorted({x["fonte"] for x in itens[:12]}))
