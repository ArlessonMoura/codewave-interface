# IMPLEMENTATION_PLAN.md — Plano de Implementação

**Projeto:** CodeWave Interface (`Trilha Neon` v1.0)  
**Versão:** 1.2 (Requalificado para arquitetura `AuthLayout` + `shadcn dashboard-01` + domínio Bootcamp Full Stack)  
**Última atualização:** 2026-12-28  
**Referências:** [PRODUCT_SPEC.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/PRODUCT_SPEC.md) | [REQUIREMENTS.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/REQUIREMENTS.md) | [ARCHITECTURE.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/ARCHITECTURE.md)

---

## Visão Geral das Fases

| Fase | Objetivo Macro | Etapas | Tarefas |
| --- | --- | --- | --- |
| **Fase 01 — Fundação, Dependências e Saneamento** | Atualizar todas as dependências estáveis, configurar fontes Vaporwave e sanear pastas/assets. | 01.01, 01.02 | TASK-001 a TASK-003 |
| **Fase 02 — Layouts Base (`AuthLayout` + `DashboardLayout` `dashboard-01`)** | Reconstruir a arquitetura de telas com separação de layouts, sidebar `inset`, cabeçalho e roteamento protegido. | 02.01 | TASK-004 a TASK-006 |
| **Fase 03 — Autenticação, Convites e Perfil (Supabase)** | Configurar Supabase/RLS/RPC, `sonner` e implementar todas as páginas de acesso e edição de perfil. | 03.01, 03.02 | TASK-007 a TASK-013 |
| **Fase 04 — Dashboard da Trilha Neon (`Home` e `NotFound`)** | Construir o container `TechCatalog` filtrável por categoria e página 404 estilizada; planejar detalhamento de trilhas. | 04.01 | TASK-014 a TASK-016 |
| **Fase 05 — Qualidade, Testes Automatizados e Preparação para Deploy** | Configurar Vitest + React Testing Library, auditar acessibilidade e atualizar `README.md`. | 05.01 | TASK-017 a TASK-018 |

---

## Fase 01 — Fundação, Dependências e Saneamento

### Etapa 01.01 — Setup, Atualização de Dependências e Tipografia

#### TASK-001 — Setup inicial Vite + React + Tailwind v4 + shadcn/ui + Tema Vaporwave
- **Status:** `CONCLUÍDA`
- **Objetivo:** Estabelecer fundação técnica e tokens Vaporwave.
- **Descrição do escopo:** Configuração inicial do repositório, Tailwind v4, shadcn/ui e tokens CSS Vaporwave.
- **Requisitos relacionados:** `RF-001`, `RNF-010`
- **Regras de negócio envolvidas:** `BR-011`
- **Dependências:** Nenhuma.
- **Arquivos e módulos envolvidos:** `package.json`, `vite.config.js`, `eslint.config.js`, `jsconfig.json`, `components.json`, `index.html`, `src/index.css`.
- **Orientações técnicas:** Preservar tokens CSS `[data-theme='vaporwave']`.
- **Restrições de implementação:** Tema fixo Vaporwave.
- **Critérios de aceitação:** Projeto configurado e estruturado.
- **Testes necessários:** Validados em `TASK-002`.
- **Resultado esperado:** Fundação operacional.

