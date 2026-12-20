"""Gera, a partir dos arquivos em materias_proprias/*.md (escritos pela Redacao), tudo o que o site precisa:
  site/noticias/<slug>/index.html  uma pagina estatica por materia (texto no HTML, sem JavaScript para ler)
  site/materias_proprias.js        a lista, sem teto, que nenhum outro robo regrava (window.MATERIAS_PROPRIAS)
  site/sitemap.xml                 as materias para o Google
Roda no workflow antes de publicar. Sem dependencias. Uso: python3 materias_proprias_gerar.py [pasta_md] [pasta_site]

Cabecalho de cada .md (campos que nao estao aqui sao ignorados; fontes e aviso de IA nao aparecem na tela):
  status: pronto | no-ar | corrigido      (rascunho e fila nao saem)
  titulo, linha_fina, slug, data_publicacao (AAAA-MM-DDTHH:MM, horario de Brasilia), data_atualizacao, categoria,
  ativos: [YDUQ3], tags: [dividendos], foto_url + foto_credito (OBRIGATORIOS: sem os dois a materia nao sai), foto_licenca_url (opcional, https: link da licenca CC), foto_alt, seo_title, seo_meta,
  correcao_data, correcao_texto
Corpo em Markdown simples: paragrafos, ##, ###, listas, **negrito**, *italico*, [texto](https://link), tabelas com |.
"""
import datetime as dt, html, json, pathlib, re, sys

RAIZ = pathlib.Path(__file__).resolve().parent
DOMINIO = "https://www.euanaliso.com.br"
INDEXAR = True  # lancamento autorizado pelo Marlon em 20/12/2026: as materias saem sem noindex e entram no sitemap
PUBLICAVEIS = {"pronto", "no-ar", "corrigido"}
FUSO = dt.timezone(dt.timedelta(hours=-3))
esc = html.escape


# ---------------------------------------------------------------- leitura
def valor(v):
    v = v.strip()
    if v.startswith("[") and v.endswith("]"):
        return [x.strip().strip("'\"") for x in v[1:-1].split(",") if x.strip()]
    if len(v) > 1 and v[0] == v[-1] and v[0] in "'\"":
        return v[1:-1]
    return re.sub(r"\s+#.*$", "", v)  # comentario no fim da linha


def ler(caminho):
    texto = caminho.read_text(encoding="utf-8-sig").replace("\r\n", "\n")
    m = re.match(r"---\n(.*?)\n---\n?(.*)\Z", texto, flags=re.S)
    if not m:
        raise ValueError("sem cabecalho ---")
    cab = {}
    for linha in m.group(1).split("\n"):
        k = re.match(r"([a-z_]+):\s*(.*)$", linha)
        if k and k.group(2).strip():
            cab[k.group(1)] = valor(k.group(2))
    return cab, m.group(2).strip()


# ---------------------------------------------------------------- Markdown simples
def inline(s):
    s = esc(s, quote=False)
    s = re.sub(r"\[([^\]]+)\]\((https://[^)\s]+)\)", lambda m: f'<a href="{esc(m.group(2))}" target="_blank" rel="noopener nofollow">{m.group(1)}</a>', s)
    s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"<em>\1</em>", s)
    return s


def celulas(linha):
    return [c.strip() for c in linha.strip().strip("|").split("|")]


def markdown(src):
    blocos, saida = re.split(r"\n\s*\n", src.strip()), []
    for b in blocos:
        linhas = [x for x in b.split("\n") if x.strip()]
        if not linhas:
            continue
        if re.match(r"#{2,3} ", linhas[0]):
            n = 2 if linhas[0].startswith("## ") else 3
            saida.append(f"<h{n}>{inline(linhas[0][n + 1:].strip())}</h{n}>")
            linhas = linhas[1:]
            if not linhas:
                continue
        if all(x.lstrip().startswith("|") for x in linhas) and len(linhas) >= 2 and re.match(r"^\|?[\s:|-]+\|?$", linhas[1]):
            cab, corpo = celulas(linhas[0]), [celulas(x) for x in linhas[2:]]
            t = "<div class=\"tab\"><table><thead><tr>" + "".join(f"<th>{inline(c)}</th>" for c in cab) + "</tr></thead><tbody>"
            t += "".join("<tr>" + "".join(f"<td>{inline(c)}</td>" for c in l) + "</tr>" for l in corpo)
            saida.append(t + "</tbody></table></div>")
        elif all(re.match(r"\s*[-*] ", x) for x in linhas):
            saida.append("<ul>" + "".join("<li>" + inline(re.sub(r"^\s*[-*] ", "", x)) + "</li>" for x in linhas) + "</ul>")
        elif all(re.match(r"\s*\d+[.)] ", x) for x in linhas):
            saida.append("<ol>" + "".join("<li>" + inline(re.sub(r"^\s*\d+[.)] ", "", x)) + "</li>" for x in linhas) + "</ol>")
        else:
            saida.append("<p>" + inline(" ".join(x.strip() for x in linhas)) + "</p>")
    return "\n".join(saida)


