# IMPLEMENTATION_STATUS.md — Estado da Implementação

**Projeto:** CodeWave Interface (`Trilha Neon` v2.0)  
**Última atualização:** 2026-12-28  
**Branch atual:** `main`

---

## 1. Estado Geral

**Fundação v1.2 concluída em código (`AuthLayout` + `DashboardLayout` + 17 trilhas com emblemas `.svg` verificados + `TrackDetailPage`) — Governança expandida e aprovada para a v2.0 (Dois Caminhos: Estudante + Adm Master + Studio VS Code).**

O código atual compila e passa em `lint` e `build` sem erros. Toda a especificação de produto, requisitos, arquitetura e plano de implementação da **v2.0** (`TASK-019` a `TASK-032`) foi formalizada e aprovada; a implementação da v2.0 ainda **não foi iniciada** (aguardando autorização para iniciar a Fase 06).

> [!WARNING]
> **Divergência conhecida entre rascunho SQL v1.2 e especificação v2.0:** o arquivo `supabase/migrations/002_bootcamp_core.sql` atualmente em disco ainda contém a coluna gerada automática `monthly_discount_cents` da v1.2. **NÃO aplicar esse arquivo no Supabase antes de revisá-lo na `TASK-019`**, pois na v2.0 (`BR-022` / `ADR-009`) o desconto por indicação é **100% manual pelo Adm Master**.

---

## 2. Progresso

- **Fase atual:** `06 / 09 — Banco de Dados v2.0, RLS, Guards Dual-Role e Catálogo Dinâmico` *(Pronta para iniciar)*
- **Etapa atual:** `06.01 — Schema Relacional v2.0, Auditoria e Edge Function`
- **Últimas entregas concluídas em código (v1.2):** `TASK-001` a `TASK-016` (exceto aplicação remota de `TASK-008` e suíte `TEST-*` em `TASK-017`)
- **Última entrega documental:** Atualização completa da governança para v2.0 (`PRODUCT_SPEC`, `REQUIREMENTS`, `ARCHITECTURE`, `IMPLEMENTATION_PLAN`, `IMPLEMENTATION_STATUS`, `DEVELOPMENT_LOG` e `AGENTS.md`)
- **Próxima tarefa prioritária:** **`TASK-019`** — Revisão de `002_bootcamp_core.sql` (desconto manual + onboarding + menores + `payments`), criação de `003_cms_and_audit.sql` (CMS dinâmico + `admin_audit_logs` + seed 17 trilhas) e Edge Function `admin-delete-user`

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
| `TASK-019` | Schema SQL v2.0 (`002` revisado + `003_cms_and_audit.sql` + Edge Function) | `PENDENTE` | **Próxima tarefa prioritária** |
| `TASK-020` | `AuthContext` dual-role, Guards (`Role`/`Profile`/`Access`), `BR-006` e `PREVIEW_DEV` dual | `PENDENTE` | Depende de `TASK-019` |
| `TASK-021` | `contentService.js` dinâmico + vitrine travada do Módulo Especial | `PENDENTE` | Depende de `TASK-019`, `TASK-020` |
| `TASK-022` | `/completar-perfil` (Onboarding completo + CEP + Menor de idade/Responsável) | `PENDENTE` | Depende de `TASK-019`, `TASK-020` |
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

1. **Rascunho SQL `002_bootcamp_core.sql` desatualizado frente à v2.0:** contém coluna gerada automática de desconto (a ser removida/reescrita na `TASK-019` conforme `BR-022`).
2. **Chunk JS principal de `557 kB` no build atual:** será resolvido com code-splitting (`React.lazy`) já a partir das `TASK-025`/`TASK-029` e auditoria final em `TASK-018` (`RNF-014`).
3. **3 vulnerabilidades transitivas reportadas pelo `npm audit`:** revisar em `TASK-018`.

---

## 6. Bloqueios e Lacunas Menores

- **Nenhum bloqueio técnico para iniciar a Fase 06 (`TASK-019` → `TASK-020` → `TASK-021`).**
- **3 detalhes pontuais registrados na Seção 11 de [PRODUCT_SPEC.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/PRODUCT_SPEC.md)** (confirmação de e-mail no cadastro, acesso provisório vs. bloqueado do menor enquanto aguarda verificação do responsável, e interação do prazo `+1 ano` entre o curso principal e o Módulo Especial) — podem ser confirmados antes da `TASK-022` e `TASK-023`.

---

## 7. HANDOFF — Ponto de Retomada

### Próxima ação recomendada
Iniciar a **Fase 06** executando **`TASK-019`**:
1. Revisar `supabase/migrations/002_bootcamp_core.sql` para o schema v2.0 (removendo desconto automático, adicionando campos completos de `profiles`, `guardian_consents`, `payments`, `enrollments` com override/prazos/desconto manual e view `v_referral_eligibility`).
2. Criar `supabase/migrations/003_cms_and_audit.sql` (`tracks`, `modules`, `lessons`, `user_lesson_progress`, `lesson_form_responses`, `admin_audit_logs`, bucket `lesson-media`, RLS completo e seed das 17 trilhas).
3. Criar `supabase/functions/admin-delete-user/index.ts` para exclusão permanente segura em `auth.users`.

### Antes de continuar
1. Ler [AGENTS.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/AGENTS.md), [PRODUCT_SPEC.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/PRODUCT_SPEC.md) (v2.0) e [ARCHITECTURE.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/ARCHITECTURE.md) (v2.0).
2. Conferir os critérios de aceitação da `TASK-019` em [IMPLEMENTATION_PLAN.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/IMPLEMENTATION_PLAN.md).
3. Nunca aplicar desconto automaticamente (`BR-022`), nunca expor `service_role` no frontend (`RNF-002`) e nunca renderizar HTML de aula sem `DOMPurify` + whitelist de `iframe` (`RNF-013`).