#### TASK-002 — Atualização total de dependências estáveis, fontes `@fontsource` e `lang="pt-BR"`
- **Status:** `CONCLUÍDA`
- **Objetivo:** Atualizar todas as dependências do projeto às versões estáveis mais recentes, adicionar primitivos shadcn do `dashboard-01`, carregar fontes Vaporwave localmente e garantir `npm run lint` e `npm run build` limpos.
- **Descrição do escopo:** Atualizar todos os pacotes em `package.json`; instalar `@supabase/supabase-js`, `sonner`, `@fontsource/vt323`, `@fontsource/monoton`, `@fontsource/press-start-2p` e primitivos shadcn (`avatar`, `badge`, `breadcrumb`, `dropdown-menu`, `table`); ajustar `index.html` (`lang="pt-BR"` e título) e `src/index.css`.
- **Requisitos relacionados:** `RF-001`, `RNF-006`, `RNF-009`, `RNF-010`
- **Regras de negócio envolvidas:** `BR-011`
- **Dependências:** `TASK-001`.
- **Arquivos e módulos envolvidos:** `package.json`, `package-lock.json`, `index.html`, `src/index.css`, `src/components/ui/*`.
- **Orientações técnicas:** Verificar `npm outdated` vazio e compatibilidade entre Vite 8, React 19, ESLint 10 e React Compiler.
- **Restrições de implementação:** Manter apenas pacotes estáveis (sem alpha/beta).
- **Critérios de aceitação:** `npm outdated` sem pendências; `npm run lint` e `npm run build` com exit code `0`.
- **Testes necessários:** `TEST-001`, `TEST-015`.
- **Resultado esperado:** Ambiente 100% atualizado e compilando sem erros.

### Etapa 01.02 — Saneamento de Pastas e Assets

#### TASK-003 — Remoção de arquitetura abandonada e padronização de assets (`public/img/`)
- **Status:** `CONCLUÍDA`
- **Objetivo:** Remover arquivos obsoletos/over-engineered e corrigir case-sensitivity de imagens.
- **Descrição do escopo:** Remover `RootLayout.jsx`, `useAppTransition.jsx`, `useSupabase.jsx`, `useAxios.jsx`, `src/components/context/*` e formulários antigos substituídos pelas páginas limpas; renomear `public/img/Electronjs.png` para `public/img/electronjs.png`; criar catálogo estruturado `src/data/technologies.js`.
- **Requisitos relacionados:** `RF-011`, `RNF-005`, `RNF-010`
- **Regras de negócio envolvidas:** `BR-010`
- **Dependências:** `TASK-002`.
- **Arquivos e módulos envolvidos:** `public/img/electronjs.png`, `src/data/technologies.js`, remoção de `src/components/hooks/`, `src/components/context/` e `src/pages/RootLayout.jsx`.
- **Orientações técnicas:** Manter apenas `src/hooks/use-mobile.js` para hooks globais e `src/context/AuthContext.jsx` para estado de autenticação.
- **Restrições de implementação:** Não apagar arquivos de mídia em `public/img/` ou `src/assets/img/`.
- **Critérios de aceitação:** Zero arquivos mortos/vazios; todos os arquivos em `public/img/` em lowercase.
- **Testes necessários:** `TEST-011`, `TEST-015`.
- **Resultado esperado:** Repositório limpo e coerente com `ARCHITECTURE.md`.

---

## Fase 02 — Layouts Base (`AuthLayout` + `DashboardLayout` `dashboard-01`)

### Etapa 02.01 — Construção dos Layouts e Roteamento Protegido

#### TASK-004 — Implementação de `AuthLayout.jsx` (Fluxo Público Vaporwave)
- **Status:** `IMPLEMENTADA` *(Lint/build aprovados; aguardando `TEST-001` em `TASK-017`)*
- **Objetivo:** Criar layout público limpo com vídeo ambiente Vaporwave e área central para as rotas de acesso.
- **Descrição do escopo:** Criar `src/layouts/AuthLayout.jsx` com `background.mp4` (`autoPlay`, `loop`, `muted`, `playsInline`, `pointer-events-none`), overlay escuro para contraste, marca `TRILHA NEON v1.0`, aviso condicional se Supabase não estiver configurado e `<Outlet />`.
- **Requisitos relacionados:** `RF-001`, `RNF-007`, `RNF-008`, `RNF-012`
- **Regras de negócio envolvidas:** `BR-008`, `BR-011`
- **Dependências:** `TASK-002`.
- **Arquivos e módulos envolvidos:** `src/layouts/AuthLayout.jsx`, `src/assets/img/background.mp4`.
- **Orientações técnicas:** Garantir legibilidade em mobile e desktop sem overflow.
- **Restrições de implementação:** Não renderizar sidebar do dashboard em rotas públicas.
- **Critérios de aceitação:** Todas as rotas públicas renderizam centralizadas sobre o fundo Vaporwave com bom contraste.
- **Testes necessários:** `TEST-001`.
- **Resultado esperado:** Porta de entrada visual limpa e acessível.

