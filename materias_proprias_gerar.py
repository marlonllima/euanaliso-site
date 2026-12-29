"""Gera, a partir dos arquivos em materias_proprias/*.md (escritos pela Redacao), tudo o que o site precisa:
  site/noticias/<slug>/index.html  uma pagina estatica por materia (texto no HTML, sem JavaScript para ler)
  site/materias_proprias.js        a lista, sem teto, que nenhum outro robo regrava (window.MATERIAS_PROPRIAS)
  site/materias_lado.js            cotacao dos ativos citados e indicadores da lateral (window.MAT_LADO)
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
from urllib.parse import quote

RAIZ = pathlib.Path(__file__).resolve().parent
DOMINIO = "https://www.euanaliso.com.br"
INDEXAR = True  # lancamento autorizado pelo Marlon em 20/12/2026: as materias saem sem noindex e entram no sitemap
PUBLICAVEIS = {"pronto", "no-ar", "corrigido"}
FUSO = dt.timezone(dt.timedelta(hours=-3))
esc = html.escape


# ---------------------------------------------------------------- leitura
def efeitos(texto, ativos):
    """Linha `impactos: {"PETR4": {"impacto": "positivo", "motivo": "frase"}}` -> {ticker: {i, m}}.
    Linha com erro ou codigo fora de `ativos` e ignorada: nunca derruba a publicacao."""
    try:
        bruto = json.loads(texto)
        return {t: {"i": e.get("impacto") if e.get("impacto") in ("positivo", "negativo", "neutro") else "",
                    "m": str(e.get("motivo") or "").strip()}
                for t, e in bruto.items() if t in ativos and isinstance(e, dict)}
    except (ValueError, AttributeError):
        print("aviso: linha impactos ignorada:", texto[:80])
        return {}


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
            cab[k.group(1)] = k.group(2).strip() if k.group(1) == "impactos" else valor(k.group(2))
    for k in ("ativos", "tags"):  # "ativos: SBSP3" sem colchetes virava texto e quebrava a aba Noticias
        if isinstance(cab.get(k), str):
            cab[k] = [x.strip() for x in cab[k].split(",") if x.strip()]
    if cab.get("impactos"):
        cab["efeitos"] = efeitos(cab["impactos"], cab.get("ativos") or [])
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
.mat .efeito{margin:22px 0 0}.mat .efeito h3{font-size:16px;margin:0 0 8px}
.mat .efeito div{border:1px solid #E4E7E6;border-left:5px solid #8A9490;border-radius:10px;padding:11px 14px;margin:0 0 8px;font-size:14.5px}
.mat .efeito div.positivo{border-left-color:#1A7D52}.mat .efeito div.negativo{border-left-color:#C2412D}
.mat .efeito b{display:inline-block;margin-right:8px}.mat .efeito span{font-size:12px;font-weight:800;color:#6B7280}
.mat .efeito p{margin:4px 0 0}.mat .efeito small{color:#6B7280}
"""


# ---------------------------------------------------------------- lateral, relacionadas e compartilhar
ABA = {"Empresas": "empresas", "Dividendos": "empresas", "Fundos": "empresas", "Fundos imobiliários": "empresas",
       "Economia": "mercado", "Internacional": "mercado", "Mercado": "mercado"}
APP = "../../app/index.html"


def js_obj(arq):
    """Le o objeto JSON de um arquivo do site no formato `window.X={...};` ou `F("T",{...});`."""
    try:
        t = arq.read_text(encoding="utf-8")
        return json.JSONDecoder().raw_decode(t, t.index("{"))[0]
    except (OSError, ValueError):
        return {}


def lado(site, tickers):
    """Numeros da lateral. Nada disto entra no HTML: vai para materias_lado.js, refeito a cada publicacao."""
    br, pub, l = js_obj(site / "mercado.js"), js_obj(site / "publicos.js"), js_obj(site / "ativos" / "lista.js")
    nomes = {}
    for cl in ("acoes", "fiis", "etfs", "bdrs"):
        cols = (l.get("cols") or {}).get(cl) or []
        for v in l.get(cl) or []:
            o = dict(zip(cols, v))
            nomes[o.get("t")] = (cl, o.get("n") or "")
    at = {}
    for t in sorted(tickers):
        cl, nome = nomes.get(t, ("", ""))
        cand = [(br.get(g) or {}).get(t) for g in ("ativos", "fiis", "etfs", "bdrs", "stocks", "reits")]
        cand.append(js_obj(site / "ativos" / f"{t}.js") if re.fullmatch(r"[A-Z0-9]+", t) else None)
        if not cl:
            cl = next((c for g, c in (("stocks", "stocks"), ("reits", "reits"), ("fiis", "fiis"), ("etfs", "etfs"), ("bdrs", "bdrs"), ("ativos", "acoes")) if t in (br.get(g) or {})), "")
        cand = [c for c in cand if c and c.get("p") is not None]
        o = max(cand, key=lambda c: str(c.get("quando") or "")) if cand else {}
        at[t] = {"cl": cl, "n": nome, "p": o.get("p"), "d": o.get("d"), "quando": o.get("quando"), "us": cl in ("stocks", "reits")}
    gv, ipca = br.get("gv") or {}, pub.get("ipca") or {}
    ult = lambda k: ((br.get(k) or [[None]])[-1][0])
    ind = {"ibov": (gv.get("ibov") or {}), "ifix": (gv.get("ifix") or {})}
    return {"at": at, "coletado": br.get("coletado"),
            "ibov": {"v": ind["ibov"].get("v"), "d": ind["ibov"].get("d"), "dia": ult("ibov")},
            "ifix": {"v": ind["ifix"].get("v"), "d": ind["ifix"].get("d")},
            "selic": (pub.get("selic") or {}).get("v"), "ipca": ipca.get("doze"), "ipca_ref": ipca.get("ref")}


