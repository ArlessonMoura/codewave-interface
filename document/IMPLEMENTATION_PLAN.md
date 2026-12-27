# IMPLEMENTATION_PLAN.md — Plano de Implementação

**Projeto:** CodeWave Interface (`Trilha Neon` v1.0)  
**Versão:** 1.0  
**Última atualização:** 2026-12-27  
**Referências:** [PRODUCT_SPEC.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/PRODUCT_SPEC.md) | [REQUIREMENTS.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/REQUIREMENTS.md) | [ARCHITECTURE.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/ARCHITECTURE.md)

---

## Visão Geral das Fases

| Fase | Objetivo Macro | Etapas | Tarefas |
| --- | --- | --- | --- |
| **Fase 01 — Fundação, Ambiente e Saneamento** | Restaurar o ambiente executável, corrigir tipografia/metadados e sanear a estrutura de pastas e assets. | 01.01, 01.02 | TASK-001 a TASK-003 |
| **Fase 02 — Shell, Roteamento e Transições** | Estabilizar o layout raiz, corrigir animações coordenadas e implementar a máquina de estados da Sidebar. | 02.01 | TASK-004 a TASK-006 |
| **Fase 03 — Autenticação, Convites e Perfil (Supabase)** | Integrar Supabase Auth, proteger `invite_keys` com RLS/RPC e concluir todos os formulários de acesso e perfil. | 03.01, 03.02 | TASK-007 a TASK-013 |
| **Fase 04 — Catálogo e Experiência da Trilha Neon** | Corrigir e estilizar `Home`, `NotFound`, rota raiz `/` e evoluir o detalhamento das trilhas. | 04.01 | TASK-014 a TASK-016 |
| **Fase 05 — Qualidade, Testes e Preparação para Deploy** | Configurar testes automatizados, auditar acessibilidade/performance e finalizar documentação pública. | 05.01 | TASK-017 a TASK-018 |

---

## Fase 01 — Fundação, Ambiente e Saneamento

### Etapa 01.01 — Setup Inicial, Ambiente e Design System Vaporwave

#### TASK-001 — Setup inicial Vite + React 19 + Tailwind v4 + shadcn/ui + Tema Vaporwave
- **Status:** `CONCLUÍDA` (Baseline histórica — commits `b10ed3a` e `6418a57`)
- **Objetivo:** Estabelecer a fundação do projeto frontend com bundler, roteador, biblioteca de componentes e tokens de identidade Vaporwave.
- **Descrição do escopo:** Configuração de `package.json`, `vite.config.js`, `eslint.config.js`, `jsconfig.json`, `components.json`, `index.html`, `src/index.css`, `src/lib/utils.js` e componentes primitivos em `src/components/ui/`.
- **Requisitos relacionados:** `RF-001`, `RNF-010`
- **Regras de negócio envolvidas:** `BR-011`
- **Dependências:** Nenhuma.
- **Arquivos e módulos envolvidos:** `package.json`, `vite.config.js`, `eslint.config.js`, `jsconfig.json`, `components.json`, `index.html`, `src/index.css`, `src/components/ui/*`, `src/lib/utils.js`.
- **Orientações técnicas:** Preservar tokens CSS do tema `[data-theme='vaporwave']` e configuração `radix-nova` do shadcn/ui.
- **Restrições de implementação:** Não reintroduzir alternador de tema claro sem alteração formal de `BR-011`.
- **Critérios de aceitação:** Estrutura base do projeto e primitivos shadcn criados no repositório.
- **Testes necessários:** Verificação de instalação, lint e build (delegada à `TASK-002` devido à ausência atual de `node_modules`).
- **Resultado esperado:** Fundação pronta para restauração de dependências e desenvolvimento contínuo.

#### TASK-002 — Restauração do ambiente (`npm install`), tipografia Vaporwave e baseline de lint/build
- **Status:** `PENDENTE` *(Próxima tarefa prioritária)*
- **Objetivo:** Tornar o workspace executável novamente após a formatação de máquina, carregar as fontes declaradas no tema e obter linha de base limpa de lint e build.
- **Descrição do escopo:** Instalar dependências (`npm install`); ajustar `index.html` para `lang="pt-BR"` e carregar as fontes `VT323`, `Monoton` e `Press Start 2P` (via `@fontsource/*` ou Google Fonts); corrigir quaisquer erros de ESLint preexistentes que impeçam `npm run lint` ou `npm run build`.
- **Requisitos relacionados:** `RF-001`, `RNF-006`, `RNF-009`, `RNF-010`
- **Regras de negócio envolvidas:** `BR-011`
- **Dependências:** `TASK-001`.
- **Arquivos e módulos envolvidos:** `package.json`, `package-lock.json`, `index.html`, `src/index.css`, arquivos com eventuais erros de lint em `src/`.
- **Orientações técnicas:** Preferir pacotes `@fontsource/vt323`, `@fontsource/monoton` e `@fontsource/press-start-2p` para carregamento offline/consistente, removendo `@fontsource-variable/geist` se não for mais utilizado. Registrar no `IMPLEMENTATION_STATUS.md` o resultado exato de `npm run lint` e `npm run build`.
- **Restrições de implementação:** Não alterar regras de negócio nem implementar autenticação nesta tarefa.
- **Critérios de aceitação:**
  1. `node_modules/` instalado e compatível com `package-lock.json`.
  2. `npm run lint` finaliza com exit code `0`.
  3. `npm run build` finaliza com exit code `0` gerando `dist/`.
  4. `index.html` declara `lang="pt-BR"` e a fonte `VT323` carrega efetivamente no navegador.
