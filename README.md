<div align="center">
  <img src="public/og-image.jpg" alt="Code Wave — Escola de Programação | Trilha Neon — Bootcamp Full Stack" width="100%" />

  <br />
  <br />

  <img src="public/icon-512.png" alt="Emblema HUD Holográfico Code Wave" width="84" />

  <h1>CODE WAVE // TRILHA NEON</h1>

  <p>
    <strong>Escola de Programação voltada para prática real, código em produção e empregabilidade.</strong><br />
    Plataforma própria da jornada carro-chefe <strong>Trilha Neon (Bootcamp Full Stack: do terminal ao deploy)</strong> — unindo estética de cockpit <em>anime OVA 80s–90s</em> com engenharia Full Stack madura de ponta a ponta.
  </p>

  <p>
    <a href="https://trilha-neon.netlify.app/"><strong>Acessar Plataforma</strong></a>
    &nbsp;•&nbsp;
    <a href="https://bootcampjs.netlify.app/"><strong>Página de Inscrição do Bootcamp</strong></a>
    &nbsp;•&nbsp;
    <a href="document/codewave-trilha-neon.excalidraw"><strong>Mapa Arquitetural (Excalidraw)</strong></a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-19_%2B_Compiler-00f5ff?style=flat-square&logo=react&logoColor=070116" alt="React 19" />
    <img src="https://img.shields.io/badge/Vite-8-a855f7?style=flat-square&logo=vite&logoColor=white" alt="Vite 8" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-v4-00f5ff?style=flat-square&logo=tailwindcss&logoColor=070116" alt="Tailwind CSS v4" />
    <img src="https://img.shields.io/badge/Supabase-Postgres_17_%2B_RLS-10b981?style=flat-square&logo=supabase&logoColor=white" alt="Supabase" />
    <img src="https://img.shields.io/badge/Vitest-41%2F41_passing-c4ff00?style=flat-square&logo=vitest&logoColor=070116" alt="Vitest 41/41" />
    <img src="https://img.shields.io/badge/Deploy-Netlify-ff14c8?style=flat-square&logo=netlify&logoColor=white" alt="Netlify" />
  </p>
</div>

---

## Uma plataforma que não parece mais um curso genérico

A **Code Wave** nasceu de uma convicção simples: desenvolvedores não se formam assistindo horas passivas de gravações, mas **codando todos os dias com acompanhamento ao vivo**.

Enquanto as aulas acontecem ao vivo no **Google Meet**, a plataforma funciona como o **cockpit tático do estudante** — rápida, imersiva, direta ao ponto e projetada sob uma identidade visual inspirada nos HUDs holográficos de **animes OVA clássicos dos anos 80 e 90** (_Akira_, _MADOX-01_, _Evangelion_).

<div align="center">
  <img src="src/assets/img/opening-mecha-poster.webp" alt="Abertura cinematográfica OVA 80s–90s da plataforma Code Wave" width="88%" />
  <br />
  <sub><em>Tela de entrada da plataforma: abertura cinematográfica de 16s em WebM (595 KB), respeitando economia de dados e acessibilidade de movimento.</em></sub>
</div>

### Experiência pensada para manter o aluno no ritmo do mercado

| Recurso na Experiência do Aluno              | O que entrega na prática                                                                                                                                                                                                       |
| :------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Catálogo Vivo (`CATÁLOGO_TRILHA_NEON`)**   | Trilhas organizadas por setores dinâmicos (Fundamentos, Front-end, Back-end e Módulo Especial) com emblemas neon de alto contraste e acesso imediato aos resumos técnicos, mnemônicos, docs oficiais e repositórios no GitHub. |
| **Próxima Aula ao Vivo (`LiveClassBar`)**    | Exibe automaticamente o próximo encontro da turma, com entrada direta no **Google Meet**, download universal **`.ics`** (sem exigir conta Google) e atalho para o **Google Calendar**.                                         |
| **Missão da Semana & Mural da Turma**        | Direciona exatamente o que construir e praticar entre uma aula ao vivo e outra.                                                                                                                                                |
| **Fila de Dúvidas para o Meet (`/duvidas`)** | Estudantes enviam dúvidas com trecho de código e votam **`+1`** nas prioridades da turma; após resolvidas ao vivo, viram FAQ pesquisável.                                                                                      |
| **Mapa da Jornada (`/mapa`)**                | Circuito visual conectado dos blocos do bootcamp com sistema progressivo de **Patentes OVA** (`LVL.01` → `LVL.N`) que torna a evolução tangível nos meses mais intensos.                                                       |
| **Leitura Técnica de Alta Velocidade**       | Busca instantânea **`Ctrl+K`** (sem acento), atalho _Continuar de onde parei_, índice automático (`H2`/`H3`), marcação para revisão, cópia de código em **1 clique** e blocos práticos (quiz, checklist e entrega de projeto). |

