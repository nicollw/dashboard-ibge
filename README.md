# Dashboard de dados do IBGE

Dashboard que mostra a evolução da população e do PIB de Itapaci (GO)
e o ranking dos municípios mais populosos de Goiás, usando a API pública do IBGE.

🔗 **Site no ar:** https://nicollw.github.io/dashboard-ibge/

## Tecnologias
- HTML, CSS e JavaScript
- Chart.js
- API de Dados Agregados e de Localidades do IBGE

## Como rodar localmente
1. Clone o repositório: `git clone https://github.com/nicollw/dashboard-ibge.git`
2. Abra a pasta no VS Code
3. Rode com a extensão Live Server

## O que aprendi
Este foi meu primeiro projeto consumindo uma API real. Aprendi a buscar dados
com `fetch` e `async/await`, a tratar o JSON que o IBGE devolve e a transformar
esses dados em gráficos com Chart.js. Como próximos passos, quero adicionar um seletor de município e um mapa
com a malha do IBGE.