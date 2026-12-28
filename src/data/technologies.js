export const COURSE_META = {
  title: "Bootcamp Full Stack: do terminal ao deploy",
  sourceUrl: "https://bootcampjs.netlify.app/",
  minDurationMonths: 10,
  weeklyHoursMin: 4,
  baseMonthlyFeeBrl: 170,
  referralBatchSize: 2,
  referralDiscountBrl: 20,
  cohortIdealSize: 20,
  cohortMaxSize: 30,
  extraModuleNote:
    "Módulo extra: pode ser adquirido separadamente por alunos que concluíram o bootcamp principal. Não faz parte do bootcamp principal nem da duração mínima de 10 meses.",
};

export const TECH_CATEGORIES = [
  { id: "all", label: "Visão Geral" },
  { id: "fundamentos", label: "Fundamentos" },
  { id: "frontend", label: "Front-end" },
  { id: "backend", label: "Back-end" },
  { id: "especial", label: "Especial (Extra)" },
];

/**
 * Catálogo oficial da Trilha Neon alinhado aos 4 blocos pedagógicos de
 * https://bootcampjs.netlify.app/ (Fundamentos, Front-end, Back-end e Especial).
 *
 * Módulos conceituais/transversais (ex.: "Como a Web funciona", arquitetura MSC/SOLID,
 * modelagem de banco e desafio final Full Stack) ficam centralizados no card "Fundamentos".
 */
