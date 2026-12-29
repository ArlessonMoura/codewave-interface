# IMPLEMENTATION_PLAN.md — Plano de Implementação

**Projeto:** CodeWave Interface (`Trilha Neon` v2.0)  
**Versão:** 2.0 (Plataforma Dual: Estudante + Adm Master + Studio VS Code)  
**Última atualização:** 2026-12-28  
**Referências:** [PRODUCT_SPEC.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/PRODUCT_SPEC.md) | [REQUIREMENTS.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/REQUIREMENTS.md) | [ARCHITECTURE.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/ARCHITECTURE.md)

---

## Visão Geral das Fases

| Fase | Objetivo Macro | Etapas | Tarefas |
| --- | --- | --- | --- |
| **Fase 01 — Fundação, Dependências e Saneamento** | Atualizar dependências estáveis, configurar fontes Vaporwave e sanear pastas/assets. | 01.01, 01.02 | `TASK-001` a `TASK-003` |
| **Fase 02 — Layouts Base (`AuthLayout` + `DashboardLayout`)** | Reconstruir telas base (`shadcn dashboard-01`) e roteamento protegido inicial. | 02.01 | `TASK-004` a `TASK-006` |
| **Fase 03 — Autenticação, Convites e Perfil Base (Supabase)** | Configurar cliente Supabase, migration `001_invite_keys.sql`, `sonner` e telas de acesso. | 03.01, 03.02 | `TASK-007` a `TASK-013` |
| **Fase 04 — Catálogo Base (17 Trilhas SVG) e `NotFound`** | Implementar `TechCatalog`, 17 emblemas `.svg` verificados, `TrackDetailPage` e 404. | 04.01 | `TASK-014` a `TASK-016` |
| **Fase 05 — Qualidade, Testes Automatizados e Deploy Final** | Configurar Vitest + RTL (`TEST-001`..`TEST-030`), auditoria final, code-splitting e `README.md`. | 05.01 | `TASK-017` a `TASK-018` |
| **Fase 06 — Banco de Dados v2.0, RLS, Guards Dual-Role e Catálogo Dinâmico** | Revisar `002_bootcamp_core.sql`, criar `003_cms_and_audit.sql` + Edge Function, guards por papel/onboarding/acesso, senha 8–64 chars e catálogo dinâmico. | 06.01, 06.02 | `TASK-019` a `TASK-021` |
| **Fase 07 — Caminho 1: Jornada Completa do Estudante** | Onboarding completo (com CEP e legalização de menor `< 18`), régua de 10 dias + `/acesso-bloqueado`, vitrine/desbloqueio do Especial e leitura de aulas padronizadas. | 07.01, 07.02 | `TASK-022` a `TASK-024` |
| **Fase 08 — Caminho 2: Painel Executivo e Governança do Adm Master** | `AdminLayout` (lazy) + *"Ver como Estudante"*, Dashboard BI, gestão soberana de alunos/descontos manuais/exclusões com auditoria, turmas e convites em lote. | 08.01, 08.02 | `TASK-025` a `TASK-028` |
| **Fase 09 — Studio de Conteúdo estilo VS Code (`/admin/studio`)** | IDE em 3 painéis (Explorer CRUD + Editor Rich-Text com presets + Forms interativos + Live Preview + publicação sincronizada no banco). | 09.01, 09.02 | `TASK-029` a `TASK-032` |

---

## Fases 01 a 04 — Base v1.x (Já Implementadas em Código)

### Fase 01 — Fundação, Dependências e Saneamento

#### TASK-001 — Setup inicial Vite + React + Tailwind v4 + shadcn/ui + Tema Vaporwave
- **Status:** `CONCLUÍDA`
- **Objetivo:** Estabelecer fundação técnica e tokens Vaporwave.
- **Requisitos / Regras:** `RF-001`, `RNF-010` | `BR-011`.
- **Dependências:** Nenhuma.
- **Arquivos:** `package.json`, `vite.config.js`, `eslint.config.js`, `jsconfig.json`, `components.json`, `index.html`, `src/index.css`.
- **Testes:** Validados em `TASK-002`.

#### TASK-002 — Atualização total de dependências estáveis, fontes `@fontsource` e `lang="pt-BR"`
- **Status:** `CONCLUÍDA`
- **Objetivo:** Atualizar todos os pacotes às versões estáveis mais recentes e carregar fontes localmente.
- **Requisitos / Regras:** `RF-001`, `RNF-006`, `RNF-009`, `RNF-010` | `BR-011`.
- **Dependências:** `TASK-001`.
- **Arquivos:** `package.json`, `package-lock.json`, `index.html`, `src/index.css`, `src/components/ui/*`.
- **Critérios de aceitação:** `npm outdated` limpo; `npm run lint` e `npm run build` exit code `0`.
- **Testes:** `TEST-001`, `TEST-015`.

#### TASK-003 — Remoção de arquitetura abandonada e padronização de assets (`public/img/`)
- **Status:** `CONCLUÍDA`
- **Objetivo:** Eliminar arquivos obsoletos/over-engineered e padronizar assets.
- **Requisitos / Regras:** `RF-011`, `RNF-005`, `RNF-010` | `BR-010`.
- **Dependências:** `TASK-002`.
- **Arquivos:** `public/img/*`, `src/data/technologies.js`.
- **Testes:** `TEST-011`, `TEST-015`.

### Fase 02 — Layouts Base (`AuthLayout` + `DashboardLayout`)

#### TASK-004 — Implementação de `AuthLayout.jsx` (Fluxo Público Vaporwave/OVA)
- **Status:** `IMPLEMENTADA` *(Lint/build aprovados; aguardando `TEST-001`)*
- **Objetivo:** Layout público limpo com abertura animada OVA 1988 (`opening-mecha.webm`/`.mp4`) e card glassmorphism.
- **Requisitos / Regras:** `RF-001`, `RNF-007`, `RNF-008`, `RNF-012` | `BR-008`, `BR-011`.
- **Dependências:** `TASK-002`.
- **Arquivos:** `src/layouts/AuthLayout.jsx`, `src/assets/img/opening-mecha.{webm,mp4}`.
- **Testes:** `TEST-001`.

