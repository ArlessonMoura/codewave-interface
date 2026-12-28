# ARCHITECTURE.md — Arquitetura e Decisões Técnicas

**Projeto:** CodeWave Interface (`Trilha Neon` v1.0)  
**Versão:** 1.2  
**Última atualização:** 2026-12-28  
**Diagrama visual:** [codewave-trilha-neon.excalidraw](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/codewave-trilha-neon.excalidraw)  
**Referências:** [PRODUCT_SPEC.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/PRODUCT_SPEC.md) | [REQUIREMENTS.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/REQUIREMENTS.md)

---

## 1. Stack Tecnológica e Versões Vigentes (`package.json`)

Todas as dependências foram atualizadas para as versões estáveis mais recentes em `2026-12-27`:

| Categoria | Tecnologia | Versão Instalada (`package.json`) | Papel na Aplicação |
| --- | --- | --- | --- |
| **Runtime / Gerenciador** | Node.js / npm | `v26.8.1` / `11.19.0` | Execução local, scripts e build |
| **Bundler / Dev Server** | Vite | `^8.4.6` | HMR rápido e build estático SPA |
| **Framework UI** | React / React DOM | `^19.3.1` | Componentes SPA declarativos |
| **Compilação** | `@vitejs/plugin-react`, `babel-plugin-react-compiler`, `@rolldown/plugin-babel`, `@babel/core` | `^6.4.0` / `^1.0.0` / `^0.3.2` / `^8.1.9` | Fast Refresh e otimização automática pelo React Compiler |
| **Roteamento** | `react-router` | `^8.5.5` | Rotas reais, layouts aninhados (`Outlet`) e guards |
| **Estilização** | `tailwindcss`, `@tailwindcss/vite`, `tw-animate-css`, `tailwind-merge`, `clsx`, `class-variance-authority` | `^4.3.5` / `^4.3.5` / `^1.5.0` / `^3.7.3` / `^2.1.1` / `^0.7.1` | Tailwind CSS v4 + design tokens Vaporwave |
| **Componentes UI** | `shadcn` (`radix-nova`) + `radix-ui` + `lucide-react` | `^4.24.1` / `^1.10.1` / `^1.96.0` | Primitivos acessíveis para `dashboard-01` e formulários |
| **Notificações** | `sonner` | `^2.0.8` | Toasts padronizados no tema escuro |
| **BaaS / Auth / Dados** | `@supabase/supabase-js` | `^2.121.0` | Autenticação JWT e chamadas RPC/PostgreSQL |
| **Tipografia** | `@fontsource/vt323`, `@fontsource/monoton`, `@fontsource/press-start-2p`, `@fontsource-variable/geist` | `^6.0.1` / `^6.0.0` / `^6.0.0` / `^6.0.1` | Fontes Vaporwave/terminal + sans legível |
| **Qualidade / Lint** | `eslint`, `@eslint/js`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `globals` | `^10.17.0` / `^10.0.1` / `^7.1.1` / `^0.5.8` / `^17.15.1` | Análise estática e regras de Hooks |

---

## 2. Arquitetura Geral da Aplicação

A aplicação é uma **SPA client-side** organizada em **dois layouts de rota independentes** — eliminando estados acoplados e animações manuais via `setTimeout`:

1. **`AuthLayout` (Rotas Públicas):** envolve `/login`, `/convite`, `/cadastro` e `/recuperar-chave` dentro de `PublicOnlyRoute`, apresentando a abertura animada OVA 1988 (`11,15s`, `opening-mecha.webm` VP9 `372 KB` + fallback `opening-mecha.mp4` H.264, color-graded e full-bleed 16:9) e o card glassmorphism HUD posicionado à direita em desktop sem obstruir a cena.
2. **`DashboardLayout` (Rotas Protegidas — Réplica fiel `shadcn dashboard-01`):** envolve `/home` e `/perfil` dentro de `ProtectedRoute`, compondo `<SidebarProvider>`, `<AppSidebar variant="inset" />`, `<SidebarInset>` e `<SiteHeader />`.

