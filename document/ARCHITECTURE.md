# ARCHITECTURE.md — Arquitetura e Decisões Técnicas

**Projeto:** CodeWave Interface (`Trilha Neon` v1.0)  
**Versão:** 1.0  
**Última atualização:** 2026-12-27  
**Referências:** [PRODUCT_SPEC.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/PRODUCT_SPEC.md) | [REQUIREMENTS.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/REQUIREMENTS.md)

---

## 1. Stack Tecnológica e Versões

### 1.1. Dependências Atualmente Declaradas (`package.json`)

| Categoria | Tecnologia | Versão Declarada | Papel na Aplicação |
| --- | --- | --- | --- |
| **Runtime / Build** | Node.js / npm (ambiente verificado) | `v26.8.1` / `11.19.0` | Execução de scripts e empacotamento |
| **Bundler / Dev Server** | Vite | `^8.0.1` | Servidor de desenvolvimento com HMR e build de produção |
| **Framework UI** | React / React DOM | `^19.2.4` | Construção declarativa de componentes SPA |
| **Compilação / Otimização** | `@vitejs/plugin-react` + `babel-plugin-react-compiler` + `@rolldown/plugin-babel` | `^6.0.1` / `^1.0.0` / `^0.2.1` | Fast Refresh e memoização automática via React Compiler |
| **Roteamento** | React Router (`react-router`) | `^7.13.1` | Roteamento SPA declarativo (`BrowserRouter`, `Routes`, `Route`, `Outlet`) |
| **Estilização** | Tailwind CSS + `@tailwindcss/vite` + `tw-animate-css` | `^4.2.2` / `^4.2.2` / `^1.4.0` | Estilização utility-first CSS v4 e animações |
| **Biblioteca de Componentes** | shadcn/ui (`radix-nova`) + `radix-ui` + `class-variance-authority` + `clsx` + `tailwind-merge` | `^4.1.0` / `^1.4.3` / `^0.7.1` / `^2.1.1` / `^3.5.0` | Primitivos acessíveis e composição de variantes de UI |
| **Ícones** | `lucide-react` | `^0.577.0` | Iconografia vetorial |
| **Tipografia** | `@fontsource-variable/geist` | `^5.2.8` | Fonte importada (atualmente sobrescrita em CSS por `VT323` ainda não carregada) |
| **Validação de Props** | `prop-types` | `^15.8.1` | Validação em runtime de props (ex.: `Provider`) |
| **Aliases de Path** | `vite-tsconfig-paths` + `jsconfig.json` | `^6.1.1` | Resolução do alias `@/*` → `./src/*` |
| **Qualidade / Lint** | ESLint + `@eslint/js` + `eslint-plugin-react-hooks` + `eslint-plugin-react-refresh` | `^9.39.4` / `^7.0.1` / `^0.5.2` | Análise estática de JavaScript/JSX e regras de Hooks |

### 1.2. Dependências Planejadas (Ainda Não Instaladas no `package.json`)

| Tecnologia | Finalidade | Evidência no Repositório |
| --- | --- | --- |
| `@supabase/supabase-js` | Cliente oficial para Supabase Auth e PostgreSQL (`invite_keys`) | Referenciado em [useSupabase.jsx](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/src/components/hooks/useSupabase.jsx) e [SendInviteToken.jsx](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/src/components/SendInviteToken.jsx) |
| `sonner` | Notificações toast para feedback de validação, sucesso e erro | Referenciado em [useSupabase.jsx](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/src/components/hooks/useSupabase.jsx) |
| `@fontsource/vt323`, `@fontsource/monoton`, `@fontsource/press-start-2p` (ou Google Fonts) | Carregamento real das famílias tipográficas Vaporwave declaradas em `src/index.css` | Tokens `--font-terminal`, `--font-monoton`, `--font-arcade` em [index.css](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/src/index.css) |
| `vitest`, `@testing-library/react`, `@testing-library/user-event`, `jsdom` | Suíte de testes automatizados unitários e de integração | Ausência atual de framework de testes |

> [!NOTE]
> Existe o arquivo vazio [useAxios.jsx](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/src/components/hooks/useAxios.jsx), mas `axios` não está em `package.json` nem há API HTTP externa definida além do Supabase. Veja **ADR-004**.

---

## 2. Arquitetura Geral da Aplicação

O projeto segue uma arquitetura **SPA (Single Page Application)** client-side estruturada em torno de um **Shell persistente (`RootLayout`)**, contexto global de aplicação (`Provider` / `MyContext`) e integração direta planejada com **Supabase (BaaS)** através de uma camada dedicada de serviços.