#### TASK-005 — Implementação de `DashboardLayout.jsx` (Réplica fiel `shadcn dashboard-01`)
- **Status:** `IMPLEMENTADA` *(Lint/build aprovados; aguardando `TEST-002`/`TEST-009` em `TASK-017`)*
- **Objetivo:** Implementar o shell autenticado replicando exatamente a anatomia do bloco `dashboard-01` (`SidebarProvider` + `AppSidebar variant="inset"` + `SidebarInset` + `SiteHeader`).
- **Descrição do escopo:** Criar `src/layouts/DashboardLayout.jsx` e os módulos `src/components/dashboard/AppSidebar.jsx`, `NavMain.jsx`, `NavUser.jsx` e `SiteHeader.jsx` utilizando os primitivos shadcn (`sidebar`, `avatar`, `dropdown-menu`, `breadcrumb`, `separator`, `badge`).
- **Requisitos relacionados:** `RF-002`, `RF-009`, `RNF-006`, `RNF-007`, `RNF-008`
- **Regras de negócio envolvidas:** `BR-001`, `BR-008`, `BR-011`
- **Dependências:** `TASK-002`.
- **Arquivos e módulos envolvidos:** `src/layouts/DashboardLayout.jsx`, `src/components/dashboard/{AppSidebar,NavMain,NavUser,SiteHeader}.jsx`.
- **Orientações técnicas:** Configurar `SidebarProvider` com `--sidebar-width: 16rem` e `--header-height: 3.5rem`, `AppSidebar` com `variant="inset"` e `collapsible="icon"`, e `SiteHeader` com `SidebarTrigger` + breadcrumb dinâmico.
- **Restrições de implementação:** Não usar `setTimeout` manual para transição; delegar animações ao componente `Sidebar` do shadcn.
- **Critérios de aceitação:** Layout visualmente fiel ao `dashboard-01` no tema Vaporwave, responsivo em mobile (`Sheet`) e desktop (`icon`), com `Ctrl+B` funcional.
- **Testes necessários:** `TEST-002`, `TEST-009`.
- **Resultado esperado:** Shell de dashboard limpo, escalável e pronto para novas rotas.

#### TASK-006 — Roteamento completo com `ProtectedRoute` e `PublicOnlyRoute`
- **Status:** `IMPLEMENTADA` *(Lint/build aprovados; aguardando `TEST-003` em `TASK-017`)*
- **Objetivo:** Substituir a antiga máquina de estados da sidebar por rotas declarativas reais protegidas por guards de sessão.
- **Descrição do escopo:** Criar `src/components/ProtectedRoute.jsx` e `src/components/PublicOnlyRoute.jsx`; configurar `src/App.jsx` mapeando `/`, `/login`, `/convite`, `/cadastro`, `/recuperar-chave`, `/home`, `/perfil` e `*`.
- **Requisitos relacionados:** `RF-003`, `RNF-004`
- **Regras de negócio envolvidas:** `BR-001`, `BR-002`, `BR-008`, `BR-009`
- **Dependências:** `TASK-004`, `TASK-005`, `TASK-011`.
- **Arquivos e módulos envolvidos:** `src/App.jsx`, `src/components/ProtectedRoute.jsx`, `src/components/PublicOnlyRoute.jsx`.
- **Orientações técnicas:** Exibir estado de carregamento discreto enquanto `AuthContext` resolve `getSession()`.
- **Restrições de implementação:** Nunca expor conteúdo de `/home` ou `/perfil` antes da confirmação de autenticação.
- **Critérios de aceitação:** Redirecionamentos automáticos corretos para todos os estados de sessão.
- **Testes necessários:** `TEST-003`.
- **Resultado esperado:** Navegação previsível com suporte nativo a histórico e URLs.