def relacionadas(m, lista):
    meus = set(m.get("ativos") or [])
    cat = m.get("categoria") or "Mercado"
    outras = [o for o in lista if o["slug"] != m["slug"]]
    mesmas = [o for o in outras if meus & set(o.get("ativos") or [])]
    mesmas += [o for o in outras if (o.get("categoria") or "Mercado") == cat and o not in mesmas]
    return mesmas[:3]


def dia_curto(iso):
    return com_fuso(iso).strftime("%d/%m")


def compartilhar(url, titulo):
    u, t = quote(url, safe=""), quote(titulo, safe="")
    links = [("X", f"https://x.com/intent/post?url={u}&text={t}"),
             ("WhatsApp", f"https://wa.me/?text={t}%20{u}"),
             ("LinkedIn", f"https://www.linkedin.com/sharing/share-offsite/?url={u}")]
    return ('<div class="mp-comp" aria-label="Compartilhar">'
            + "".join(f'<a href="{esc(h)}" target="_blank" rel="noopener noreferrer">{n}</a>' for n, h in links)
            + f'<button type="button" data-copiar="{esc(url)}">Copiar link</button></div>')


def quadro_efeito(m):
    """Quadro "Efeito esperado nos ativos" da materia, so quando o cabecalho traz impacto ou motivo."""
    linhas = ""
    for t, e in (m.get("efeitos") or {}).items():
        if not (e["i"] or e["m"]) or not re.fullmatch(r"[A-Z0-9]+", t):
            continue
        rotulo = {"positivo": "▲ Positivo", "negativo": "▼ Negativo", "neutro": "● Neutro"}.get(e["i"], "")
        linhas += (f'<div class="{e["i"]}"><b>{t}</b><span>{rotulo}</span>' + (f'<p>{esc(e["m"])}</p>' if e["m"] else "") + "</div>")
    return (f'<section class="efeito"><h3>Efeito esperado nos ativos</h3>{linhas}'
            '<small>Informação, não recomendação de compra ou venda.</small></section>\n') if linhas else ""


