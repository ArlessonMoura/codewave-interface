# REQUIREMENTS.md — Requisitos do Sistema

**Projeto:** CodeWave Interface (`Trilha Neon` v1.0)  
**Versão:** 1.2  
**Última atualização:** 2026-12-28  
**Referência de produto:** [PRODUCT_SPEC.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/PRODUCT_SPEC.md)

> [!IMPORTANT]
> Um requisito somente pode ser marcado como **ATENDIDO** quando sua implementação estiver concluída e seus critérios de aceitação tiverem sido efetivamente verificados (lint, build e testes correspondentes).

---

## 1. Requisitos Funcionais (RF)

| ID | Requisito | Descrição Objetiva | Regras de Negócio | Critérios de Aceitação | Tarefas | Testes | Status Atual |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **RF-001** | Layout público Vaporwave (`AuthLayout`) | Renderizar layout público com vídeo ambiente em loop (`background.mp4`) e card centralizado para fluxos de acesso. | BR-008, BR-011 | 1. Vídeo reproduz em loop, silenciado e sem interceptar cliques.<br>2. Rotas `/login`, `/convite`, `/cadastro` e `/recuperar-chave` renderizam dentro do `AuthLayout`.<br>3. Tema Vaporwave e fontes (`VT323`, `Monoton`, `Press Start 2P`, `Geist`) carregam corretamente. | TASK-001, TASK-002, TASK-004 | TEST-001 | EM ANDAMENTO |
| **RF-002** | Shell autenticado padrão `shadcn dashboard-01` (`DashboardLayout`) | Replicar a estrutura `SidebarProvider` + `AppSidebar (variant="inset")` + `SidebarInset` + `SiteHeader` + `<Outlet />` com tema Vaporwave. | BR-001, BR-008, BR-011 | 1. Sidebar esquerda retrátil (desktop em modo `icon` e mobile via `Sheet`, atalho `Ctrl/Cmd + B`).<br>2. `SiteHeader` exibe `SidebarTrigger`, separador e breadcrumb contextual.<br>3. `SidebarInset` envolve `<Outlet />` com responsividade limpa. | TASK-005 | TEST-002 | EM ANDAMENTO |
| **RF-003** | Roteamento público, privado e guards | Separar rotas públicas (`PublicOnlyRoute`) e privadas (`ProtectedRoute`), com redirecionamento automático da raiz `/`. | BR-001, BR-008, BR-009 | 1. Sem sessão: `/`, `/home` e `/perfil` redirecionam para `/login`.<br>2. Com sessão: `/`, `/login`, `/convite`, `/cadastro` redirecionam para `/home`.<br>3. Acesso a `/cadastro` sem token validado redireciona para `/convite`. | TASK-006, TASK-011 | TEST-003 | EM ANDAMENTO |
| **RF-004** | Validação de token de convite (`/convite`) | Validar código de 10 caracteres (maiúsculas) via `inviteService` (RPC `validate_invite_key`) verificando existência e `is_used = false`. | BR-002, BR-003, BR-004, BR-012 | 1. Campo aceita 10 caracteres normalizados em maiúsculas.<br>2. Estado `VALIDANDO...` impede duplo envio.<br>3. Token válido exibe `ACESSO_AUTORIZADO` e navega para `/cadastro`.<br>4. Inválido/usado exibe `CHAVE_INVÁLIDA_OU_JÁ_UTILIZADA`; erro de rede exibe `ERRO_DE_CONEXÃO`. | TASK-007, TASK-008, TASK-009 | TEST-004 | EM ANDAMENTO |
| **RF-005** | Cadastro de novo perfil (`/cadastro`) com baixa de convite | Criar conta no Supabase Auth e consumir o token de convite (`is_used = true`) de forma atômica. | BR-002, BR-003, BR-005, BR-006, BR-007, BR-012 | 1. Botão `FINALIZAR_REGISTRO` submete corretamente o formulário.<br>2. Senhas divergentes bloqueiam envio com feedback via `sonner` (sem `alert()`).<br>3. Conta criada via `authService.signUp` e convite consumido via `inviteService.consumeInviteKey`.<br>4. Zero `console.log` de credenciais. | TASK-008, TASK-010 | TEST-005 | EM ANDAMENTO |
| **RF-006** | Autenticação (`/login`) | Autenticar usuário existente via `authService.signIn` com e-mail e chave de acesso. | BR-001, BR-005, BR-006, BR-012 | 1. Credenciais válidas iniciam sessão e navegam para `/home`.<br>2. Credenciais inválidas exibem toast de erro e mantêm em `/login`.<br>3. Botão exibe loading e impede reenvio duplicado.<br>4. Nenhuma senha é registrada em console. | TASK-007, TASK-011 | TEST-006 | EM ANDAMENTO |
| **RF-007** | Persistência de sessão e Logout (`AuthContext`) | Sincronizar sessão real via `getSession()` e `onAuthStateChange()` do Supabase e permitir logout pelo menu `NavUser`. | BR-001, BR-008, BR-009 | 1. Aplicação inicia sem bypass (`isAuthenticated = false` até confirmação de sessão).<br>2. Recarregar `/home` com sessão ativa preserva o acesso.<br>3. Logout limpa sessão e redireciona para `/login`. | TASK-011 | TEST-007 | EM ANDAMENTO |
| **RF-008** | Recuperação de chave de acesso (`/recuperar-chave`) | Permitir solicitar e-mail de redefinição de senha a partir do login. | BR-005, BR-012, BR-013 | 1. Link "Esqueceu a chave?" navega para `/recuperar-chave`.<br>2. Envio aciona `authService.resetPassword(email)` com feedback neutro de sucesso ou erro. | TASK-012 | TEST-008 | EM ANDAMENTO |
| **RF-009** | Menu do usuário autenticado (`NavUser`) | Exibir avatar/iniciais e e-mail no rodapé da `AppSidebar` com dropdown para `/perfil` e logout. | BR-008, BR-014 | 1. Exibe avatar e e-mail do usuário autenticado.<br>2. Dropdown abre opções funcionais para `Editar Perfil` (`/perfil`) e `Encerrar Sessão`. | TASK-005, TASK-013 | TEST-009 | EM ANDAMENTO |
| **RF-010** | Edição de perfil (`/perfil`) | Permitir ao usuário autenticado atualizar seu e-mail e/ou nova chave de acesso. | BR-005, BR-006, BR-012, BR-014 | 1. Pré-preenche e-mail atual do usuário.<br>2. Permite alterar e-mail e/ou senha de forma segura via `authService.updateProfile`.<br>3. Exibe feedback via `sonner` sem logar credenciais. | TASK-013 | TEST-010 | EM ANDAMENTO |
| **RF-011** | Dashboard inicial (`HomePage`: `TechCatalog`) | Renderizar o container único `CATÁLOGO_TRILHA_NEON` com as **17 trilhas** (emblemas `.svg` grandes centralizados em `/img/*.svg`, sem texto descritivo nos cards), organizadas pelos **4 blocos oficiais do Bootcamp** (`Fundamentos`, `Front-end`, `Back-end`, `Especial`) na `AppSidebar`. | BR-001, BR-010, BR-015 | 1. Todos os 17 emblemas `.svg` carregam ultraleves (~20 KB totais) harmonizados ao tema dark OVA com `key`/`alt` válidos.<br>2. Cards exibem emblema grande ao centro, badge `EXTRA` nas trilhas especiais, contador/progresso real e são clicáveis para `/trilha/:slug`.<br>3. Filtro por bloco pedagógico na `AppSidebar` filtra corretamente os cards e exibe nota oficial ao filtrar `Especial`. | TASK-003, TASK-014, TASK-016 | TEST-011 | IMPLEMENTADA |
| **RF-012** | Página 404 (`NotFoundPage`) | Exibir tela de erro 404 no padrão Vaporwave para rotas inexistentes com botão de retorno contextual. | BR-009, BR-011 | 1. Rotas não mapeadas exibem `NotFoundPage` estilizada.<br>2. Botão retorna para `/home` (se autenticado) ou `/login` (se visitante). | TASK-015 | TEST-012 | EM ANDAMENTO |
| **RF-013** | Detalhamento interativo das trilhas (`/trilha/:slug`) | Ao clicar em qualquer card do catálogo, trocar o conteúdo do `SidebarInset` pela lista oficial de módulos, tópicos, descrições opcionais e projetos práticos daquela trilha (`bootcampjs.netlify.app`), centralizando tópicos conceituais no card `Fundamentos`. | BR-001, BR-010, BR-015, BR-017 | 1. Clicar em qualquer card navega para `/trilha/:slug` mantendo `AppSidebar` e `SiteHeader` (breadcrumb atualizado).<br>2. Exibe módulos, tópicos oficiais, projetos individuais/grupo, desafio opcional (`tag: Opcional`) e aviso de `Módulo extra` quando aplicável.<br>3. Botão `VOLTAR_AO_CATÁLOGO` retorna para `/home` e progresso é centralizado em `progressService.js`. | TASK-016 | TEST-013 | IMPLEMENTADA |
| **RF-014** | Notificações globais (`sonner`) | Prover feedback visual não bloqueante em toda a aplicação. | BR-012 | 1. `<Toaster />` montado na raiz (`src/main.jsx`).<br>2. Zero ocorrências de `window.alert()` no código. | TASK-007 | TEST-014 | EM ANDAMENTO |