- **Testes necessários:** `TEST-001`, `TEST-015` (execução de `npm run lint` e `npm run build`).
- **Resultado esperado:** Ambiente local 100% operacional com linha de base verde de build e lint.

---

### Etapa 01.02 — Organização Estrutural e Saneamento do Repositório

#### TASK-003 — Consolidação da estrutura de hooks, padronização de assets e remoção de código morto
- **Status:** `PENDENTE`
- **Objetivo:** Eliminar duplicidade de pastas de hooks, corrigir divergências de nomes de arquivos (case-sensitivity e acentos) e remover arquivos vazios/obsoletos.
- **Descrição do escopo:**
  1. Mover `src/components/hooks/useAppTransition.jsx` para `src/hooks/useAppTransition.jsx` e atualizar imports para `@/hooks/useAppTransition`.
  2. Remover o arquivo vazio `src/components/hooks/useAxios.jsx` (conforme `ADR-004`) e substituir o rascunho comentado `src/components/hooks/useSupabase.jsx` quando a camada `src/services/` for criada (ou removê-lo após preservar o contexto em `ARCHITECTURE.md`).
  3. Renomear `public/img/Electronjs.png` para `public/img/electronjs.png` (lowercase consistente com todos os demais arquivos).
  4. Avaliar e normalizar nomes acentuados (`pasárgada.jpg`, `pasárgada2.jpg`) sem quebrar referências futuras.
- **Requisitos relacionados:** `RF-011`, `RNF-005`, `RNF-010`
- **Regras de negócio envolvidas:** `BR-010`
- **Dependências:** `TASK-002`.
- **Arquivos e módulos envolvidos:** `src/hooks/`, `src/components/hooks/`, `public/img/Electronjs.png`, `src/assets/img/`, `src/pages/RootLayout.jsx`, `src/components/LoginForm.jsx`.
- **Orientações técnicas:** Alinhar todos os imports ao alias `@/hooks/*` configurado em `components.json` e `jsconfig.json`. Atualizar `ARCHITECTURE.md` ao concluir a reorganização de pastas.
- **Restrições de implementação:** Não apagar imagens de tecnologia ou temáticas sem confirmação humana; apenas padronizar nomes/caminhos quando aplicável.
- **Critérios de aceitação:**
  1. Existe apenas um diretório de hooks (`src/hooks/`).
  2. Todos os arquivos em `public/img/` estão em lowercase padronizado.
  3. Nenhum import quebrado; `npm run lint` e `npm run build` aprovados.
- **Testes necessários:** `TEST-011`, `TEST-015`.
- **Resultado esperado:** Estrutura de pastas limpa, padronizada e livre de armadilhas de case-sensitivity no Linux.

---

## Fase 02 — Shell da Aplicação, Roteamento e Transições

### Etapa 02.01 — Layout Raiz, Transições e Máquina de Estados da Sidebar

#### TASK-004 — Refinamento e acessibilidade do `RootLayout` (Shell Vaporwave)
- **Status:** `EM ANDAMENTO` *(Estrutura visual criada no commit `6418a57`; pendentes ajustes de acessibilidade, responsividade e limpeza de código comentado)*
- **Objetivo:** Consolidar o shell visual da aplicação com vídeo de fundo, janela central e painel lateral flutuante acessíveis e responsivos.
- **Descrição do escopo:** Substituir ícones clicáveis (`<ChevronLeft>` / `<ChevronRight>`) por elementos `<button type="button">` com `aria-label` ("Voltar" / "Avançar") usando `useNavigate(-1)` / `useNavigate(1)` do React Router; revisar responsividade da largura da sidebar (`--sidebar-width: 40vw` em desktop vs. mobile via `Sheet`) e da margem/altura do `<main>`; limpar blocos comentados após conclusão da `TASK-006`.
- **Requisitos relacionados:** `RF-001`, `RNF-007`, `RNF-008`
- **Regras de negócio envolvidas:** `BR-001`, `BR-008`, `BR-011`
- **Dependências:** `TASK-002`, `TASK-003`.
- **Arquivos e módulos envolvidos:** `src/pages/RootLayout.jsx`.
- **Orientações técnicas:** Usar `useNavigate()` do `react-router` em vez de `window.history.back()` / `forward()` para maior previsibilidade com testes e SPA routing.
- **Restrições de implementação:** Preservar a estética Vaporwave, vídeo `muted`/`playsInline`/`pointer-events-none` e comportamento `collapsible={logged ? "icon" : "offcanvas"}`.
- **Critérios de aceitação:**
  1. Controles de voltar/avançar são botões acessíveis via teclado com `aria-label`.
  2. Layout não apresenta corte ou overflow horizontal em viewports `375px`, `768px` e `1280px`.
  3. `<main>` só renderiza quando `logged === true`.
