"""Grava noticias_arquivo.js: as noticias de mercado dos ultimos 14 dias, para a lista com filtro da pagina Noticias.
Cada item leva titulo, hora, veiculo, link para o veiculo e, quando ha, a foto (de licenca livre com
credito; imagem feita por IA nao entra). Nao copia o texto da materia nem a foto do veiculo."""
import datetime as dt, html, json, pathlib, re, sys, urllib.request, xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime
import publicos_atualizar as P

DIAS = 14
TEMAS = {"macro": "Economia", "market_move": "Mercado", "earnings": "Resultados", "dividends": "Dividendos",
         "analyst": "Análises", "rating": "Análises", "guidance": "Empresas", "mna": "Empresas", "financing": "Empresas",
         "buyback": "Empresas", "management": "Empresas", "operations": "Empresas",
         "legal_regulatory": "Justiça e regulação", "other": "Outros"}
# mesma regra da pagina inicial: politica eleitoral fica de fora
POLITICA = re.compile(r"lula|bolsonaro|tarc[ií]sio|renan|elei[cç]|ipsos|senado|coluna", re.I)


def item(n):
    s = (n.get("sources") or [{}])[0]
    titulo, link = (n.get("title") or "").strip(), s.get("url") or ""
    if not (titulo and link.startswith("https://") and s.get("name")) or POLITICA.search(titulo):
        return None
    quando = dt.datetime.fromisoformat(n["publishedAt"].replace("Z", "+00:00")).astimezone(P.HOJE.tzinfo)
    x = {"id": n["id"], "t": titulo, "link": link, "f": s["name"], "iso": quando.strftime("%Y-%m-%dT%H:%M"),
         "tema": TEMAS.get(n.get("eventType"), "Outros")}
    ativos = sorted(n.get("assets") or [], key=lambda a: a.get("relevance") != "primary")
    # logo: o ativo principal que tem marca (moeda e indice nao tem)
    marca = next((a for a in ativos if a.get("relevance") == "primary" and a.get("type") not in ("currency", "index") and a.get("ticker")), None)
    if marca:
        x["at"] = marca["ticker"]
    # para a busca achar por qualquer codigo ou nome citado
    chaves = {v for a in ativos for v in [a.get("ticker"), a.get("name"), *(a.get("tickers") or [])] if v}
    if chaves:
        x["k"] = " ".join(sorted(chaves))
    im = n.get("image") or {}
    url = im.get("smallUrl") or im.get("url") or ""
    if url.startswith("https://"):
        if im.get("source") == "commons" and im.get("credit") and im.get("license"):   # só foto de verdade: imagem feita por IA não entra
            x["img"], x["cred"], x["lic"] = url, im["credit"], im["license"]
            for chave, campo in (("src", "sourceUrl"), ("lu", "licenseUrl")):
                if (im.get(campo) or "").startswith("https://"):
                    x[chave] = im[campo]
    return x


# veiculos que a brapi nao traz: titulo, hora e link do canal publico de cada um (os mesmos do painel)
FEEDS = [("Bloomberg Línea", "https://www.bloomberglinea.com.br/arc/outboundfeeds/rss/?outputType=xml", None),
         ("Exame", "https://exame.com/invest/feed/", None),
         ("Seu Dinheiro", "https://www.seudinheiro.com/feed/", None)]
FORA = re.compile(r"clubes|flamengo|corinthians|palmeiras|mega-sena|lotof[aá]cil|quina|hor[oó]scopo|receita de|novela|\bbbb\b|futebol|campeonato|estilo-de-vida|lifestyle|carreira|casual|esporte", re.I)
POR_TITULO = [("Dividendos", r"dividendo|\bjcp\b|proventos"), ("Resultados", r"lucro|preju[ií]zo|balan[cç]o|receita l[ií]quida|trimestre"),
              ("Economia", r"selic|copom|juros|infla[cç]|ipca|\bpib\b|fiscal|or[cç]amento|banco central|\bfed\b|economia|d[ií]vida|imposto"),
              ("Mercado", r"ibovespa|bolsa|d[oó]lar|a[cç][oõ]es|petr[oó]leo|c[aâ]mbio|wall street|nasdaq|s&p|bitcoin|cripto|\bouro\b|\bfiis?\b|\betfs?\b"),
              ("Empresas", r"empresa|companhia|aquisi|fus[aã]o|\bipo\b|oferta|investe|banco|varej")]