#### TASK-005 — Implementação de `DashboardLayout.jsx` (Réplica fiel `shadcn dashboard-01`)
- **Status:** `IMPLEMENTADA` *(Lint/build aprovados; aguardando `TEST-002`/`TEST-009`)*
- **Objetivo:** Shell autenticado do estudante (`SidebarProvider` + `AppSidebar variant="inset"` + `SidebarInset` + `SiteHeader`).
- **Requisitos / Regras:** `RF-002`, `RF-009`, `RNF-006`, `RNF-007`, `RNF-008` | `BR-001`, `BR-008`, `BR-011`.
- **Dependências:** `TASK-002`.
- **Arquivos:** `src/layouts/DashboardLayout.jsx`, `src/components/dashboard/{AppSidebar,NavMain,NavUser,SiteHeader}.jsx`.
- **Testes:** `TEST-002`, `TEST-009`.

#### TASK-006 — Roteamento inicial com `ProtectedRoute` e `PublicOnlyRoute`
- **Status:** `IMPLEMENTADA` *(Evoluirá para guards dual-role/onboarding/acesso em `TASK-020`)*
- **Objetivo:** Rotas declarativas protegidas por sessão.
- **Requisitos / Regras:** `RF-003`, `RNF-004` | `BR-001`, `BR-002`, `BR-008`, `BR-009`.
- **Dependências:** `TASK-004`, `TASK-005`, `TASK-011`.
- **Arquivos:** `src/App.jsx`, `src/components/{ProtectedRoute,PublicOnlyRoute}.jsx`.
- **Testes:** `TEST-003`.

### Fase 03 — Autenticação, Convites e Perfil Base (Supabase)

#### TASK-007 — Cliente Supabase (`src/lib/supabase.js`), `.env.example`, serviços base e `<Toaster />`
- **Status:** `CONCLUÍDA`
- **Requisitos / Regras:** `RF-004`, `RF-006`, `RF-014`, `RNF-001`, `RNF-002`, `RNF-012` | `BR-012`.
- **Dependências:** `TASK-002`.
- **Arquivos:** `.env.example`, `src/lib/supabase.js`, `src/services/{authService,inviteService}.js`, `src/main.jsx`.
- **Testes:** `TEST-014`, `TEST-015`.

#### TASK-008 — Migration SQL inicial `001_invite_keys.sql` (RLS e RPCs de convite)
- **Status:** `CONCLUÍDA` *(Aplicada remotamente no Supabase `Trilha Neon Platform` e validada via `execute_sql` + `get_advisors`)*
- **Requisitos / Regras:** `RF-004`, `RF-005`, `RNF-003`, `RNF-004` | `BR-002`, `BR-003`, `BR-004`, `BR-014`.
- **Dependências:** `TASK-007`.
- **Arquivos:** `supabase/migrations/001_invite_keys.sql`.
- **Testes:** `TEST-004`, `TEST-005`.

#### TASK-009 — Página de validação de token de convite (`InvitePage.jsx`)
- **Status:** `IMPLEMENTADA` *(Aguardando Supabase remoto e `TEST-004`)*
- **Requisitos / Regras:** `RF-004`, `RF-014`, `RNF-007`, `RNF-012` | `BR-002`, `BR-004`, `BR-012`.
- **Dependências:** `TASK-004`, `TASK-007`.
- **Arquivos:** `src/pages/InvitePage.jsx`.
- **Testes:** `TEST-004`.

#### TASK-010 — Página de criação de perfil (`RegisterPage.jsx`)
- **Status:** `IMPLEMENTADA` *(Atualizar validação de senha `BR-006` 8–64 chars na `TASK-020`; aguardando Supabase remoto e `TEST-005`)*
- **Requisitos / Regras:** `RF-005`, `RF-014`, `RNF-001`, `RNF-003`, `RNF-007`, `RNF-012` | `BR-002`, `BR-003`, `BR-005`, `BR-006`, `BR-007`, `BR-012`.
- **Dependências:** `TASK-004`, `TASK-007`, `TASK-009`.
- **Arquivos:** `src/pages/RegisterPage.jsx`.
- **Testes:** `TEST-005`, `TEST-015`.

#### TASK-011 — `AuthContext.jsx` e `LoginPage.jsx` (Sessão Real e Logout)
- **Status:** `IMPLEMENTADA` *(Evoluirá para carregar `role`/perfil/acesso e `PREVIEW_DEV` dual na `TASK-020`)*
- **Requisitos / Regras:** `RF-006`, `RF-007`, `RF-014`, `RNF-001`, `RNF-004`, `RNF-012` | `BR-001`, `BR-005`, `BR-006`, `BR-009`, `BR-012`.
- **Dependências:** `TASK-004`, `TASK-007`.
- **Arquivos:** `src/context/AuthContext.jsx`, `src/pages/LoginPage.jsx`.
- **Testes:** `TEST-006`, `TEST-007`, `TEST-015`.

#### TASK-012 — Página de recuperação de chave (`ForgotPasswordPage.jsx`)
- **Status:** `IMPLEMENTADA` *(Aguardando Supabase remoto e `TEST-008`)*
- **Requisitos / Regras:** `RF-008`, `RF-014`, `RNF-001`, `RNF-012` | `BR-005`, `BR-012`, `BR-013`.
- **Dependências:** `TASK-004`, `TASK-007`, `TASK-011`.
- **Arquivos:** `src/pages/ForgotPasswordPage.jsx`.
- **Testes:** `TEST-008`.

#### TASK-013 — Página de edição de perfil (`ProfilePage.jsx`) e `NavUser.jsx`
- **Status:** `IMPLEMENTADA` *(Expandirá na `TASK-022` para exibir dados cadastrais do estudante; aguardando Supabase remoto e `TEST-009`/`TEST-010`)*
- **Requisitos / Regras:** `RF-009`, `RF-010`, `RF-014`, `RNF-001`, `RNF-004`, `RNF-007`, `RNF-012` | `BR-005`, `BR-006`, `BR-012`, `BR-014`.
- **Dependências:** `TASK-005`, `TASK-011`.
- **Arquivos:** `src/pages/ProfilePage.jsx`, `src/components/dashboard/NavUser.jsx`.
- **Testes:** `TEST-009`, `TEST-010`, `TEST-015`.

### Fase 04 — Catálogo Base (17 Trilhas SVG) e `NotFound`

#### TASK-014 — `HomePage.jsx` (`TechCatalog`)
- **Status:** `IMPLEMENTADA` *(Evoluirá para consumo dinâmico via BD na `TASK-021`; aguardando `TEST-011`)*
- **Requisitos / Regras:** `RF-011`, `RNF-005`, `RNF-007`, `RNF-008` | `BR-001`, `BR-010`.
- **Dependências:** `TASK-003`, `TASK-005`.
- **Arquivos:** `src/pages/HomePage.jsx`, `src/components/dashboard/TechCatalog.jsx`, `src/data/technologies.js`.
- **Testes:** `TEST-011`.

