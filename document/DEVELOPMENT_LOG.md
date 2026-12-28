# DEVELOPMENT_LOG.md — Histórico de Desenvolvimento

**Projeto:** CodeWave Interface (`Trilha Neon` v1.0)  
**Finalidade:** Diário técnico cronológico de alterações relevantes, decisões, problemas identificados e evolução do repositório.

> [!NOTE]
> Este documento preserva o histórico cronológico. Para o estado vigente do produto, arquitetura e execução, consulte [PRODUCT_SPEC.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/PRODUCT_SPEC.md), [ARCHITECTURE.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/ARCHITECTURE.md) e [IMPLEMENTATION_STATUS.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/IMPLEMENTATION_STATUS.md).

---

## 2026-12-27 — Redesign Total do CSS: Vaporwave + Cyberpunk + Glassmorphism (Estética Anime OVA Anos 80/90)

### Contexto
A paleta anterior parecia estática/chapada; o usuário solicitou uma reconstrução completa do CSS unindo Vaporwave, Cyberpunk e Glassmorphism com riqueza de microdetalhes inspirada em OVAs de anime dos anos 80 e 90.

### Alterações
- `src/index.css`: reescrita integral do sistema visual com:
  - Palco atmosférico vivo (`.ova-stage`), grade 3D synthwave animada em perspectiva (`.ova-horizon-grid`), orbes luminosos flutuantes (`.ova-orb-*`) e overlay CRT Trinitron com scanlines sutis, vinheta e feixe periódico (`.ova-crt-overlay`).
  - Vidro fosco multicamada real (`.ova-glass-panel`, `.ova-glass-inset`, `[data-slot="sidebar-inner"]`) com `backdrop-filter: blur(...) saturate(...)`, brilho especular superior e borda cromática ciano/magenta.
  - Microdetalhes HUD de OVA: cantoneiras de mira (`.ova-hud-frame`), faixa cyber diagonal (`.ova-hazard-strip`), divisórias laser animadas (`.ova-laser-line`), títulos com aberração cromática/fósforo pulsante (`.ova-chromatic-title`), LEDs de telemetria (`.ova-led`), cursor piscante (`.ova-cursor`), cards holográficos com varredura luminosa no hover (`.ova-holo-card`), botões cyber com reflexo (`.ova-btn-cyber`), inputs CRT (`.ova-input-hud`) e scrollbar neon.
  - Suporte completo a `@media (prefers-reduced-motion: reduce)` preservando acessibilidade (`RNF-007`).
- Aplicados os novos estilos e detalhes HUD (códigos `MOD.01..11`, telemetria `SYS.01 / REC 60Hz`, acentos em katakana) em `DashboardLayout`, `AuthLayout`, `AppSidebar`, `NavMain`, `NavUser`, `SiteHeader`, `TechCatalog` e todas as páginas (`LoginPage`, `InvitePage`, `RegisterPage`, `ForgotPasswordPage`, `ProfilePage`, `NotFoundPage`).

### Resultado
`npm run lint` e `npm run build` aprovados.

---

## 2026-12-27 — Varredura e Limpeza de Resíduos Legados

### Contexto
Auditoria completa do repositório para eliminar quaisquer arquivos, atributos, dependências e referências documentais remanescentes das estruturas removidas.

### Alterações
- Removidos primitivos shadcn sem uso em `src/components/ui/`: `accordion.jsx`, `slider.jsx` e `table.jsx`.
- Removido atributo morto `id="catalogo"` em `src/components/dashboard/TechCatalog.jsx`.
- Desinstaladas dependências mortas `cn` (instalada indevidamente pelo CLI shadcn) e `vite-tsconfig-paths` (substituída pelo alias nativo do Vite 8).
- Atualizados `document/codewave-trilha-neon.excalidraw`, `PRODUCT_SPEC.md`, `ARCHITECTURE.md`, `IMPLEMENTATION_PLAN.md` e `IMPLEMENTATION_STATUS.md` para refletir fielmente a base minimalista atual.