POR_ENDERECO = [("Empresas", r"/(negocios|empresas|startups|tech|business)/"), ("Mercado", r"/(mercados|bolsa[^/]*)/"), ("Economia", r"/economia/")]


def do_feed(fonte, url, so):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; site-noticias/1.0)", "Accept": "application/rss+xml, application/xml, text/xml, */*"})
    raiz = ET.fromstring(urllib.request.urlopen(req, timeout=30).read())
    itens = []
    for i in raiz.iter("item"):
        titulo = re.sub(r"\s+", " ", html.unescape((i.findtext("title") or "").strip()))
        link = (i.findtext("link") or "").strip()
        data = i.findtext("pubDate") or i.findtext("{http://purl.org/dc/elements/1.1/}date") or ""
        if not (titulo and link.startswith("https://") and data) or (so and not re.search(so, link)):
            continue
        if FORA.search(titulo) or FORA.search(link) or POLITICA.search(titulo):
            continue
        try:
            quando = parsedate_to_datetime(data) if "," in data else dt.datetime.fromisoformat(data.replace("Z", "+00:00"))
        except ValueError:
            continue
        itens.append({"id": link, "t": titulo, "link": link, "f": fonte, "iso": quando.astimezone(P.HOJE.tzinfo).strftime("%Y-%m-%dT%H:%M"),
                      "tema": next((n for n, p in POR_TITULO if re.search(p, titulo, re.I)), None) or next((n for n, p in POR_ENDERECO if re.search(p, link)), "Outros")})
    return itens


def dos_feeds():
    itens = []
    for fonte, url, so in FEEDS:
        try:
            novos = do_feed(fonte, url, so)
            print(" ", fonte, len(novos))
            itens += novos
        except Exception as e:
            print(" ", fonte, "falhou:", type(e).__name__)
    return itens


def coletar(desde):
    itens, cursor = [], None
    for _ in range(40):
        q = {"limit": 100, "from": desde}
        if cursor:
            q["cursor"] = cursor
        r = P.brapi("/api/v2/news/market", **q)
        itens += [x for x in map(item, r["results"]) if x]
        cursor = r.get("nextCursor")
        if not cursor:
            break
    return itens


def main():
    destino = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else pathlib.Path(__file__).with_name("noticias_arquivo.js")
    ja = {}
    if destino.exists():
        m = re.search(r"window\.NOTICIAS_ARQ = (\{.*\});", destino.read_text(encoding="utf-8"), flags=re.S)
        ja = {x["id"]: x for x in json.loads(m.group(1))["itens"]} if m else {}
    inicio = (P.HOJE - dt.timedelta(days=DIAS)).date().isoformat()
    # com arquivo ja gravado, basta buscar desde a vespera da noticia mais nova
    if ja:
        ultimo = dt.date.fromisoformat(max(x["iso"] for x in ja.values())[:10]) - dt.timedelta(days=1)
        desde = max(inicio, ultimo.isoformat())
    else:
        desde = inicio
    novos = []
    if P.CHAVE:
        try:
            novos = coletar(desde)
        except Exception as e:
            print("brapi sem noticias:", type(e).__name__)
    novos += dos_feeds()
    if not novos and not ja:
        raise SystemExit("sem noticias; nada gravado")
    ja.update({x["id"]: x for x in novos})
    for x in ja.values():
        if x.pop("ia", None):
            x.pop("img", None)
    lista = sorted((x for x in ja.values() if x["iso"][:10] >= inicio), key=lambda x: x["iso"], reverse=True)
    destino.write_text("window.NOTICIAS_ARQ = " + json.dumps({"itens": lista}, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/") + ";\n",
                       encoding="utf-8")
    print(len(lista), "noticias,", sum(1 for x in lista if x.get("img")), "com imagem,", destino.stat().st_size // 1024, "KB")


if __name__ == "__main__":
    main()
