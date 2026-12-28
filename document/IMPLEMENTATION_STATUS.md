# IMPLEMENTATION_STATUS.md — Estado da Implementação

**Projeto:** CodeWave Interface (`Trilha Neon` v2.0)  
**Última atualização:** 2026-12-28  
**Branch atual:** `main`

---

## 1. Estado Geral

**Fase 06 (Banco v2.0, RLS, Guards Dual-Role, `BR-006` e Catálogo Dinâmico com Vitrine Travada do Módulo Especial) concluída em código (`TASK-019`, `TASK-020`, `TASK-021`) — `lint` e `build` 100% aprovados.**

A divergência anterior no rascunho `002_bootcamp_core.sql` foi corrigida (desconto automático removido; aplicação 100% manual pelo Adm Master com view `v_referral_eligibility`), `003_cms_and_audit.sql` e a Edge Function `admin-delete-user` foram criados, o `AuthContext` agora distingue `student` e `admin_master` (com `PREVIEW_ESTUDANTE` e `PREVIEW_ADM_MASTER` em DEV e chunk lazy para `/admin/*`), a senha foi atualizada para `8–64` chars e o bloco `Especial` agora exibe vitrine travada com cadeado tático até conclusão integral do curso principal.

---

## 2. Progresso

- **Fase atual:** `07 / 09 — Caminho 1: Jornada Completa do Estudante` *(Pronta para iniciar)*
- **Etapa atual:** `07.01 — Onboarding Completo, Menor de Idade e Régua de Acesso`
- **Últimas entregas concluídas em código (Fase 06):** `TASK-019`, `TASK-020`, `TASK-021` (lint + build + chunk lazy verificados)
- **Próxima tarefa prioritária:** **`TASK-022`** — Página `/completar-perfil` (Onboarding obrigatório + busca CEP + fluxo legal para menor `< 18 anos` com responsável e termo LGPD) seguida de **`TASK-023`** (régua 10 dias + `/acesso-bloqueado`) e **`TASK-024`** (`LessonPage` + `DOMPurify` + `.cw-lesson-prose`)

---

## 3. Resumo do Estado por Tarefa

