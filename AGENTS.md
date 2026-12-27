# AGENTS.md — Diretrizes Operacionais para Agentes de IA

Este repositório adota a metodologia de governança documental descrita em [document/DOCUMENTATION_STANDARD.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/DOCUMENTATION_STANDARD.md). Este arquivo funciona como contrato operacional persistente para qualquer agente de IA atuando no projeto **CodeWave Interface (`Trilha Neon` v1.0)**.

---

## 1. Contexto Obrigatório e Ordem de Leitura

Antes de iniciar qualquer tarefa, consulte os documentos nesta ordem e inspecione o código-fonte envolvido:

1. `document/PRODUCT_SPEC.md` — Visão do produto, domínio, jornadas e regras de negócio (`BR-*`).
2. `document/REQUIREMENTS.md` — Requisitos funcionais (`RF-*`), não funcionais (`RNF-*`), critérios de aceitação e matriz de rastreabilidade.
3. `document/ARCHITECTURE.md` — Stack vigente, arquitetura `AuthLayout` + `DashboardLayout` (`shadcn dashboard-01`), estrutura de pastas, Supabase/RLS e ADRs.
4. `document/IMPLEMENTATION_PLAN.md` — Fases, etapas e tarefas detalhadas (`TASK-*`).
5. `document/IMPLEMENTATION_STATUS.md` — Estado real atual, problemas conhecidos, bloqueios e seção **`HANDOFF`** (ponto exato de retomada).
6. `document/DEVELOPMENT_LOG.md` — Histórico cronológico de mudanças e decisões, quando relevante.
7. `document/codewave-trilha-neon.excalidraw` — Mapa visual da arquitetura e fluxos de tela.

> Nunca implemente funcionalidades com base apenas em suposições ou no histórico de conversas anteriores.

---

## 2. Stack e Convenções do Projeto

- **Linguagem e Runtime:** JavaScript (ES Modules / `.js` e `.jsx`), React 19 (com React Compiler), Vite 8, React Router 8, Tailwind CSS v4, shadcn/ui (`radix-nova` + Radix UI + Lucide), Sonner, Supabase JS, ESLint 10.
- **Alias de imports:** Use sempre o alias `@/*` (mapeado para `./src/*` em `jsconfig.json`).
- **Idioma:** Documentação, mensagens ao usuário e textos de interface em **Português do Brasil (`pt-BR`)**, mantendo a estética terminal/snake_case nos rótulos e ações da Trilha Neon (ex.: `EXECUTAR_LOGIN`, `email_usuário`).
- **Identidade visual:** Tema fixo Vaporwave (`data-theme="vaporwave"`). Utilize os tokens CSS de `src/index.css` e os primitivos de `src/components/ui/`.
- **Arquitetura de telas (`ADR-002`, `ADR-003`):**
  - Rotas públicas (`/login`, `/convite`, `/cadastro`, `/recuperar-chave`) usam `src/layouts/AuthLayout.jsx`.
  - Rotas autenticadas (`/home`, `/perfil`, etc.) usam `src/layouts/DashboardLayout.jsx` (réplica fiel do `shadcn/ui dashboard-01`: `SidebarProvider` + `AppSidebar variant="inset"` + `SidebarInset` + `SiteHeader`).
  - Nunca coloque fluxos de autenticação dentro da sidebar do dashboard nem crie animações de navegação com `setTimeout` encadeados.
- **Nomenclatura:**
  - Layouts, páginas e componentes React: `PascalCase.jsx` (`DashboardLayout.jsx`, `HomePage.jsx`, `AppSidebar.jsx`).
  - Contextos: `src/context/AuthContext.jsx`.
  - Hooks: `src/hooks/use-*.js` ou `useCamelCase.js`.
  - Serviços, dados e utilitários: `camelCase.js` em `src/services/`, `src/data/` e `src/lib/`.
  - Assets em `public/img/`: nomes em `lowercase` sem espaços nem acentos (referenciados como `/img/<arquivo>`).

---

## 3. Restrições Arquiteturais e de Segurança