- **Testes necessários:** `TEST-001`.
- **Resultado esperado:** Shell principal acessível, responsivo e consistente com o padrão Vaporwave.

#### TASK-005 — Correção do estado compartilhado e limpeza de timers em `useAppTransition`
- **Status:** `PENDENTE`
- **Objetivo:** Corrigir o bug estrutural onde `isMainVisible` é isolado por instância de hook, elevando-o para o contexto global e garantindo cleanup seguro de `setTimeout`.
- **Descrição do escopo:** Adicionar `isMainVisible` e `setIsMainVisible` ao `Provider` (`MyContext`); atualizar `src/hooks/useAppTransition.jsx` para consumir o contexto compartilhado, armazenar referências dos timers em `useRef` e cancelá-los em caso de nova navegação ou desmontagem; remover constante não utilizada `MAIN_DURATION` ou aplicá-la explicitamente.
- **Requisitos relacionados:** `RF-002`, `RNF-006`, `RNF-010`
- **Regras de negócio envolvidas:** `BR-008`
- **Dependências:** `TASK-003`.
- **Arquivos e módulos envolvidos:** `src/components/context/index.jsx`, `src/hooks/useAppTransition.jsx`, `src/pages/RootLayout.jsx`.
- **Orientações técnicas:** Garantir compatibilidade com React Compiler e `StrictMode` (evitar vazamento de timers em dupla montagem de desenvolvimento).
- **Restrições de implementação:** Manter duração sincronizada com a transição CSS (`900ms`) ou extrair constante compartilhada.
- **Critérios de aceitação:**
  1. Acionar `navigateWithTransition("/home")` a partir de `LoginForm` efetivamente alterna `isMainVisible` no `RootLayout`.
  2. Múltiplos disparos consecutivos cancelam timers anteriores sem race condition.
  3. Desmontar o componente com transição em andamento não dispara `setState` após unmount.
- **Testes necessários:** `TEST-002`.
- **Resultado esperado:** Transições entre painel lateral e janela central funcionando de forma coordenada e determinística.

#### TASK-006 — Máquina de estados da Sidebar e navegação entre fluxos
- **Status:** `PENDENTE`
- **Objetivo:** Substituir o `<LoginForm />` fixo em `RootLayout.jsx` por uma máquina de estados explícita no contexto para alternar entre todas as telas da sidebar.
- **Descrição do escopo:** Definir estado `sidebarView` com valores explícitos (`'login' | 'invite' | 'register' | 'forgot' | 'avatar' | 'edit'`), além de `validatedInviteKey` em memória no contexto; implementar transição animada entre visões da sidebar (fechar → trocar visão → abrir, com cleanup de timer); conectar o botão `CRIAR_NOVO_PERFIL` do `LoginForm` para abrir `SendInviteToken`, e adicionar botões de retorno ("Voltar ao Login" / "Voltar ao Perfil").
- **Requisitos relacionados:** `RF-003`, `RF-009`
- **Regras de negócio envolvidas:** `BR-002`, `BR-008`
- **Dependências:** `TASK-004`, `TASK-005`.
- **Arquivos e módulos envolvidos:** `src/components/context/index.jsx`, `src/pages/RootLayout.jsx`, `src/components/LoginForm.jsx`, `src/components/SendInviteToken.jsx`, `src/components/CreateProfileForm.jsx`, `src/components/EditProfileForm.jsx`, `src/components/Avatar.jsx`.
- **Orientações técnicas:** Impedir renderização de `CreateProfileForm` se `validatedInviteKey` for nulo/vazio (fallback imediato para `SendInviteToken`).
- **Restrições de implementação:** Não utilizar múltiplos booleans mutuamente exclusivos (`landing`, `creating`, `editing`) para evitar estados inválidos simultâneos; usar enum/string única `sidebarView`.
- **Critérios de aceitação:**
  1. Deslogado inicia em `'login'`; clicar em `CRIAR_NOVO_PERFIL` navega para `'invite'`.
  2. Só é possível entrar em `'register'` com `validatedInviteKey` preenchido.
  3. Logado exibe `'avatar'` por padrão e permite alternar para `'edit'` e voltar.
- **Testes necessários:** `TEST-003`.
- **Resultado esperado:** Navegação completa, segura e animada entre todos os painéis laterais.

---

## Fase 03 — Autenticação, Convites e Perfil (Supabase)

### Etapa 03.01 — Infraestrutura Supabase, Notificações e Banco de Dados