---

## 2. Requisitos Não Funcionais (RNF)

| ID | Categoria | Requisito | Critério de Aceitação | Tarefas | Testes |
| --- | --- | --- | --- | --- | --- |
| **RNF-001** | Segurança — Sigilo | Jamais logar senhas, tokens ou credenciais em `console.log` nem versionar segredos. | Busca estática em `src/` confirma ausência de logs sensíveis. | TASK-007, TASK-010, TASK-011, TASK-013 | TEST-015 |
| **RNF-002** | Segurança — Segredos | Carregar `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` exclusivamente via env vars; jamais usar `service_role` no frontend. | `.env.example` versionado sem valores reais; `.env.local` ignorado no `.gitignore`. | TASK-007 | TEST-015 |
| **RNF-003** | Segurança — RLS e atomicidade | Proteger `invite_keys` com RLS e funções RPC atômicas (`validate_invite_key` / `consume_invite_key`). | Migration SQL versionada e validada no Supabase. | TASK-008 | TEST-004, TEST-005 |
| **RNF-004** | Segurança — Isolamento | Rotas privadas bloqueadas sem sessão; edição de perfil restrita ao próprio `auth.uid()`. | `ProtectedRoute` ativo e `updateUser` restrito à sessão vigente. | TASK-008, TASK-011, TASK-013 | TEST-007, TEST-010 |
| **RNF-005** | Desempenho — Mídia e bundle | Vídeo de fundo não bloqueante (`pointer-events-none`), imagens com `loading="lazy"` e build limpo. | `npm run build` sem erros críticos e imagens sem 404. | TASK-003, TASK-014, TASK-018 | TEST-011 |
| **RNF-006** | Desempenho — React Compiler | Código 100% compatível com React 19 + React Compiler e Rules of Hooks. | Zero warnings/erros de `eslint-plugin-react-hooks`. | TASK-002, TASK-005 | TEST-002 |
| **RNF-007** | Acessibilidade | Labels associados (`htmlFor`), botões semânticos com `aria-label`, navegação por teclado (`Tab`, `Ctrl+B`). | Inspeção estática e de teclado aprovada em todos os formulários e sidebar. | TASK-004, TASK-005, TASK-009..013, TASK-018 | TEST-001, TEST-015 |
| **RNF-008** | Responsividade | Adaptação fluida em mobile (`< 768px` via `Sheet`), tablet e desktop sem overflow horizontal. | Layout validado em mobile, tablet e desktop. | TASK-004, TASK-005, TASK-014, TASK-018 | TEST-001, TEST-011 |
| **RNF-009** | Compatibilidade | Suporte às versões atuais de Chrome, Firefox, Edge e Safari; HTML com `lang="pt-BR"`. | `index.html` com `lang="pt-BR"` e build ES Modules padrão. | TASK-002, TASK-018 | TEST-015 |
| **RNF-010** | Qualidade (Lint & Build) | `npm run lint` e `npm run build` devem concluir com exit code `0`. | Execução real registrada em `IMPLEMENTATION_STATUS.md`. | TASK-002 e todas as tarefas | TEST-015 |
| **RNF-011** | Testabilidade | Suíte automatizada (Vitest + React Testing Library) executável offline com mocks de serviços. | `npm run test:run` passando 100%. | TASK-017 | TEST-001..015 |
| **RNF-012** | Resiliência | Falhas de rede ou ausência de `.env.local` não causam tela branca; estados de loading sempre restaurados em `finally`. | Tratamento `try/catch/finally` e aviso claro quando Supabase não estiver configurado. | TASK-007, TASK-009..013 | TEST-004..006 |