### Resultado
`npm run lint` e `npm run build` aprovados sem resíduos de código legado.

---

## 2026-12-27 — Simplificação da Sidebar e da HomePage (Remoção de Redundâncias)

### Contexto
Revisão visual do usuário identificou redundâncias na sidebar (`Catálogo Completo` e `Meu Perfil`, já acessível pelo dropdown do avatar) e na `HomePage` (`SectionCards` e `TechTable`), optando por manter apenas o container `CATÁLOGO_TRILHA_NEON`.

### Alterações
- Removidos `src/components/dashboard/NavSecondary.jsx`, `src/components/dashboard/SectionCards.jsx` e `src/components/dashboard/TechTable.jsx`.
- Simplificados `src/components/dashboard/AppSidebar.jsx` e `src/pages/HomePage.jsx` para renderizar exclusivamente os filtros de categoria na sidebar e o container `TechCatalog` na `Home`.
- Atualizados `PRODUCT_SPEC.md`, `REQUIREMENTS.md`, `ARCHITECTURE.md`, `IMPLEMENTATION_PLAN.md` e `IMPLEMENTATION_STATUS.md`.

### Resultado
`npm run lint` e `npm run build` aprovados.

---

## 2026-12-27 — Correção de Crash no Dashboard em Desktop (`TooltipProvider` ausente)

### Contexto
Ao acessar `/home` em telas desktop (`>= 768px`), a página ficava em branco, enquanto em telas pequenas (`< 768px`) carregava normalmente ao atualizar.

### Causa Raiz
No shadcn/ui v4 (`radix-nova`), `SidebarProvider` não envolve automaticamente os filhos em `TooltipProvider`, mas `SidebarMenuButton` renderiza `<Tooltip>` sempre que recebe a prop `tooltip`. Em mobile o `Sheet` inicia fechado (não montando a sidebar), mas em desktop a sidebar monta imediatamente e o Radix `Tooltip` lançava erro de runtime por ausência de `TooltipProvider`.

### Alterações
- `src/main.jsx`: envolvimento da árvore raiz em `<TooltipProvider>` importado de `@/components/ui/tooltip`.

### Resultado
`npm run lint` e `npm run build` aprovados; dashboard renderiza corretamente em desktop e mobile.

### Documentos afetados
- `document/DEVELOPMENT_LOG.md`

---

## 2026-12-27 — Adição do Modo Preview Local (`PREVIEW_DEV`, Exclusivo `DEV`)

### Contexto
Necessidade de navegar em todas as telas do projeto localmente durante o desenvolvimento (incluindo o dashboard protegido `/home`, `/perfil` e `/cadastro`) sem depender de credenciais de teste no Supabase.

### Alterações
- `src/context/AuthContext.jsx`: adicionado estado `devPreview` com `enterDevPreview()` e `isDevPreview`, persistido em `sessionStorage` apenas quando `import.meta.env.DEV === true` e limpo no `signOut()`.
- `src/pages/LoginPage.jsx`: adicionado botão `PREVIEW_DEV` apenas em `DEV`.
- `src/pages/InvitePage.jsx`: adicionado botão `SIMULAR_CONVITE_VÁLIDO [DEV]` apenas em `DEV` para acessar `/cadastro`.
- `src/components/dashboard/SiteHeader.jsx` e `src/pages/ProfilePage.jsx`: exibição de badge `dev_preview` e bloqueio seguro de mutação no perfil em modo simulado (ambos condicionados a `import.meta.env.DEV`).

### Decisões
- Mantida a solução mais enxuta possível (apenas botões de preview condicionados a `import.meta.env.DEV`, sem listeners globais de teclado). Todo o código de preview é eliminado pelo bundler no build de produção (`npm run build`), preservando `BR-001` e `RNF-004`.

### Resultado
`npm run lint` e `npm run build` aprovados; verificação no bundle `dist/` confirma remoção completa das rotinas de preview em produção.