```mermaid
flowchart TD
    Browser["Navegador do Usuário"] --> MainJSX["src/main.jsx (StrictMode + Provider + BrowserRouter)"]
    MainJSX --> AppJSX["src/App.jsx (Routes)"]
    AppJSX --> RootLayout["src/pages/RootLayout.jsx (Shell Vaporwave)"]

    subgraph Shell ["Shell Persistente"]
        RootLayout --> VideoBG["Vídeo Ambiente (background.mp4)"]
        RootLayout --> MainCard["Janela Central (Outlet) — apenas autenticado"]
        RootLayout --> RightSidebar["Sidebar Flutuante Direita"]
    end

    MainCard --> HomePage["Home.jsx (/home)"]
    MainCard --> NotFoundPage["NotFound.jsx (*)"]

    RightSidebar --> AuthFlows["Fluxos Deslogado: LoginForm -> SendInviteToken -> CreateProfileForm"]
    RightSidebar --> ProfileFlows["Fluxos Logado: Avatar <-> EditProfileForm"]

    subgraph StateAndLogic ["Estado, Hooks e Serviços"]
        Context["MyContext / Provider (Sessão, Sidebar View, Transição)"]
        Services["Camada de Serviços (PLANEJADA: src/services/auth.js, invite.js)"]
        SupabaseClient["Cliente Supabase (PLANEJADO: src/lib/supabase.js)"]
    end

    RootLayout --- Context
    AuthFlows --- Context
    ProfileFlows --- Context
    AuthFlows --> Services
    ProfileFlows --> Services
    Services --> SupabaseClient
    SupabaseClient --> SupabaseCloud["Supabase Cloud (Auth + PostgreSQL + RLS)"]
```

---

## 3. Estrutura Real de Pastas do Repositório

A estrutura abaixo corresponde fielmente ao estado atual do repositório em `2026-12-27`:

```text
codewave-interface/
├── AGENTS.md                        # Contrato operacional para agentes de IA
├── README.md                        # Template inicial Vite (a ser atualizado na TASK-018)
├── components.json                  # Configuração CLI shadcn/ui (estilo radix-nova, JS/JSX)
├── eslint.config.js                 # ESLint 9 flat config (JS, React Hooks, React Refresh)
├── index.html                       # Documento HTML raiz (data-theme="vaporwave")
├── jsconfig.json                    # Alias @/* -> ./src/*
├── package.json                     # Manifesto de scripts e dependências
├── package-lock.json                # Lockfile npm
├── vite.config.js                   # Vite + Tailwind v4 + React + tsconfigPaths + React Compiler
├── document/                        # Documentação de governança do projeto
│   ├── DOCUMENTATION_STANDARD.md    # Manual da metodologia adotada
│   ├── PRODUCT_SPEC.md              # Especificação do produto e regras de negócio
│   ├── REQUIREMENTS.md              # Requisitos funcionais, não funcionais e rastreabilidade
│   ├── ARCHITECTURE.md              # Este documento (arquitetura vigente e ADRs)
│   ├── IMPLEMENTATION_PLAN.md       # Fases, etapas e tarefas (TASK-001..TASK-018)
│   ├── IMPLEMENTATION_STATUS.md     # Estado operacional real e HANDOFF
│   └── DEVELOPMENT_LOG.md           # Diário técnico cronológico
├── public/
│   └── img/                         # Logos de tecnologias servidos estaticamente em /img/*
│       ├── Electronjs.png           # ATENÇÃO: 'E' maiúsculo (divergente de Home.jsx)
│       ├── css3.png
│       ├── express.png
│       ├── github.png
│       ├── html5.png
│       ├── javascript.png
│       ├── linux.png
│       ├── mongodb.png
│       ├── nodejs.png
│       ├── postgre.png
│       └── react.png
└── src/
    ├── main.jsx                     # Bootstrap React + Provider + BrowserRouter
    ├── App.jsx                      # Declaração de rotas (/, /home, *)
    ├── index.css                    # Tailwind v4 + design tokens Vaporwave + variáveis shadcn
    ├── assets/
    │   └── img/                     # Vídeo de fundo e imagens estáticas importáveis via bundler
    │       ├── background.mp4
    │       ├── bootstrap.png
    │       ├── call-me.png
    │       ├── pasárgada.jpg        # ATENÇÃO: acento no nome do arquivo
    │       ├── pasárgada2.jpg       # ATENÇÃO: acento no nome do arquivo
    │       ├── peace-face.png
    │       ├── Recife-Marco-Zero.webp
    │       ├── redux.png
    │       ├── rua-bom-jesus.jpg
    │       └── sequelize.png
    ├── hooks/
    │   └── use-mobile.js            # Hook shadcn para detecção de breakpoint mobile (<768px)
    ├── lib/
    │   └── utils.js                 # Utilitário cn() (clsx + tailwind-merge)
    ├── pages/
    │   ├── RootLayout.jsx           # Shell principal (vídeo, Card central, Sidebar direita)
    │   ├── Home.jsx                 # Catálogo de tecnologias da Trilha Neon
    │   └── NotFound.jsx             # Página 404
    └── components/
        ├── Avatar.jsx               # Stub de perfil autenticado na sidebar
        ├── LoginForm.jsx            # Formulário de login (mockado)
        ├── SendInviteToken.jsx      # Formulário de validação de convite (incompleto)
        ├── CreateProfileForm.jsx    # Formulário de novo perfil (incompleto)
        ├── EditProfileForm.jsx      # Formulário de edição de perfil (incompleto)
        ├── context/
        │   ├── MyContext.jsx        # Contexto React global
        │   └── index.jsx            # Provider global (logged atualmente hardcoded true)
        ├── hooks/                   # ATENÇÃO: pasta duplicada em relação a src/hooks/
        │   ├── useAppTransition.jsx # Hook de transição sidebar/main (bug de estado local)
        │   ├── useSupabase.jsx      # Rascunho comentado de validação de invite_keys
        │   └── useAxios.jsx         # Arquivo vazio (0 bytes)
        └── ui/                      # Primitivos shadcn/ui gerados via CLI
            ├── accordion.jsx
            ├── button.jsx
            ├── card.jsx
            ├── input.jsx
            ├── label.jsx
            ├── separator.jsx
            ├── sheet.jsx
            ├── sidebar.jsx
            ├── skeleton.jsx
            ├── slider.jsx
            └── tooltip.jsx
```