---

## Fase 03 — Autenticação, Convites e Perfil (Supabase)

### Etapa 03.01 — Infraestrutura Supabase, RLS/RPC e Toasts

#### TASK-007 — Cliente Supabase (`src/lib/supabase.js`), `.env.example`, serviços e `<Toaster />`
- **Status:** `CONCLUÍDA`
- **Objetivo:** Centralizar a integração Supabase fora dos componentes de UI e montar notificações globais `sonner`.
- **Descrição do escopo:** Criar `.env.example`, `src/lib/supabase.js`, `src/services/authService.js`, `src/services/inviteService.js` e montar `<Toaster />` em `src/main.jsx`.
- **Requisitos relacionados:** `RF-004`, `RF-006`, `RF-014`, `RNF-001`, `RNF-002`, `RNF-012`
- **Regras de negócio envolvidas:** `BR-012`
- **Dependências:** `TASK-002`.
- **Arquivos e módulos envolvidos:** `.env.example`, `src/lib/supabase.js`, `src/services/authService.js`, `src/services/inviteService.js`, `src/main.jsx`.
- **Orientações técnicas:** Degradar graciosamente quando `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` não estiverem configuradas.
- **Restrições de implementação:** Nunca armazenar chaves reais ou `service_role`.
- **Critérios de aceitação:** Serviços compilam sem erro, `.env.example` documentado e `Toaster` operacional.
- **Testes necessários:** `TEST-014`, `TEST-015`.
- **Resultado esperado:** Camada de infraestrutura segura e desacoplada.

#### TASK-008 — Migrations SQL, políticas RLS e RPCs (`001_invite_keys.sql` e `002_bootcamp_core.sql`)
- **Status:** `EM ANDAMENTO` *(Scripts SQL versionados no repositório; aplicação no projeto Supabase remoto pendente de execução)*
- **Objetivo:** Versionar schema seguro para `public.invite_keys` (RLS + RPCs atômicas) e o domínio core do Bootcamp Full Stack (`profiles`, `cohorts`, `enrollments`, `user_topic_progress`, `project_submissions`).
- **Descrição do escopo:** Criar `supabase/migrations/001_invite_keys.sql` e `supabase/migrations/002_bootcamp_core.sql` com tabelas, índices, coluna calculada de desconto por indicações, controle de acesso ao Módulo Especial e políticas RLS.
- **Requisitos relacionados:** `RF-004`, `RF-005`, `RF-013`, `RNF-003`, `RNF-004`
- **Regras de negócio envolvidas:** `BR-002`, `BR-003`, `BR-004`, `BR-014`, `BR-015`, `BR-016`, `BR-017`
- **Dependências:** `TASK-007`.
- **Arquivos e módulos envolvidos:** `supabase/migrations/001_invite_keys.sql`, `supabase/migrations/002_bootcamp_core.sql`.
- **Orientações técnicas:** Usar `UPDATE ... WHERE key = upper(trim(p_key)) AND is_used = false` verificando `FOUND` para atomicidade.
- **Restrições de implementação:** Nenhuma política `SELECT` aberta para `anon`.
- **Critérios de aceitação:** Script SQL idempotente criado; após execução no Supabase remoto, validar bloqueio RLS e uso único.
- **Testes necessários:** `TEST-004`, `TEST-005`.
- **Resultado esperado:** Segurança de convites garantida no banco de dados.

### Etapa 03.02 — Páginas de Autenticação, Convite e Perfil

