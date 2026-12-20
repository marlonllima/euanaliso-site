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
