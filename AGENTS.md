# AGENTS.md — Diretrizes Operacionais para Agentes de IA

Este repositório adota a metodologia de governança documental descrita em [document/DOCUMENTATION_STANDARD.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/DOCUMENTATION_STANDARD.md). Este arquivo funciona como contrato operacional persistente para qualquer agente de IA atuando no projeto **CodeWave Interface (`Trilha Neon` v2.0)**.

---

## 1. Contexto Obrigatório e Ordem de Leitura

Antes de iniciar qualquer tarefa, consulte os documentos nesta ordem e inspecione o código-fonte envolvido:

1. `document/PRODUCT_SPEC.md` — Visão do produto, dois caminhos pós-login (`Estudante` e `Adm Master`), entidades e regras de negócio (`BR-001` a `BR-025`).
2. `document/REQUIREMENTS.md` — Requisitos funcionais (`RF-001` a `RF-025`), não funcionais (`RNF-001` a `RNF-015`), critérios de aceitação e matriz de rastreabilidade.
3. `document/ARCHITECTURE.md` — Stack, shells `AuthLayout` + `DashboardLayout` + `AdminLayout`/`Studio` (lazy), estrutura de pastas, Supabase/RLS/Storage/Edge Functions e ADRs (`ADR-001` a `ADR-012`).
4. `document/IMPLEMENTATION_PLAN.md` — Fases 01 a 09, etapas e tarefas detalhadas (`TASK-001` a `TASK-032`).
5. `document/IMPLEMENTATION_STATUS.md` — Estado real atual, problemas conhecidos, alertas e seção **`HANDOFF`** (ponto exato de retomada).
6. `document/DEVELOPMENT_LOG.md` — Histórico cronológico de mudanças e decisões, quando relevante.
7. `document/codewave-trilha-neon.excalidraw` — Mapa visual da arquitetura e fluxos de tela.

> Nunca implemente funcionalidades com base apenas em suposições ou no histórico de conversas anteriores.

---

## 2. Stack e Convenções do Projeto

- **Linguagem e Runtime:** JavaScript (ES Modules / `.js` e `.jsx`), React 19 (com React Compiler), Vite 8, React Router 8, Tailwind CSS v4, shadcn/ui (`radix-nova` + Radix UI + Lucide), Sonner, Supabase JS, ESLint 10.
- **Alias de imports:** Use sempre o alias `@/*` (mapeado para `./src/*` em `jsconfig.json`).
- **Idioma:** Documentação, mensagens ao usuário e textos de interface em **Português do Brasil (`pt-BR`)**, mantendo a estética terminal/snake_case nos rótulos e ações da Trilha Neon (ex.: `EXECUTAR_LOGIN`, `CATÁLOGO_TRILHA_NEON`).
- **Identidade visual:** Tema fixo Vaporwave/OVA (`data-theme="vaporwave"`). Utilize os tokens CSS de `src/index.css`, o stylesheet canônico `.cw-lesson-prose` para aulas e os primitivos de `src/components/ui/`.
- **Arquitetura de telas e Code-Splitting (`ADR-002`, `ADR-003`, `ADR-008`):**
  - Rotas públicas (`/login`, `/convite`, `/cadastro`, `/recuperar-chave`) usam `src/layouts/AuthLayout.jsx`.
  - Caminho 1 — Estudante (`/home`, `/trilha/:slug`, `/trilha/:slug/aula/:lessonSlug`, `/perfil`) usa `src/layouts/DashboardLayout.jsx` (`shadcn/ui dashboard-01`), protegido por `ProfileCompletionGuard` (`/completar-perfil`) e `AccessStatusGuard` (`/acesso-bloqueado`).
  - Caminho 2 — Adm Master (`/admin`, `/admin/alunos`, `/admin/turmas`, `/admin/convites`, `/admin/studio`) usa `AdminLayout` + `AdminStudioPage` carregados **obrigatoriamente via `React.lazy`** para nunca inflar o bundle do estudante.
  - Nunca coloque fluxos de autenticação dentro da sidebar do dashboard nem crie animações de navegação com `setTimeout` encadeados.
