# ARCHITECTURE.md — Arquitetura e Decisões Técnicas

**Projeto:** CodeWave Interface (`Trilha Neon` v2.0)  
**Versão:** 2.0  
**Última atualização:** 2026-12-28  
**Diagrama visual:** [codewave-trilha-neon.excalidraw](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/codewave-trilha-neon.excalidraw)  
**Referências:** [PRODUCT_SPEC.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/PRODUCT_SPEC.md) | [REQUIREMENTS.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/REQUIREMENTS.md)

---

## 1. Stack Tecnológica

### 1.1. Dependências Vigentes Instaladas (`package.json`)

| Categoria | Tecnologia | Versão Instalada (`package.json`) | Papel na Aplicação |
| --- | --- | --- | --- |
| **Runtime / Gerenciador** | Node.js / npm | `v26.8.1` / `11.19.0` | Execução local, scripts e build |
| **Bundler / Dev Server** | Vite | `^8.4.6` | HMR rápido, code-splitting e build estático SPA |
| **Framework UI** | React / React DOM | `^19.3.1` | Componentes SPA declarativos |
| **Compilação** | `@vitejs/plugin-react`, `babel-plugin-react-compiler`, `@rolldown/plugin-babel`, `@babel/core` | `^6.4.0` / `^1.0.0` / `^0.3.2` / `^8.1.9` | Fast Refresh e otimização automática pelo React Compiler |
| **Roteamento** | `react-router` | `^8.5.5` | Rotas reais, layouts aninhados (`Outlet`) e guards |
| **Estilização** | `tailwindcss`, `@tailwindcss/vite`, `tw-animate-css`, `tailwind-merge`, `clsx`, `class-variance-authority` | `^4.3.5` / `^4.3.5` / `^1.5.0` / `^3.7.3` / `^2.1.1` / `^0.7.1` | Tailwind CSS v4 + design tokens Vaporwave/OVA |
| **Componentes UI** | `shadcn` (`radix-nova`) + `radix-ui` + `lucide-react` | `^4.24.1` / `^1.10.1` / `^1.96.0` | Primitivos acessíveis para `dashboard-01`, admin e formulários |
| **Notificações** | `sonner` | `^2.0.8` | Toasts padronizados no tema escuro |
| **BaaS / Auth / Dados** | `@supabase/supabase-js` | `^2.121.0` | Autenticação JWT, PostgreSQL, Storage, RLS e Edge Functions |
| **Tipografia** | `@fontsource/vt323`, `@fontsource/monoton`, `@fontsource/press-start-2p`, `@fontsource-variable/geist` | `^6.0.1` / `^6.0.0` / `^6.0.0` / `^6.0.1` | Fontes Vaporwave/terminal + sans legível |
| **Qualidade / Lint** | `eslint`, `@eslint/js`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `globals` | `^10.17.0` / `^10.0.1` / `^7.1.1` / `^0.5.8` / `^17.15.1` | Análise estática e regras de Hooks |

### 1.2. Dependências Planejadas para a v2.0 (Ainda não instaladas — Fases 07 a 09)