- **Separação de camadas:** Componentes e páginas não instanciam nem consultam o Supabase diretamente; centralize o cliente em `src/lib/supabase.js` e a lógica em `src/services/`.
- **Regras de Hooks e React Compiler:** Respeite estritamente as Rules of Hooks (nunca invoque hooks dentro de `async`, condicionais ou callbacks).
- **Sigilo de credenciais (`RNF-001`, `RNF-002`):**
  - Nunca imprima senhas, e-mails sensíveis, tokens de convite ou sessões em `console.log`.
  - Nunca armazene chaves reais, tokens ou `.env.local` no repositório ou na documentação.
  - Nunca utilize `service_role` key do Supabase no frontend.
- **Sem `alert()` nativo (`BR-012`):** Use `sonner` (`toast`) ou feedback inline acessível.
- **Proteção de `invite_keys` (`BR-002`, `BR-003`, `RNF-003`):** Validação e consumo de convites devem ocorrer via RPCs protegidas por RLS (`supabase/migrations/001_invite_keys.sql`), sem leitura aberta para `anon`.

---

## 4. Comandos Oficiais

```bash
# Instalar dependências
npm install

# Servidor de desenvolvimento local
npm run dev

# Análise estática (ESLint)
npm run lint

# Build de produção (gera dist/)
npm run build

# Pré-visualização do build de produção
npm run preview
```

*(Quando a `TASK-017` configurar a suíte Vitest, adicione aqui `npm run test:run`.)*

---

## 5. Regras de Execução e Escopo

- **Não invente regras de negócio:** Se encontrar lacunas marcadas como `[A DEFINIR]` (Seção 11 de `document/PRODUCT_SPEC.md`), pare a decisão dependente e solicite confirmação ao usuário.
- **Escopo estrito:** Execute apenas a tarefa acordada (`TASK-XXX`), sem refatorações paralelas fora do escopo.
- **Não recrie o que já existe:** Inspecione `src/components/ui/`, `src/components/dashboard/` e `src/pages/` antes de criar arquivos.
- **Resolução de divergências:** Siga a hierarquia de autoridade da Seção 6 de `document/DOCUMENTATION_STANDARD.md` (`Código executável` como estado real → `PRODUCT_SPEC` → `REQUIREMENTS` → `ARCHITECTURE` → `IMPLEMENTATION_PLAN` → `IMPLEMENTATION_STATUS` → `DEVELOPMENT_LOG`).

---

## 6. Protocolo de Validação e Atualização Documental

### Antes de concluir qualquer tarefa
1. Verifique todos os critérios de aceitação da `TASK-XXX` em `document/IMPLEMENTATION_PLAN.md`.
2. Execute `npm run lint`, `npm run build` e os testes aplicáveis.
3. Nunca marque uma validação ou requisito como concluído sem execução real; registre limitações explicitamente.

### Matriz obrigatória de atualização documental
| Acontecimento | Documentos a avaliar e atualizar |
| --- | --- |
| Nova ou alterada regra de negócio / escopo | `PRODUCT_SPEC.md`, `REQUIREMENTS.md`, `IMPLEMENTATION_PLAN.md`, `IMPLEMENTATION_STATUS.md` |
| Novo ou alterado requisito | `REQUIREMENTS.md`, `IMPLEMENTATION_PLAN.md`, `IMPLEMENTATION_STATUS.md` |
| Mudança de dependência, tecnologia ou estrutura de pastas | `ARCHITECTURE.md`, `IMPLEMENTATION_PLAN.md`, `IMPLEMENTATION_STATUS.md`, `DEVELOPMENT_LOG.md` |
| Conclusão ou avanço de tarefa / correção de bug | `IMPLEMENTATION_PLAN.md`, `IMPLEMENTATION_STATUS.md`, `DEVELOPMENT_LOG.md` |
| Interrupção parcial ou bloqueio | `IMPLEMENTATION_STATUS.md` (especialmente seção `HANDOFF`) |
| Mudança nas regras operacionais dos agentes | `AGENTS.md` |

---

## 7. Encerramento de Sessão e HANDOFF

Antes de encerrar qualquer sessão ou entrega:
1. Atualize `document/IMPLEMENTATION_STATUS.md`, especialmente **`HANDOFF — Ponto de retomada`**, com arquivos alterados, resultados reais de validação e próximos passos.
2. Registre alterações e decisões relevantes em `document/DEVELOPMENT_LOG.md`.
3. Na resposta final ao usuário, informe objetivamente: o que foi implementado, o que foi validado, o que ficou pendente/bloqueado, quais documentos foram atualizados e qual é a próxima ação recomendada.