---

## 3. Matriz de Rastreabilidade

| Regra | Requisitos | Tarefas | Testes |
| --- | --- | --- | --- |
| BR-001 | RF-002, RF-003, RF-006, RF-007, RF-011, RNF-004 | TASK-005, TASK-006, TASK-011, TASK-014 | TEST-002, TEST-003, TEST-006, TEST-007, TEST-011 |
| BR-002 | RF-003, RF-004, RF-005, RNF-003 | TASK-006, TASK-008, TASK-009, TASK-010 | TEST-003, TEST-004, TEST-005 |
| BR-003 | RF-004, RF-005, RNF-003 | TASK-008, TASK-009, TASK-010 | TEST-004, TEST-005 |
| BR-004 | RF-004 | TASK-009 | TEST-004 |
| BR-005 | RF-005, RF-006, RF-008, RF-010 | TASK-010, TASK-011, TASK-012, TASK-013 | TEST-005, TEST-006, TEST-008, TEST-010 |
| BR-006 | RF-005, RF-006, RF-010 | TASK-010, TASK-011, TASK-013 | TEST-005, TEST-006, TEST-010 |
| BR-007 | RF-005 | TASK-010 | TEST-005 |
| BR-008 | RF-001, RF-002, RF-003, RF-007, RF-009 | TASK-004, TASK-005, TASK-006, TASK-011, TASK-013 | TEST-001, TEST-002, TEST-003, TEST-007, TEST-009 |
| BR-009 | RF-003, RF-007, RF-012 | TASK-006, TASK-011, TASK-015 | TEST-003, TEST-007, TEST-012 |
| BR-010 | RF-011, RF-013, RNF-005 | TASK-003, TASK-014, TASK-016 | TEST-011, TEST-013 |
| BR-011 | RF-001, RF-002, RF-012, RNF-007, RNF-008 | TASK-001, TASK-002, TASK-004, TASK-005 | TEST-001, TEST-002 |
| BR-012 | RF-004, RF-005, RF-006, RF-008, RF-010, RF-014, RNF-001, RNF-012 | TASK-007, TASK-009..013 | TEST-004..006, TEST-014, TEST-015 |
| BR-013 | RF-008 | TASK-012 | TEST-008 |
| BR-014 | RF-009, RF-010, RNF-004 | TASK-008, TASK-013 | TEST-009, TEST-010 |
| BR-015 | RF-011, RF-013, RNF-003, RNF-004 | TASK-008, TASK-016 | TEST-011, TEST-013 |
| BR-016 | RNF-003, RNF-004 | TASK-008 | TEST-015 |
| BR-017 | RF-013 | TASK-008, TASK-016 | TEST-013 |