#### TASK-007 — Instalação e configuração de `@supabase/supabase-js`, `.env.example` e `sonner`
- **Status:** `PENDENTE`
- **Objetivo:** Configurar o cliente único do Supabase via variáveis de ambiente e montar o sistema global de notificações toast (`sonner`).
- **Descrição do escopo:** Instalar `@supabase/supabase-js` e `sonner`; criar `src/lib/supabase.js` validando presença de `import.meta.env.VITE_SUPABASE_URL` e `import.meta.env.VITE_SUPABASE_ANON_KEY`; criar `.env.example` na raiz; montar `<Toaster />` (estilizado para tema dark/vaporwave) em `src/main.jsx` ou `src/App.jsx`; criar estrutura `src/services/authService.js` e `src/services/inviteService.js`.
- **Requisitos relacionados:** `RF-004`, `RF-006`, `RF-014`, `RNF-001`, `RNF-002`, `RNF-012`
- **Regras de negócio envolvidas:** `BR-012`
- **Dependências:** `TASK-002`, `TASK-003`.
- **Arquivos e módulos envolvidos:** `package.json`, `.env.example`, `src/lib/supabase.js`, `src/services/authService.js`, `src/services/inviteService.js`, `src/main.jsx`.
- **Orientações técnicas:** Garantir erro descritivo em desenvolvimento caso as variáveis `VITE_SUPABASE_*` não estejam configuradas, sem travar testes unitários quando serviços forem mockados.
- **Restrições de implementação:** Jamais comitar `.env.local` ou chaves reais; jamais usar `service_role` key no frontend.
- **Critérios de aceitação:**
  1. `@supabase/supabase-js` e `sonner` instalados e compilando sem erros.
  2. `.env.example` documenta as duas variáveis necessárias sem valores reais.
  3. `<Toaster />` renderiza notificações com legibilidade no tema Vaporwave.
- **Testes necessários:** `TEST-014`, `TEST-015`.
- **Resultado esperado:** Infraestrutura de comunicação com Supabase e sistema de notificações prontos para consumo pelos fluxos de auth.

#### TASK-008 — Modelagem SQL, políticas RLS e RPCs de `invite_keys` no Supabase
- **Status:** `PENDENTE` *(Bloqueada até definição/acesso ao projeto Supabase)*
- **Objetivo:** Definir e versionar o script SQL da tabela `public.invite_keys`, políticas RLS e funções atômicas de validação e consumo de convites.
- **Descrição do escopo:** Criar documentação/migration SQL (ex.: `supabase/migrations/001_invite_keys.sql`) definindo tabela `invite_keys`, RLS habilitado bloqueando leitura/escrita pública direta, e funções RPC `validate_invite_key(p_key text)` e `consume_invite_key(p_key text)` com `SECURITY DEFINER`.
- **Requisitos relacionados:** `RF-004`, `RF-005`, `RNF-003`, `RNF-004`
- **Regras de negócio envolvidas:** `BR-002`, `BR-003`, `BR-004`, `BR-014`
- **Dependências:** `TASK-007` + acesso ao projeto Supabase pelo responsável.
- **Arquivos e módulos envolvidos:** `supabase/migrations/001_invite_keys.sql` (novo), `document/ARCHITECTURE.md`.
- **Orientações técnicas:** Na RPC `consume_invite_key`, usar `UPDATE ... WHERE key = upper(p_key) AND is_used = false` verificando `FOUND` para evitar condição de corrida entre dois usuários usando o mesmo código ao mesmo tempo.
- **Restrições de implementação:** Não permitir `SELECT *` aberto na tabela `invite_keys` para papel `anon`.
- **Critérios de aceitação:**
  1. Consulta anônima direta `from('invite_keys').select('*')` é negada por RLS.
  2. `validate_invite_key` retorna `true` apenas para chave existente com `is_used = false`.
  3. `consume_invite_key` marca `is_used = true` uma única vez; segunda chamada retorna `false`.
- **Testes necessários:** `TEST-004`, `TEST-005` (e validação no painel/CLI Supabase).
- **Resultado esperado:** Camada de dados segura contra enumeração e reutilização concorrente de convites.

---

### Etapa 03.02 — Correção e Integração dos Fluxos de Autenticação e Perfil

