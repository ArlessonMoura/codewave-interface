# CodeWave Interface — `Trilha Neon` v2.0

Plataforma educacional e de gestão do **Bootcamp Full Stack: do terminal ao deploy**, construída com estética **Vaporwave / Cyberpunk OVA 80s–90s** + Glassmorphism, dois caminhos pós-login (**Estudante** e **Adm Master**), **Studio Code Wave** e backend completo em **Supabase** (Postgres 17, RLS estrito, Storage e Edge Functions).

---

## Principais Recursos

### Fluxo Público (`AuthLayout`)
- Abertura cinematográfica leve (`WebM` + `poster` `WebP`, respeitando `saveData` e `prefers-reduced-motion`).
- Cadastro restrito por **Chave de Convite** de 10 caracteres (`/convite` → `/cadastro`), login (`/login`) e recuperação de acesso (`/recuperar-chave`).

### Caminho 1 — Estudante (`DashboardLayout`)
- **Onboarding obrigatório (`/completar-perfil`):** nome completo, celular + WhatsApp, busca automática por CEP (ViaCEP com fallback manual), data de nascimento, indicação e **Autorização de Responsável Legal (LGPD Art. 14)** para menores de 18 anos com validação de CPF.
- **Avatar do usuário:** envio de foto do PC/celular com compressão automática para WebP (`256×256px`) no Supabase Storage (`avatars`).
- **Régua de inadimplência e pós-conclusão:** tolerância máxima de 10 dias com banners progressivos (dias 1–7 e 8–10), tela de bloqueio (`/acesso-bloqueado`), acesso estendido por **+1 ano após conclusão** e vitrine travada do **Módulo Especial** (`Electron.js`, `React Native`, `AWS`) até conclusão 100% do curso principal.
- **Catálogo e Aulas 100% no banco:** 17 trilhas oficiais organizadas nos 4 blocos (`Fundamentos`, `Front-end`, `Back-end`, `Especial`), carregamento sob demanda do HTML da aula com sanitização `DOMPurify` + whitelist HTTPS de `iframe` (`.cw-lesson-prose`), blocos interativos (Quiz, Checklist e Entrega de Projeto) e progresso sincronizado.

### Caminho 2 — Adm Master (`AdminLayout` + `Studio` 100% `React.lazy`)
- **Visão Executiva / BI (`/admin`):** KPIs de alunos, turmas, MRR previsto vs. realizado, descontos manuais, inadimplência, risco de evasão (> 14 dias), funil do Módulo Especial e Central de Pendências clicável.
- **Alunos & Financeiro (`/admin/alunos`):** painel lateral acessível (`100%` no celular retrato / `>= 50%` no PC) com controle soberano de estados, aprovação de responsáveis legais, **descontos por indicação 100% manuais** (alertas de ganho/perda de 2 indicações ativas sem cálculo automático), auditoria imutável (`admin_audit_logs`), arquivamento reversível e exclusão definitiva via Edge Function `admin-delete-user`.
- **Turmas (`/admin/turmas`) e Convites (`/admin/convites`):** CRUD de turmas e geração criptográfica segura em lote (1–30 chaves).
- **Studio Code Wave (`/admin/studio`):** IDE em 3 painéis (Explorador completo de Jornadas, Blocos, Trilhas, Módulos e Aulas com upload de imagem do card + botão **Copiar prompt IA (SVG)**, editor Tiptap intuitivo com presets padronizados + upload WebP + whitelist de iframes + Forms interativos e Live Preview PC/Celular/HTML com `Ctrl+S`).

---

## Stack Técnica

- **Frontend:** React 19 (React Compiler), Vite 8 (`codeSplitting`), React Router 8, Tailwind CSS v4, shadcn/ui (`radix-nova`), Lucide, Sonner, Recharts (lazy), Tiptap (lazy), DOMPurify.
- **Backend:** Supabase (Postgres 17, Auth, RLS + schema privado `private`, Storage `avatars`/`track-icons`/`lesson-media`, Edge Function Deno `admin-delete-user`).
- **Qualidade:** ESLint 10, Vitest 5 + React Testing Library + jsdom.

---

## Como Rodar Localmente

### 1. Instalar dependências
```bash
npm install
```

### 2. Configurar variáveis de ambiente
Copie [.env.example](.env.example) para `.env.local` (nunca versione `.env.local` nem use `service_role` no frontend):
```env
VITE_SUPABASE_URL=https://SEU_PROJETO.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_...
```

### 3. Migrations e Edge Function no Supabase
Aplique as migrations em ordem no projeto Supabase:
- `supabase/migrations/001_invite_keys.sql` até `007_seed_modules_and_lessons.sql`
- Faça deploy da Edge Function `supabase/functions/admin-delete-user/index.ts` com `verify_jwt: true`
- Em **Authentication → Providers → Email**, configure o tamanho mínimo de senha para **`8` caracteres** (`BR-006`).

### 4. Comandos oficiais
```bash
# Servidor local de desenvolvimento
npm run dev

# Análise estática (ESLint)
npm run lint

# Suíte de testes automatizados (Vitest + RTL)
npm run test:run

# Build de produção (gera dist/)
npm run build

# Pré-visualização do build de produção
npm run preview
```

---

## Deploy e Proteção do Supabase Free Tier

- **Rewrites SPA prontos:** `public/_redirects` (Netlify e Cloudflare Pages).
- **Anti-pausa Free Tier (7 dias):** workflow opcional em `.github/workflows/supabase-keepalive.yml` (configure os secrets `SUPABASE_URL` e `SUPABASE_ANON_KEY` no GitHub Actions).
- **Economia de Egress/Storage:** carregamento sob demanda de `content_html`/`content_json`, cache SWR de 5 min no catálogo e compressão automática WebP client-side em todos os uploads.

---

## Governança Documental

Toda a especificação do produto, requisitos, arquitetura, ADRs, plano de execução e histórico de mudanças estão documentados em [`document/`](document/):
- [AGENTS.md](AGENTS.md)
- [document/PRODUCT_SPEC.md](document/PRODUCT_SPEC.md)
- [document/REQUIREMENTS.md](document/REQUIREMENTS.md)
- [document/ARCHITECTURE.md](document/ARCHITECTURE.md)
- [document/IMPLEMENTATION_PLAN.md](document/IMPLEMENTATION_PLAN.md)
- [document/IMPLEMENTATION_STATUS.md](document/IMPLEMENTATION_STATUS.md)
- [document/DEVELOPMENT_LOG.md](document/DEVELOPMENT_LOG.md)