| Tarefa | Título | Status | Observação |
| --- | --- | --- | --- |
| `TASK-001` | Setup inicial Vite + React + Tailwind v4 + shadcn/ui + Tema Vaporwave | `CONCLUÍDA` | Baseline validada |
| `TASK-002` | Atualização total de dependências estáveis, fontes `@fontsource` e `lang="pt-BR"` | `CONCLUÍDA` | `npm outdated` limpo; `lint` e `build` OK |
| `TASK-003` | Remoção de arquitetura abandonada e padronização de assets (`public/img/`) | `CONCLUÍDA` | Repositório saneado |
| `TASK-004` | `AuthLayout.jsx` (Fluxo Público OVA 1988) | `IMPLEMENTADA` | Abertura `opening-mecha.webm` (`372 KB`) + `.mp4`; aguarda `TEST-001` |
| `TASK-005` | `DashboardLayout.jsx` (Réplica `shadcn dashboard-01`) | `IMPLEMENTADA` | `AppSidebar`, `NavMain`, `NavUser`, `SiteHeader`; aguarda `TEST-002`/`009` |
| `TASK-006` | Roteamento inicial (`ProtectedRoute` e `PublicOnlyRoute`) | `IMPLEMENTADA` | Evoluirá para guards dual-role em `TASK-020` |
| `TASK-007` | Cliente Supabase, `.env.example`, serviços base e `<Toaster />` | `CONCLUÍDA` | Degradação graciosa sem `.env.local` |
| `TASK-008` | Migration `001_invite_keys.sql` (RLS e RPCs de convite) | `EM ANDAMENTO` | Versionada em disco; pendente aplicação remota junto à `TASK-019` |
| `TASK-009` | Página de validação de token (`InvitePage.jsx`) | `IMPLEMENTADA` | Aguarda Supabase remoto e `TEST-004` |
| `TASK-010` | Página de cadastro (`RegisterPage.jsx`) | `IMPLEMENTADA` | Atualizar limite de senha (`BR-006`: 8–64 chars) na `TASK-020` |
| `TASK-011` | `AuthContext.jsx` e `LoginPage.jsx` | `IMPLEMENTADA` | Evoluirá para dual-role e `PREVIEW_DEV` dual na `TASK-020` |
| `TASK-012` | Recuperação de chave (`ForgotPasswordPage.jsx`) | `IMPLEMENTADA` | Aguarda Supabase remoto e `TEST-008` |
| `TASK-013` | Edição de perfil (`ProfilePage.jsx`) e `NavUser.jsx` | `IMPLEMENTADA` | Expandirá dados cadastrais na `TASK-022` |
| `TASK-014` | `HomePage.jsx` (`TechCatalog`) | `IMPLEMENTADA` | Migrará para catálogo dinâmico via BD na `TASK-021` |
| `TASK-015` | `NotFoundPage.jsx` (404 Vaporwave) | `IMPLEMENTADA` | Aguarda `TEST-012` |
| `TASK-016` | 17 trilhas, 17 emblemas `.svg` verificados e `TrackDetailPage` | `IMPLEMENTADA` | Todos os 17 SVGs (incl. Tux, CSS3, Slonik, Sequelize, Node, Express) validados visualmente |
| `TASK-019` | Schema SQL v2.0 (`002` revisado + `003_cms_and_audit.sql` + Edge Function) | `IMPLEMENTADA` | Desconto automático removido; `002`, `003` e `admin-delete-user` criados (pendente deploy/aplicação remota no Supabase) |
| `TASK-020` | `AuthContext` dual-role, Guards (`Role`/`Profile`/`Access`), `BR-006` e `PREVIEW_DEV` dual | `IMPLEMENTADA` | `profileService.js`, `RoleRoute`, `ProfileCompletionGuard`, `AccessStatusGuard`, senha 8–64 chars e `PREVIEW_ESTUDANTE`/`PREVIEW_ADM_MASTER` validados em lint/build |
| `TASK-021` | `contentService.js` dinâmico + vitrine travada do Módulo Especial | `IMPLEMENTADA` | `contentService.js` com fallback para seed; cadeado tático e CTA de desbloqueio em `TechCatalog` e `TrackDetailPage` |
| `TASK-022` | `/completar-perfil` (Onboarding completo + CEP + Menor de idade/Responsável) | `PENDENTE` | **Próxima tarefa prioritária** |
| `TASK-023` | Régua de inadimplência (10 dias), `/acesso-bloqueado` e CTA Módulo Especial | `PENDENTE` | Depende de `TASK-020`, `TASK-021` |
| `TASK-024` | `/trilha/:slug/aula/:lessonSlug`, `.cw-lesson-prose`, `DOMPurify` e progresso no BD | `PENDENTE` | Depende de `TASK-019`, `TASK-021` |
| `TASK-025` | `AdminLayout.jsx` (lazy) + modo *"Ver como Estudante"* | `PENDENTE` | Depende de `TASK-020` |
| `TASK-026` | Dashboard Executivo & BI do Adm Master (`/admin`) | `PENDENTE` | Depende de `TASK-019`, `TASK-025` |
| `TASK-027` | Gestão soberana `/admin/alunos` (overrides, descontos manuais, responsáveis, soft/hard delete + auditoria) | `PENDENTE` | Depende de `TASK-019`, `TASK-025`, `TASK-026` |
| `TASK-028` | Gestão de Turmas (`/admin/turmas`) e Convites em lote (`/admin/convites`) | `PENDENTE` | Depende de `TASK-019`, `TASK-025` |
| `TASK-029` | Studio VS Code (`/admin/studio` — lazy) + Explorer hierárquico CRUD | `PENDENTE` | Depende de `TASK-019`, `TASK-025` |
| `TASK-030` | Editor Rich-Text Intuitivo (Tiptap + presets + Storage + whitelist iframes) | `PENDENTE` | Depende de `TASK-024`, `TASK-029` |
| `TASK-031` | Presets de Forms/Blocos Interativos (Quiz, Checklist, Entrega de projeto) | `PENDENTE` | Depende de `TASK-024`, `TASK-030` |
| `TASK-032` | Live Preview Desktop/Mobile + inspeção HTML + publicação atômica | `PENDENTE` | Depende de `TASK-030`, `TASK-031` |
| `TASK-017` | Suíte Vitest + React Testing Library (`TEST-001`..`TEST-030`) | `PENDENTE` | Pode rodar incrementalmente após Fase 06 |
| `TASK-018` | Auditoria final (chunks `< 500 kB`, acessibilidade, `npm audit`, `README.md`, deploy) | `PENDENTE` | Depende de `TASK-017` e Fases 06–09 |