#### TASK-015 — Página `NotFoundPage.jsx` (404 Vaporwave)
- **Status:** `IMPLEMENTADA` *(Aguardando `TEST-012`)*
- **Requisitos / Regras:** `RF-012`, `RNF-007`, `RNF-008` | `BR-009`, `BR-011`.
- **Dependências:** `TASK-006`.
- **Arquivos:** `src/pages/NotFoundPage.jsx`.
- **Testes:** `TEST-012`.

#### TASK-016 — Catálogo oficial de 17 trilhas, 17 emblemas `.svg` verificados e `TrackDetailPage` (`/trilha/:slug`)
- **Status:** `IMPLEMENTADA` *(Lint, build e inspeção visual dos 17 SVGs aprovados; aguardando `TEST-013`)*
- **Requisitos / Regras:** `RF-011`, `RF-013`, `RNF-005`, `RNF-007`, `RNF-008` | `BR-001`, `BR-010`, `BR-015`, `BR-017`.
- **Dependências:** `TASK-014`.
- **Arquivos:** `public/img/*.svg` (17 arquivos), `src/data/technologies.js`, `src/services/progressService.js`, `src/components/dashboard/{AppSidebar,TechCatalog,SiteHeader,NavMain}.jsx`, `src/pages/TrackDetailPage.jsx`, `src/App.jsx`.
- **Testes:** `TEST-013`.

---

## Fase 06 — Banco de Dados v2.0, RLS, Guards Dual-Role e Catálogo Dinâmico

### Etapa 06.01 — Schema Relacional v2.0, Auditoria e Edge Function

#### TASK-019 — Revisão de `002_bootcamp_core.sql`, criação de `003_cms_and_audit.sql` e Edge Function `admin-delete-user`
- **Status:** `CONCLUÍDA` *(Migrations `001`..`004` aplicadas e Edge Function `admin-delete-user` publicada `ACTIVE` no projeto Supabase `Trilha Neon Platform`; auditores `security` e `performance` validados)*
- **Objetivo:** Alinhar integralmente o banco Supabase às regras aprovadas da v2.0 (dois papéis, onboarding completo, legalização de menores, inadimplência/pós-conclusão, indicações com desconto 100% manual, CMS dinâmico, auditoria e exclusão permanente segura).
- **Descrição do escopo:**
  1. Revisar `supabase/migrations/002_bootcamp_core.sql` **removendo a coluna gerada automática de desconto** e adicionando: `profiles` completo (`phone`, `has_whatsapp`, endereço completo, `birth_date`, `is_minor`, `profile_completed`, `was_referred`, `referred_by_*`, `role` `student`/`admin_master`, `deleted_at`), `guardian_consents`, `payments`, `enrollments` (`access_status`, `manual_access_override`, `next_due_date`, `completed_at`, `platform_access_until`, `extra_access_until`, `applied_discount_cents` manual, `discount_notes`, `discount_updated_*`), `invite_keys` (`cohort_id`, `target_role`, `referred_by_user_id`, `expires_at`) e view `v_referral_eligibility`.
  2. Criar `supabase/migrations/003_cms_and_audit.sql` com `tracks`, `modules`, `lessons` (`content_json`, `content_html`, `status`, `order_index`), `user_lesson_progress`, `lesson_form_responses`, `admin_audit_logs` (imutável), bucket Storage `lesson-media`, políticas RLS completas e script de seed inicial das 17 trilhas.
  3. Criar `supabase/functions/admin-delete-user/index.ts` validando JWT `admin_master` antes de deletar usuário em `auth.users` e gravar auditoria.
- **Requisitos relacionados:** `RF-004`, `RF-005`, `RF-015` a `RF-024`, `RNF-001`, `RNF-002`, `RNF-003`, `RNF-004`, `RNF-015`.
- **Regras de negócio envolvidas:** `BR-002`, `BR-003`, `BR-015` a `BR-025`.
- **Dependências:** `TASK-008`.
- **Arquivos e módulos envolvidos:** `supabase/migrations/002_bootcamp_core.sql`, `supabase/migrations/003_cms_and_audit.sql`, `supabase/functions/admin-delete-user/index.ts`.
- **Orientações técnicas:** Garantir migrations idempotentes; proteger `profiles.role` contra auto-escalada de privilégio por alunos; criar índices em `user_id`, `cohort_id`, `track_id`, `module_id` e `due_date`.
- **Restrições de implementação:** Jamais gerar desconto automaticamente; jamais expor `service_role` no frontend; impedir `UPDATE`/`DELETE` em `admin_audit_logs`.
- **Critérios de aceitação:** Migrations revisadas/criadas sem erro de sintaxe SQL, RLS cobrindo 100% das tabelas e Edge Function validando `admin_master`.
- **Testes necessários:** `TEST-030` + execução no SQL Editor do Supabase.
- **Resultado esperado:** Backend relacional, seguro e auditável pronto para os dois caminhos do app.

### Etapa 06.02 — AuthContext Dual-Role, Guards e Catálogo Dinâmico