- **Nomenclatura:**
  - Layouts, páginas e componentes React: `PascalCase.jsx` (`DashboardLayout.jsx`, `AdminStudioPage.jsx`, `LessonRenderer.jsx`).
  - Contextos: `src/context/AuthContext.jsx`.
  - Hooks: `src/hooks/use-*.js` ou `useCamelCase.js`.
  - Serviços, dados e utilitários: `camelCase.js` em `src/services/`, `src/data/` e `src/lib/`.
  - Assets em `public/img/`: nomes em `lowercase` sem espaços nem acentos (referenciados como `/img/<arquivo>`).

---

## 3. Restrições Arquiteturais, de Negócio e de Segurança

- **Separação de camadas (`ADR-004`):** Componentes e páginas não instanciam nem consultam o Supabase diretamente; centralize o cliente em `src/lib/supabase.js` e a lógica em `src/services/`.
- **Regras de Hooks e React Compiler:** Respeite estritamente as Rules of Hooks (nunca invoque hooks dentro de `async`, condicionais ou callbacks).
- **Sigilo de credenciais e LGPD (`RNF-001`, `RNF-002`):**
  - Nunca imprima senhas, tokens de convite, sessões, endereço completo, celular, data de nascimento ou CPF de responsável legal em `console.log`.
  - Nunca armazene chaves reais, tokens ou `.env.local` no repositório ou na documentação.
  - Nunca utilize `service_role` key do Supabase no frontend (exclusão permanente em `auth.users` deve ocorrer somente via Edge Function validando JWT `admin_master` — `ADR-011`).
- **Sem `alert()` nativo (`BR-012`):** Use `sonner` (`toast`) ou feedback inline acessível.
- **Desconto por indicação 100% manual (`BR-022`, `ADR-009`):** Nunca calcule, aplique ou revogue descontos automaticamente no banco ou no frontend; exiba apenas alertas de elegibilidade para decisão manual exclusiva do Adm Master.
- **Segurança do Studio e Renderização de Aulas (`BR-025`, `RNF-013`, `ADR-010`):**
  - Jamais use `dangerouslySetInnerHTML` sem passagem obrigatória por `DOMPurify` (`src/lib/sanitizeHtml.js`).
  - Todo `iframe` em aulas deve ser validado contra a whitelist de domínios confiáveis.
- **Auditoria e Exclusão Segura (`BR-023`, `RNF-015`, `ADR-011`):**
  - Toda mutação administrativa de estado, desconto, responsável ou exclusão deve gravar entrada imutável em `admin_audit_logs`.
  - Exclusão padrão é soft-delete (`deleted_at`); hard-delete exige confirmação digitada.
- **RLS estrito (`RNF-003`, `RNF-004`):** `invite_keys`, dados pessoais/LGPD (`profiles`, `guardian_consents`), financeiro (`enrollments`, `payments`) e CMS (`tracks`, `modules`, `lessons`) devem estar protegidos por RLS/RPCs no Supabase.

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
- **Não recrie o que já existe:** Inspecione `src/components/`, `src/services/` e `src/pages/` antes de criar arquivos.
- **Resolução de divergências:** Siga a hierarquia de autoridade da Seção 6 de `document/DOCUMENTATION_STANDARD.md` (`Código executável` como estado real → `PRODUCT_SPEC` → `REQUIREMENTS` → `ARCHITECTURE` → `IMPLEMENTATION_PLAN` → `IMPLEMENTATION_STATUS` → `DEVELOPMENT_LOG`).

---

## 6. Protocolo de Validação e Atualização Documental

### Antes de concluir qualquer tarefa
1. Verifique todos os critérios de aceitação da `TASK-XXX` em `document/IMPLEMENTATION_PLAN.md`.
2. Execute `npm run lint`, `npm run build` e os testes aplicáveis (quando houver alteração de código).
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
