"""Coleta dados publicos oficiais e grava publicos.js (window.PUBLICOS).
Fontes: Banco Central (Selic, dolar PTAX, CDI), IBGE (IPCA), Tesouro Transparente (Tesouro Direto).
Se uma fonte falhar, o ultimo valor bom daquela fonte e mantido, com a data dele.
Uso: python publicos_atualizar.py [destino.js]"""
import csv, datetime as dt, io, json, pathlib, sys, urllib.parse, urllib.request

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
    antigo = {}
    if destino.exists():
        antigo = json.loads(destino.read_text(encoding="utf-8").split("=", 1)[1].strip().rstrip(";"))
    novo, falhas = {}, []
    for nome, fonte in (("selic", selic), ("dolar", dolar), ("ipca", ipca), ("cdi", cdi), ("tesouro", tesouro)):
        try:
            novo[nome] = fonte()
        except Exception as e:
            falhas.append(f"{nome}: {type(e).__name__} {str(e)[:90]}")
            if nome in antigo:
                novo[nome] = antigo[nome]
    if not novo:
        raise SystemExit("nenhuma fonte respondeu; arquivo mantido como estava")
    novo["coletado"] = HOJE.strftime("%d/%m/%Y %H:%M")
    destino.write_text("window.PUBLICOS = " + json.dumps(novo, ensure_ascii=False) + ";\n", encoding="utf-8")
    print("gravado:", ", ".join(k for k in novo if k != "coletado"))
    print("falhas:", "; ".join(falhas) or "nenhuma")


if __name__ == "__main__":
    main()