| Categoria | Pacotes Previstos | Tarefa | Papel |
| --- | --- | --- | --- |
| **Sanitização HTML/XSS** | `dompurify` | `TASK-024` | Sanitização obrigatória do HTML renderizado nas aulas + validação de iframes |
| **Editor Studio VS Code** | `@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/extension-underline`, `@tiptap/extension-link`, `@tiptap/extension-image`, `@tiptap/extension-code-block-lowlight` + `lowlight` | `TASK-030` | Editor rich-text estruturado (`content_json` + `content_html`) carregado via `React.lazy` |
| **Gráficos BI (Adm Master)** | `recharts` (integrado aos primitivos `chart` do shadcn/ui) | `TASK-026` | Gráficos de MRR, retenção, descontos e desempenho por turma (carregado via `React.lazy`) |
| **Testes Automatizados** | `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `jsdom` | `TASK-017` | Suíte automatizada offline (`TEST-001` a `TEST-030`) |

---

## 2. Arquitetura Geral da Aplicação (Dois Caminhos Pós-Login)

A aplicação é uma **SPA client-side** dividida em **três shells de layout independentes**, com segregação estrita de rotas e **code-splitting (`React.lazy`)** para garantir que estudantes nunca baixem o bundle do painel administrativo nem do Studio VS Code:

1. **`AuthLayout` (Público):** envolve `/login`, `/convite`, `/cadastro` e `/recuperar-chave` dentro de `PublicOnlyRoute`, sobre a abertura animada OVA 1988 (`opening-mecha.webm`/`.mp4`).
2. **`DashboardLayout` (Caminho 1 — Estudante, réplica `shadcn dashboard-01`):** protegido por `ProtectedRoute` → `ProfileCompletionGuard` (`/completar-perfil`) → `AccessStatusGuard` (`/acesso-bloqueado`), contendo `AppSidebar variant="inset"`, `SidebarInset`, `SiteHeader`, banner opcional de Soft Lock (dias 1–10 de atraso) e rotas `/home`, `/trilha/:slug`, `/trilha/:slug/aula/:lessonSlug` e `/perfil`.
3. **`AdminLayout` & `StudioLayout` (Caminho 2 — Adm Master, `React.lazy`):** protegido por `ProtectedRoute` → `RoleRoute role="admin_master"`, oferecendo `/admin` (BI Executivo), `/admin/alunos` (gestão soberana, financeiro, indicações, responsáveis, overrides e auditoria), `/admin/turmas`, `/admin/convites`, `/admin/studio` (IDE 3 painéis estilo VS Code) e alternância *"Ver como Estudante"*.

```mermaid
flowchart TD
    Browser["Navegador"] --> MainJSX["src/main.jsx (TooltipProvider + AuthProvider + BrowserRouter + Toaster)"]
    MainJSX --> AppJSX["src/App.jsx (Routes + React.lazy)"]

    AppJSX --> PublicGuard["PublicOnlyRoute"]
    PublicGuard --> AuthLayout["AuthLayout (opening-mecha + Card HUD)"]
    AuthLayout --> PublicPages["/login | /convite | /cadastro | /recuperar-chave"]

    AppJSX --> ProtectedGuard["ProtectedRoute"]

    ProtectedGuard --> StudentGate["Student Guards (ProfileCompletionGuard + AccessStatusGuard)"]
    StudentGate --> Onboarding["/completar-perfil (Perfil + CEP + Menor/Responsável)"]
    StudentGate --> Blocked["/acesso-bloqueado (11+ dias atraso / +1 ano expirado / manual)"]
    StudentGate --> StudentShell["DashboardLayout (Estudante — shadcn dashboard-01)"]
    StudentShell --> StudentPages["/home | /trilha/:slug | /trilha/:slug/aula/:lessonSlug | /perfil"]

    ProtectedGuard --> AdminGate["RoleRoute (admin_master) + Suspense"]
    AdminGate --> AdminShell["AdminLayout (Lazy — BI + Gestão + Ver como Estudante)"]
    AdminShell --> AdminPages["/admin | /admin/alunos | /admin/turmas | /admin/convites"]
    AdminGate --> StudioShell["StudioPage (Lazy — IDE 3 Painéis estilo VS Code)"]

    StudentShell --> Services["src/services/* (auth, invite, profile, content, progress, admin, audit)"]
    AdminShell --> Services
    StudioShell --> Services
    Services --> SupabaseClient["src/lib/supabase.js (Anon Key apenas)"]
    SupabaseClient --> SupabaseCloud["Supabase Cloud (Auth + PostgreSQL RLS/RPC + Storage + Edge Functions)"]