### Documentos afetados
- `document/IMPLEMENTATION_STATUS.md`
- `document/DEVELOPMENT_LOG.md`

---

## 2026-12-27 — Atualização de Dependências e Reconstrução Completa (`AuthLayout` + `shadcn dashboard-01`)

### Contexto
Após revisão arquitetural aprovada pelo dono do produto, decidiu-se refazer a camada de interface e roteamento no início do MVP para eliminar over-engineering (`RootLayout` com sidebar dupla-função e `useAppTransition` com 4 timers encadeados), replicar o layout base `shadcn/ui dashboard-01`, atualizar todas as dependências às versões estáveis mais recentes e limpar o diagrama Excalidraw removendo as mecânicas abandonadas.

### Alterações
- **Dependências atualizadas (`npm outdated` limpo):** React `19.3.1`, Vite `8.4.6`, React Router `8.5.5`, Tailwind CSS `4.3.5`, shadcn `4.24.1`, Radix UI `1.10.1`, Lucide React `1.96.0`, ESLint `10.17.0`, `@babel/core` `8.1.9`; instalados `@supabase/supabase-js` `2.121.0`, `sonner` `2.0.8`, `@fontsource/vt323`, `@fontsource/monoton` e `@fontsource/press-start-2p`.
- **Primitivos shadcn adicionados:** `avatar`, `badge`, `breadcrumb`, `dropdown-menu` e `table` (corrigidos imports gerados `from "cn"` → `from "@/lib/utils"`).
- **Excalidraw atualizado:** [codewave-trilha-neon.excalidraw](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/codewave-trilha-neon.excalidraw) reescrito com foco exclusivo na arquitetura vigente (`AuthLayout`, `DashboardLayout` réplica `dashboard-01` e camadas).
- **Saneamento:** removidos `RootLayout.jsx`, `useAppTransition.jsx`, `useSupabase.jsx`, `useAxios.jsx`, formulários antigos e `src/components/context/`; renomeado `public/img/Electronjs.png` → `public/img/electronjs.png`; `vite.config.js` atualizado para alias nativo `@`; `src/hooks/use-mobile.js` reescrito com `useSyncExternalStore` (compatível com `eslint-plugin-react-hooks` v7).
- **Nova arquitetura implementada:**
  - Infraestrutura: `.env.example`, `supabase/migrations/001_invite_keys.sql`, `src/lib/supabase.js`, `src/services/{authService,inviteService}.js`, `src/data/technologies.js`, `src/context/AuthContext.jsx`.
  - Layouts e Guards: `AuthLayout.jsx`, `DashboardLayout.jsx`, `ProtectedRoute.jsx`, `PublicOnlyRoute.jsx`.
  - Blocos `dashboard-01`: `AppSidebar`, `NavMain`, `NavSecondary`, `NavUser`, `SiteHeader`, `SectionCards`, `TechCatalog`, `TechTable`.
  - Páginas: `LoginPage`, `InvitePage`, `RegisterPage`, `ForgotPasswordPage`, `HomePage`, `ProfilePage`, `NotFoundPage`.

### Decisões
- Separação definitiva entre `AuthLayout` (rotas públicas) e `DashboardLayout` (`SidebarProvider` + `AppSidebar variant="inset"` + `SidebarInset` + `SiteHeader`).
- Degradação graciosa em `src/lib/supabase.js` quando `.env.local` ainda não existir, preservando `BR-001` (sem bypass de login).
- Regra `react-refresh/only-export-components: 'off'` limitada a `src/components/ui/**/*.{js,jsx}` em `eslint.config.js` para compatibilidade com os exports `cva` do shadcn/ui.

### Problemas identificados / Pendências
- Chunk JS principal de `536 kB` (otimizável via lazy loading na `TASK-018`).
- Validação E2E contra Supabase real aguarda `.env.local` e aplicação da migration `001_invite_keys.sql` no projeto remoto.
- Suíte automatizada Vitest pendente (`TASK-017`).