---

## Para Recrutadores & Lideranças Técnicas — Engenharia Ponta a Ponta

Este repositório não é um protótipo visual: é um **produto SaaS educacional completo em produção**, concebido, arquitetado, documentado, testado e operado do zero — combinando **Product Design**, **Arquitetura Frontend**, **Modelagem Relacional Segura**, **CMS Próprio** e **Governança de Engenharia**.

<div align="center">
  <img src="document/architecture-overview.webp" alt="Arquitetura completa Code Wave — Trilha Neon v2.0" width="100%" />
  <br />
  <sub><em>Arquitetura real da plataforma — abra o diagrama editável em <a href="document/codewave-trilha-neon.excalidraw"><code>document/codewave-trilha-neon.excalidraw</code></a>.</em></sub>
</div>

### Decisões de engenharia que sustentam a plataforma

- **Arquitetura Dual Pós-Login com Code-Splitting Estrito:**
  Dois ecossistemas independentes sob o mesmo teto — **Estudante** (`DashboardLayout`) e **Adm Master** (`AdminLayout`, BI em `Recharts` e o **Studio Code Wave** em `Tiptap`) — carregados via `React.lazy`, garantindo que o estudante **nunca baixe um único byte** de bibliotecas administrativas ou do editor (`0` alertas de chunk `> 500 kB`).
- **Studio Code Wave (CMS Próprio Multi-Jornadas):**
  Um estúdio de 3 painéis (Explorador hierárquico de 5 níveis + Editor Rich-Text + Live Preview Desktop/Mobile/HTML) que permite gerenciar múltiplas jornadas, patentes, blocos com ícones customizáveis, trilhas, módulos, aulas e ordenação com sincronização atômica via SWR.
- **Segurança, LGPD e Regras de Negócio Reais no Banco:**
  - **18 tabelas PostgreSQL 17** com **Row Level Security (RLS)** estrito, funções privilegiadas isoladas em schema `private` e **zero `service_role` no frontend**.
  - Onboarding com busca de CEP (ViaCEP), validação de CPF e fluxo de **Consentimento de Responsável Legal (LGPD Art. 14)** para menores de 18 anos.
  - Renderização de aulas protegida por **`DOMPurify`** + **whitelist estrita de `iframe` HTTPS** contra XSS.
  - Gestão soberana de matrículas, régua de inadimplência (10 dias + soft lock progressivo), acesso `+1 ano` pós-conclusão, **trilha de auditoria imutável (`admin_audit_logs`)** e exclusão definitiva autenticada via **Supabase Edge Function (`admin-delete-user`, `verify_jwt: true`)**.
  - RPC dedicada (`get_my_referral_summary`) garantindo estatísticas de indicação ao estudante com **zero exposição de PII de terceiros**.
- **Performance & FinOps desde o Dia 1:**
  Carregamento sob demanda de HTML de aulas, cache SWR de 5 minutos, compressão **WebP client-side** em todos os uploads de avatar/mídia, fontes `@fontsource` WOFF2 locais, rewrites SPA (`public/_redirects`) e workflow anti-pausa (`supabase-keepalive.yml`) projetado para operar com eficiência extrema mesmo em infraestrutura enxuta.
- **Qualidade Verificável & Documentação Viva:**
  React 19 (React Compiler), ESLint 10 limpo, `npm audit` com **0 vulnerabilidades**, suíte automatizada com **41/41 testes aprovados** (Vitest + React Testing Library) e governança completa (especificação, requisitos, ADRs, plano e log técnico) em [`document/`](document/).

---

## Execução Local (Quick Start)

```bash
# 1. Instalar dependências
npm install

# 2. Configurar variáveis públicas do Supabase (baseado em .env.example)
cp .env.example .env.local

# 3. Rodar ambiente de desenvolvimento (com modo Preview Dual disponível em DEV)
npm run dev
```

```bash
# Verificação completa de qualidade
npm run lint && npm run test:run && npm run build
```

---

## Documentação de Governança

Toda a engenharia por trás do produto está registrada em [`document/`](document/):

- [Visão do Produto & Regras de Negócio](document/PRODUCT_SPEC.md)
- [Requisitos Funcionais, Não Funcionais & Rastreabilidade](document/REQUIREMENTS.md)
- [Arquitetura & ADRs](document/ARCHITECTURE.md)
- [Mapa Visual Editável (Excalidraw)](document/codewave-trilha-neon.excalidraw)
- [Estado Atual da Implementação](document/IMPLEMENTATION_STATUS.md) · [Diário de Desenvolvimento](document/DEVELOPMENT_LOG.md)

---

<div align="center">
  <sub>Construído por <strong>Arlesson Moura</strong> • <strong>Code Wave — Escola de Programação</strong> • <code>Trilha Neon v2.0</code></sub>
</div>