#### TASK-009 — Página de validação de token de convite (`InvitePage.jsx`)
- **Status:** `IMPLEMENTADA` *(Lint/build aprovados; aguardando Supabase remoto e `TEST-004`)*
- **Objetivo:** Implementar `/convite` integrada a `inviteService.validateInviteKey`.
- **Descrição do escopo:** Criar `src/pages/InvitePage.jsx` com formulário acessível (`id`/`htmlFor`), normalização `UPPERCASE` de 10 chars, estado `loading`, toasts `sonner`, armazenamento do token validado no `AuthContext` e navegação para `/cadastro`.
- **Requisitos relacionados:** `RF-004`, `RF-014`, `RNF-007`, `RNF-012`
- **Regras de negócio envolvidas:** `BR-002`, `BR-004`, `BR-012`
- **Dependências:** `TASK-004`, `TASK-007`.
- **Arquivos e módulos envolvidos:** `src/pages/InvitePage.jsx`, `src/services/inviteService.js`, `src/context/AuthContext.jsx`.
- **Orientações técnicas:** Garantir submissão tanto por clique quanto por `Enter`.
- **Restrições de implementação:** Sem chamadas diretas ao Supabase no componente.
- **Critérios de aceitação:** Formulário acessível, loading funcional e redirecionamento seguro para `/cadastro`.
- **Testes necessários:** `TEST-004`.
- **Resultado esperado:** Validação de convite pronta para uso real.

#### TASK-010 — Página de criação de perfil (`RegisterPage.jsx`)
- **Status:** `IMPLEMENTADA` *(Lint/build aprovados; aguardando Supabase remoto e `TEST-005`)*
- **Objetivo:** Implementar `/cadastro` exigindo token validado em memória, criando conta via `authService.signUp` e consumindo o convite via `inviteService.consumeInviteKey`.
- **Descrição do escopo:** Criar `src/pages/RegisterPage.jsx` com guarda contra acesso sem `validatedInviteKey`, validação de confirmação de senha via toast/inline (sem `alert()`), remoção total de `console.log` de credenciais e tratamento dos fluxos com/sem confirmação de e-mail.
- **Requisitos relacionados:** `RF-005`, `RF-014`, `RNF-001`, `RNF-003`, `RNF-007`, `RNF-012`
- **Regras de negócio envolvidas:** `BR-002`, `BR-003`, `BR-005`, `BR-006`, `BR-007`, `BR-012`
- **Dependências:** `TASK-004`, `TASK-007`, `TASK-009`.
- **Arquivos e módulos envolvidos:** `src/pages/RegisterPage.jsx`, `src/services/authService.js`, `src/services/inviteService.js`.
- **Orientações técnicas:** Limpar `validatedInviteKey` imediatamente após consumo bem-sucedido.
- **Restrições de implementação:** Proibido `alert()` e `console.log` de senhas.
- **Critérios de aceitação:** Submissão funcional, validação de senhas divergentes e guarda de convite ativa.
- **Testes necessários:** `TEST-005`, `TEST-015`.
- **Resultado esperado:** Registro completo, seguro e rastreável.

#### TASK-011 — `AuthContext.jsx` e `LoginPage.jsx` (Sessão Real e Logout)
- **Status:** `IMPLEMENTADA` *(Lint/build aprovados; aguardando Supabase remoto e `TEST-006`/`TEST-007`)*
- **Objetivo:** Substituir estado mockado por `AuthContext` sincronizado ao Supabase Auth e implementar `/login`.
- **Descrição do escopo:** Criar `src/context/AuthContext.jsx` (com `session`, `user`, `isAuthenticated`, `loading`, `isSupabaseConfigured`, `validatedInviteKey`, `signOut`) e `src/pages/LoginPage.jsx` conectada a `authService.signIn`, links para `/convite` e `/recuperar-chave`.
- **Requisitos relacionados:** `RF-006`, `RF-007`, `RF-014`, `RNF-001`, `RNF-004`, `RNF-012`
- **Regras de negócio envolvidas:** `BR-001`, `BR-005`, `BR-006`, `BR-009`, `BR-012`
- **Dependências:** `TASK-004`, `TASK-007`.
- **Arquivos e módulos envolvidos:** `src/context/AuthContext.jsx`, `src/pages/LoginPage.jsx`, `src/services/authService.js`.
- **Orientações técnicas:** Assinar `onAuthStateChange` com cleanup no `useEffect`.
- **Restrições de implementação:** Nunca inicializar `isAuthenticated` como `true`.
- **Critérios de aceitação:** Login real integrado, zero logs de credenciais e logout funcional.
- **Testes necessários:** `TEST-006`, `TEST-007`, `TEST-015`.
- **Resultado esperado:** Gestão de sessão confiável em toda a aplicação.