#### TASK-009 — Implementação completa de `SendInviteToken.jsx` e `inviteService.js`
- **Status:** `PENDENTE`
- **Objetivo:** Corrigir bugs estruturais de `SendInviteToken.jsx` e conectá-lo à validação real de convite via `inviteService`.
- **Descrição do escopo:** Mover o handler `handleValidateInvite` para dentro do componente; substituir `let loading = false` por `const [loading, setLoading] = useState(false)`; vincular `<Button type="submit" form="invite-token-form">` corretamente ao `<form id="invite-token-form">`; normalizar `inviteKey` (`trim().toUpperCase()`, 10 chars); chamar `inviteService.validateInviteKey(key)`; exibir toasts padronizados (`ACESSO_AUTORIZADO`, `CHAVE_INVÁLIDA_OU_JÁ_UTILIZADA`, `ERRO_DE_CONEXÃO`); em caso de sucesso, armazenar o token validado no contexto e avançar a sidebar para `'register'`.
- **Requisitos relacionados:** `RF-004`, `RF-014`, `RNF-001`, `RNF-003`, `RNF-007`, `RNF-012`
- **Regras de negócio envolvidas:** `BR-002`, `BR-004`, `BR-012`
- **Dependências:** `TASK-006`, `TASK-007`, `TASK-008`.
- **Arquivos e módulos envolvidos:** `src/components/SendInviteToken.jsx`, `src/services/inviteService.js`, `src/components/context/index.jsx`.
- **Orientações técnicas:** Associar `<Label htmlFor="invite-key">` ao `<Input id="invite-key">`; incluir botão secundário para retornar ao Login.
- **Restrições de implementação:** Não chamar `supabase` diretamente dentro do componente JSX; usar `inviteService`.
- **Critérios de aceitação:**
  1. Submissão via clique no botão ou tecla `Enter` dispara validação uma única vez.
  2. Estado `VALIDANDO...` desabilita botão durante requisição e restaura em `finally`.
  3. Token válido avança para `CreateProfileForm`; token inválido/usado bloqueia avanço com toast.
- **Testes necessários:** `TEST-004`.
- **Resultado esperado:** Porta de entrada por convite 100% funcional e resiliente.

#### TASK-010 — Correção e integração de `CreateProfileForm.jsx` (Cadastro + Baixa do Convite)
- **Status:** `PENDENTE`
- **Objetivo:** Corrigir o botão de submit desconectado, remover `alert()` e `console.log`, e integrar o registro completo no Supabase Auth com consumo do token de convite.
- **Descrição do escopo:** Adicionar `id="create-profile-form"` ao `<form>` e `form="create-profile-form"` ao botão `FINALIZAR_REGISTRO`; remover `alert()` e `console.log(email, password)`; validar igualdade de senhas exibindo feedback via `sonner` / erro inline; confirmar decisão sobre limite de senha (`BR-006`); chamar `authService.signUp(email, password)` e em seguida `inviteService.consumeInviteKey(validatedInviteKey)`; tratar erros (e-mail já cadastrado, senha fraca, falha de rede) e limpar `validatedInviteKey` após sucesso.
- **Requisitos relacionados:** `RF-005`, `RF-014`, `RNF-001`, `RNF-003`, `RNF-007`, `RNF-012`
- **Regras de negócio envolvidas:** `BR-002`, `BR-003`, `BR-005`, `BR-006`, `BR-007`, `BR-012`
- **Dependências:** `TASK-006`, `TASK-007`, `TASK-008`, `TASK-009`.
- **Arquivos e módulos envolvidos:** `src/components/CreateProfileForm.jsx`, `src/services/authService.js`, `src/services/inviteService.js`.
- **Orientações técnicas:** Garantir estado `loading` no botão durante envio. Se confirmação de e-mail estiver ativa no Supabase, exibir mensagem clara instruindo o usuário a verificar sua caixa de entrada e redirecionar para `'login'`; caso sessão seja criada imediatamente, navegar com transição para `/home`.
- **Restrições de implementação:** Nunca permitir submissão sem `validatedInviteKey` válido; nunca logar credenciais.
- **Critérios de aceitação:**
  1. Clicar em `FINALIZAR_REGISTRO` submete o formulário.
  2. Senhas divergentes bloqueiam envio e exibem toast/erro inline (zero `alert()`).
  3. Cadastro válido cria usuário, consome o token de convite e trata corretamente a pós-criação.
- **Testes necessários:** `TEST-005`, `TEST-015`.
- **Resultado esperado:** Fluxo de registro seguro, validado e sem vazamento de credenciais.

#### TASK-011 — Integração de `LoginForm.jsx`, sessão real no `Provider`, Logout e proteção de rotas
- **Status:** `PENDENTE`
- **Objetivo:** Substituir o login mockado (`const success = true`) e o estado hardcoded (`useState(true)`) por autenticação real persistente com proteção de rotas privadas.
- **Descrição do escopo:**
  1. Atualizar `Provider` (`src/components/context/index.jsx`) para iniciar `logged` como `false` (com estado `authLoading` enquanto `getSession()` resolve), armazenar `user`/`session` e assinar `onAuthStateChange`.
  2. Atualizar `LoginForm.jsx` para remover `console.log(email, password)` e `const success = true`, integrar `authService.signIn(email, password)`, exibir estado `loading` e tratar erros com `sonner`.
  3. Criar guarda de rota `ProtectedRoute.jsx` envolvendo `/home` (e futuras rotas internas) em `src/App.jsx`, redirecionando usuários não autenticados para `/`.
  4. Implementar ação `signOut` no contexto/serviço.