```mermaid
flowchart TD
    Browser["Navegador"] --> MainJSX["src/main.jsx (AuthProvider + BrowserRouter + Toaster)"]
    MainJSX --> AppJSX["src/App.jsx (Routes)"]

    AppJSX --> PublicGuard["PublicOnlyRoute"]
    PublicGuard --> AuthLayout["layouts/AuthLayout.jsx (opening-mecha.webm/.mp4 + Card HUD)"]
    AuthLayout --> LoginPage["/login -> LoginPage"]
    AuthLayout --> InvitePage["/convite -> InvitePage"]
    AuthLayout --> RegisterPage["/cadastro -> RegisterPage"]
    AuthLayout --> ForgotPage["/recuperar-chave -> ForgotPasswordPage"]

    AppJSX --> ProtectedGuard["ProtectedRoute"]
    ProtectedGuard --> DashboardLayout["layouts/DashboardLayout.jsx (shadcn dashboard-01)"]
    DashboardLayout --> AppSidebar["components/dashboard/AppSidebar (variant='inset')"]
    DashboardLayout --> SidebarInset["SidebarInset (SiteHeader + Outlet)"]
    SidebarInset --> HomePage["/home -> HomePage (TechCatalog)"]
    SidebarInset --> TrackDetailPage["/trilha/:slug -> TrackDetailPage (Módulos & Tópicos)"]
    SidebarInset --> ProfilePage["/perfil -> ProfilePage"]

    AppJSX --> NotFoundPage["* -> NotFoundPage (404)"]

    AuthLayout --> Services["services/ (authService, inviteService)"]
    DashboardLayout --> Services
    Services --> SupabaseClient["lib/supabase.js"]
    SupabaseClient --> SupabaseCloud["Supabase Cloud (Auth + PostgreSQL + RLS/RPC)"]
```

---

## 3. Estrutura de Pastas do Repositório

```text
codewave-interface/
├── AGENTS.md                        # Contrato operacional para agentes de IA
├── .env.example                     # Referência das variáveis VITE_SUPABASE_*
├── README.md                        # Documentação inicial do projeto
├── components.json                  # Configuração CLI shadcn/ui (radix-nova, JSX)
├── eslint.config.js                 # ESLint 10 flat config
├── index.html                       # lang="pt-BR", data-theme="vaporwave"
├── jsconfig.json                    # Alias @/* -> ./src/*
├── package.json                     # Dependências atualizadas e scripts
├── vite.config.js                   # Vite 8 + Tailwind v4 + React Compiler
├── document/                        # Documentação de governança + diagrama Excalidraw
│   ├── DOCUMENTATION_STANDARD.md
│   ├── PRODUCT_SPEC.md
│   ├── REQUIREMENTS.md
│   ├── ARCHITECTURE.md
│   ├── IMPLEMENTATION_PLAN.md
│   ├── IMPLEMENTATION_STATUS.md
│   ├── DEVELOPMENT_LOG.md
│   └── codewave-trilha-neon.excalidraw
├── supabase/
│   └── migrations/
│       ├── 001_invite_keys.sql      # Schema, RLS e RPCs de invite_keys
│       └── 002_bootcamp_core.sql    # Domínio do Bootcamp: profiles, cohorts, enrollments, user_topic_progress, project_submissions + RLS
├── public/
│   └── img/                         # 17 emblemas vetoriais SVG (/img/*.svg, ~20 KB total)
│       ├── aws.svg
│       ├── bootstrap.svg
│       ├── css3.svg
│       ├── electronjs.svg
│       ├── express.svg
│       ├── fundamentos.svg
│       ├── github.svg
│       ├── html5.svg
│       ├── javascript.svg
│       ├── linux.svg
│       ├── mongodb.svg
│       ├── nodejs.svg
│       ├── postgre.svg
│       ├── react-native.svg
│       ├── react.svg
│       ├── sequelize.svg
│       └── tailwind.svg
└── src/
    ├── main.jsx                     # Bootstrap (AuthProvider, BrowserRouter, Toaster)
    ├── App.jsx                      # Mapa completo de rotas públicas, privadas e 404
    ├── index.css                    # Tailwind v4 + fontes + tokens Vaporwave/OVA
    ├── assets/
    │   └── img/                     # opening-mecha.webm e opening-mecha.mp4
    ├── context/
    │   └── AuthContext.jsx          # Estado global enxuto de sessão + hook useAuth()
    ├── data/
    │   └── technologies.js          # Catálogo oficial das 17 trilhas em 4 blocos (bootcampjs.netlify.app) + COURSE_META
    ├── hooks/
    │   └── use-mobile.js            # Hook responsivo shadcn (< 768px)
    ├── lib/
    │   ├── utils.js                 # Utilitário cn()
    │   └── supabase.js              # Instância única do cliente Supabase
    ├── services/
    │   ├── authService.js           # Operações de autenticação (Supabase Auth)
    │   ├── inviteService.js         # Validação e consumo atômico de invite_keys (RPC)
    │   └── progressService.js       # Leitura/persistência de progresso (ponto de sync com user_topic_progress)
    ├── layouts/
    │   ├── AuthLayout.jsx           # Layout público Vaporwave
    │   └── DashboardLayout.jsx      # Layout autenticado (réplica shadcn dashboard-01)
    ├── components/
    │   ├── ProtectedRoute.jsx       # Guarda para rotas autenticadas
    │   ├── PublicOnlyRoute.jsx      # Guarda para rotas exclusivas de visitantes
    │   ├── dashboard/               # Blocos modulares do layout dashboard-01
    │   │   ├── AppSidebar.jsx
    │   │   ├── NavMain.jsx
    │   │   ├── NavUser.jsx
    │   │   ├── SiteHeader.jsx
    │   │   └── TechCatalog.jsx
    │   └── ui/                      # Primitivos shadcn/ui (avatar, badge, breadcrumb, button, card, dropdown-menu, input, label, separator, sheet, sidebar, skeleton, tooltip)
    └── pages/
        ├── LoginPage.jsx
        ├── InvitePage.jsx
        ├── RegisterPage.jsx
        ├── ForgotPasswordPage.jsx
        ├── HomePage.jsx
        ├── TrackDetailPage.jsx
        ├── ProfilePage.jsx
        └── NotFoundPage.jsx
```