#### TASK-020 — Evolução de `AuthContext`, Guards (`RoleRoute`, `ProfileCompletionGuard`, `AccessStatusGuard`), `BR-006` (8–64 chars) e `PREVIEW_DEV` Dual
- **Status:** `IMPLEMENTADA` *(Lint/build aprovados; aguardando `TEST-016`/`TEST-029` em `TASK-017`)*
- **Objetivo:** Implementar a bifurcação pós-login entre `student` e `admin_master`, atualizar validação de senha para 8–64 chars e disponibilizar preview local dos 2 papéis em `DEV`.
- **Descrição do escopo:** Atualizar `AuthContext.jsx` para carregar `profile`, `role`, `enrollment` e `accessState` (calculando dias de atraso, prazo `+1 ano` e `manual_access_override`); criar `src/services/profileService.js`; criar `RoleRoute.jsx`, `ProfileCompletionGuard.jsx` e `AccessStatusGuard.jsx`; atualizar `RegisterPage`, `LoginPage` e `ProfilePage` para `BR-006` (8–64 chars); evoluir `PREVIEW_DEV` (somente `import.meta.env.DEV`) para `PREVIEW_ESTUDANTE [DEV]` e `PREVIEW_ADM_MASTER [DEV]`.
- **Requisitos relacionados:** `RF-003`, `RF-005`, `RF-006`, `RF-007`, `RF-010`, `RF-017`, `RF-025`, `RNF-004`.
- **Regras de negócio envolvidas:** `BR-001`, `BR-006`, `BR-009`, `BR-018`, `BR-019`, `BR-021`.
- **Dependências:** `TASK-011`, `TASK-019`.
- **Arquivos e módulos envolvidos:** `src/context/AuthContext.jsx`, `src/services/profileService.js`, `src/components/{RoleRoute,ProfileCompletionGuard,AccessStatusGuard}.jsx`, `src/pages/{LoginPage,RegisterPage,ProfilePage}.jsx`, `src/App.jsx`.
- **Orientações técnicas:** Garantir redirecionamento determinístico da raiz `/` conforme papel e estado; garantir eliminação completa dos botões `PREVIEW_*` no bundle de produção (`npm run build`).
- **Restrições de implementação:** Não permitir bypass de `RoleRoute` via URL direta.
- **Critérios de aceitação:** Estudante sem perfil cai em `/completar-perfil`; estudante bloqueado cai em `/acesso-bloqueado`; Adm Master entra em `/admin`; `lint` e `build` aprovados.
- **Testes necessários:** `TEST-003`, `TEST-005`, `TEST-006`, `TEST-016`, `TEST-029`.
- **Resultado esperado:** Controle de acesso e roteamento v2.0 100% operacional.

#### TASK-021 — Serviço Dinâmico de Conteúdo (`contentService.js`) e Vitrine Travada do Módulo Especial
- **Status:** `IMPLEMENTADA` *(Lint/build aprovados; aguardando `TEST-017`/`TEST-021` em `TASK-017`)*
- **Objetivo:** Fazer o catálogo (`/home`) e o detalhamento (`/trilha/:slug`) consumirem `tracks`, `modules` e `lessons` dinamicamente do Supabase (com fallback elegante para `technologies.js` em `PREVIEW_DEV`/offline) e aplicar a vitrine com cadeado tático no bloco `Especial`.
- **Descrição do escopo:** Criar `src/services/contentService.js`; adaptar `HomePage.jsx`, `TechCatalog.jsx` e `TrackDetailPage.jsx` para dados dinâmicos assíncronos com estados de `Skeleton`; exibir cadeado tático nos cards `Especial` quando `!completed_main_bootcamp || !has_extra_module`.
- **Requisitos relacionados:** `RF-011`, `RF-013`, `RF-018`, `RNF-005`, `RNF-012`.
- **Regras de negócio envolvidas:** `BR-010`, `BR-015`, `BR-024`.
- **Dependências:** `TASK-016`, `TASK-019`, `TASK-020`.
- **Arquivos e módulos envolvidos:** `src/services/contentService.js`, `src/pages/{HomePage,TrackDetailPage}.jsx`, `src/components/dashboard/TechCatalog.jsx`.
- **Orientações técnicas:** Preservar todos os emblemas `.svg` locais e suportar também URLs de Storage para novas tecnologias criadas no Studio.
- **Restrições de implementação:** Não expor rascunhos (`draft`) nem conteúdo de aulas extras a alunos sem `has_extra_module = true`.
- **Critérios de aceitação:** Catálogo e trilhas refletem alterações publicadas no banco; bloco `Especial` travado visualmente e no acesso para não elegíveis.
- **Testes necessários:** `TEST-011`, `TEST-013`, `TEST-017`, `TEST-021`.
- **Resultado esperado:** Catálogo dinâmico conectado ao banco e alinhado à regra do Módulo Especial.

---

## Fase 07 — Caminho 1: Jornada Completa do Estudante

### Etapa 07.01 — Onboarding, Menor de Idade e Régua de Acesso

#### TASK-022 — Página `/completar-perfil` (Onboarding Obrigatório, Busca por CEP e Fluxo Menor de Idade)
- **Status:** `IMPLEMENTADA` *(Lint/build aprovados; aguardando `TEST-018`/`TEST-019` em `TASK-017`)*
- **Objetivo:** Coletar todos os dados cadastrais obrigatórios do estudante pós-login e legalizar a contratação/LGPD de menores de 18 anos.
- **Descrição do escopo:** Criar `src/lib/cepLookup.js` (consulta ViaCEP/BrasilAPI com fallback manual), `src/pages/CompleteProfilePage.jsx` e atualizar `ProfilePage.jsx` para exibir dados cadastrais. Incluir máscaras de celular/CEP/CPF, flag `has_whatsapp`, cálculo automático de idade pela `birth_date` e bloco condicional **Autorização de Responsável Legal** (nome, CPF validado, parentesco, WhatsApp do responsável, checkbox do Termo LGPD/Financeiro e gravação em `guardian_consents`).
- **Requisitos relacionados:** `RF-010`, `RF-015`, `RF-016`, `RNF-001`, `RNF-007`, `RNF-008`.
- **Regras de negócio envolvidas:** `BR-014`, `BR-019`, `BR-020`.
- **Dependências:** `TASK-019`, `TASK-020`.
- **Arquivos e módulos envolvidos:** `src/lib/cepLookup.js`, `src/pages/CompleteProfilePage.jsx`, `src/pages/ProfilePage.jsx`, `src/services/profileService.js`.
- **Orientações técnicas:** Validar dígitos verificadores do CPF do responsável; permitir edição manual caso a API de CEP esteja indisponível.
- **Restrições de implementação:** Jamais logar CPF, endereço ou telefone em `console.log`. Verificar Lacuna 2 de `PRODUCT_SPEC.md` sobre acesso provisório do menor antes de ativar bloqueio estrito de verificação.
- **Critérios de aceitação:** Estudante maior conclui onboarding e acessa `/home`; estudante menor só conclui após preencher dados do responsável e aceitar termo; registro salvo em `profiles` e `guardian_consents`.
- **Testes necessários:** `TEST-018`, `TEST-019`.
- **Resultado esperado:** Onboarding completo, ergonômico e juridicamente lastreado.