# ---------------------------------------------------------------- pagina
def quando(iso):
    d = dt.datetime.fromisoformat(iso)
    return d.strftime("%d/%m/%Y às %H:%M")


def com_fuso(iso):
    d = dt.datetime.fromisoformat(iso)
    return d if d.tzinfo else d.replace(tzinfo=FUSO)


CSS = """.mat-pg{padding-top:34px;padding-bottom:64px}
.mat .txt .tab{overflow-x:auto;margin:0 0 17px}
.mat .txt table{border-collapse:collapse;width:100%;font-size:14.5px}
.mat .txt th,.mat .txt td{border-bottom:1px solid #E4E7E6;padding:8px 10px;text-align:left}
.mat .txt th{font-weight:800;background:#F4F6F5}
.mat .corr{background:#FFF6E0;border-radius:10px;padding:11px 14px;font-size:14px;margin:0 0 18px}
.mat .voltar{display:inline-block;margin:0 0 14px;font-size:13px;font-weight:700;color:#1D5341}
"""


def pagina(m):
    url = f"{DOMINIO}/noticias/{m['slug']}/"
    titulo_tag = m.get("seo_title") or m["titulo"]
    meta = m.get("seo_meta") or m.get("linha_fina") or m["titulo"]
    imagem = m.get("foto_url") or f"{DOMINIO}/assets/compartilhar.png?v=1"
    alt = m.get("foto_alt") or "Euanaliso: dados e ferramentas para investir"
    pub, atu = com_fuso(m["data_publicacao"]), com_fuso(m.get("data_atualizacao") or m["data_publicacao"])
    ld = {"@context": "https://schema.org", "@type": "NewsArticle", "mainEntityOfPage": url, "headline": m["titulo"][:110],
          "description": meta, "datePublished": pub.isoformat(timespec="minutes"), "dateModified": atu.isoformat(timespec="minutes"),
          "image": [imagem], "inLanguage": "pt-BR", "author": {"@type": "Organization", "name": "Redação Euanaliso"},
          "publisher": {"@type": "Organization", "name": "Euanaliso", "logo": {"@type": "ImageObject", "url": f"{DOMINIO}/assets/favicon.png"}}}
    ld_txt = json.dumps(ld, ensure_ascii=False).replace("</", "<\\/")
    foto = ""
    lic = ""
    if str(m.get("foto_licenca_url", "")).startswith("https://"):
        lic = f' · <a href="{esc(m["foto_licenca_url"])}" target="_blank" rel="noopener nofollow">Licença</a>'
    if m.get("foto_url"):
        foto = f'<figure><span class="capa"><img src="{esc(m["foto_url"])}" alt="{esc(alt)}"></span>' + \
               (f'<figcaption>Foto: {esc(m["foto_credito"])}{lic}</figcaption>' if m.get("foto_credito") else "") + "</figure>"
    corr = ""
    if m.get("correcao_texto"):
        quando_c = f' ({esc(m["correcao_data"])})' if m.get("correcao_data") else ""
        corr = f'<p class="corr"><b>Correção{quando_c}:</b> {esc(m["correcao_texto"])}</p>'
    atualizado = f' · Atualizado em {quando(m["data_atualizacao"])}' if m.get("data_atualizacao") else ""
    robots = '<meta name="robots" content="index,follow,max-image-preview:large">' if INDEXAR else '<meta name="robots" content="noindex">'
    return f"""<!doctype html>
<html lang="pt-BR" class="limpo">
<head>
<meta charset="utf-8">
<script src="../../antimoldura.js"></script>
{robots}
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Euanaliso | {esc(titulo_tag)}</title>
<meta name="description" content="{esc(meta)}">
<meta name="theme-color" content="#111111">
<link rel="canonical" href="{url}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Euanaliso">
<meta property="og:locale" content="pt_BR">
<meta property="og:title" content="{esc(titulo_tag)}">
<meta property="og:description" content="{esc(meta)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{esc(imagem)}">
<meta property="article:published_time" content="{pub.isoformat(timespec='minutes')}">
<meta property="article:modified_time" content="{atu.isoformat(timespec='minutes')}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{esc(titulo_tag)}">
<meta name="twitter:description" content="{esc(meta)}">
<meta name="twitter:image" content="{esc(imagem)}">
<link rel="icon" type="image/svg+xml" href="../../assets/icone-app-escuro.svg">
<link rel="apple-touch-icon" href="../../assets/favicon.png">
<link rel="stylesheet" href="../../site.css">
<link rel="stylesheet" href="../../materias.css?v=2">
<style>
{CSS}</style>
<link rel="stylesheet" href="../../padrao.css?v=52">
<link rel="stylesheet" href="../../limpo.css?v=12">
<script type="application/ld+json">{ld_txt}</script>
</head>
<body>
<div id="topo"></div>
<main class="w mat-pg"><article class="mat">
<a class="voltar" href="../../app/index.html#/noticias">← Notícias</a><br>
<span class="rot">{esc(m.get('categoria') or 'Mercado')}</span>
<h1>{esc(m['titulo'])}</h1>
{('<p class="olho">' + esc(m['linha_fina']) + '</p>') if m.get('linha_fina') else ''}
<div class="ass"><span>Redação Euanaliso</span> <time datetime="{pub.isoformat(timespec='minutes')}">{quando(m['data_publicacao'])}{atualizado}</time></div>
{corr}
{foto}
<div class="txt">
{m['_corpo_html']}
</div>
</article></main>
<div id="rodape"></div>
<script src="../../dados.js"></script>
<script>window.EU_CFG = {{ base: "../../", home: "index.html", app: "../../app/index.html", aviso: "Site em construção" }};</script>
<script src="../../layout.js?v=27"></script>
</body>
</html>
"""


