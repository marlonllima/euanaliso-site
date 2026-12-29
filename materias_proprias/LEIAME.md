# Matérias próprias do Euanaliso

Um arquivo `.md` por matéria, nome `AAAA-MM-DD-slug.md`. O gerador (`materias_proprias_gerar.py`, roda no workflow antes de publicar) cria sozinho:

- `site/noticias/<slug>/index.html`: página própria, com título, descrição, canonical, og, JSON-LD NewsArticle e o texto direto no HTML;
- `site/materias_proprias.js`: a lista, sem limite, que nenhum outro robô regrava;
- `site/sitemap.xml`: as matérias para o Google.

Nada disso é commitado: só os `.md` entram no repositório. Matéria com erro é pulada e avisada no log, sem derrubar as outras.

## Cabeçalho

```
---
status: pronto          # pronto | no-ar | corrigido saem; rascunho e fila não
titulo: ...
linha_fina: ...
slug: so-minusculas-numeros-e-hifen
data_publicacao: 2026-12-19T08:00   # horário de Brasília; data futura = fica agendada
data_atualizacao:                   # opcional
categoria: Dividendos
ativos: [YDUQ3]
foto_url: https://...               # OBRIGATORIA (https); sem foto real com credito a materia nao sai
foto_credito: ...                   # OBRIGATORIO
foto_licenca_url: https://...         # opcional; link da licenca (CC BY, BY-SA) ao lado do credito
foto_alt: ...
seo_title: ...                      # opcional
seo_meta: ...                       # opcional
correcao_data: 19/12/2026           # opcional; aparece como nota no alto
correcao_texto: ...
---
Texto em Markdown simples: parágrafos, ## e ###, listas, **negrito**, *itálico*, [texto](https://link) e tabelas com |.
```

Campos que não estão acima (fontes, aviso de IA, responsável) são ignorados: não aparecem na tela. HTML dentro do texto é escrito como texto, nunca executado.

## Indexação

`INDEXAR = False` no gerador: as páginas saem com `noindex`, como o resto do site. Virar `True` só no lançamento e com o "sim" do Marlon.

## Efeito por ativo (aba Notícias da ação, do FII e da carteira)

`ativos` continua lista de códigos. O efeito vai em duas linhas próprias do cabeçalho, as duas opcionais:

    ativos: [PETR3, PETR4]
    importancia: 4
    impactos: {"PETR3": {"impacto": "positivo", "motivo": "Frase nossa."}, "PETR4": {"impacto": "neutro", "motivo": "Frase nossa."}}

- `impactos` é JSON numa linha só; as chaves são códigos que estão em `ativos`. `impacto`: positivo, negativo ou neutro.
- `importancia`: 1 a 5 (4 e 5 entram no filtro "só as que costumam mexer no preço").
- O motivo é texto nosso, nunca copiado da fonte.
- Sem `impactos` a matéria entra na aba do ativo, sem seta. Linha com erro é ignorada, com aviso no gerador.