---

## 4. Últimas Validações Executadas (`2026-12-28` — Código v1.2)

*(A atualização atual modificou apenas arquivos de governança documental; nenhum código de aplicação foi alterado após as validações abaixo.)*

| Verificação | Comando | Resultado | Observação |
| --- | --- | --- | --- |
| **Lint** | `npm run lint` | **APROVADO** (exit code `0`) | 0 erros, 0 warnings (ESLint 10 + React Hooks 7) |
| **Build de produção** | `npm run build` | **APROVADO** (exit code `0`) | Vite 8.4.6 gerou `dist/` em `1.63s` com 17 `.svg` em `dist/img/` |
| **Inspeção visual SVGs** | Renderização via `Rsvg`/`GdkPixbuf` | **APROVADO** | Todos os 17 `.svg` verificados sem distorções |
| **Segurança estática** | `grep -rnE "console\.log\|window\.alert\|\balert\(" src/` | **APROVADO** | Zero ocorrências em `src/` |
| **Testes automatizados** | N/A | **PENDENTE** | Runner Vitest planejado em `TASK-017` |
| **E2E Supabase real** | N/A | **PENDENTE** | Aguardando conclusão da `TASK-019` e aplicação das migrations `001`..`003` |

---

## 5. Problemas Conhecidos e Dívidas Restantes

1. **Chunk JS principal de ~`560 kB` no build atual:** `/admin/*` já está isolado em chunk lazy separado (`AdminEntryPlaceholder-*.js`), e o bundle base será auditado/otimizado em `TASK-018` (`RNF-014`).
2. **3 vulnerabilidades transitivas reportadas pelo `npm audit`:** revisar em `TASK-018`.

---

## 6. Bloqueios e Lacunas Menores

- **Nenhum bloqueio técnico para avançar para a Fase 07 (`TASK-022` → `TASK-023` → `TASK-024`).**
- **3 detalhes pontuais registrados na Seção 11 de [PRODUCT_SPEC.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/PRODUCT_SPEC.md)** (confirmação de e-mail no cadastro, acesso provisório vs. bloqueado do menor enquanto aguarda verificação do responsável, e interação do prazo `+1 ano` entre o curso principal e o Módulo Especial).

---

## 7. HANDOFF — Ponto de Retomada

### Próxima ação recomendada
Iniciar a **Fase 07 (Caminho 1 — Estudante)** executando:
1. **`TASK-022`:** criar `src/lib/cepLookup.js`, `src/pages/CompleteProfilePage.jsx` (`/completar-perfil` com busca de CEP, máscaras de telefone/CEP/CPF e bloco condicional de Autorização de Responsável Legal para menores de 18 anos) e registrar a rota em `src/App.jsx`.
2. **`TASK-023`:** adicionar banner de Soft Lock (dias 1–10 de atraso) no `DashboardLayout.jsx` e criar `src/pages/BlockedAccessPage.jsx` (`/acesso-bloqueado`).
3. **`TASK-024`:** instalar `dompurify`, criar `src/lib/sanitizeHtml.js`, `.cw-lesson-prose`, `LessonRenderer.jsx` e `LessonPage.jsx` (`/trilha/:slug/aula/:lessonSlug`).

### Antes de continuar
1. Ler [AGENTS.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/AGENTS.md), [PRODUCT_SPEC.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/PRODUCT_SPEC.md) (v2.0) e [ARCHITECTURE.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/ARCHITECTURE.md) (v2.0).
2. Conferir os critérios de aceitação da `TASK-019` em [IMPLEMENTATION_PLAN.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/IMPLEMENTATION_PLAN.md).
3. Nunca aplicar desconto automaticamente (`BR-022`), nunca expor `service_role` no frontend (`RNF-002`) e nunca renderizar HTML de aula sem `DOMPurify` + whitelist de `iframe` (`RNF-013`).
