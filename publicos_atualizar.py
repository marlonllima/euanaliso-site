"""Grava publicos.js (window.PUBLICOS): Selic, dolar, IPCA, CDI e Tesouro Direto.
Primeiro a brapi.dev (plano Pro); o que ela nao responder vem das fontes oficiais:
Banco Central, IBGE e Tesouro Transparente.
Se uma parte falhar nas duas, o ultimo valor bom dela e mantido, com a data dele.
A chave da brapi vem de BRAPI_KEY ou de %LOCALAPPDATA%\\MeuBroker\\brapi_key.txt e nunca e impressa.
Uso: python publicos_atualizar.py [destino.js]"""
import csv, datetime as dt, io, json, os, pathlib, sys, urllib.parse, urllib.request

AGENTE = {"User-Agent": "euanaliso-site/1.0", "Accept": "application/json"}
CSV_TESOURO = ("https://www.tesourotransparente.gov.br/ckan/dataset/df56aa42-484a-4a59-8184-7676580c81e3/"
               "resource/796d2059-14e9-44e3-80c9-2d9e30b405c1/download/PrecoTaxaTesouroDireto.csv")
HOJE = dt.datetime.now(dt.timezone(dt.timedelta(hours=-3)))
MESES = "jan fev mar abr mai jun jul ago set out nov dez".split()


def baixa(url, prazo=60):
    return urllib.request.urlopen(urllib.request.Request(url, headers=AGENTE), timeout=prazo).read()


def pega(url):
    return json.loads(baixa(url))


def br(data_iso):
    a, m, d = data_iso[:10].split("-")
    return f"{d}/{m}/{a}"


def chave_brapi():
    k = os.environ.get("BRAPI_KEY", "").strip()
    pasta = os.environ.get("LOCALAPPDATA")
    if k or not pasta:
        return k
    arq = pathlib.Path(pasta) / "MeuBroker" / "brapi_key.txt"
    return arq.read_text(encoding="utf-8").strip() if arq.exists() else ""


CHAVE = chave_brapi()


MARCA = "/* coletado pela brapi.dev em "


def marca():
    return MARCA + HOJE.isoformat(timespec="minutes") + " */\n" if CHAVE else ""


def da_brapi_recente(arquivo, horas):
    """O arquivo foi gravado com a brapi ha menos de tantas horas? Sem a chave (no GitHub), nao trocar por reserva."""
    if not arquivo.exists():
        return False
    linha = arquivo.read_text(encoding="utf-8").split("\n", 1)[0]
    if not linha.startswith(MARCA):
        return False
    return HOJE - dt.datetime.fromisoformat(linha[len(MARCA):].split(" ")[0]) < dt.timedelta(hours=horas)


def brapi(caminho, **q):
    url = "https://brapi.dev" + caminho + "?" + urllib.parse.urlencode(q, safe=",")
    req = urllib.request.Request(url, headers={**AGENTE, "Authorization": "Bearer " + CHAVE})
    return json.load(urllib.request.urlopen(req, timeout=90))


def serie(nome, dias):
    """sem startDate e limit a brapi devolve so as ultimas 20 observacoes"""
    inicio = (HOJE - dt.timedelta(days=dias)).date().isoformat()
    x = brapi("/api/v2/macro", symbols=nome, startDate=inicio, limit=5000, sortOrder="asc")["results"][0]
    hoje = HOJE.date().isoformat()
    return sorted([o["date"][:10], o["value"]] for o in x["observations"] if o["date"][:10] <= hoje)


def selic_brapi():
    mudancas = []
    for d, v in serie("selic", 5 * 365):
        if not mudancas or mudancas[-1][1] != v:
            mudancas.append([d, v])
    corte = (HOJE - dt.timedelta(days=4 * 365)).date().isoformat()
    antes = [m for m in mudancas if m[0] < corte][-1:]
    hist = [[br(d), v] for d, v in antes + [m for m in mudancas if m[0] >= corte]]
    return {"v": hist[-1][1], "desde": hist[-1][0], "hist": hist, "fonte": "brapi.dev"}


def dolar_brapi():
    x = brapi("/api/v2/currency", currency="USD-BRL")["currency"][0]
    return {"v": float(x["askPrice"]), "data": br(x["updatedAtDate"]), "var": float(x["percentageChange"]),
            "fonte": "brapi.dev"}