def pagina(m, lista=()):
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
    corpo = m["_corpo_html"]
    res = re.match(r"\s*<h2>Em resumo</h2>\s*(<ul>.*?</ul>)\s*", corpo, re.S)
    if res:
        corpo = f'<div class="mp-resumo"><strong>Em resumo</strong>{res.group(1)}</div>\n' + corpo[res.end():]
    cat = m.get("categoria") or "Mercado"
    aba = ABA.get(cat, "mercado")
    abas = "".join(f'<a{" class=" + chr(34) + "on" + chr(34) if k == aba else ""} href="{APP}{"?aba=" + k if k else ""}#/noticias">{n}</a>'
                   for n, k in (("Destaques", ""), ("Mercado", "mercado"), ("Empresas", "empresas")))
    ativos = [t for t in (m.get("ativos") or []) if re.fullmatch(r"[A-Z0-9]+", t)]
    cx_ativos = ('<div class="mp-cx"><h4>Ativos na notícia</h4><small data-l="at-data"></small>'
                 + "".join(f'<a class="mp-at" data-at="{t}"><b>{t}</b><span data-l="n"></span><span class="mp-pr"><span data-l="p">—</span><em data-l="d"></em></span></a>' for t in ativos)
                 + "</div>") if ativos else ""
    cx_ind = ('<div class="mp-cx"><h4>Indicadores</h4><small data-l="ind-data"></small>'
              + "".join(f'<div class="mp-ind"><span>{n}</span><b data-l="{k}">—</b></div>'
                        for n, k in (("Ibovespa", "ibov"), ("IFIX", "ifix"), ("Selic", "selic"), ("IPCA 12 meses", "ipca")))
              + "</div>")
    ult = [o for o in lista if o["slug"] != m["slug"]][:6]
    cx_ult = ('<div class="mp-cx"><h4>Últimas</h4>' + "".join(
        f'<a class="mp-ult" href="../{o["slug"]}/"><small>{dia_curto(o["data_publicacao"])} · {com_fuso(o["data_publicacao"]).strftime("%H:%M")}</small><b>{esc(o["titulo"])}</b></a>' for o in ult) + "</div>") if ult else ""
    rel = relacionadas(m, lista)
    cx_rel = ('<section class="mp-rels"><h4>Relacionadas</h4>' + "".join(
        f'<a class="mp-rel" href="../{o["slug"]}/"><img src="{esc(o["foto_url"])}" alt="" loading="lazy"><span><b>{esc(o["titulo"])}</b><small>{dia_curto(o["data_publicacao"])}</small></span></a>' for o in rel) + "</section>") if rel else ""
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
<link rel="stylesheet" href="../../materias.css?v=3">
<style>
{CSS}</style>
<link rel="stylesheet" href="../../padrao.css?v=54">
<link rel="stylesheet" href="../../limpo.css?v=12">
<script type="application/ld+json">{ld_txt}</script>
</head>
<body>
<div id="topo"></div>
<main class="w mat-pg mp">
<nav class="mp-abas" aria-label="Notícias">{abas}
<form action="{APP}#/noticias" method="get"><input type="search" name="q" placeholder="Buscar por ticker" aria-label="Buscar notícias por ticker" autocomplete="off"></form></nav>
<div class="mp-col"><article class="mat">
<span class="mp-trilha">{esc(cat)}</span>
<h1>{esc(m['titulo'])}</h1>
{('<p class="olho">' + esc(m['linha_fina']) + '</p>') if m.get('linha_fina') else ''}
<div class="ass"><span>Redação Euanaliso</span> <time datetime="{pub.isoformat(timespec='minutes')}">{quando(m['data_publicacao'])}{atualizado}</time></div>
{compartilhar(url, m['titulo'])}
{corr}
{foto}
<div class="txt">
{corpo}
</div>
{quadro_efeito(m)}</article>{cx_rel}</div>
<aside class="mp-lado">{cx_ativos}{cx_ind}{cx_ult}</aside>
</main>
<div id="rodape"></div>
<script src="../../dados.js"></script>
<script>window.EU_CFG = {{ base: "../../", home: "index.html", app: "../../app/index.html", aviso: "Site em construção" }};</script>
<script src="../../layout.js?v=28"></script>
<script src="../../materias_lado.js"></script>
<script src="../../materia_pg.js?v=1"></script>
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
        (d / "index.html").write_text(pagina(m, lista), encoding="utf-8")
    # /noticias/ sem materia dava 404: leva para a lista
    (saida / "index.html").write_text('<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width,initial-scale=1">'
                                      '<title>Euanaliso | Notícias</title><meta name="description" content="Notícias do mercado no Euanaliso."><meta name="theme-color" content="#111111">'
                                      '<meta property="og:title" content="Euanaliso | Notícias"><meta property="og:description" content="Notícias do mercado no Euanaliso."><meta name="twitter:card" content="summary">'
                                      '<meta http-equiv="refresh" content="0;url=../app/index.html#/noticias"><a href="../app/index.html#/noticias">Notícias</a></html>\n', encoding="utf-8")
    dados = lado(site, {t for m in lista for t in (m.get("ativos") or [])})
    (site / "materias_lado.js").write_text("window.MAT_LADO = " + json.dumps(dados, ensure_ascii=False).replace("</", "<\\/") + ";\n", encoding="utf-8")

    itens = [{"id": m["slug"], "t": m["titulo"], "iso": com_fuso(m["data_publicacao"]).isoformat(timespec="minutes"),
              "cat": m.get("categoria") or "Mercado", "resumo": m.get("linha_fina", ""), "img": m.get("foto_url", ""),
              "foto": m.get("foto_credito", ""), "lic": m.get("foto_licenca_url", "") if str(m.get("foto_licenca_url", "")).startswith("https://") else "", "casa": True, "link": f"{DOMINIO}/noticias/{m['slug']}/",
              "ativos": m.get("ativos", []), **({"ef": m["efeitos"]} if m.get("efeitos") else {}),
              **({"imp": int(m["importancia"])} if str(m.get("importancia", "")) in ("1", "2", "3", "4", "5") else {})} for m in lista]
    (site / "materias_proprias.js").write_text("window.MATERIAS_PROPRIAS = " + json.dumps(itens, ensure_ascii=False, indent=1).replace("</", "<\\/") + ";\n", encoding="utf-8")

    fixas = "".join(f"<url><loc>{DOMINIO}/{pg}</loc></url>" for pg in ["", "sobre.html", "perguntas.html", "calculadoras.html", "glossario.html", "contato.html", "aviso-legal.html", "privacidade.html", "termos.html"])
    urls = fixas + "".join(f"<url><loc>{DOMINIO}/noticias/{m['slug']}/</loc><lastmod>{com_fuso(m.get('data_atualizacao') or m['data_publicacao']).date().isoformat()}</lastmod></url>" for m in lista)
    (site / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + urls + "</urlset>\n", encoding="utf-8")
    print(len(lista), "materias proprias geradas")


if __name__ == "__main__":
    main()
