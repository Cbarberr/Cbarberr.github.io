// ============================================================
//  Tudo o que muda no site está aqui. Edita este ficheiro.
// ============================================================

const PERFIL = {
  nome: "Carlos Nhanga De Assis Barber", // <- põe aqui o teu nome
  papel: "Data Analyst · Business Intelligence",
  local: "Luanda, Angola",
  resumo:
    "Transformo dados brutos em decisões: SQL para limpar e modelar, Python para analisar, Power BI para contar a história. Foco em problemas reais de Angola: retalho, economia e censo.",
  github: "https://github.com/Cbarberr",
  linkedin: "https://www.linkedin.com/in/carlosbarber/", // <- ex.: https://www.linkedin.com/in/o-teu-perfil
  email: "Carlosnhanga35@gmail.com", // <- ex.: nome@email.com
  cv: "assets/CV_Carlos_Barber_v2.pdf", // <- ex.: assets/cv.pdf
};

// Categorias = cor no gráfico (no máximo 3, para serem distinguíveis por todos)
const DOMINIOS = {
  negocio: { nome: "Negócio / Retalho", cor: "var(--s1)" },
  angola: { nome: "Angola · dados públicos", cor: "var(--s2)" },
  sistemas: { nome: "Sistemas & bases de dados", cor: "var(--s3)" },
};

// x = linhas de SQL, y = linhas de código (Python/JS/DAX), r = volume de dados
// (contados nos repositórios em Dez/2026)
const PROJECTOS = [
  {
    id: "retail",
    titulo: "Retail Profitability Intelligence",
    pergunta: "Porque é que algumas lojas vendem muito, mas lucram pouco?",
    dominio: "negocio",
    stack: ["SQL", "Python", "Power BI"],
    sql: 711,
    codigo: 2967,
    registos: 1100000,
    registosLabel: "1,1 M linhas de venda",
    dados: "Sintéticos (ERP de 10 supermercados, 2024–2025)",
    kpis: [
      {
        valor: 34.8,
        sufixo: "%",
        prefixo: "+",
        label: "vendas em Viana",
        casas: 1,
      },
      {
        valor: -6.1,
        sufixo: " M Kz",
        label: "resultado operacional",
        casas: 1,
      },
      { valor: 39, label: "medidas DAX" },
    ],
    insights: [
      "A loja que mais cresceu passou a dar prejuízo: de +15,2 M Kz para −6,1 M Kz.",
      "Diferença-nas-diferenças: a campanha de descontos custou −20,7 M Kz de lucro bruto.",
      "+25,2% em Kwanzas, mas só +7,0% em volume real: o resto é inflação.",
      "30 de 45 promoções reduziram o lucro bruto.",
    ],
    imagem: "assets/img/retail.png",
    repo: "https://github.com/Cbarberr/Retail-Profitability-inteligence",
  },
  {
    id: "economia",
    titulo: "Angola Economic Intelligence",
    pergunta: "Até que ponto a economia angolana depende do petróleo?",
    dominio: "angola",
    stack: ["SQL", "Python", "API", "Power BI"],
    sql: 595,
    codigo: 2011,
    registos: 10800,
    registosLabel: "30 indicadores · 10 países · 1990–2025",
    dados: "Reais: World Bank API (WDI, IDS) e Pink Sheet",
    kpis: [
      {
        valor: 91.5,
        sufixo: "%",
        label: "exportações = combustíveis",
        casas: 1,
      },
      {
        valor: 92,
        sufixo: "%",
        label: "das exportações explicadas pelo Brent",
      },
      { valor: 43, label: "medidas DAX" },
    ],
    insights: [
      "Cada 10 US$/barril ≈ 6,3 mil M US$ de exportações (elasticidade 1,34).",
      "A desvalorização correlaciona 0,64 com a inflação do ano seguinte.",
      "PIB real per capita −25% desde 2014: uma década perdida.",
      "31% das exportações vão para o serviço da dívida externa.",
    ],
    imagem: "assets/img/economia.png",
    repo: "https://github.com/Cbarberr/angola-economic-intelligence",
  },
  {
    id: "censo",
    titulo: "Angola Data Observatory",
    pergunta: "Onde investir primeiro em água, energia e escolas?",
    dominio: "angola",
    stack: ["SQL", "Python", "Power BI"],
    sql: 839,
    codigo: 1901,
    registos: 121251,
    registosLabel: "121 251 valores do Censo 2024",
    dados: "Reais: INE Angola, Censo 2024 (20 ficheiros Excel)",
    kpis: [
      {
        valor: 55.1,
        sufixo: "%",
        label: "agregados sem electricidade",
        casas: 1,
      },
      { valor: 62, label: "municípios prioridade máxima" },
      { valor: 0.8, label: "R² alfabetização × electricidade", casas: 2 },
    ],
    insights: [
      "No Namibe o Índice de Carências vai de 15 (Moçâmedes) a 93 (Iona).",
      "Escolher pela taxa mais alta cobre 4,7% dos afectados; pelo número, 34,6%.",
      "62 municípios: 21% da população, 33% dos agregados sem electricidade.",
      "Electrificar a primeira vaga: ≈ 467 M a 1,56 mil M US$.",
    ],
    imagem: "assets/img/censo.png",
    repo: "https://github.com/Cbarberr/angola-data-observatory",
  },
  {
    id: "biblioteca",
    titulo: "Book Loan Management System",
    pergunta:
      "Como garantir as regras de uma biblioteca na própria base de dados?",
    dominio: "sistemas",
    stack: ["T-SQL", "Python", "Testes"],
    sql: 637,
    codigo: 1670,
    registos: null,
    registosLabel: "Dados de demonstração",
    dados: "Aplicação desktop (Tkinter) sobre SQL Server",
    kpis: [
      { valor: 14, label: "dias de prazo padrão" },
      { valor: 3, label: "empréstimos activos por membro" },
      { valor: 100, sufixo: " Kz", label: "multa por dia de atraso" },
    ],
    insights: [
      "Regras de negócio em stored procedures, dentro de uma transacção.",
      "O stock nunca fica negativo, mesmo com pedidos simultâneos.",
      "Índices únicos filtrados impedem o mesmo livro duas vezes por membro.",
      "Relatórios (mais emprestados, atrasos, multas) exportáveis para CSV.",
    ],
    imagem: "",
    repo: "https://github.com/Cbarberr/Book-Loan-Managment-System",
  },
  {
    id: "parque",
    titulo: "Parking Lot Management System",
    pergunta: "Como impedir que uma vaga tenha dois carros ao mesmo tempo?",
    dominio: "sistemas",
    stack: ["T-SQL", "Node.js", "JavaScript", "Testes"],
    sql: 694,
    codigo: 1670,
    registos: null,
    registosLabel: "Dados de demonstração",
    dados: "Aplicação web (Express + SSE) sobre SQL Server",
    kpis: [
      { valor: 15, sufixo: " min", label: "de tolerância" },
      { valor: 3, label: "tipos de veículo e tarifa" },
      { valor: 0, label: "vagas com dois carros" },
    ],
    insights: [
      "O estado 'ocupado' não é guardado: é calculado a partir das sessões.",
      "UPDLOCK + READPAST: dois carros no mesmo instante recebem vagas diferentes.",
      "Server-Sent Events actualizam todos os ecrãs abertos em tempo real.",
      "Uma só função de tarifa para cotação, saída e relatórios.",
    ],
    imagem: "",
    repo: "https://github.com/Cbarberr/Parking-Lot-Managment-System",
  },
];