### Estrutura Alvo de Consolidação (Planejada nas Fases 01–03)
- Unificar hooks customizados em `src/hooks/` (eliminando a duplicidade `src/components/hooks/`).
- Criar `src/lib/supabase.js` para instância única do cliente Supabase.
- Criar `src/services/` (`authService.js`, `inviteService.js`) para isolar chamadas ao Supabase fora dos componentes React.
- Criar `src/components/ProtectedRoute.jsx` (ou guard equivalente no roteamento) para aplicar `BR-001`.

---

## 4. Camadas e Limites de Responsabilidade

| Camada | Localização | Responsabilidade | O que NÃO deve fazer |
| --- | --- | --- | --- |
| **Entrada / Roteamento** | `src/main.jsx`, `src/App.jsx` | Montar providers globais, roteador e mapa de rotas/guards. | Conter lógica de negócio ou chamadas HTTP. |
| **Páginas / Layouts** | `src/pages/` | Compor o shell (`RootLayout`) e telas associadas a rotas (`Home`, `NotFound`). | Executar queries SQL/Supabase diretamente. |
| **Componentes de Domínio** | `src/components/*.jsx` | Renderizar formulários, avatar e interações de negócio; validar entrada básica de UI e delegar ações a serviços/hooks. | Instanciar clientes de banco, usar `alert()` ou logar credenciais. |
| **Primitivos de UI** | `src/components/ui/` | Componentes reutilizáveis do shadcn/ui baseados em Radix UI e tokens CSS. | Conter regras de negócio ou dependências de rotas/contexto de domínio. |
| **Estado Global** | `src/components/context/` | Armazenar sessão do usuário autenticado, visão ativa da sidebar, token validado temporário em memória e estado compartilhado de transição (`isMainVisible`). | Fazer manipulação direta de DOM ou persistir senhas. |
| **Hooks** | `src/hooks/` (alvo consolidado) | Encapsular comportamentos reativos reutilizáveis (`useIsMobile`, `useAppTransition`, `useAuth`). | Misturar hooks dentro de handlers assíncronos (violação das Rules of Hooks observada no rascunho `useSupabase.jsx`). |
| **Serviços e Infraestrutura** | `src/lib/`, `src/services/` (planejado) | Encapsular utilitários (`cn`), inicialização do cliente Supabase e operações de auth/convites. | Manipular estado visual/toasts diretamente (devem retornar resultados/erros tipados para a UI reagir). |

---

## 5. Comunicação Externa e Modelagem Técnica de Dados (Supabase)

### 5.1. Configuração de Ambiente
A comunicação com o Supabase será configurada via variáveis de ambiente do Vite:
- `VITE_SUPABASE_URL` — URL pública do projeto Supabase.
- `VITE_SUPABASE_ANON_KEY` — chave pública anônima (publishable/anon key) protegida por RLS no servidor.