export const TECHNOLOGIES = [
  // =========================================================================
  // BLOCO 01 — FUNDAMENTOS
  // =========================================================================
  {
    slug: "fundamentos",
    name: "Fundamentos",
    block: "Fundamentos",
    category: "fundamentos",
    categoryLabel: "Fundamentos",
    img: "/img/fundamentos.svg",
    modules: [
      {
        id: "fund-web",
        title: "Como a Web funciona",
        meta: "Modelo mental",
        topics: [
          "Internet",
          "HTTP",
          "Cliente vs Servidor",
          "Requisição e Resposta",
          "JSON",
        ],
        project: null,
      },
      {
        id: "fund-arch",
        title: "System Design, API REST e Arquitetura",
        meta: "Base arquitetural",
        topics: [
          "SOLID",
          "DDD",
          "TDD",
          "Arquitetura MSC: Model, Service e Controller",
          "Middlewares",
          "RESTful design",
        ],
        project:
          "Separação de responsabilidades e aplicação de arquitetura limpa.",
      },
      {
        id: "fund-modelagem-bd",
        title: "Modelagem de banco de dados",
        meta: "Planejamento de dados",
        topics: [
          "Formas Normais",
          "Relacionamentos",
          "Planejamento estrutural",
        ],
        project: "Modelagem correta e escalável de banco de dados.",
      },
      {
        id: "fund-desafio-startup",
        title: "Desafio final: a startup da turma",
        tag: "Opcional",
        meta: "Acontece se a turma topar",
        desc: "Encaramos o projeto final como uma possível startup criada pela turma: uma aplicação Full Stack (Web, Desktop ou Híbrida) com integração completa entre front-end, back-end e persistência de dados.",
        topics: [],
        project:
          "Aplicação Full Stack completa em equipe integrando front-end, back-end e persistência de dados.",
      },
    ],
  },
  {
    slug: "linux",
    name: "Linux",
    block: "Fundamentos",
    category: "fundamentos",
    categoryLabel: "Fundamentos",
    img: "/img/linux.svg",
    modules: [
      {
        id: "linux-unix",
        title: "Unix & Shell",
        topics: [
          "Terminal",
          "Sistema de arquivos",
          "Permissões",
          "Bash",
          "Shell Script",
          "Automação básica",
        ],
        project:
          "Manipulação de arquivos, automação com shell script e organização de ambiente.",
      },
    ],
  },
  {
    slug: "github",
    name: "GitHub",
    block: "Fundamentos",
    category: "fundamentos",
    categoryLabel: "Fundamentos",
    img: "/img/github.svg",
    modules: [
      {
        id: "gh-git",
        title: "Git & GitHub",
        topics: [
          "Versionamento",
          "Branches",
          "Merge",
          "Pull Request",
          "Fluxo de colaboração",
          "GitHub Pages",
        ],
        project:
          "Fluxo Git completo, resolução de conflitos e colaboração em equipe.",
      },
    ],
  },
  {
    slug: "html5",
    name: "HTML5",
    block: "Fundamentos",
    category: "fundamentos",
    categoryLabel: "Fundamentos",
    img: "/img/html5.svg",
    modules: [
      {
        id: "html-estrutura",
        title: "HTML5 — Estrutura e Semântica",
        topics: ["Estrutura de páginas", "HTML semântico", "Forms"],
        project:
          "Semântica avançada, layout com Flexbox, responsividade e organização de CSS.",
      },
    ],
  },
  {
    slug: "css3",
    name: "CSS3",
    block: "Fundamentos",
    category: "fundamentos",
    categoryLabel: "Fundamentos",
    img: "/img/css3.svg",
    modules: [
      {
        id: "css-layout",
        title: "CSS3 — Estilização e Layout",
        topics: [
          "Seletores CSS",
          "Posicionamento",
          "Flexbox",
          "Responsividade",
          "Mobile First",
        ],
        project:
          "Semântica avançada, layout com Flexbox, responsividade e organização de CSS.",
      },
    ],
  },
  {
    slug: "bootstrap",
    name: "Bootstrap",
    block: "Fundamentos",
    category: "fundamentos",
    categoryLabel: "Fundamentos",
    img: "/img/bootstrap.svg",
    modules: [
      {
        id: "bs-core",
        title: "Bootstrap — Grid e Componentes",
        meta: "Estilização responsiva",
        topics: [
          "Sistema de Grid e Breakpoints",
          "Containers e utilitários de espaçamento",
          "Componentes (Navbar, Cards, Modals e Forms)",
          "Responsividade Mobile First com Bootstrap",
        ],
        project:
          "Landing page responsiva utilizando o sistema de grid, componentes e utilitários do Bootstrap.",
      },
    ],
  },
  {
    slug: "tailwind",
    name: "Tailwind CSS",
    block: "Fundamentos",
    category: "fundamentos",
    categoryLabel: "Fundamentos",
    img: "/img/tailwind.svg",
    modules: [
      {
        id: "tw-core",
        title: "Tailwind CSS — Utility-First",
        meta: "Estilização moderna",
        topics: [
          "Mentalidade Utility-First e configuração",
          "Layout com Flexbox e CSS Grid",
          "Responsividade Mobile First e estados (hover, focus, dark)",
          "Design tokens, temas e componentização",
        ],
        project:
          "Interface responsiva e temática construída com Tailwind CSS e tokens reutilizáveis.",
      },
    ],
  },
  {
    slug: "javascript",
    name: "JavaScript",
    block: "Fundamentos",
    category: "fundamentos",
    categoryLabel: "Fundamentos",
    img: "/img/javascript.svg",
    modules: [
      {
        id: "js-fundamentos",
        title: "JavaScript: fundamentos e ES6",
        topics: [
          "Lógica e algoritmos",
          "Variáveis e arrays",
          "Escopo e laços de repetição",
          "Objetos e funções",
          "ES6: let, const, arrow functions",
          "Destructuring e spread",
        ],
        project: "Manipulação de dados, funções puras e organização de lógica.",
      },
      {
        id: "js-dom",
        title: "DOM, Eventos e Web Storage",
        topics: [
          "Seletores DOM",
          "Manipulação de elementos",
          "Eventos",
          "Persistência com LocalStorage",
        ],
        project:
          "Interatividade dinâmica, manipulação de estado no navegador e persistência local.",
      },
      {
        id: "js-hof",
        title: "Higher Order Functions",
        topics: [
          "map",
          "filter",
          "reduce",
          "forEach",
          "sort",
          "some / every",
          "Destructuring avançado",
        ],
        project: "Programação funcional aplicada e transformação de dados.",
      },
      {
        id: "js-async",
        title: "JavaScript assíncrono",
        topics: ["Callbacks", "Promises", "async/await", "Fetch API"],
        project:
          "Consumo de APIs, controle de fluxo assíncrono e tratamento de erros.",
      },
    ],
  },

  // =========================================================================
  // BLOCO 02 — FRONT-END
  // =========================================================================
  {
    slug: "react",
    name: "React",
    block: "Front-end",
    category: "frontend",
    categoryLabel: "Front-end",
    img: "/img/react.svg",
    modules: [
      {
        id: "react-fundamentos",
        title: "React: fundamentos",
        topics: ["JSX", "Estrutura de aplicação", "Componentes", "Props"],
        project:
          "Componentização, renderização dinâmica e arquitetura básica com React.",
      },
      {
        id: "react-estado",
        title: "Estado e formulários",
        topics: ["useState", "Eventos", "Forms controlados"],
        project: "Gerenciamento de estado local e controle de inputs.",
      },
      {
        id: "react-avancado",
        title: "React avançado",
        topics: [
          "Ciclo de vida",
          "React Router",
          "Reuso de componentes",
          "CRUD completo",
        ],
        project: "Navegação SPA, operações CRUD e arquitetura modular.",
      },
      {
        id: "react-context",
        title: "Context API & Hooks",
        topics: ["useContext", "useEffect", "Hooks customizados"],
        project:
          "Gerenciamento de estado global e controle de efeitos colaterais.",
      },
      {
        id: "react-grupo",
        title: "Projeto React em grupo",
        meta: "Projeto em grupo",
        topics: [],
        project:
          "Trabalho em equipe, arquitetura colaborativa e divisão de responsabilidades.",
      },
      {
        id: "react-final",
        title: "Projeto final Front-end",
        meta: "Projeto prático",
        topics: [],
        project: "SPA completa, integração com API e arquitetura escalável.",
      },
    ],
  },

  // =========================================================================
  // BLOCO 03 — BACK-END
  // =========================================================================
  {
    slug: "nodejs",
    name: "Node.js",
    block: "Back-end",
    category: "backend",
    categoryLabel: "Back-end",
    img: "/img/nodejs.svg",
    modules: [
      {
        id: "node-express",
        title: "Node.js & Express",
        topics: ["Servidor HTTP", "Fluxo assíncrono"],
        project: "Criação de APIs REST e arquitetura em camadas.",
      },
    ],
  },
  {
    slug: "express",
    name: "Express",
    block: "Back-end",
    category: "backend",
    categoryLabel: "Back-end",
    img: "/img/express.svg",
    modules: [
      {
        id: "exp-auth",
        title: "Autenticação e segurança de dados",
        topics: ["Middlewares", "JWT", "Upload de arquivos"],
        project: "Autenticação segura e proteção de rotas.",
      },
      {
        id: "exp-grupo",
        title: "Projeto em grupo: Back-end",
        meta: "Projeto em grupo",
        topics: [],
        project:
          "API completa com autenticação, banco de dados, arquitetura e deploy. Arquitetura robusta e domínio bem definido.",
      },
    ],
  },
  {
    slug: "postgre",
    name: "PostgreSQL",
    block: "Back-end",
    category: "backend",
    categoryLabel: "Back-end",
    img: "/img/postgre.svg",
    modules: [
      {
        id: "pg-sql",
        title: "SQL",
        topics: [
          "Modelagem relacional",
          "Queries",
          "Filtros",
          "Manipulação de tabelas",
        ],
        project: "Consultas complexas e manipulação de dados estruturados.",
      },
      {
        id: "pg-joins",
        title: "JOINs, Subqueries e Normalização",
        topics: ["Funções SQL", "JOIN", "UNION", "Stored Procedures"],
        project: "Consultas avançadas e otimização de banco.",
      },
      {
        id: "pg-supabase",
        title: "Supabase",
        topics: [
          "Postgres na nuvem",
          "Autenticação",
          "Storage de arquivos",
          "Row Level Security",
          "Integração com o front-end",
        ],
        project:
          "Back-end e banco de dados na nuvem, integrados ao front-end.",
      },
    ],
  },
  {
    slug: "sequelize",
    name: "Sequelize",
    block: "Back-end",
    category: "backend",
    categoryLabel: "Back-end",
    img: "/img/sequelize.svg",
    modules: [
      {
        id: "seq-orm",
        title: "ORM (Sequelize) e Associations",
        topics: [
          "ORM (Sequelize) e Associations",
          "Models, Migrations e Seeders",
          "Relacionamentos 1:1, 1:N e N:N",
          "Consultas e transações integradas à API REST",
        ],
        project:
          "Persistência relacional segura via ORM Sequelize, associações e proteção de rotas.",
      },
    ],
  },
  {
    slug: "mongodb",
    name: "MongoDB",
    block: "Back-end",
    category: "backend",
    categoryLabel: "Back-end",
    img: "/img/mongodb.svg",
    modules: [
      {
        id: "mongo-core",
        title: "MongoDB",
        topics: [
          "NoSQL",
          "Filter operators",
          "Updates simples e complexos",
          "Aggregation Framework",
        ],
        project: "Manipulação de documentos e pipelines de agregação.",
      },
    ],
  },

  // =========================================================================
  // BLOCO 04 — MÓDULO ESPECIAL (EXTRA — CONTRATAÇÃO SEPARADA)
  // =========================================================================
  {
    slug: "electronjs",
    name: "Electron.js",
    block: "Especial",
    extra: true,
    category: "especial",
    categoryLabel: "Especial (Extra)",
    img: "/img/electronjs.svg",
    modules: [
      {
        id: "elec-fundamentos",
        title: "Fundamentos do Electron",
        meta: "Módulo extra",
        topics: [
          "O que é Electron? VS Code, Discord e Slack",
          "Arquitetura Main vs Renderer",
          "Criação de janelas",
          "Eventos do app",
          "IPC básico",
          "Preload",
          "Segurança",
        ],
        project:
          "Aplicação desktop com arquitetura baseada em processos, comunicação via IPC e empacotamento.",
      },
    ],
  },
  {
    slug: "react-native",
    name: "React Native",
    block: "Especial",
    extra: true,
    category: "especial",
    categoryLabel: "Especial (Extra)",
    img: "/img/react-native.svg",
    modules: [
      {
        id: "rn-core",
        title: "React Native",
        meta: "Módulo extra",
        topics: [
          "Do React ao React Native: o que você já sabe e o que muda",
          "O que é React Native e por que usar",
          "Ambiente de desenvolvimento com Expo",
          "Expo Router: navegação por arquivos",
          "Tailwind Native (NativeWind)",
          "Dicas de VS Code para produtividade",
        ],
        project:
          "Reaproveitar o seu conhecimento de React para criar e navegar entre telas de um app mobile.",
      },
    ],
  },
  {
    slug: "aws",
    name: "AWS",
    block: "Especial",
    extra: true,
    category: "especial",
    categoryLabel: "Especial (Extra)",
    img: "/img/aws.svg",
    modules: [
      {
        id: "aws-cloud",
        title: "AWS",
        meta: "Módulo extra",
        topics: [
          "O que é cloud e quais são as vantagens",
          "Visão geral da AWS: regiões e zonas de disponibilidade",
          "IAM: usuários, permissões e boas práticas de acesso",
          "Custos: orçamento e alertas de cobrança",
          "Front-end no ar: S3 com CloudFront ou Amplify Hosting",
          "Banco PostgreSQL gerenciado: Amazon RDS",
          "API Node.js gerenciada: App Runner ou Lambda com API Gateway",
        ],
        project:
          "Colocar no ar um front-end React, uma API Node.js e um banco PostgreSQL usando serviços totalmente gerenciados.",
      },
    ],
  },
];

export function getTechnologyBySlug(slug) {
  return TECHNOLOGIES.find((tech) => tech.slug === slug) ?? null;
}

export function getTechnologyChecklistIds(tech) {
  return tech.modules.flatMap((mod) =>
    mod.topics.length > 0
      ? mod.topics.map((_, idx) => `${mod.id}::topic-${idx}`)
      : [`${mod.id}::project`]
  );
}

export function countTechnologyTopics(tech) {
  return getTechnologyChecklistIds(tech).length;
}

export function buildTopicLessonSlug(modId, topicIdx) {
  return `${modId}-topico-${topicIdx + 1}`;
}