// Competências × projectos (0 = não usado, 3 = central no projecto)
const COMPETENCIAS = {
  linhas: [
    "SQL analítico (DuckDB)",
    "T-SQL / SQL Server",
    "Modelação dimensional",
    "Limpeza e qualidade de dados",
    "Python · pandas",
    "APIs e extracção (ETL)",
    "Estatística aplicada",
    "Power BI · DAX",
    "Visualização e storytelling",
    "Aplicações e testes",
  ],
  colunas: ["retail", "economia", "censo", "biblioteca", "parque"],
  valores: [
    [3, 3, 3, 0, 0],
    [0, 0, 0, 3, 3],
    [3, 3, 3, 2, 2],
    [2, 2, 3, 1, 1],
    [3, 3, 3, 1, 0],
    [1, 3, 3, 0, 0],
    [3, 3, 3, 0, 0],
    [3, 3, 3, 0, 0],
    [3, 3, 3, 1, 1],
    [0, 0, 0, 3, 3],
  ],
};

// Próximos projectos (aparecem como "jobs em fila")
const FILA = [
  { titulo: "Bank Intelligence", estado: "a processar", progresso: 0.18 },
  { titulo: "Fraud Detection", estado: "em fila", progresso: 0 },
  { titulo: "Customer Churn · Telecom", estado: "em fila", progresso: 0 },
  { titulo: "Supply Chain Analytics", estado: "em fila", progresso: 0 },
  { titulo: "Predictive Insurance · CHIRPS", estado: "em fila", progresso: 0 },
];