> [!CAUTION]
> Nenhuma credencial real ou `service_role` key deve ser gravada no código ou na documentação. Apenas `.env.example` (com valores vazios/placeholder) pode ser versionado; `.env.local` já está coberto por `*.local` no `.gitignore`.

### 5.2. Modelagem de Dados Planejada

1. **Autenticação (`auth.users` — gerenciado pelo Supabase Auth):**
   - Gerencia e-mail, hash de senha, emissão/renovação de JWT, sessão e recuperação de senha.
   - A sincronização no frontend deve escutar `supabase.auth.getSession()` e `supabase.auth.onAuthStateChange(...)` no `Provider`.

2. **Tabela `public.invite_keys` (PostgreSQL / Supabase):**
   Inferida a partir de [useSupabase.jsx](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/src/components/hooks/useSupabase.jsx) e [SendInviteToken.jsx](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/src/components/SendInviteToken.jsx):

   | Coluna | Tipo Sugerido | Restrições | Descrição |
   | --- | --- | --- | --- |
   | `id` | `uuid` | PK, `default gen_random_uuid()` | Identificador interno do registro |
   | `key` | `varchar(10)` | `UNIQUE NOT NULL` | Código de convite em maiúsculas (10 caracteres) |
   | `is_used` | `boolean` | `NOT NULL DEFAULT false` | Indica se o convite já foi consumido |
   | `used_by` | `uuid` | `NULL REFERENCES auth.users(id)` | Usuário que consumiu o convite (auditoria) |
   | `used_at` | `timestamptz` | `NULL` | Data/hora do consumo do convite |
   | `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` | Data/hora de emissão |

### 5.3. Segurança e Atomicidade no Consumo de Convites
- **Problema de segurança em `SELECT` direto:** Dar permissão `SELECT` aberta em `invite_keys` para `anon` permitiria listar todos os tokens disponíveis.
- **Abordagem arquitetural recomendada (TASK-008):**
  - Ativar **RLS** na tabela `invite_keys` bloqueando leitura/escrita direta por `anon`.
  - Expor funções PostgreSQL (`SECURITY DEFINER` via `supabase.rpc(...)`):
    1. `validate_invite_key(p_key text) returns boolean`: verifica existência e `is_used = false` sem expor outros registros.
    2. `consume_invite_key(p_key text) returns boolean`: chamada após criação da conta (com usuário autenticado ou via Edge Function), executando `UPDATE invite_keys SET is_used = true, used_by = auth.uid(), used_at = now() WHERE key = upper(p_key) AND is_used = false` de forma atômica, impedindo uso duplicado concorrente.

---

## 6. Estratégia de Design System e Tematização

- **Ativação:** `index.html` fixa `data-theme="vaporwave"` no elemento `<html>`.
- **Tokens CSS (`src/index.css`):**
  - Paleta base Vaporwave: `--color-void` (`#0d0221`), `--color-surface` (`#261447`), `--color-surface-muted` (`#1a0b36`), `--color-surface-accent` (`#321a5a`), `--color-neon-pink` (`#ff00d9`), `--color-neon-cyan` (`#00f5ff`), `--color-neon-lime` (`#bcff00`), `--color-destructive` (`#ff3333`).
  - Mapeamento completo dos tokens shadcn (`--background`, `--foreground`, `--primary`, `--secondary`, `--border`, `--ring`, `--sidebar-*`) para os tokens Vaporwave.
  - Tokens de fallback light mode são preservados em `@theme`, mas não há alternador de tema na v1.0 (**BR-011**).
- **Gap técnico atual de tipografia:** `@theme inline` define `--font-sans: 'VT323', monospace`, `--font-monoton: 'Monoton'` e `--font-arcade: 'Press Start 2P'`, porém apenas `@fontsource-variable/geist` está importado. Será corrigido na **TASK-002**.

---

## 7. Estratégia de Testes

- **Estado atual:** Não há suíte de testes configurada em `package.json`.
- **Estratégia alvo (TASK-017):**
  - **Runner:** Vitest (integração nativa com `vite.config.js` e alias `@/`).
  - **Testes de Componentes e Fluxos:** React Testing Library + `@testing-library/user-event` + `jsdom`, com mock explícito dos serviços em `src/services/` (sem dependência de rede externa).
  - **Escopo mínimo (`TEST-001` a `TEST-015`):**
    - Renderização condicional de `RootLayout` (logado vs. deslogado) e acessibilidade de controles.
    - Transições coordenadas via `useAppTransition` e limpeza de timers com fake timers.
    - Máquina de estados da Sidebar e guarda contra acesso direto ao cadastro sem convite.
    - Submissão e validação de todos os formulários (`SendInviteToken`, `CreateProfileForm`, `LoginForm`, `EditProfileForm`).
    - Renderização do catálogo `Home` (caminhos `/img/*`, `key`, `alt`) e página `NotFound`.
    - Verificações estáticas: `npm run lint`, `npm run build` e ausência de logs de credenciais.