- **Requisitos relacionados:** `RF-006`, `RF-007`, `RF-014`, `RNF-001`, `RNF-004`, `RNF-012`
- **Regras de negócio envolvidas:** `BR-001`, `BR-005`, `BR-006`, `BR-008`, `BR-009`, `BR-012`
- **Dependências:** `TASK-005`, `TASK-006`, `TASK-007`.
- **Arquivos e módulos envolvidos:** `src/components/context/index.jsx`, `src/components/LoginForm.jsx`, `src/components/ProtectedRoute.jsx` (novo), `src/App.jsx`, `src/services/authService.js`.
- **Orientações técnicas:** Evitar flash de tela não autenticada durante hidratação inicial da sessão usando `authLoading`. Garantir que logout limpe `session`, `user` e `validatedInviteKey` e retorne à rota `/`.
- **Restrições de implementação:** Não armazenar senha em estado global ou `localStorage` manualmente; delegar persistência de tokens ao cliente Supabase.
- **Critérios de aceitação:**
  1. Sem sessão, `/home` redireciona para `/` e `<main>` não renderiza conteúdo privado.
  2. Login válido autentica e executa `navigateWithTransition("/home")`.
  3. Login inválido exibe erro sem redirecionar.
  4. Recarregar `/home` com sessão ativa mantém o usuário autenticado; logout encerra a sessão.
- **Testes necessários:** `TEST-006`, `TEST-007`, `TEST-015`.
- **Resultado esperado:** Autenticação ponta a ponta real e rotas protegidas contra acesso indevido.

#### TASK-012 — Fluxo de recuperação de chave de acesso ("Esqueceu a chave?")
- **Status:** `PENDENTE`
- **Objetivo:** Substituir o link morto `href="#"` por um fluxo funcional de solicitação de redefinição de senha via Supabase Auth.
- **Descrição do escopo:** Criar componente/visão `'forgot'` na sidebar (ou modal/card no padrão Vaporwave) para informar e-mail e chamar `authService.resetPassword(email)`; tratar rota de callback de redefinição caso o usuário retorne pelo link do e-mail.
- **Requisitos relacionados:** `RF-008`, `RF-014`, `RNF-001`, `RNF-012`
- **Regras de negócio envolvidas:** `BR-005`, `BR-012`, `BR-013`
- **Dependências:** `TASK-006`, `TASK-007`, `TASK-011`.
- **Arquivos e módulos envolvidos:** `src/components/LoginForm.jsx`, `src/components/ForgotPasswordForm.jsx` (novo), `src/pages/RootLayout.jsx`, `src/services/authService.js`.
- **Orientações técnicas:** Usar mensagem neutra de sucesso ("Se o e-mail estiver cadastrado, enviaremos as instruções de recuperação") para evitar enumeração de contas.
- **Restrições de implementação:** Confirmar detalhes de URL de redirecionamento (`redirectTo`) conforme ambiente local/produção.
- **Critérios de aceitação:**
  1. Clicar em "Esqueceu a chave?" abre o formulário de recuperação sem recarregar a página.
  2. Submissão envia solicitação via `authService` e apresenta feedback padronizado.
  3. Usuário pode voltar ao formulário de login facilmente.
- **Testes necessários:** `TEST-008`.
- **Resultado esperado:** Fluxo de recuperação de acesso funcional e seguro.

#### TASK-013 — Implementação do perfil autenticado (`Avatar.jsx`) e integração de `EditProfileForm.jsx`
- **Status:** `PENDENTE`
- **Objetivo:** Substituir o stub `<p>Avatar</p>` por um painel funcional do usuário autenticado e corrigir/integrar a edição de credenciais em `EditProfileForm.jsx`.
- **Descrição do escopo:**
  1. Implementar `Avatar.jsx` exibindo identidade do usuário logado (e-mail/iniciais), botão `EDITAR_PERFIL` (muda sidebar para `'edit'`) e botão `ENCERRAR_SESSÃO` (executa logout).
  2. Em `EditProfileForm.jsx`, adicionar `id="edit-profile-form"` ao `<form>` e `form="edit-profile-form"` ao botão `ATUALIZAR_DADOS`; pré-preencher o e-mail atual do usuário; permitir atualizar e-mail e/ou nova senha sem obrigar alterar ambos; remover `console.log(email, password)`; integrar `authService.updateProfile(...)` com feedback via `sonner` e botão "Voltar".
- **Requisitos relacionados:** `RF-009`, `RF-010`, `RF-014`, `RNF-001`, `RNF-004`, `RNF-007`, `RNF-012`
- **Regras de negócio envolvidas:** `BR-005`, `BR-006`, `BR-008`, `BR-012`, `BR-014`
- **Dependências:** `TASK-006`, `TASK-011`.
- **Arquivos e módulos envolvidos:** `src/components/Avatar.jsx`, `src/components/EditProfileForm.jsx`, `src/services/authService.js`.
- **Orientações técnicas:** Confirmar se campos adicionais de perfil (nome/foto) serão incluídos conforme Seção 11 de `PRODUCT_SPEC.md`; caso não confirmados ainda, manter escopo estritamente em e-mail e senha.
- **Restrições de implementação:** Não permitir edição de perfil sem usuário autenticado; nunca logar credenciais.
- **Critérios de aceitação:**
  1. Usuário logado vê `Avatar.jsx` estilizado com e-mail, acesso a edição e logout funcional.
  2. Clicar em `ATUALIZAR_DADOS` submete o formulário e chama `authService.updateProfile`.
  3. Erros e sucessos exibem toast padronizado.
