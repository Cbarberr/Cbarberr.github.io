# Portfólio · Data Analyst

Site pessoal com os meus projectos de análise de dados, desenhado como se fosse um dashboard.

- **Hero:** um algoritmo *k-means* corre ao vivo e encontra grupos no ruído
- **Projectos:** cada ponto do gráfico de dispersão é um projecto. Há filtros por tecnologia, *tooltip* e *drill-down* com KPIs e conclusões
- **Competências:** matriz competências × projectos (heatmap)
- **Pipeline:** os próximos projectos, apresentados como *jobs* em fila

HTML, CSS e JavaScript sem bibliotecas: Canvas para o k-means e SVG para o gráfico. Respeita `prefers-reduced-motion`.

## Editar o conteúdo

Todo o conteúdo está em [`js/data.js`](js/data.js): perfil, projectos, competências e fila.

## Ver localmente

Abre o `index.html` no browser, ou corre:

```bash
python -m http.server 8000
```

## Publicar (GitHub Pages)

1. Cria um repositório público com o nome `<utilizador>.github.io`
2. Faz *push* deste conteúdo para o ramo `main`
3. O site fica disponível em `https://<utilizador>.github.io`