def ipca_brapi():
    (mes_d, mes), (doze_d, doze) = serie("ipca", 200)[-1], serie("ipca12m", 200)[-1]
    if mes_d != doze_d:
        raise ValueError("meses diferentes")
    return {"mes": float(mes), "doze": float(doze), "ref": f"{MESES[int(mes_d[5:7]) - 1]}/{mes_d[:4]}", "fonte": "brapi.dev"}


def cdi_brapi():
    d, ao_dia = serie("cdi", 30)[-1]
    return {"v": round(((1 + ao_dia / 100) ** 252 - 1) * 100, 2), "data": br(d), "fonte": "brapi.dev"}


def tesouro_brapi():
    lista = brapi("/api/v2/treasury/list", limit=100)["results"]
    hoje = HOJE.date().isoformat()
    vivos = [x for x in lista if x["maturityDate"] > hoje and x.get("buyRate") is not None]
    ult = max(x["baseDate"] for x in vivos)
    alvo = dt.date.fromisoformat(ult) - dt.timedelta(days=30)
    ha1m, antes = {}, ""
    simbolos = [x["symbol"] for x in vivos]
    for i in range(0, len(simbolos), 20):
        r = brapi("/api/v2/treasury/indicators/history", symbols=",".join(simbolos[i:i + 20]),
                  startDate=(alvo - dt.timedelta(days=10)).isoformat(), endDate=alvo.isoformat())
        for x in r["results"]:
            if x.get("history"):
                h = max(x["history"], key=lambda h: h["baseDate"])
                ha1m[x["symbol"]] = h["buyRate"]
                antes = max(antes, h["baseDate"])
    titulos = [{"tipo": x["bondType"], "venc": br(x["maturityDate"]), "compra": x["buyRate"], "resgate": x.get("sellRate"),
                "pu": x.get("buyPrice"), "ha1m": ha1m.get(x["symbol"])} for x in vivos if x["baseDate"] == ult]
    titulos.sort(key=lambda t: (t["tipo"], t["venc"].split("/")[::-1]))
    if not titulos or not antes:
        raise ValueError("Tesouro incompleto")
    return {"data": br(ult), "antes": br(antes), "titulos": titulos, "fonte": "brapi.dev"}


def selic():
    linhas = pega("https://www.bcb.gov.br/api/servico/sitebcb/historicotaxasjuros")["conteudo"]
    linhas = [l for l in linhas if l.get("MetaSelic") is not None]
    linhas.sort(key=lambda l: l["DataInicioVigencia"], reverse=True)
    # so as mudancas de taxa: reuniao que manteve nao vira linha nova
    hist = []
    for l in linhas[:32][::-1]:
        if not hist or hist[-1][1] != l["MetaSelic"]:
            hist.append([br(l["DataInicioVigencia"]), l["MetaSelic"]])
    return {"v": hist[-1][1], "desde": hist[-1][0], "hist": hist, "fonte": "Banco Central"}


def dolar():
    ini = (HOJE - dt.timedelta(days=20)).strftime("%m-%d-%Y")
    fim = HOJE.strftime("%m-%d-%Y")
    base = ("https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/"
            "CotacaoDolarPeriodo(dataInicial=@i,dataFinalCotacao=@f)")
    q = urllib.parse.urlencode({"@i": f"'{ini}'", "@f": f"'{fim}'", "$format": "json"}, safe="@$'")
    dias = {}
    for l in sorted(pega(base + "?" + q)["value"], key=lambda l: l["dataHoraCotacao"]):
        dias[l["dataHoraCotacao"][:10]] = l["cotacaoVenda"]   # fica a ultima do dia
    d = sorted(dias)
    return {"v": dias[d[-1]], "data": br(d[-1]), "var": (dias[d[-1]] / dias[d[-2]] - 1) * 100,
            "fonte": "Banco Central (PTAX venda)"}


def ipca():
    try:
        return ipca_ibge()
    except Exception:
        return ipca_bcb()   # mesma serie do IBGE, publicada pelo Banco Central


def ipca_bcb():
    serie = lambda n: pega(f"https://api.bcb.gov.br/dados/serie/bcdata.sgs.{n}/dados/ultimos/1?formato=json")[0]
    mes, doze = serie(433), serie(13522)
    if mes["data"] != doze["data"]:
        raise ValueError("meses diferentes")
    return {"mes": float(mes["valor"]), "doze": float(doze["valor"]),
            "ref": f"{MESES[int(mes['data'][3:5]) - 1]}/{mes['data'][6:]}", "fonte": "IBGE, via Banco Central"}