#### TASK-023 — Régua de Inadimplência (Soft Lock 1–10 dias), `/acesso-bloqueado` e CTA do Módulo Especial
- **Status:** `IMPLEMENTADA` *(Lint/build aprovados; aguardando `TEST-020`/`TEST-021` em `TASK-017`)*
- **Objetivo:** Comunicar amigavelmente pendências dentro da janela de 10 dias, bloquear de forma clara no dia 11+ ou pós-conclusão expirado (`+1 ano`) e oferecer CTA de aquisição do Módulo Especial ao concluinte.
- **Descrição do escopo:** Adicionar banner contextual de Soft Lock no `DashboardLayout.jsx` (dias 1–7 aviso discreto; dias 8–10 contagem regressiva); criar `src/pages/BlockedAccessPage.jsx` com motivo exato do bloqueio e botão WhatsApp da coordenação; adicionar CTA *"DESBLOQUEAR_MÓDULO_EXTRA"* no bloco `Especial` quando `completed_main_bootcamp = true && !has_extra_module`.
- **Requisitos relacionados:** `RF-017`, `RF-018`, `RNF-007`, `RNF-008`.
- **Regras de negócio envolvidas:** `BR-015`, `BR-021`.
- **Dependências:** `TASK-020`, `TASK-021`.
- **Arquivos e módulos envolvidos:** `src/layouts/DashboardLayout.jsx`, `src/pages/BlockedAccessPage.jsx`, `src/components/dashboard/TechCatalog.jsx`, `src/pages/TrackDetailPage.jsx`.
- **Orientações técnicas:** Respeitar `manual_access_override` do Adm Master em todas as checagens.
- **Restrições de implementação:** Não exibir detalhes internos de erro nem permitir fechar o bloqueio do dia 11+ no frontend.
- **Critérios de aceitação:** Banners renderizam apenas na janela correta; bloqueio redireciona para `/acesso-bloqueado`; concluinte vê CTA de desbloqueio do Módulo Especial.
- **Testes necessários:** `TEST-020`, `TEST-021`.
- **Resultado esperado:** Ciclo de vida financeiro e pós-conclusão transparente para o aluno.

### Etapa 07.02 — Leitura de Aulas Padronizadas e Progresso na Nuvem

#### TASK-024 — Página de Leitura da Aula (`/trilha/:slug/aula/:lessonSlug`), Stylesheet `.cw-lesson-prose`, `DOMPurify` e Progresso no Supabase
- **Status:** `IMPLEMENTADA` *(Lint/build aprovados; aguardando `TEST-023`/`TEST-030` em `TASK-017`)*
- **Objetivo:** Permitir que o estudante abra e estude cada aula produzida no Studio com layout padronizado, seguro contra XSS e progresso salvo no banco.
- **Descrição do escopo:** Instalar `dompurify`; criar `src/lib/sanitizeHtml.js` (sanitização + whitelist de domínios de `iframe`); definir `.cw-lesson-prose` em `src/index.css`; criar `src/components/lesson/LessonRenderer.jsx` (suportando títulos, listas, links, botões CTA, imagens, iframes seguros, blocos de código com botão copiar, callouts e renderizador dos blocos interativos/forms); criar `src/pages/LessonPage.jsx` com navegação *Anterior / Próxima aula* e atualizar `src/services/progressService.js` para sincronizar com `public.user_lesson_progress` (mantendo fallback local em `PREVIEW_DEV`).
- **Requisitos relacionados:** `RF-013`, `RF-020`, `RNF-005`, `RNF-007`, `RNF-013`.
- **Regras de negócio envolvidas:** `BR-011`, `BR-017`, `BR-024`, `BR-025`.
- **Dependências:** `TASK-019`, `TASK-021`.
- **Arquivos e módulos envolvidos:** `package.json`, `src/index.css`, `src/lib/sanitizeHtml.js`, `src/components/lesson/LessonRenderer.jsx`, `src/pages/LessonPage.jsx`, `src/services/progressService.js`, `src/App.jsx`.
- **Orientações técnicas:** Garantir `rel="noopener noreferrer"` em links externos e `loading="lazy"` em imagens/iframes.
- **Restrições de implementação:** Jamais usar `dangerouslySetInnerHTML` sem passagem obrigatória por `sanitizeHtml()`.
- **Critérios de aceitação:** Aulas renderizam com estética Vaporwave/OVA uniforme; payloads XSS e iframes não whitelisted são bloqueados; progresso persiste no Supabase.
- **Testes necessários:** `TEST-023`, `TEST-030`.
- **Resultado esperado:** Experiência de estudo rica, padronizada e segura.

---

## Fase 08 — Caminho 2: Painel Executivo e Governança do Adm Master

### Etapa 08.01 — Shell Administrativo e Dashboard BI

#### TASK-025 — `AdminLayout.jsx` (Lazy-Loaded) e Modo *"Ver como Estudante"*
- **Status:** `IMPLEMENTADA` *(Lint/build aprovados com chunk lazy dedicado; aguardando `TEST-016`/`TEST-029` em `TASK-017`)*
- **Objetivo:** Criar o shell administrativo exclusivo do Adm Master carregado via `React.lazy`, com navegação dedicada e botão para alternar instantaneamente para a visão de estudante.
- **Descrição do escopo:** Criar `src/layouts/AdminLayout.jsx` (sidebar administrativa com links: *Visão Executiva* `/admin`, *Alunos & Financeiro* `/admin/alunos`, *Turmas* `/admin/turmas`, *Convites* `/admin/convites`, *Studio VS Code* `/admin/studio` e botão **VER_COMO_ESTUDANTE**); adicionar barra discreta de retorno *"VOLTAR_AO_ADM_MASTER"* quando o Adm Master estiver visualizando `/home` ou `/trilha/*`.
- **Requisitos relacionados:** `RF-021`, `RF-025`, `RNF-004`, `RNF-008`, `RNF-014`.
- **Regras de negócio envolvidas:** `BR-008`, `BR-018`, `BR-023`.
- **Dependências:** `TASK-020`.
- **Arquivos e módulos envolvidos:** `src/layouts/AdminLayout.jsx`, `src/App.jsx`, `src/layouts/DashboardLayout.jsx`.
- **Orientações técnicas:** Carregar `AdminLayout` e todas as páginas `src/pages/admin/*` via `React.lazy` + `<Suspense>`.
- **Restrições de implementação:** Nenhum módulo de `/admin/*` deve ser importado estaticamente no bundle principal.
- **Critérios de aceitação:** Navegação administrativa completa, alternância para visão de estudante funcional e chunk separado verificado no `vite build`.
- **Testes necessários:** `TEST-016`, `TEST-029`.
- **Resultado esperado:** Base modular e performática para toda a área do Adm Master.