```

---

## 3. Estrutura de Pastas do Repositório

### 3.1. Estrutura Real Atual em Disco (v1.2)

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
├── document/                        # Documentação de governança + diagrama Excalidraw + flow-assets
├── supabase/
│   └── migrations/
│       ├── 001_invite_keys.sql      # Schema, RLS e RPCs de invite_keys
│       └── 002_bootcamp_core.sql    # Rascunho v1.2 (a ser revisado em TASK-019 para v2.0)
├── public/
│   └── img/                         # 17 emblemas vetoriais SVG (/img/*.svg, verificados visualmente)
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css                    # Tailwind v4 + fontes + tokens Vaporwave/OVA
    ├── assets/img/                  # opening-mecha.webm e opening-mecha.mp4
    ├── context/AuthContext.jsx
    ├── data/technologies.js         # Seed oficial das 17 trilhas em 4 blocos + COURSE_META
    ├── hooks/use-mobile.js
    ├── lib/{utils,supabase}.js
    ├── services/{authService,inviteService,progressService}.js
    ├── layouts/{AuthLayout,DashboardLayout}.jsx
    ├── components/
    │   ├── ProtectedRoute.jsx
    │   ├── PublicOnlyRoute.jsx
    │   ├── dashboard/{AppSidebar,NavMain,NavUser,SiteHeader,TechCatalog}.jsx
    │   └── ui/                      # 13 primitivos shadcn ativos
    └── pages/
        ├── {LoginPage,InvitePage,RegisterPage,ForgotPasswordPage}.jsx
        ├── {HomePage,TrackDetailPage,ProfilePage,NotFoundPage}.jsx
```

### 3.2. Expansão Planejada para v2.0 (Fases 06 a 09 — a criar conforme `IMPLEMENTATION_PLAN.md`)

```text
supabase/
├── migrations/
│   ├── 002_bootcamp_core.sql        # Revisado em TASK-019 (sem desconto automático + onboarding + menores + payments)
│   └── 003_cms_and_audit.sql        # Novo em TASK-019 (tracks, modules, lessons, lesson_form_responses, admin_audit_logs + seed 17 trilhas)
└── functions/
    └── admin-delete-user/           # Edge Function segura para hard-delete em auth.users validando JWT admin_master

src/
├── lib/{sanitizeHtml,cepLookup}.js  # DOMPurify + whitelist de iframes; consulta CEP
├── services/
│   ├── profileService.js            # Onboarding, dados de menor/responsável e acesso
│   ├── contentService.js            # Leitura dinâmica (tracks/modules/lessons) + fallback/seed
│   ├── adminService.js              # BI, gestão soberana de alunos/turmas/convites/descontos
│   └── studioService.js             # CRUD CMS + upload Storage + publicação atômica
├── layouts/AdminLayout.jsx          # Shell administrativo lazy-loaded + "Ver como Estudante"
├── components/
│   ├── RoleRoute.jsx                # Guarda por papel (student vs admin_master)
│   ├── ProfileCompletionGuard.jsx   # Bloqueia aluno até completar perfil obrigatório
│   ├── AccessStatusGuard.jsx        # Régua de atraso (10 dias) + pós-conclusão (+1 ano)
│   ├── lesson/                      # LessonRenderer (.cw-lesson-prose), CodeBlock, InteractiveFormBlock
│   ├── admin/                       # KpiCards, ActionQueue, StudentOverrideDrawer, AuditLogList
│   └── studio/                      # StudioExplorer, RichLessonEditor, StudioToolbar, LessonLivePreview
└── pages/
    ├── CompleteProfilePage.jsx      # /completar-perfil (onboarding + CEP + menor/responsável)
    ├── BlockedAccessPage.jsx        # /acesso-bloqueado
    ├── LessonPage.jsx               # /trilha/:slug/aula/:lessonSlug
    └── admin/                       # (todos carregados via React.lazy)
        ├── AdminDashboardPage.jsx   # /admin (BI executivo)
        ├── AdminStudentsPage.jsx    # /admin/alunos (gestão soberana + descontos manuais + exclusões)
        ├── AdminCohortsPage.jsx     # /admin/turmas
        ├── AdminInvitesPage.jsx     # /admin/convites
        └── AdminStudioPage.jsx      # /admin/studio (IDE estilo VS Code)
```

---

## 4. Camadas e Limites de Responsabilidade