- **Testes necessários:** `TEST-009`, `TEST-010`, `TEST-015`.
- **Resultado esperado:** Gestão completa de sessão e credenciais do usuário autenticado.

---

## Fase 04 — Catálogo e Experiência da Trilha Neon

### Etapa 04.01 — Página Inicial (`Home`), `NotFound` e Evolução das Trilhas

#### TASK-014 — Correção de caminhos, chaves React e estilização responsiva de `Home.jsx`
- **Status:** `PENDENTE`
- **Objetivo:** Corrigir os bugs funcionais de `Home.jsx` (caminho inválido `../../public/img/`, case de `electronjs`, falta de `key`) e construir uma grade responsiva estilizada no tema Vaporwave.
- **Descrição do escopo:** Substituir `../../public/img/${techName}.png` por `/img/${techName}.png`; adicionar `key={techName}` no `map`; estruturar lista de objetos com `{ slug, label, img }` (ex.: `HTML5`, `CSS3`, `JavaScript`, `React`, `Node.js`, `Express`, `PostgreSQL`, `MongoDB`, `Electron.js`, `GitHub`, `Linux`); estilizar em grid responsivo (`grid-cols-2 sm:grid-cols-3 lg:grid-cols-4`) com cards neon/hover dentro do `CardContent`.
- **Requisitos relacionados:** `RF-011`, `RNF-005`, `RNF-007`, `RNF-008`
- **Regras de negócio envolvidas:** `BR-001`, `BR-010`
- **Dependências:** `TASK-003`.
- **Arquivos e módulos envolvidos:** `src/pages/Home.jsx`, `public/img/*`.
- **Orientações técnicas:** Usar `loading="lazy"` e dimensões consistentes (`object-contain`) nas imagens para evitar distorção e layout shift.
- **Restrições de implementação:** Não incluir `bootstrap`, `redux` ou `sequelize` na lista até confirmação da lacuna 2 em `PRODUCT_SPEC.md`.
- **Critérios de aceitação:**
  1. Todas as 11 imagens carregam sem erro 404 em `npm run dev` e `npm run preview`.
  2. Nenhum warning React de prop `key` ausente no console.
  3. Grade responsiva legível e visualmente coerente com o tema Vaporwave.
- **Testes necessários:** `TEST-011`.
- **Resultado esperado:** Catálogo visual da Trilha Neon funcional, sem imagens quebradas e pronto para interação.

#### TASK-015 — Estilização de `NotFound.jsx` (404) e definição da rota raiz `/`
- **Status:** `PENDENTE`
- **Objetivo:** Dar identidade visual Vaporwave à página `NotFound.jsx` com ação de retorno e eliminar a renderização vazia `<></>` na rota `/` conforme estado de autenticação.
- **Descrição do escopo:** Estilizar `src/pages/NotFound.jsx` com mensagem clara de erro 404 e botão de retorno para `/home` (se logado) ou `/` (se deslogado); ajustar rota `/` em `src/App.jsx` para redirecionar automaticamente usuários autenticados para `/home` (ou exibir tela de boas-vindas caso definido pelo produto).
- **Requisitos relacionados:** `RF-012`, `RNF-007`, `RNF-008`
- **Regras de negócio envolvidas:** `BR-009`
- **Dependências:** `TASK-011`.
- **Arquivos e módulos envolvidos:** `src/pages/NotFound.jsx`, `src/App.jsx`.
- **Orientações técnicas:** Garantir que um visitante deslogado acessando rota inexistente também receba tratamento claro (não fique preso sem `<main>` visível).
- **Restrições de implementação:** Manter consistência com os tokens CSS Vaporwave.
- **Critérios de aceitação:**
  1. Acessar `/rota-inexistente` exibe página 404 estilizada com botão funcional de retorno.
  2. Usuário autenticado acessando `/` é direcionado para `/home` sem tela vazia.
- **Testes necessários:** `TEST-012`.
- **Resultado esperado:** Fluxo de rotas completo sem telas em branco ou becos sem saída.