#### TASK-012 — Página de recuperação de chave (`ForgotPasswordPage.jsx`)
- **Status:** `IMPLEMENTADA` *(Lint/build aprovados; aguardando Supabase remoto e `TEST-008`)*
- **Objetivo:** Implementar `/recuperar-chave` conectada a `authService.resetPassword`.
- **Descrição do escopo:** Criar `src/pages/ForgotPasswordPage.jsx` no padrão Vaporwave com e-mail normalizado, loading e mensagem neutra de envio.
- **Requisitos relacionados:** `RF-008`, `RF-014`, `RNF-001`, `RNF-012`
- **Regras de negócio envolvidas:** `BR-005`, `BR-012`, `BR-013`
- **Dependências:** `TASK-004`, `TASK-007`, `TASK-011`.
- **Arquivos e módulos envolvidos:** `src/pages/ForgotPasswordPage.jsx`, `src/services/authService.js`.
- **Orientações técnicas:** Usar `window.location.origin + '/login'` (ou rota de callback) como `redirectTo`.
- **Restrições de implementação:** Não expor se o e-mail existe na base.
- **Critérios de aceitação:** Link do login abre `/recuperar-chave` e submissão funciona com feedback claro.
- **Testes necessários:** `TEST-008`.
- **Resultado esperado:** Fluxo de recuperação de senha operacional.

#### TASK-013 — Página de edição de perfil (`ProfilePage.jsx`) e `NavUser.jsx`
- **Status:** `IMPLEMENTADA` *(Lint/build aprovados; aguardando Supabase remoto e `TEST-009`/`TEST-010`)*
- **Objetivo:** Permitir gestão do próprio perfil no `/perfil` a partir do menu `NavUser` da sidebar.
- **Descrição do escopo:** Criar `src/pages/ProfilePage.jsx` pré-preenchida com o e-mail do usuário autenticado, permitindo atualizar e-mail e/ou nova chave de acesso via `authService.updateProfile`, com feedback via `sonner`.
- **Requisitos relacionados:** `RF-009`, `RF-010`, `RF-014`, `RNF-001`, `RNF-004`, `RNF-007`, `RNF-012`
- **Regras de negócio envolvidas:** `BR-005`, `BR-006`, `BR-012`, `BR-014`
- **Dependências:** `TASK-005`, `TASK-011`.
- **Arquivos e módulos envolvidos:** `src/pages/ProfilePage.jsx`, `src/components/dashboard/NavUser.jsx`, `src/services/authService.js`.
- **Orientações técnicas:** Validar que ao menos um campo foi alterado antes de enviar requisição.
- **Restrições de implementação:** Nunca logar credenciais; operar apenas sobre o usuário autenticado.
- **Critérios de aceitação:** Atualização de e-mail e/ou senha funcional com feedback claro.
- **Testes necessários:** `TEST-009`, `TEST-010`, `TEST-015`.
- **Resultado esperado:** Perfil autenticado funcional e integrado ao `dashboard-01`.

---

## Fase 04 — Dashboard da Trilha Neon (`Home` e `NotFound`)

### Etapa 04.01 — Composição `dashboard-01` na `HomePage` e Página `404`