# ---------------------------------------------------------------- principal
def main():
    pasta_md = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else RAIZ / "materias_proprias"
    site = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else RAIZ / "site"
    lista, vistos = [], set()
    for arq in sorted(pasta_md.glob("[0-9]*.md")) if pasta_md.exists() else []:
        try:
            cab, corpo = ler(arq)
            if cab.get("status") not in PUBLICAVEIS:
                continue
            for k in ("titulo", "slug", "data_publicacao"):
                if not cab.get(k):
                    raise ValueError(f"falta {k}")
            if not re.fullmatch(r"[a-z0-9-]+", cab["slug"]):
                raise ValueError("slug so com a-z, 0-9 e hifen")
            if not cab.get("foto_url") or not cab.get("foto_credito"):
                raise ValueError("sem foto real com credito: nao sai (regra da Redacao)")
            if not str(cab["foto_url"]).startswith("https://"):
                raise ValueError("foto_url precisa ser https")
            if cab["slug"] in vistos:
                raise ValueError("slug repetido")
            if com_fuso(cab["data_publicacao"]) > dt.datetime.now(FUSO):
                continue  # agendada para depois
            vistos.add(cab["slug"])
            cab["_corpo_html"] = markdown(corpo)
            lista.append(cab)
        except Exception as e:  # uma materia com erro nao derruba as outras
            print(f"::warning::{arq.name}: {e}")
    lista.sort(key=lambda m: com_fuso(m["data_publicacao"]), reverse=True)

    saida = site / "noticias"
    saida.mkdir(parents=True, exist_ok=True)
    for m in lista:
        d = saida / m["slug"]
        d.mkdir(exist_ok=True)
        (d / "index.html").write_text(pagina(m), encoding="utf-8")

    itens = [{"id": m["slug"], "t": m["titulo"], "iso": com_fuso(m["data_publicacao"]).isoformat(timespec="minutes"),
              "cat": m.get("categoria") or "Mercado", "resumo": m.get("linha_fina", ""), "img": m.get("foto_url", ""),
              "foto": m.get("foto_credito", ""), "lic": m.get("foto_licenca_url", "") if str(m.get("foto_licenca_url", "")).startswith("https://") else "", "casa": True, "link": f"{DOMINIO}/noticias/{m['slug']}/",
              "ativos": m.get("ativos", [])} for m in lista]
    (site / "materias_proprias.js").write_text("window.MATERIAS_PROPRIAS = " + json.dumps(itens, ensure_ascii=False, indent=1).replace("</", "<\\/") + ";\n", encoding="utf-8")

    fixas = "".join(f"<url><loc>{DOMINIO}/{pg}</loc></url>" for pg in ["", "sobre.html", "perguntas.html", "calculadoras.html", "glossario.html", "mercado-hoje.html", "contato.html", "aviso-legal.html", "privacidade.html", "termos.html"])
    urls = fixas + "".join(f"<url><loc>{DOMINIO}/noticias/{m['slug']}/</loc><lastmod>{com_fuso(m.get('data_atualizacao') or m['data_publicacao']).date().isoformat()}</lastmod></url>" for m in lista)
    (site / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + urls + "</urlset>\n", encoding="utf-8")
    print(len(lista), "materias proprias geradas")


if __name__ == "__main__":
    main()
