const API = "https://servicodados.ibge.gov.br/api";
const NOME_MUNICIPIO = "Itapaci";
const CODIGO_UF = 52; // Goiás

async function buscarJSON(url) {
  const resposta = await fetch(url);
  if (!resposta.ok) {
    throw new Error(`Erro ${resposta.status} ao acessar a API`);
  }
  return resposta.json();
}function semAcento(texto) {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

async function acharMunicipio(nome) {
  const url = `${API}/v1/localidades/estados/${CODIGO_UF}/municipios`;
  const municipios = await buscarJSON(url);
  const achado = municipios.find(m => semAcento(m.nome) === semAcento(nome));
  if (!achado) throw new Error(`Município "${nome}" não encontrado`);
  return achado;
}function extrairSerie(resposta) {
  const serie = resposta[0].resultados[0].series[0].serie;
  return Object.entries(serie)
    .filter(([, valor]) => valor !== "-" && valor !== "...")
    .map(([ano, valor]) => ({ ano, valor: Number(valor) }));
}

async function buscarPopulacao(codigo) {
  const url = `${API}/v3/agregados/6579/periodos/-10/variaveis/9324?localidades=N6[${codigo}]`;
  return extrairSerie(await buscarJSON(url));
}

async function buscarPIB(codigo) {
  const url = `${API}/v3/agregados/5938/periodos/-10/variaveis/37?localidades=N6[${codigo}]`;
  return extrairSerie(await buscarJSON(url));
}async function buscarRanking() {
  const url = `${API}/v3/agregados/6579/periodos/-1/variaveis/9324?localidades=N6[N3[${CODIGO_UF}]]`;
  const resposta = await buscarJSON(url);
  const series = resposta[0].resultados[0].series;

  return series
    .map(item => ({
      nome: item.localidade.nome,
      valor: Number(Object.values(item.serie)[0])
    }))
    .filter(item => !Number.isNaN(item.valor))
    .sort((a, b) => b.valor - a.valor)
    .slice(0, 10);
}function criarGrafico(idCanvas, tipo, rotulos, valores, titulo) {
  return new Chart(document.getElementById(idCanvas), {
    type: tipo,
    data: {
      labels: rotulos,
      datasets: [{ label: titulo, data: valores, borderWidth: 2 }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } }
    }
  });
}async function iniciar() {
  const status = document.getElementById("status");

  try {
    const municipio = await acharMunicipio(NOME_MUNICIPIO);

    const [populacao, pib, ranking] = await Promise.all([
      buscarPopulacao(municipio.id),
      buscarPIB(municipio.id),
      buscarRanking()
    ]);

    criarGrafico(
      "grafico-populacao", "line",
      populacao.map(p => p.ano),
      populacao.map(p => p.valor),
      "Habitantes"
    );

    criarGrafico(
      "grafico-pib", "bar",
      pib.map(p => p.ano),
      pib.map(p => p.valor),
      "PIB (mil reais)"
    );

    criarGrafico(
      "grafico-ranking", "bar",
      ranking.map(r => r.nome),
      ranking.map(r => r.valor),
      "Habitantes"
    );

    status.textContent = `Dados de ${municipio.nome} (GO) e ranking estadual`;
  } catch (erro) {
    status.textContent = "Não foi possível carregar os dados. Tente novamente mais tarde.";
    status.classList.add("erro");
    console.error(erro);
  }
}

iniciar();