#### TASK-014 — `HomePage.jsx` (`TechCatalog`)
- **Status:** `IMPLEMENTADA` *(Lint/build aprovados; aguardando `TEST-011`)*
- **Objetivo:** Exibir na página inicial apenas o container `CATÁLOGO_TRILHA_NEON` com as 11 tecnologias filtráveis pelas categorias da sidebar.
- **Descrição do escopo:** Manter `TechCatalog.jsx` (grade visual com `/img/*.png`, `key` e `alt`) em `src/pages/HomePage.jsx` sincronizado com query param `?categoria=` acionado pela `AppSidebar`, removendo containers redundantes (`SectionCards` e `TechTable`).
- **Requisitos relacionados:** `RF-011`, `RNF-005`, `RNF-007`, `RNF-008`
- **Regras de negócio envolvidas:** `BR-001`, `BR-010`
- **Dependências:** `TASK-003`, `TASK-005`.
- **Arquivos e módulos envolvidos:** `src/pages/HomePage.jsx`, `src/components/dashboard/TechCatalog.jsx`, `src/data/technologies.js`.
- **Orientações técnicas:** Manter todas as imagens com `loading="lazy"` e caminho `/img/<slug>.png`.
- **Restrições de implementação:** Manter apenas as 11 tecnologias confirmadas até decisão da lacuna 2 em `PRODUCT_SPEC.md`.
- **Critérios de aceitação:** 11 imagens carregando sem 404, filtro por categoria funcionando, layout limpo e responsivo.
- **Testes necessários:** `TEST-011`.
- **Resultado esperado:** Dashboard inicial enxuto e focado no catálogo da Trilha Neon.

#### TASK-015 — Página `NotFoundPage.jsx` (404 Vaporwave)
- **Status:** `IMPLEMENTADA` *(Lint/build aprovados; aguardando `TEST-012`)*
- **Objetivo:** Substituir o placeholder 404 por uma página estilizada com retorno seguro.
- **Descrição do escopo:** Criar `src/pages/NotFoundPage.jsx` no tema Vaporwave com botão levando a `/home` (se autenticado) ou `/login` (se visitante).
- **Requisitos relacionados:** `RF-012`, `RNF-007`, `RNF-008`
- **Regras de negócio envolvidas:** `BR-009`, `BR-011`
- **Dependências:** `TASK-006`.
- **Arquivos e módulos envolvidos:** `src/pages/NotFoundPage.jsx`.
- **Orientações técnicas:** Garantir clareza sem depender do `DashboardLayout`.
- **Restrições de implementação:** Seguir paleta Vaporwave.
- **Critérios de aceitação:** Qualquer URL inválida renderiza 404 estilizado com retorno funcional.
- **Testes necessários:** `TEST-012`.
- **Resultado esperado:** Tratamento elegante de rotas inválidas.

#### TASK-016 — Catálogo oficial de 17 trilhas, emblemas `.svg` verificados e detalhamento interativo (`/trilha/:slug`)
- **Status:** `IMPLEMENTADA` *(Lint, build e inspeção visual dos 17 SVGs aprovados; aguardando `TEST-013` em `TASK-017`)*
- **Objetivo:** Substituir os `.png` pesados por 17 emblemas vetoriais `.svg` otimizados (incluindo `Fundamentos`, Tux para `Linux`, `CSS3` e `PostgreSQL` refeitos, além de `Bootstrap`, `Tailwind CSS`, `React Native`, `Sequelize` e `AWS`), alinhar a sidebar aos 4 blocos pedagógicos oficiais de `bootcampjs.netlify.app` e abrir módulos/tópicos/projetos no `SidebarInset`.
- **Descrição do escopo:** Criar e validar visualmente os 17 `.svg` em `public/img/`, remover `.png` legados (`public/img/*.png` e `src/assets/img/bootstrap.png`), organizar `src/data/technologies.js` com `COURSE_META` e os 4 blocos (`Fundamentos`, `Front-end`, `Back-end`, `Especial`), centralizar tópicos conceituais no card `Fundamentos`, criar `src/services/progressService.js`, redesenhar `TechCatalog.jsx` e `AppSidebar.jsx` e implementar `src/pages/TrackDetailPage.jsx`.
- **Requisitos relacionados:** `RF-011`, `RF-013`, `RNF-005`, `RNF-007`, `RNF-008`
- **Regras de negócio envolvidas:** `BR-001`, `BR-010`, `BR-015`, `BR-017`
- **Dependências:** `TASK-014`.
- **Arquivos e módulos envolvidos:** `public/img/*.svg`, `src/data/technologies.js`, `src/services/progressService.js`, `src/components/dashboard/{AppSidebar,TechCatalog,SiteHeader,NavMain}.jsx`, `src/pages/{HomePage,TrackDetailPage}.jsx`, `src/App.jsx`.
- **Orientações técnicas:** Preservar `AppSidebar` e `SiteHeader` ao navegar para `/trilha/:slug`; usar `progressService.js` como ponto único de persistência preparado para sincronização com `public.user_topic_progress`.
- **Restrições de implementação:** Não alocar conceitos transversais (como *Como a Web funciona*) dentro de tecnologias específicas — centralizar em `Fundamentos`.
- **Critérios de aceitação:** 17 `.svg` validados visualmente (~20 KB totais), cards grandes centralizados sem parágrafo descritivo, sinalização de `Módulo extra` no bloco Especial e clique abrindo módulos/tópicos/projetos no `SidebarInset`.
- **Testes necessários:** `TEST-013`.
- **Resultado esperado:** Catálogo e detalhamento 100% aderentes à estrutura pedagógica real do Bootcamp Full Stack.