---

## 4. Camadas e Limites de Responsabilidade

| Camada | Localização | Responsabilidade | Restrição |
| --- | --- | --- | --- |
| **Roteamento e Guards** | `src/App.jsx`, `ProtectedRoute.jsx`, `PublicOnlyRoute.jsx` | Declarar rotas e controlar acesso por estado de sessão. | Sem chamadas HTTP ou lógica de formulário. |
| **Layouts** | `src/layouts/` | Fornecer o enquadramento estrutural (`AuthLayout` e `DashboardLayout`). | Não acoplar formulários de auth dentro da sidebar do dashboard. |
| **Páginas** | `src/pages/` | Compor blocos visuais e orquestrar interações de cada rota. | Não instanciar Supabase diretamente; usar `src/services/`. |
| **Blocos Dashboard & UI** | `src/components/dashboard/`, `src/components/ui/` | Componentes de apresentação reutilizáveis no padrão `dashboard-01`. | Primitivos `ui/` permanecem agnósticos de domínio. |
| **Contexto & Hooks** | `src/context/AuthContext.jsx`, `src/hooks/` | Manter sessão ativa, `loading`, `validatedInviteKey` e utilitários reativos. | Nunca guardar senhas em contexto; respeitar Rules of Hooks. |
| **Serviços e Infra** | `src/lib/supabase.js`, `src/services/` | Encapsular SDK Supabase e normalizar erros para a UI. | Sem dependência de componentes React ou manipulação de DOM. |

---

## 5. Integração Supabase, Modelagem de Dados e Segurança

- **Variáveis de ambiente (`.env.local`, nunca commitado):**
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`
- **Degradação segura (`isSupabaseConfigured`):** se as variáveis não existirem no ambiente local, `src/lib/supabase.js` exporta `supabase = null` e `isSupabaseConfigured = false`, evitando crash da SPA e exibindo aviso claro no `AuthLayout` sem conceder acesso indevido.
- **Tabela `public.invite_keys` + RLS + RPCs** (versionada em `supabase/migrations/001_invite_keys.sql`):
  - RLS ativado bloqueando `SELECT`/`INSERT`/`UPDATE`/`DELETE` diretos para `anon` e `authenticated`.
  - `validate_invite_key(p_key text) returns boolean` (`SECURITY DEFINER`): valida existência e `is_used = false` sem expor registros.
  - `consume_invite_key(p_key text) returns boolean` (`SECURITY DEFINER`): executa `UPDATE public.invite_keys SET is_used = true, used_by = auth.uid(), used_at = now() WHERE key = upper(trim(p_key)) AND is_used = false`, garantindo uso único e atômico.
- **Domínio Core do Bootcamp + RLS** (versionado em `supabase/migrations/002_bootcamp_core.sql`):
  - `public.profiles`: estende `auth.users` com `full_name`, `whatsapp`, `role` (`student|instructor|admin`) e vínculo de indicação (`referred_by_*`).
  - `public.cohorts`: turmas (20–30 alunos, >= 4h/semana, >= 10 meses, mensalidade base >= R\$ 170, flag `startup_challenge_enabled`); `invite_keys.cohort_id` vincula convites a uma turma específica.
  - `public.enrollments`: matrícula com `completed_main_bootcamp`, `has_extra_module` (controle de acesso ao Módulo Especial) e coluna gerada `monthly_discount_cents = (referral_count / 2) * 2000`.
  - `public.user_topic_progress`: persistência remota do progresso marcado em `/trilha/:slug` (RLS restrito ao próprio `auth.uid()` e leitura por staff).
  - `public.project_submissions`: submissões de projetos práticos individuais, em grupo ou desafio startup da turma (RLS restrito ao próprio aluno e revisão por staff).

---

## 6. Design System Vaporwave + `dashboard-01`

- Tema fixo `data-theme="vaporwave"` em `index.html`.
- Fontes carregadas localmente via `@fontsource`: `VT323` (`--font-terminal`), `Monoton` (`--font-monoton`), `Press Start 2P` (`--font-arcade`) e `Geist Variable` (`--font-body`) para garantir legibilidade superior em tabelas e métricas do dashboard preservando a estética terminal nos títulos, labels e ações.
- Tokens shadcn (`--sidebar`, `--sidebar-accent`, `--card`, `--border`, `--primary`, `--secondary`) alinhados à paleta neon (`#0d0221`, `#261447`, `#ff00d9`, `#00f5ff`, `#bcff00`).