| Camada | Localização | Responsabilidade | Restrição |
| --- | --- | --- | --- |
| **Roteamento e Guards** | `src/App.jsx`, `ProtectedRoute`, `PublicOnlyRoute`, `RoleRoute`, `ProfileCompletionGuard`, `AccessStatusGuard` | Controlar acesso por sessão, papel, onboarding e adimplência/prazo + `React.lazy`. | Sem chamadas SQL diretas nem lógica de formulário. |
| **Layouts** | `src/layouts/{Auth,Dashboard,Admin}Layout.jsx` | Enquadramento estrutural de cada ambiente. | `AdminLayout` nunca entra no chunk inicial do estudante. |
| **Páginas e Domínio UI** | `src/pages/`, `src/components/{dashboard,lesson,admin,studio}/` | Compor interface, formulários, BI e Studio VS Code. | Não instanciar Supabase diretamente; usar `src/services/`. |
| **Sanitização e Utilitários** | `src/lib/{supabase,utils,sanitizeHtml,cepLookup}.js` | Instância Supabase, `cn()`, sanitização XSS/iframe e lookup de CEP. | Whitelist explícita de domínios para `iframe`. |
| **Contexto & Serviços** | `src/context/AuthContext.jsx`, `src/services/*.js` | Estado de sessão/papel/perfil/acesso e comunicação encapsulada com Supabase. | Nunca logar segredos/CPF/senhas; nunca usar `service_role`. |
| **Backend Serverless (Supabase)** | `supabase/migrations/*`, `supabase/functions/*` | Integridade relacional, RLS estrito, RPCs atômicas, auditoria e hard-delete seguro. | Nenhuma política aberta a `anon`; verificação `is_admin_master()` no banco. |

---

## 5. Modelagem Técnica de Dados, Segurança e Storage (Supabase v2.0)