#### TASK-026 — Dashboard Executivo & BI do Adm Master (`/admin`)
- **Status:** `IMPLEMENTADA` *(Lint/build aprovados com Recharts em chunk lazy; aguardando `TEST-024` em `TASK-017`)*
- **Objetivo:** Fornecer visão executiva e operacional em tempo real sobre alunos, turmas, rendimentos, descontos, desempenho pedagógico e pendências.
- **Descrição do escopo:** Instalar `recharts`; criar `src/services/adminService.js` (consultas agregadas de BI); criar `src/pages/admin/AdminDashboardPage.jsx` e componentes em `src/components/admin/` exibindo: total de alunos por status, total de turmas, **MRR Previsto vs. MRR Realizado**, faturamento acumulado, alunos **com desconto vs. sem desconto** (e valor total concedido), inadimplência, desempenho por turma e por aluno, **alerta de risco de evasão (> 14 dias inativo)**, **funil de elegibilidade ao Módulo Especial** e **Central de Pendências Acionáveis** (menores pendentes, atraso 1–10 dias, alertas de ganho/perda de indicação, acessos `+1 ano` expirando, projetos sem revisão).
- **Requisitos relacionados:** `RF-019`, `RF-021`, `RNF-008`, `RNF-014`.
- **Regras de negócio envolvidas:** `BR-018`, `BR-022`, `BR-023`.
- **Dependências:** `TASK-019`, `TASK-025`.
- **Arquivos e módulos envolvidos:** `package.json`, `src/services/adminService.js`, `src/pages/admin/AdminDashboardPage.jsx`, `src/components/admin/{KpiCards,RevenueChart,ActionQueue,CohortPerformance}.jsx`.
- **Orientações técnicas:** Permitir filtro global por turma e mês de referência; cada item da Central de Pendências deve navegar diretamente ao registro correspondente em `/admin/alunos`.
- **Restrições de implementação:** Carregar `recharts` exclusivamente dentro do chunk lazy de `/admin`.
- **Critérios de aceitação:** Todos os KPIs e alertas refletem dados reais (ou mock de `PREVIEW_ADM_MASTER` em DEV), layout responsivo e `lint`/`build` limpos.
- **Testes necessários:** `TEST-024`.
- **Resultado esperado:** Cockpit executivo completo do Bootcamp Full Stack.

### Etapa 08.02 — Governança Soberana, Indicações Manuais, Turmas e Convites

#### TASK-027 — Gestão Soberana de Alunos, Financeiro, Indicações Manuais, Responsáveis e Exclusões (`/admin/alunos`)
- **Status:** `IMPLEMENTADA` *(Lint/build aprovados; aguardando `TEST-022`/`TEST-025` em `TASK-017`)*
- **Objetivo:** Permitir ao Adm Master inspecionar e alterar **qualquer estado** de qualquer estudante, gerir mensalidades e descontos manualmente (com alertas de indicações) ou deletar registros com auditoria.
- **Descrição do escopo:** Criar `src/pages/admin/AdminStudentsPage.jsx` e drawer/modal `StudentOverrideDrawer.jsx` com abas:
  1. **Cadastro & Responsável:** edição de qualquer campo de `profiles` + aprovação/rejeição de `guardian_consents` para menores.
  2. **Acesso & Overrides:** troca direta de `access_status`, `manual_access_override`, `completed_main_bootcamp`, `platform_access_until`, `has_extra_module`, `extra_access_until` e `role`.
  3. **Financeiro & Indicações:** registro/baixa de parcelas (`payments`), visualização de quem indicou e dos indicados ativos/evadidos (via `v_referral_eligibility`) com alertas de elegibilidade + formulário **100% manual** para aplicar/alterar/remover `applied_discount_cents` e justificativa.
  4. **Zona de Perigo & Auditoria:** visualização do histórico (`admin_audit_logs`), **Soft Delete** (`deleted_at`) reversível e **Hard Delete** permanente exigindo confirmação digitada (acionando Edge Function `admin-delete-user`).
- **Requisitos relacionados:** `RF-016`, `RF-019`, `RF-022`, `RNF-001`, `RNF-002`, `RNF-015`.
- **Regras de negócio envolvidas:** `BR-020`, `BR-021`, `BR-022`, `BR-023`.
- **Dependências:** `TASK-019`, `TASK-025`, `TASK-026`.
- **Arquivos e módulos envolvidos:** `src/pages/admin/AdminStudentsPage.jsx`, `src/components/admin/{StudentOverrideDrawer,AuditLogList,HardDeleteDialog}.jsx`, `src/services/adminService.js`.
- **Orientações técnicas:** Registrar `before_data`, `after_data` e `reason` em `admin_audit_logs` a cada mutação crítica.
- **Restrições de implementação:** Nunca aplicar/remover desconto sem clique explícito do Adm Master; nunca permitir hard-delete sem confirmação digitada.
- **Critérios de aceitação:** Qualquer estado editável e persistido; alertas de indicação corretos; soft-delete e hard-delete funcionais e auditados.
- **Testes necessários:** `TEST-022`, `TEST-025`.
- **Resultado esperado:** Controle total e seguro do Adm Master sobre toda a base de alunos.

#### TASK-028 — Gestão de Turmas (`/admin/turmas`) e Emissão de Convites em Lote (`/admin/convites`)
- **Status:** `IMPLEMENTADA` *(Lint/build aprovados; aguardando `TEST-026` em `TASK-017`)*
- **Objetivo:** Permitir ao Adm Master criar/editar/arquivar/deletar turmas (`cohorts`) e emitir tokens de convite (`invite_keys`) unitários ou em lote diretamente pela interface.
- **Descrição do escopo:** Criar `src/pages/admin/AdminCohortsPage.jsx` (CRUD completo de turmas com capacidade 20–30, >= 4h/semana, >= 10 meses, mensalidade >= R\$ 170 e toggle `startup_challenge_enabled`) e `src/pages/admin/AdminInvitesPage.jsx` (gerador de 1 a N chaves de 10 chars UPPER vinculadas à turma, validade opcional e indicação, com cópia rápida e revogação/exclusão).
- **Requisitos relacionados:** `RF-023`, `RNF-003`, `RNF-015`.
- **Regras de negócio envolvidas:** `BR-002`, `BR-003`, `BR-004`, `BR-016`, `BR-017`, `BR-023`.
- **Dependências:** `TASK-019`, `TASK-025`.
- **Arquivos e módulos envolvidos:** `src/pages/admin/{AdminCohortsPage,AdminInvitesPage}.jsx`, `src/services/adminService.js`, `src/services/inviteService.js`.
- **Orientações técnicas:** Usar geração criptograficamente segura (`crypto.getRandomValues`) para tokens de 10 caracteres alfanuméricos maiúsculos.
- **Restrições de implementação:** Registrar criação/revogação/exclusão de turmas e convites na auditoria quando aplicável.
- **Critérios de aceitação:** CRUD completo de turmas e emissão/revogação/cópia de convites funcionando ponta a ponta.
- **Testes necessários:** `TEST-026`.
- **Resultado esperado:** Operação de abertura de turmas e convites 100% self-service pelo painel.