---

## 7. Estratégia de Testes e Deploy

- **Build & Lint:** `npm run lint` (ESLint 10) e `npm run build` (Vite 8 → `dist/`).
- **Testes automatizados (Fase 05 — `TASK-017`):** Vitest + React Testing Library + `jsdom` com mocks de `src/services/*`.
- **Deploy:** SPA estática em `dist/` compatível com Vercel, Netlify ou Cloudflare Pages com fallback `/* -> /index.html`.

---

## 8. Registro de Decisões Arquiteturais (ADRs)

| ID | Decisão | Justificativa | Alternativas Consideradas | Consequências |
| --- | --- | --- | --- | --- |
| **ADR-001** | **React 19 + Vite 8 + React Compiler em JSX (versões estáveis mais atuais)** | Setup leve, build rápido e otimização automática de renderizações. | Next.js, TypeScript completo. | Requer disciplina com ESLint e testes; excelente velocidade de iteração no MVP. |
| **ADR-002** | **Réplica fiel do `shadcn/ui dashboard-01` (`variant="inset"`) com tema Vaporwave** | Substitui o `RootLayout` artesanal por uma arquitetura comprovada (`SidebarProvider` + `AppSidebar` + `SidebarInset` + `SiteHeader`), responsiva e acessível de fábrica. | Manter `RootLayout` com sidebar direita `40vw` e `useAppTransition`. | Elimina over-engineering, reduz bugs de layout e facilita escalar novas páginas/trilhas. |
| **ADR-003** | **Separação em `AuthLayout` (público) e `DashboardLayout` (autenticado) com rotas reais** | Cada tela de acesso (`/login`, `/convite`, `/cadastro`, `/recuperar-chave`) vira uma rota simples do React Router, eliminando booleans `landing`/`creating`/`editing` e timers encadeados. | Manter formulários de auth dentro da sidebar do dashboard. | Código drasticamente mais simples, URLs compartilháveis e histórico nativo do navegador funcionando. |
| **ADR-004** | **Camada de serviços centralizada (`src/services/`) e remoção de `useAxios.jsx` / `useAppTransition.jsx`** | Desacopla UI da SDK Supabase e remove abstrações mortas/frágeis. | Chamar `supabase` direto nos componentes. | Componentes limpos e fáceis de testar com mocks. |
| **ADR-005** | **Proteção de `invite_keys` via RLS + RPCs atômicas no Supabase** | Impede enumeração pública de convites e condição de corrida em cadastros simultâneos. | `SELECT`/`UPDATE` direto da tabela pelo frontend. | Segurança real no banco de dados com script SQL versionado. |
| **ADR-006** | **Emblemas vetoriais SVG em `/img/<slug>.svg` e hook único em `src/hooks/`** | Substitui PNGs pesados (`2,7 MB`) por vetores SVG dark-OVA (~20 KB totais), sem conflito com glassmorphism e sem falhas de case-sensitivity no Linux. | Manter PNGs pesados em `public/img/`. | Carregamento instantâneo, nitidez em qualquer DPI e caminhos previsíveis em dev e produção. |
| **ADR-007** | **Notificações padronizadas com `sonner` + tipografia `@fontsource`** | Substitui `alert()` nativo e garante carregamento determinístico das fontes Vaporwave sem depender de CDN externa. | Google Fonts via `<link>` externo e toast manual. | Melhor UX e consistência visual offline/online. |