#### TASK-016 — Detalhamento interativo das trilhas tecnológicas *(Bloqueada por especificação)*
- **Status:** `BLOQUEADA` *(Aguardando resposta às lacunas 1 e 2 da Seção 11 de `PRODUCT_SPEC.md`)*
- **Objetivo:** Permitir que o usuário clique em uma tecnologia na `Home` e navegue para o conteúdo detalhado da trilha correspondente.
- **Descrição do escopo:** A ser detalhado após definição humana do modelo de conteúdo (módulos, aulas, links externos, progresso ou avaliação).
- **Requisitos relacionados:** `RF-013`
- **Regras de negócio envolvidas:** `BR-010`
- **Dependências:** Definição humana em `PRODUCT_SPEC.md` + `TASK-014`.
- **Arquivos e módulos envolvidos:** `src/pages/Home.jsx`, novas rotas/páginas em `src/pages/` (a definir).
- **Orientações técnicas:** Não iniciar implementação antes de atualizar `PRODUCT_SPEC.md`, `REQUIREMENTS.md` e `ARCHITECTURE.md` com o escopo aprovado.
- **Restrições de implementação:** Proibido inventar estrutura de cursos/módulos/progresso sem aprovação prévia.
- **Critérios de aceitação:** A definir após aprovação da especificação.
- **Testes necessários:** `TEST-013`.
- **Resultado esperado:** Navegação aprofundada da Trilha Neon alinhada ao escopo definido pelo dono do produto.

---

## Fase 05 — Qualidade, Testes Automatizados e Preparação para Deploy

### Etapa 05.01 — Cobertura Automatizada, Auditoria e Documentação Pública

#### TASK-017 — Configuração de Vitest + React Testing Library e criação da suíte `TEST-001` a `TEST-015`
- **Status:** `PENDENTE`
- **Objetivo:** Introduzir verificação automatizada para todos os fluxos críticos da aplicação.
- **Descrição do escopo:** Instalar `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event` e `jsdom`; adicionar scripts `test` e `test:run` ao `package.json`; implementar testes cobrindo `RootLayout` (`TEST-001`), `useAppTransition` (`TEST-002`), máquina de estados da sidebar (`TEST-003`), `SendInviteToken` (`TEST-004`), `CreateProfileForm` (`TEST-005`), `LoginForm` (`TEST-006`), `ProtectedRoute`/sessão (`TEST-007`), recuperação de senha (`TEST-008`), `Avatar` (`TEST-009`), `EditProfileForm` (`TEST-010`), `Home` (`TEST-011`), `NotFound` (`TEST-012`), `Toaster` (`TEST-014`) e verificações de segurança/lint/build (`TEST-015`).
- **Requisitos relacionados:** `RNF-010`, `RNF-011`
- **Regras de negócio envolvidas:** Todas (`BR-001` a `BR-014`).
- **Dependências:** `TASK-002` (setup pode ser adiantado para rodar desde a Fase 02, mas cobertura completa depende das Fases 02–04).
- **Arquivos e módulos envolvidos:** `package.json`, `vite.config.js`, `src/test/setup.js` (novo), `src/**/*.test.jsx` (novos).
- **Orientações técnicas:** Mockar `src/services/authService.js` e `src/services/inviteService.js` nos testes de UI para execução determinística e offline.
- **Restrições de implementação:** Nenhum teste deve depender de credenciais reais ou conexão de internet.
- **Critérios de aceitação:**
  1. `npm run test:run` executa e aprova 100% dos testes implementados.
  2. Todos os `RF-001` a `RF-014` (exceto `RF-013` se ainda bloqueado) possuem cobertura automatizada.
- **Testes necessários:** `TEST-001` a `TEST-015`.
- **Resultado esperado:** Rede de segurança automatizada impedindo regressões em futuras sessões agênticas.

#### TASK-018 — Auditoria final de acessibilidade, desempenho, `README.md` e verificação de produção
- **Status:** `PENDENTE`
- **Objetivo:** Garantir prontidão para deploy em produção e substituir o `README.md` de template por documentação real do projeto.
- **Descrição do escopo:** Revisar contraste/acessibilidade por teclado; verificar tamanho do vídeo/imagens e otimização do build `dist/`; reescrever `README.md` com visão geral do CodeWave Interface / Trilha Neon, pré-requisitos, variáveis `.env.local`, comandos e link para `document/`; validar execução em `npm run build && npm run preview`.
- **Requisitos relacionados:** `RNF-005`, `RNF-007`, `RNF-008`, `RNF-009`, `RNF-010`
- **Regras de negócio envolvidas:** `BR-011`
- **Dependências:** `TASK-014`, `TASK-015`, `TASK-017`.
- **Arquivos e módulos envolvidos:** `README.md`, `index.html`, `dist/` (verificação).
- **Orientações técnicas:** Validar também arquivo de rewrite SPA caso o provedor de deploy escolhido exija (`vercel.json`, `_redirects`, etc.).
- **Restrições de implementação:** Não expor chaves reais no `README.md`.
- **Critérios de aceitação:**
  1. `README.md` descreve fielmente o projeto (sem texto genérico do template Vite).
  2. `npm run lint`, `npm run test:run` e `npm run build` passam com zero erros.
  3. Navegação completa verificada em `vite preview` em mobile e desktop.
- **Testes necessários:** `TEST-015` + checklist manual em `vite preview`.
- **Resultado esperado:** Versão 1.0 pronta para publicação com documentação completa e consistente.
