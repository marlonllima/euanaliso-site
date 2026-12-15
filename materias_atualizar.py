"""Grava materias.js: as noticias que abrem dentro do site, com foto e texto.
Vem do feed de economia da Agencia Brasil (reproducao liberada com indicacao da fonte, termos da EBC).
So entra foto assinada pela propria agencia; o texto passa por um filtro que so deixa paragrafo, titulo, lista e link."""
import datetime as dt, html, json, pathlib, re, sys, urllib.request, xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime
from html.parser import HTMLParser

FEED = "https://agenciabrasil.ebc.com.br/rss/economia/feed.xml"
RAIZ = "https://agenciabrasil.ebc.com.br/"
GUARDAR = 30
CATEGORIAS = [("Mercados", r"d[oó]lar|bolsa|ibovespa|a[cç][oõ]es|petr[oó]leo|c[aâ]mbio|mercado financeiro"),
              ("Juros e inflação", r"selic|copom|juros|infla[cç]|ipca|igp|banco central"),
              ("Impostos", r"imposto|receita federal|\bir\b|tribut|declara[cç]"),
              ("Trabalho e renda", r"emprego|sal[aá]rio|inss|fgts|benef[ií]cio|trabalhador|aposent|bolsa fam")]


def baixar(u):
    return urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "site-noticias/1.0"}), timeout=25).read()


class Filtro(HTMLParser):
    TAGS = {"p", "h2", "h3", "ul", "ol", "li", "strong", "em", "b", "i", "a", "blockquote"}

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.saida, self.pilha, self.mudo = [], [], 0

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style", "iframe", "figure"):
            self.mudo += 1
        if self.mudo or tag not in self.TAGS:
            return
        if tag == "a":
            href = dict(attrs).get("href") or ""
            if not href.startswith("https://"):
                return
            self.saida.append(f'<a href="{html.escape(href)}" target="_blank" rel="noopener nofollow">')
        else:
            self.saida.append(f"<{tag}>")
        self.pilha.append(tag)

    def handle_endtag(self, tag):
        if tag in ("script", "style", "iframe", "figure"):
            self.mudo = max(0, self.mudo - 1)
            return
        if tag in self.pilha:
            while self.pilha:
                t = self.pilha.pop()
                self.saida.append(f"</{t}>")
                if t == tag:
                    break

    def handle_data(self, texto):
        if not self.mudo:
            self.saida.append(html.escape(texto, quote=False))


def limpar(bruto):
    """devolve (resumo, corpo)"""
    bruto = re.sub(r"<h3>\s*Not[ií]cias relacionadas:?\s*</h3>\s*<ul>.*?</ul>", " ", bruto, flags=re.S | re.I)
    f = Filtro()
    f.feed(bruto)
    f.close()
    s = "".join(f.saida) + "".join(f"</{t}>" for t in reversed(f.pilha))
    s = s.replace("\xa0", " ")
    antes = None
    while antes != s:  # tira caixas que ficaram vazias (logo, contadores, links de imagem)
        antes = s
        s = re.sub(r"<(p|strong|em|b|i|li|ul|ol|h2|h3|blockquote)>\s*</\1>|<a [^>]*>\s*</a>", "", s)
    resumo = ""
    m = re.match(r"\s*(?:<p>\s*)?<strong>(.*?)</strong>\s*(?:</p>)?", s, flags=re.S)
    if m:
        resumo, s = re.sub(r"<[^>]+>", "", m.group(1)), s[m.end():]
    return html.unescape(resumo).strip(), re.sub(r"\n\s*\n+", "\n", s).strip()


def credito(link):
    pagina = baixar(link).decode("utf-8", "replace")
    m = re.search(r'class="credito-foto[^"]*">\s*(?:©\s*)?([^<]{3,90})<', pagina)
    return html.unescape(m.group(1)).strip() if m else ""


def coletar(ja):
    itens = []
    for i in ET.fromstring(baixar(FEED)).iter("item"):
        titulo, link = (i.findtext("title") or "").strip(), (i.findtext("link") or "").strip()
        if not titulo or not link.startswith(RAIZ):
            continue
        chave = link.rstrip("/").split("/")[-1]
        antigo = ja.get(chave)
        foto, img = (antigo or {}).get("foto", ""), (antigo or {}).get("img", "")
        if not antigo:
            try:
                foto = credito(link)
            except Exception as e:
                print("sem credito:", chave[:40], type(e).__name__)
                foto = ""
            img = (i.findtext("imagem-destaque") or "").strip()
            if not (img.startswith("https://imagens.ebc.com.br/") and foto.endswith("Agência Brasil") and "Reuters" not in foto):
                img, foto = "", ""
        resumo, corpo = limpar(i.findtext("description") or "")
        if not corpo:
            continue
        cat = next((n for n, p in CATEGORIAS if re.search(p, titulo, re.I)), "Economia")
        itens.append({"id": chave, "t": titulo, "iso": parsedate_to_datetime(i.findtext("pubDate")).isoformat(timespec="minutes"),
                      "cat": cat, "resumo": resumo, "img": img, "foto": foto, "corpo": corpo, "link": link})
    return itens


def main():
    destino = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else pathlib.Path(__file__).with_name("materias.js")
    ja = {}
    if destino.exists():
        m = re.search(r"window\.MATERIAS = (\[.*\]);", destino.read_text(encoding="utf-8"), flags=re.S)
        ja = {x["id"]: x for x in json.loads(m.group(1))} if m else {}
    novos = coletar(ja)
    if not novos:
        raise SystemExit("feed veio vazio; materias.js mantido como estava")
    ja.update({x["id"]: x for x in novos})
    lista = sorted(ja.values(), key=lambda x: x["iso"], reverse=True)[:GUARDAR]
    destino.write_text("window.MATERIAS = " + json.dumps(lista, ensure_ascii=False, indent=1).replace("</", "<\\/") + ";\n", encoding="utf-8")
    print(len(lista), "materias,", sum(1 for x in lista if x["img"]), "com foto")


if __name__ == "__main__":
    main()