### Resultado
`npm run lint` aprovado (0 erros/warnings), `npm run build` aprovado (`1.52s`), zero `console.log`/`alert()` em `src/`.

### Documentos afetados
- `AGENTS.md`
- `document/PRODUCT_SPEC.md`
- `document/REQUIREMENTS.md`
- `document/ARCHITECTURE.md`
- `document/IMPLEMENTATION_PLAN.md`
- `document/IMPLEMENTATION_STATUS.md`
- `document/DEVELOPMENT_LOG.md`
- `document/codewave-trilha-neon.excalidraw`

---

## 2026-12-27 — Implantação da Governança Documental e Auditoria Integral do Repositório

### Contexto
Adição do manual de metodologia [DOCUMENTATION_STANDARD.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/DOCUMENTATION_STANDARD.md) ao projeto e necessidade de estabelecer a documentação completa de governança agêntica a partir da análise real de todo o código-fonte, configurações e histórico Git.

### Alterações
- Criado [PRODUCT_SPEC.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/PRODUCT_SPEC.md) formalizando o domínio **Trilha Neon v1.0**, atores, jornadas, entidades, regras de negócio (`BR-001` a `BR-014`) e lacunas de especificação em aberto.
- Criado [REQUIREMENTS.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/REQUIREMENTS.md) com requisitos funcionais (`RF-001` a `RF-014`), não funcionais (`RNF-001` a `RNF-012`) e matriz de rastreabilidade (`BR → RF/RNF → TASK → TEST`).
- Criado [ARCHITECTURE.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/ARCHITECTURE.md) espelhando a stack exata, estrutura real de pastas, arquitetura alvo com Supabase/RLS e decisões arquiteturais (`ADR-001` a `ADR-007`).
- Criado [IMPLEMENTATION_PLAN.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/IMPLEMENTATION_PLAN.md) decompondo o projeto em 5 Fases e 18 tarefas especificadas (`TASK-001` a `TASK-018`).
- Criado [IMPLEMENTATION_STATUS.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/IMPLEMENTATION_STATUS.md) com estado operacional real, inventário de bugs e seção `HANDOFF`.
- Criado [AGENTS.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/AGENTS.md) na raiz do repositório como contrato operacional para agentes de IA.

### Decisões
- Mantidos todos os documentos de especificação/planejamento dentro da pasta existente `document/` (ao lado de `DOCUMENTATION_STANDARD.md`), mantendo apenas `AGENTS.md` na raiz do repositório.
- Lacunas de negócio ainda não definidas no código (ex.: comportamento ao clicar nas tecnologias da `Home`, revisão do limite de senha de 10 caracteres, campos extras de perfil) foram registradas explicitamente como **[A DEFINIR]** em vez de assumidas.
- Definida a estratégia alvo de segurança para `invite_keys` via RLS + funções RPC no Supabase (`ADR-003`) e camada centralizada `src/services/` (`ADR-004`).

### Problemas identificados na auditoria do código
- `node_modules/` ausente no workspace (`npm run lint` e `npm run build` retornam exit code `127`).
- `logged` hardcoded como `true` em `src/components/context/index.jsx`.
- Login mockado (`const success = true`) e `console.log(email, password)` em `LoginForm.jsx`, `CreateProfileForm.jsx` e `EditProfileForm.jsx`.
- Botões `type="submit"` fora do `<form>` sem atributo `form="..."` em `CreateProfileForm.jsx`, `EditProfileForm.jsx` e `SendInviteToken.jsx`; handler fora do componente e `loading` não reativo em `SendInviteToken.jsx`.
- Estado `isMainVisible` não compartilhado em `useAppTransition.jsx` e timers sem cleanup.
- Caminhos quebrados `../../public/img/...`, divergência de case (`Electronjs.png` vs `electronjs`) e prop `key` ausente em `Home.jsx`.
- Fontes `VT323`, `Monoton` e `Press Start 2P` referenciadas em `src/index.css` sem estarem importadas.
- Duplicidade de pastas de hooks (`src/hooks/` e `src/components/hooks/`) e arquivo vazio `useAxios.jsx`.