---

## Fase 05 — Qualidade, Testes Automatizados e Preparação para Deploy

### Etapa 05.01 — Suíte Automatizada e Documentação Pública

#### TASK-017 — Configuração de Vitest + React Testing Library (`TEST-001` a `TEST-015`)
- **Status:** `PENDENTE`
- **Objetivo:** Adicionar cobertura automatizada para layouts, guards, formulários, serviços e dashboard.
- **Descrição do escopo:** Instalar `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event` e `jsdom`; adicionar scripts `test` e `test:run`; implementar testes com mocks offline de `src/services/*`.
- **Requisitos relacionados:** `RNF-010`, `RNF-011`
- **Regras de negócio envolvidas:** Todas (`BR-001` a `BR-014`).
- **Dependências:** `TASK-002` a `TASK-015`.
- **Arquivos e módulos envolvidos:** `package.json`, `vite.config.js`, `src/test/setup.js`, `src/**/*.test.jsx`.
- **Orientações técnicas:** Mockar `authService` e `inviteService` para execução determinística.
- **Restrições de implementação:** Nenhum teste depende de credenciais reais ou internet.
- **Critérios de aceitação:** `npm run test:run` executa e aprova 100% da suíte.
- **Testes necessários:** `TEST-001` a `TEST-015`.
- **Resultado esperado:** Rede de segurança automatizada contra regressões.

#### TASK-018 — Auditoria final de acessibilidade, desempenho, `README.md` e produção
- **Status:** `PENDENTE`
- **Objetivo:** Substituir o `README.md` template por documentação real e validar build de produção (`vite preview`) com Supabase real configurado.
- **Descrição do escopo:** Revisar acessibilidade/contraste, atualizar `README.md`, validar fluxo completo ponta a ponta com projeto Supabase real e preparar arquivo de rewrite SPA para deploy.
- **Requisitos relacionados:** `RNF-005`, `RNF-007`, `RNF-008`, `RNF-009`, `RNF-010`
- **Regras de negócio envolvidas:** `BR-011`
- **Dependências:** `TASK-008` (aplicada no Supabase remoto), `TASK-017`.
- **Arquivos e módulos envolvidos:** `README.md`, configuração de deploy SPA.
- **Orientações técnicas:** Validar em viewports mobile, tablet e desktop via `npm run preview`.
- **Restrições de implementação:** Zero chaves reais no `README.md`.
- **Critérios de aceitação:** `lint`, `test:run`, `build` e revisão manual em `preview` aprovados.
- **Testes necessários:** `TEST-015` + validação E2E manual.
- **Resultado esperado:** v1.0 pronta para publicação.