### 5.1. Autenticação, Papéis e Segredos
- Variáveis de ambiente públicas no frontend (`.env.local`, nunca commitado): `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
- `service_role` **jamais** é exposta no frontend; operações que exigem privilégio em `auth.users` (como exclusão permanente de usuário pelo Adm Master) rodam exclusivamente na Edge Function `supabase/functions/admin-delete-user`, que valida o JWT do chamador e checa `role = 'admin_master'` antes de agir.
- Política de senha atualizada (`BR-006`): `8` a `64` caracteres no frontend e alinhada no Supabase Auth.

### 5.2. Tabelas e Políticas RLS Principais (v2.0)

| Tabela / View | Função | Regra Chave / RLS |
| --- | --- | --- |
| `public.invite_keys` | Convites de 10 chars (`cohort_id`, `target_role`, `referred_by_user_id`, `expires_at`, `is_used`). | RLS bloqueia leitura direta a `anon`; `validate_invite_key` e `consume_invite_key` via RPCs atômicas `SECURITY DEFINER`; CRUD total pelo `admin_master`. |
| `public.profiles` | Perfil completo (`role`, `full_name`, `phone`, `has_whatsapp`, `address_*`, `birth_date`, `is_minor`, `profile_completed`, `was_referred`, `referred_by_*`, `deleted_at`). | Estudante lê/atualiza apenas seus campos cadastrais permitidos (trigger/policy impede auto-promoção de `role`); `admin_master` lê/edita/deleta qualquer perfil. |
| `public.guardian_consents` | Dados do responsável legal para menores `< 18` (`guardian_name`, `guardian_cpf`, `relationship`, `guardian_whatsapp`, `terms_version`, `accepted_at`, `evidence_metadata`, `verification_status`). | LGPD estrita: leitura restrita ao próprio estudante e `admin_master`; atualização de `verification_status` exclusiva do `admin_master`. |
| `public.cohorts` | Turmas (`code`, `name`, `ideal_students=20`, `max_students=30`, `weekly_hours>=4`, `min_duration_months=10`, `base_monthly_fee_cents>=17000`, `startup_challenge_enabled`, `deleted_at`). | Estudante lê apenas turmas em que está matriculado; CRUD completo pelo `admin_master`. |
| `public.enrollments` | Matrícula, ciclo de acesso (`access_status`, `manual_access_override`, `next_due_date`, `completed_main_bootcamp`, `completed_at`, `platform_access_until`, `has_extra_module`, `extra_access_until`) e desconto **manual** (`applied_discount_cents`, `discount_notes`, `discount_updated_by`, `discount_updated_at`). | **Sem coluna gerada automática de desconto (`BR-022`).** Estudante somente leitura própria; escrita exclusiva do `admin_master`. |
| `public.payments` | Parcelas mensais (`reference_month`, `due_date`, `base_amount_cents`, `discount_cents`, `final_amount_cents`, `status`, `paid_at`). | Base para cálculo real de atraso (`current_date - due_date`), Soft Lock (1–10 dias), Hard Lock (dia 11+) e MRR no dashboard BI. |
| `public.v_referral_eligibility` *(View)* | Calcula por estudante: total de indicados ativos vs. inativos, lotes de 2 indicados ativos e flag de divergência (`eligible_needs_apply` / `lost_eligibility_needs_review`). | **Somente alerta visual para o `admin_master`** — nunca altera `applied_discount_cents` sozinha. |
| `public.tracks`, `public.modules`, `public.lessons` | CMS dinâmico do catálogo e aulas (`content_json`, `content_html`, `order_index`, `status`: `draft`/`published`, `is_extra`). | Estudante lê somente `status = 'published'` (e aulas de `tracks.is_extra = true` somente se `has_extra_module = true` na matrícula); `admin_master` tem CRUD total inclusive rascunhos. |
| `public.user_lesson_progress`, `public.project_submissions`, `public.lesson_form_responses` | Progresso do estudante, entregas de projetos e respostas de quizzes/checklists/forms das aulas. | Estudante gerencia apenas seus próprios registros (`auth.uid()`); `admin_master` lê/revisa/edita/deleta qualquer registro. |
| `public.admin_audit_logs` | Trilha imutável (`admin_id`, `target_table`, `target_id`, `action`, `before_data`, `after_data`, `reason`, `created_at`). | Somente `INSERT` (via RPC/trigger administrativa) e `SELECT` pelo `admin_master`; proibido `UPDATE`/`DELETE` para preservar integridade da auditoria. |

### 5.3. Supabase Storage (Mídias do Studio, Cards e Avatares)
- Bucket `lesson-media` (privado): upload de imagens das aulas exclusivo para `admin_master`; leitura autenticada via URL assinada.
- Bucket `track-icons` (leitura pública, limite 2 MB, SVG/PNG/JPG/WebP): upload/edição/remoção de imagens dos cards de trilhas exclusivo para `admin_master`; URL gravada em `public.tracks.icon_url` (os 17 ícones iniciais foram migrados integralmente de `public/img/` para `public.tracks.icon_url`).
- Bucket `avatars` (leitura pública, limite 2 MB, PNG/JPG/WebP/GIF): cada usuário autenticado (`student` ou `admin_master`) gerencia apenas sua própria pasta `{auth.uid()}/*` via RLS, persistindo a URL em `public.profiles.avatar_url`.

---

## 6. Design System Vaporwave/OVA & Stylesheet Canônico de Aulas

- Tema fixo `data-theme="vaporwave"` em `index.html`, com estética dark industrial de cockpit OVA 80/90 + glassmorphism em `src/index.css`.
- **Stylesheet canônico `.cw-lesson-prose` (planejado em `TASK-024`):** conjunto fixo de regras CSS Vaporwave/OVA para todos os presets do Studio (`h1`, `h2`, `h3`, `p`, `strong`, `u`, `ul`, `ol`, `a`, `.cw-btn-cta`, `img`, `.cw-embed-frame`, `pre/code`, `.cw-callout-*` e `.cw-form-block`). Garante consistência visual absoluta entre o Live Preview do Studio e a leitura do estudante, permitindo evoluir o visual de todas as aulas do curso alterando apenas o CSS canônico.

---

## 7. Estratégia de Testes e Deploy

- **Qualidade contínua:** `npm run lint` (ESLint 10) e `npm run build` (Vite 8 → `dist/`).
- **Testes automatizados (`TASK-017`):** Vitest + React Testing Library + `jsdom` com mocks offline de `src/services/*`, cobrindo ambos os caminhos (`student` e `admin_master`), guards, onboarding de menor, régua de inadimplência, sanitização XSS/iframe e Studio (`TEST-001` a `TEST-030`).
- **Deploy:** SPA estática em `dist/` (Vercel/Netlify/Cloudflare Pages com fallback `/* -> /index.html`) + migrations e Edge Function implantadas no projeto Supabase.

---

## 8. Registro de Decisões Arquiteturais (ADRs)

| ID | Decisão | Justificativa | Alternativas Consideradas | Consequências |
| --- | --- | --- | --- | --- |
| **ADR-001** | **React 19 + Vite 8 + React Compiler em JSX** | Build rápido, stack moderna estável e otimização automática pelo React Compiler. | Next.js, TypeScript completo. | Alta velocidade de entrega; exige disciplina com ESLint e testes. |
| **ADR-002** | **Réplica `shadcn/ui dashboard-01` (`variant="inset"`) no tema Vaporwave/OVA** | Arquitetura responsiva e acessível comprovada para o shell do estudante. | `RootLayout` artesanal antigo. | Elimina over-engineering e facilita evolução do produto. |
| **ADR-003** | **Separação em `AuthLayout`, `DashboardLayout` e `AdminLayout` com rotas reais** | Separa responsabilidades de visitantes, estudantes e gestão administrativa. | Condicionais em um único layout monolítico. | URLs claras, guards independentes e manutenção simples. |
| **ADR-004** | **Camada de serviços centralizada (`src/services/`)** | Desacopla UI da SDK Supabase e permite mocks determinísticos nos testes. | Chamar `supabase` direto nas páginas. | Componentes limpos e fronteira de dados única. |
| **ADR-005** | **Proteção de `invite_keys` e demais tabelas via RLS + RPCs atômicas** | Impede enumeração pública de convites, vazamento de dados pessoais (LGPD) e race conditions. | Controle apenas no frontend. | Segurança real no PostgreSQL. |
| **ADR-006** | **Emblemas vetoriais SVG em `/img/<slug>.svg` e Storage para novas mídias** | Substitui PNGs pesados (`2,7 MB`) por vetores dark-OVA leves e nítidos (~30 KB totais). | Manter PNGs pesados. | Carregamento instantâneo e harmonia visual. |
| **ADR-007** | **Notificações padronizadas com `sonner` + tipografia `@fontsource`** | Remove `alert()` nativo e garante fontes carregadas localmente. | CDN externa e `alert()`. | UX consistente offline/online. |
| **ADR-008** | **Code-splitting obrigatório (`React.lazy`) para `/admin/*` e Studio VS Code** | Evita que estudantes baixem editor rich-text, syntax highlighter e gráficos de BI no bundle inicial. | Bundle único monolítico. | Chunk inicial enxuto (`< 500 kB`) e menor tempo de carregamento para alunos. |
| **ADR-009** | **Desconto por indicação 100% manual pelo Adm Master + View de alertas (`v_referral_eligibility`)** | Corrige o rascunho v1.2 de coluna gerada automática: garante controle comercial/financeiro humano tanto ao conceder quanto ao revogar descontos quando um indicado sai. | Coluna gerada automática no PostgreSQL. | Zero concessões ou revogações indevidas sem aval do Adm Master, mantendo visibilidade imediata de pendências. |
| **ADR-010** | **Studio estilo VS Code com Tiptap/ProseMirror (`content_json` + `content_html`), `DOMPurify` e whitelist de `iframe`** | Entrega experiência intuitiva de edição (como editor visual moderno), garante HTML/CSS padronizado (`.cw-lesson-prose`), protege contra XSS e permite re-estilizar aulas no futuro sem reescrever conteúdo. | `<textarea>` HTML cru ou Markdown puro sem preview/presets. | Maior segurança, padronização visual garantida e suporte nativo a blocos interativos/forms. |
| **ADR-011** | **Soberania do Adm Master com `admin_audit_logs`, Soft Delete padrão e Hard Delete via Edge Function** | Atende o poder irrestrito de alterar/deletar qualquer registro sem expor `service_role` no browser e prevenindo perda acidental irreversível. | Hard delete direto sem confirmação ou `service_role` no frontend (inseguro). | Segurança empresarial + rastreabilidade financeira/jurídica completa. |
| **ADR-012** | **Separação entre `payments` (financeiro) e `access_status` / `platform_access_until` (acesso) com régua 10 dias** | Permite Soft Lock (dias 1–10), Hard Lock (dia 11+), acesso `+1 ano` pós-conclusão e override instantâneo pelo Adm Master sem corromper o histórico de faturamento. | Flag booleana única `is_blocked`. | BI financeiro preciso e governança flexível de exceções. |