### Resultado
Baseline documental completa e rastreável criada sem modificar código de produção. Ambiente pronto para iniciar `TASK-002`.

### Documentos afetados
- `AGENTS.md`
- `document/PRODUCT_SPEC.md`
- `document/REQUIREMENTS.md`
- `document/ARCHITECTURE.md`
- `document/IMPLEMENTATION_PLAN.md`
- `document/IMPLEMENTATION_STATUS.md`
- `document/DEVELOPMENT_LOG.md`

---

## 2026-08-06 — Snapshot de Interface Vaporwave, Formulários e Assets (`commit 6418a57`)

### Contexto
Registro de progresso acumulado no repositório antes da formatação do computador do desenvolvedor (`save all changes to format pc`).

### Alterações
- Removida a página simples `src/pages/Login.jsx` em favor de um layout raiz persistente (`src/pages/RootLayout.jsx`) com vídeo ambiente (`src/assets/img/background.mp4`), janela central translúcida e `Sidebar` flutuante à direita.
- Adicionados componentes shadcn/ui em `src/components/ui/`: `accordion`, `card`, `input`, `label`, `separator`, `sheet`, `sidebar`, `skeleton`, `slider`, `tooltip` e `src/hooks/use-mobile.js`.
- Criados formulários e componentes de domínio: `LoginForm.jsx`, `SendInviteToken.jsx`, `CreateProfileForm.jsx`, `EditProfileForm.jsx` e stub `Avatar.jsx`.
- Criada página `src/pages/Home.jsx` referenciando 11 tecnologias e adicionados assets em `public/img/` e `src/assets/img/`.
- Criado contexto global (`src/components/context/MyContext.jsx`, `index.jsx`) e hooks iniciais (`useAppTransition.jsx`, rascunho comentado `useSupabase.jsx`, arquivo vazio `useAxios.jsx`).
- Refinado o tema Vaporwave e mapeamento de variáveis shadcn em `src/index.css`.

### Decisões
- Adoção de layout shell único com autenticação em painel lateral flutuante em vez de página isolada de login.
- Fixação do tema Vaporwave sem alternância para modo claro (registrada em comentário em `src/index.css`).
- Direcionamento planejado para validação de convites via tabela `invite_keys` no Supabase e toasts via `sonner` (esboçado em `useSupabase.jsx`).

### Problemas identificados
- Snapshot salvo em estado intermediário de desenvolvimento, deixando integrações pendentes, formulários parcialmente desconectados e código comentado de navegação da sidebar em `RootLayout.jsx`.

### Resultado
Protótipo visual avançado salvo com segurança no Git antes da formatação da máquina.

### Documentos afetados
- Reconstruído retrospectivamente na criação da governança documental em `2026-12-27`.

---

## 2026-03-22 — Commit Inicial do Projeto (`commit b10ed3a`)

### Contexto
Criação do repositório `codewave-interface` com base moderna React + Vite + Tailwind CSS v4 + shadcn/ui.

### Alterações
- Configurados `package.json`, `vite.config.js` (com React Compiler e `vite-tsconfig-paths`), `eslint.config.js`, `jsconfig.json`, `components.json`, `index.html` (`data-theme="vaporwave"`).
- Criados `src/main.jsx`, `src/App.jsx`, `src/index.css`, `src/lib/utils.js`, `src/components/ui/button.jsx` e páginas iniciais `src/pages/Login.jsx` e `src/pages/NotFound.jsx`.

### Decisões
- Stack baseada em React 19, Vite 8, React Router 7, Tailwind CSS v4 e shadcn/ui (`radix-nova`) em JavaScript (JSX).

### Resultado
Fundação técnica inicial versionada na branch `main`.

### Documentos afetados
- Reconstruído retrospectivamente na criação da governança documental em `2026-12-27`.