---

## Fase 09 — Studio de Conteúdo estilo VS Code (`/admin/studio`)

### Etapa 09.01 — IDE 3 Painéis e Explorer Hierárquico

#### TASK-029 — Shell estilo VS Code (Lazy-Loaded) e Explorer CRUD (`Bloco → Tecnologia → Módulo → Aula`)
- **Status:** `IMPLEMENTADA` *(Lint/build aprovados em chunk lazy exclusivo; aguardando `TEST-027` em `TASK-017`)*
- **Objetivo:** Construir a estrutura visual e funcional da IDE de autoria em 3 painéis (Explorer, Editor, Preview) permitindo manipular toda a árvore curricular sincronizada com o banco.
- **Descrição do escopo:** Criar `src/services/studioService.js`, `src/pages/admin/AdminStudioPage.jsx` (lazy-loaded) e `src/components/studio/StudioExplorer.jsx` com Activity Bar, árvore colapsável `Bloco → Tecnologia → Módulo → Aula`, ações rápidas (`+ Nova Tecnologia`, `+ Novo Módulo`, `+ Nova Aula`, upload/seleção de ícone SVG, reordenação, duplicação, toggle `draft`/`published` e exclusão com confirmação).
- **Requisitos relacionados:** `RF-024`, `RNF-008`, `RNF-014`, `RNF-015`.
- **Regras de negócio envolvidas:** `BR-023`, `BR-024`.
- **Dependências:** `TASK-019`, `TASK-025`.
- **Arquivos e módulos envolvidos:** `src/services/studioService.js`, `src/pages/admin/AdminStudioPage.jsx`, `src/components/studio/StudioExplorer.jsx`.
- **Orientações técnicas:** Manter estética VS Code dark integrada à identidade OVA/Vaporwave (abas de arquivos abertos no topo, indicador de alterações não salvas `●` e atalho `Ctrl+S`).
- **Restrições de implementação:** Carregar integralmente em chunk lazy exclusivo de `/admin/studio`.
- **Critérios de aceitação:** CRUD completo e reordenação de tecnologias, módulos e aulas persistidos no Supabase.
- **Testes necessários:** `TEST-027`.
- **Resultado esperado:** Explorer curricular completo e fluido estilo VS Code.

### Etapa 09.02 — Editor Intuitivo, Presets Interativos e Live Preview

#### TASK-030 — Editor Rich-Text Intuitivo (Tiptap) com Presets de Marcação, Mídia Storage e Whitelist de Iframes
- **Status:** `IMPLEMENTADA` *(Lint/build aprovados com todos os presets + Storage + whitelist iframes; aguardando `TEST-027`/`TEST-028` em `TASK-017`)*
- **Objetivo:** Permitir que um usuário comum digite, cole e componha aulas ricas visualmente enquanto o sistema gera HTML semântico padronizado e seguro por baixo dos panos.
- **Descrição do escopo:** Instalar dependências Tiptap + `lowlight`; criar `src/components/studio/RichLessonEditor.jsx` e `StudioToolbar.jsx` com botões intuitivos para: **Título (H1/H2)**, **Subtítulo (H3)**, **Parágrafo**, **Negrito**, **Sublinhado**, **Listas (ordenada, marcadores, checklist)**, **Links**, **Botões CTA estilizados**, **Imagens** (upload direto para bucket `lesson-media` no Supabase Storage ou URL), **Vídeos / Iframes** (modal guiado que aceita URL YouTube/Vimeo/Loom/CodePen/StackBlitz e valida contra whitelist), **Blocos de Código com syntax highlight** e **Callouts** (*Dica*, *Atenção*, *Desafio*).
- **Requisitos relacionados:** `RF-024`, `RNF-007`, `RNF-013`, `RNF-014`.
- **Regras de negócio envolvidas:** `BR-025`.
- **Dependências:** `TASK-024`, `TASK-029`.
- **Arquivos e módulos envolvidos:** `package.json`, `src/components/studio/{RichLessonEditor,StudioToolbar,MediaInsertModal,IframeInsertModal}.jsx`, `src/services/studioService.js`.
- **Orientações técnicas:** Salvar tanto `content_json` (Tiptap JSON) quanto `content_html` sanitizado (`sanitizeHtml`) para preservar editabilidade futura e renderização rápida.
- **Restrições de implementação:** Bloquear domínios de `iframe` fora da whitelist configurada; limpar HTML sujo colado de Word/Google Docs para preservar a padronização `.cw-lesson-prose`.
- **Critérios de aceitação:** Todos os presets solicitados funcionam via toolbar intuitiva, imagens sobem ao Storage e iframes são validados com segurança.
- **Testes necessários:** `TEST-027`, `TEST-028`.
- **Resultado esperado:** Experiência de edição simples como editor visual moderno, com saída HTML/CSS 100% padronizada.