def ipca_ibge():
    r = pega("https://servicodados.ibge.gov.br/api/v3/agregados/1737/periodos/-12/variaveis/63%7C2265"
             "?localidades=N1%5Ball%5D")
    series = {v["id"]: v["resultados"][0]["series"][0]["serie"] for v in r}
    ult = sorted(series["63"])[-1]
    return {"mes": float(series["63"][ult]), "doze": float(series["2265"][ult]),
            "ref": f"{MESES[int(ult[4:]) - 1]}/{ult[:4]}", "fonte": "IBGE"}


def cdi():
    l = pega("https://api.bcb.gov.br/dados/serie/bcdata.sgs.4389/dados/ultimos/1?formato=json")[0]
    return {"v": float(l["valor"]), "data": l["data"], "fonte": "Banco Central"}


def tesouro():
    texto = baixa(CSV_TESOURO, 240).decode("latin-1")
    dia = lambda s: dt.datetime.strptime(s, "%d/%m/%Y").date()
    num = lambda s: float(s.replace(".", "").replace(",", ".")) if s.strip() else None
    linhas = list(csv.DictReader(io.StringIO(texto), delimiter=";"))
    datas = sorted({dia(l["Data Base"]) for l in linhas})
    ult = datas[-1]
    antes = [d for d in datas if d <= ult - dt.timedelta(days=30)][-1]
    mapa = {d: {(l["Tipo Titulo"], l["Data Vencimento"]): l for l in linhas if l["Data Base"] == d.strftime("%d/%m/%Y")}
            for d in (ult, antes)}
    titulos = []
    for (tipo, venc), l in mapa[ult].items():
        if dia(venc) <= HOJE.date():
            continue
        velho = mapa[antes].get((tipo, venc))
        titulos.append({"tipo": tipo, "venc": venc, "compra": num(l["Taxa Compra Manha"]),
                        "resgate": num(l["Taxa Venda Manha"]), "pu": num(l["PU Compra Manha"]),
                        "ha1m": num(velho["Taxa Compra Manha"]) if velho else None})
    titulos.sort(key=lambda t: (t["tipo"], dia(t["venc"])))
    if not titulos:
        raise ValueError("nenhum titulo na ultima data")
    return {"data": ult.strftime("%d/%m/%Y"), "antes": antes.strftime("%d/%m/%Y"), "titulos": titulos,
            "fonte": "Tesouro Transparente"}


def main():
    destino = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else pathlib.Path(__file__).with_name("publicos.js")
    if not CHAVE and da_brapi_recente(destino, 30):
        print("mantido: dados da brapi enviados pelo computador")
        return
    antigo = {}
    if destino.exists():
        antigo = json.loads(destino.read_text(encoding="utf-8").split("=", 1)[1].strip().rstrip(";"))
    novo, falhas = {}, []
    for nome, principal, reserva in (("selic", selic_brapi, selic), ("dolar", dolar_brapi, dolar), ("ipca", ipca_brapi, ipca),
                                     ("cdi", cdi_brapi, cdi), ("tesouro", tesouro_brapi, tesouro)):
        for fonte in ((principal, reserva) if CHAVE else (reserva,)):
            try:
                novo[nome] = fonte()
                break
            except Exception as e:
                falhas.append(f"{fonte.__name__}: {type(e).__name__} {str(e)[:90]}")
        if nome not in novo and nome in antigo:
            novo[nome] = antigo[nome]
    if not novo:
        raise SystemExit("nenhuma fonte respondeu; arquivo mantido como estava")
    novo["coletado"] = HOJE.strftime("%d/%m/%Y %H:%M")
    brapi_veio = any(v.get("fonte") == "brapi.dev" for k, v in novo.items() if k != "coletado")
    destino.write_text((marca() if brapi_veio else "") + "window.PUBLICOS = " + json.dumps(novo, ensure_ascii=False) + ";\n", encoding="utf-8")
    print("gravado:", ", ".join(f"{k} ({v.get('fonte')})" for k, v in novo.items() if k != "coletado"))
    print("falhas:", "; ".join(falhas) or "nenhuma")


if __name__ == "__main__":
    main()
