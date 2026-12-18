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


# Veiculos de mercado que a brapi traz pouco (ou nunca): so titulo, hora e link para a materia original.
# (nome, feed, filtrar por assunto de mercado?)
VEICULOS = [("InfoMoney", "https://www.infomoney.com.br/feed/", False),
            ("Money Times", "https://www.moneytimes.com.br/feed/", False),
            ("Seu Dinheiro", "https://www.seudinheiro.com/feed/", False),
            ("Bloomberg Línea", "https://www.bloomberglinea.com.br/arc/outboundfeeds/rss/?outputType=xml", False),
            ("Exame", "https://exame.com/invest/feed/", True)]


def dos_veiculos():
    itens = []
    for nome, url, filtrar in VEICULOS:
        try:
            xml = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; site-noticias/1.0)"}), timeout=25).read()
            n = 0
            for i in ET.fromstring(xml).iter("item"):
                t, link = " ".join((i.findtext("title") or "").split()), (i.findtext("link") or "").strip()
                if not t or not link.startswith("https://") or (filtrar and not re.search(MERCADO, t, re.I)):
                    continue
                d = i.findtext("pubDate") or ""
                quando = parsedate_to_datetime(d) if "," in d else dt.datetime.fromisoformat(d).replace(tzinfo=dt.timezone.utc)
                quando = quando.astimezone(P.HOJE.tzinfo)
                itens.append({"t": t, "link": link, "quando": quando.strftime("%d/%m %H:%M"), "fonte": nome, "_ts": quando.timestamp()})
                n += 1
                if n >= 8:
                    break
        except Exception as e:
            print(nome, "sem feed:", type(e).__name__)
    return itens


itens = []
destino = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else pathlib.Path(__file__).with_name("noticias.js")
if not P.CHAVE and P.da_brapi_recente(destino, 10):
    print("mantidas: manchetes da brapi enviadas pelo computador")
    raise SystemExit(0)
if P.CHAVE:
    try:
        itens = da_brapi()
        itens += dos_veiculos()
    except Exception as e:
        print("brapi sem noticias:", type(e).__name__)
itens = itens or da_agencia_brasil()
if not itens:
    raise SystemExit("feed veio vazio; noticias.js mantido como estava")
# sem repeticao (mesmo link ou mesmo titulo), da mais nova para a mais antiga
def hora(x):
    if "_ts" in x:
        return x["_ts"]
    d, h = x["quando"].split(" ")
    return dt.datetime(P.HOJE.year, int(d[3:5]), int(d[:2]), int(h[:2]), int(h[3:5]), tzinfo=P.HOJE.tzinfo).timestamp()
vistos, unicos = set(), []
for x in sorted(itens, key=hora, reverse=True):
    k = re.sub(r"\W+", "", x["t"].lower())[:60]
    if x["link"] in vistos or k in vistos:
        continue
    vistos.update([x["link"], k]); x.pop("_ts", None); unicos.append(x)
itens = unicos
# primeiro o que mexe com mercado, depois o resto (a ordem por hora se mantem dentro de cada grupo)
itens.sort(key=lambda x: 0 if re.search(MERCADO, x["t"], re.I) else 1)
destino.write_text((P.marca() if itens[0]["fonte"] != "Agência Brasil" else "") + "window.NOTICIAS = " + json.dumps(itens[:48], ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
print(len(itens[:48]), "manchetes de", sorted({x["fonte"] for x in itens[:48]}))