#### TASK-031 — Presets de Forms e Blocos Interativos Padronizados nas Aulas
- **Status:** `IMPLEMENTADA` *(Lint/build aprovados com Quiz, Checklist e Entrega de Projeto integrados ao LessonRenderer; aguardando `TEST-023`/`TEST-028` em `TASK-017`)*
- **Objetivo:** Transformar o preset de `forms` do Studio em blocos interativos funcionais conectados ao banco de dados (em vez de `<form>` HTML estático sem destino).
- **Descrição do escopo:** Criar extensão customizada no editor Tiptap + renderizador em `src/components/lesson/InteractiveFormBlock.jsx` oferecendo 3 presets configuráveis: (1) **Quiz de fixação** (múltipla escolha com correção imediata), (2) **Checklist prático de etapa** e (3) **Formulário de Entrega de Projeto** (URL do repositório GitHub + URL de deploy salvos em `project_submissions`); respostas de quiz/checklist salvas em `lesson_form_responses`.
- **Requisitos relacionados:** `RF-020`, `RF-024`, `RNF-013`.
- **Regras de negócio envolvidas:** `BR-017`, `BR-025`.
- **Dependências:** `TASK-024`, `TASK-030`.
- **Arquivos e módulos envolvidos:** `src/components/studio/FormBlockModal.jsx`, `src/components/lesson/InteractiveFormBlock.jsx`, `src/services/{progressService,studioService}.js`.
- **Orientações técnicas:** Serializar configuração do bloco interativo de forma estruturada no `content_json` e via marcador semântico seguro (`data-cw-form-block`) no HTML.
- **Restrições de implementação:** Não permitir inserção de `<script>` ou `action` externo arbitrário em forms.
- **Critérios de aceitação:** Adm Master insere qualquer um dos 3 presets de form pela toolbar; estudante interage e respostas/entregas persistem no Supabase.
- **Testes necessários:** `TEST-023`, `TEST-028`.
- **Resultado esperado:** Formulários padronizados realmente úteis para fixação e entrega de projetos.

#### TASK-032 — Painel Live Preview (Desktop/Mobile), Inspeção HTML e Publicação Atômica
- **Status:** `IMPLEMENTADA` *(Lint/build aprovados com prévia PC/Celular/HTML e atalho Ctrl+S; aguardando `TEST-027`/`TEST-028` em `TASK-017`)*
- **Objetivo:** Completar o 3º painel do Studio VS Code exibindo em tempo real exatamente o material que o estudante verá, com inspeção opcional de HTML e fluxo seguro de rascunho vs. publicação.
- **Descrição do escopo:** Criar `src/components/studio/LessonLivePreview.jsx` reutilizando `LessonRenderer` (`.cw-lesson-prose`), alternância de viewport `Desktop / Mobile`, aba opcional `HTML Compilado` (somente leitura para conferência técnica), indicador de autosave/dirty state e botões `SALVAR_RASCUNHO` e `PUBLICAR_AULA`.
- **Requisitos relacionados:** `RF-024`, `RNF-008`, `RNF-013`.
- **Regras de negócio envolvidas:** `BR-024`, `BR-025`.
- **Dependências:** `TASK-030`, `TASK-031`.
- **Arquivos e módulos envolvidos:** `src/components/studio/LessonLivePreview.jsx`, `src/pages/admin/AdminStudioPage.jsx`.
- **Orientações técnicas:** Garantir paridade 100% entre o Preview e `/trilha/:slug/aula/:lessonSlug` usando o mesmo componente `LessonRenderer`.
- **Restrições de implementação:** Alterações em rascunho não podem sobrescrever conteúdo publicado até ação explícita de publicação (ou fluxo claro de `draft`/`published`).
- **Critérios de aceitação:** Preview atualiza em tempo real em Desktop/Mobile; publicar sincroniza instantaneamente na visão do estudante.
- **Testes necessários:** `TEST-027`, `TEST-028`.
- **Resultado esperado:** Studio VS Code completo pronto para produção editorial contínua.

---

## Fase 05 — Qualidade, Testes Automatizados e Preparação para Deploy Final

### Etapa 05.01 — Suíte Automatizada (`TEST-001`..`TEST-030`) e Auditoria Final

#### TASK-017 — Configuração de Vitest + React Testing Library (`TEST-001` a `TEST-030`)
- **Status:** `CONCLUÍDA` *(3 arquivos de teste, 31 testes aprovados 100% offline em `npm run test:run`)*
- **Objetivo:** Cobertura automatizada offline para ambos os caminhos (`Estudante` e `Adm Master`), guards, onboarding de menor, régua de inadimplência, sanitização XSS/iframe e Studio.
- **Descrição do escopo:** Instalar `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event` e `jsdom`; adicionar scripts `test` e `test:run`; implementar testes unitários e de integração com mocks determinísticos de `src/services/*`.
- **Requisitos relacionados:** `RNF-010`, `RNF-011`, `RNF-013`, `RNF-015`.
- **Regras de negócio envolvidas:** Todas (`BR-001` a `BR-025`).
- **Dependências:** Tarefas das Fases 02 a 09 implementadas (pode ser iniciada incrementalmente já na Fase 06).
- **Arquivos e módulos envolvidos:** `package.json`, `vite.config.js`, `src/test/setup.js`, `src/**/*.test.jsx`.
- **Critérios de aceitação:** `npm run test:run` executa offline e aprova 100% da suíte (`TEST-001` a `TEST-030`).
- **Testes necessários:** `TEST-001` a `TEST-030`.
- **Resultado esperado:** Rede de segurança automatizada cobrindo regras críticas financeiras, legais e de segurança.

#### TASK-018 — Auditoria Final de Performance/Code-Splitting, Acessibilidade, `npm audit`, `README.md` e Deploy
- **Status:** `CONCLUÍDA` *(Chunk base `119 kB` / `39 kB` gzip, `0` vulnerabilidades no `npm audit`, segurança estática limpa, `README.md` v2.0, `public/_redirects` e `.github/workflows/supabase-keepalive.yml`)*
- **Objetivo:** Validar chunks lazy (`< 500 kB` no chunk inicial do estudante), revisar acessibilidade/LGPD, resolver vulnerabilidades transitivas, substituir o `README.md` template e validar `vite preview` com Supabase real.
- **Descrição do escopo:** Auditar output de chunks do Vite 8, revisar `npm audit`, validar E2E com Supabase real (migrations `001`..`003` + Edge Function `admin-delete-user` + bucket `lesson-media`), atualizar `README.md` e configurar rewrites SPA de produção.
- **Requisitos relacionados:** `RNF-005`, `RNF-007`, `RNF-008`, `RNF-009`, `RNF-010`, `RNF-014`.
- **Regras de negócio envolvidas:** `BR-011`, `BR-018`.
- **Dependências:** `TASK-017` e conclusão das Fases 06 a 09.
- **Arquivos e módulos envolvidos:** `README.md`, `vite.config.js`, configuração de deploy SPA.
- **Critérios de aceitação:** `lint`, `test:run`, `build` (chunks segregados) e validação E2E em `vite preview` 100% aprovados.
- **Testes necessários:** `TEST-015`, `TEST-030` + checklist E2E.
- **Resultado esperado:** Plataforma v2.0 pronta para publicação em produção.