---

## 8. Deploy, Infraestrutura e Ambientes

- **Artefato de build:** `npm run build` gera bundle estático SPA em `dist/`.
- **Hospedagem compatível:** Qualquer provedor de sites estáticos com rewrite SPA (`/* -> /index.html`), como Vercel, Netlify ou Cloudflare Pages.
- **Ambientes:**
  - **Local:** `npm run dev` com `.env.local`.
  - **Preview local:** `npm run build && npm run preview`.
  - **Produção:** Variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` injetadas no provedor de deploy.
- **CI/CD:** Ainda não configurado no repositório.

---

## 9. Registro de Decisões Arquiteturais (ADRs)

| ID | Decisão | Contexto / Justificativa | Alternativas Consideradas | Consequências |
| --- | --- | --- | --- | --- |
| **ADR-001** | **React 19 + Vite 8 + React Compiler em JavaScript (JSX)** | Setup inicial leve com build rápido, HMR instantâneo e otimização automática de re-renderizações pelo React Compiler. | Next.js (SSR), React com TypeScript. | Menor complexidade de setup inicial; requer disciplina rigorosa com ESLint, `prop-types` e testes para compensar a ausência de tipagem estática. |
| **ADR-002** | **Tailwind CSS v4 + shadcn/ui (`radix-nova`) com tema fixo Vaporwave** | Acelera a construção de componentes acessíveis (Sidebar, Card, Sheet, Input, Button) mantendo controle total do visual via CSS variables em `src/index.css`. | CSS Modules puro, Material UI, Chakra UI. | Primitivos vivem em `src/components/ui/` e podem ser customizados; alterações de design devem priorizar tokens CSS. |
| **ADR-003** | **Supabase como BaaS (Auth + PostgreSQL + RLS)** | Reduz a necessidade de construir e manter um backend customizado apenas para autenticação e validação de `invite_keys`. | Backend próprio em Node.js/Express + PostgreSQL. | Entrega rápida; exige desenho cuidadoso de RLS e funções RPC para proteger a tabela `invite_keys`. |
| **ADR-004** | **Camada de serviços centralizada (`src/services/`) e descarte de `useAxios.jsx` até haver API própria** | Centralizar chamadas ao Supabase evita acoplamento de componentes à SDK externa (e corrige o anti-pattern observado no rascunho `useSupabase.jsx`). Como não existe backend HTTP customizado, manter `useAxios.jsx` vazio apenas gera confusão. | Chamar `supabase` diretamente nos componentes; instalar `axios` preventivamente. | Componentes ficam mais testáveis e desacoplados; `useAxios.jsx` será removido na TASK-003 e só reintroduzido se surgir uma API REST externa. |
| **ADR-005** | **Elevação do estado de transição (`isMainVisible`) para o Contexto Global** | Hoje `useAppTransition` cria um `useState` independente em cada componente consumidor (`RootLayout` e `LoginForm`), impedindo que o login anime o `<main>`. | Passar callbacks por props em múltiplos níveis; biblioteca externa (Zustand/Redux). | Corrige o bug estrutural com custo zero de novas dependências, mantendo a coordenação de transição consistente. |
| **ADR-006** | **Padronização de assets públicos em `/img/<slug>.png` (lowercase) e unificação de hooks em `src/hooks/`** | `Home.jsx` usa caminho inválido `../../public/img/...` e falha no Linux com `Electronjs.png`; além disso, existem duas pastas de hooks (`src/hooks/` e `src/components/hooks/`). | Importar todas as imagens estaticamente via `src/assets/img/`. | Elimina falhas de build/case-sensitivity e alinha o projeto ao alias `@/hooks` declarado em `components.json`. |
| **ADR-007** | **Notificações padronizadas com `sonner`** | Substitui `window.alert()` nativo (usado em `CreateProfileForm.jsx`) por feedback visual não bloqueante coerente com o rascunho `useSupabase.jsx` e o ecossistema shadcn/ui. | Toast customizado manual; Radix Toast direto. | Integração simples com shadcn/ui e melhor UX no tema escuro Vaporwave. |
