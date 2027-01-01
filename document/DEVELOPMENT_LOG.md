# DEVELOPMENT_LOG.md — Histórico de Desenvolvimento

**Projeto:** CodeWave Interface (`Trilha Neon` v1.0)  
**Finalidade:** Diário técnico cronológico de alterações relevantes, decisões, problemas identificados e evolução do repositório.

> [!NOTE]
> Este documento preserva o histórico cronológico. Para o estado vigente do produto, arquitetura e execução, consulte [PRODUCT_SPEC.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/PRODUCT_SPEC.md), [ARCHITECTURE.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/ARCHITECTURE.md) e [IMPLEMENTATION_STATUS.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/IMPLEMENTATION_STATUS.md).

---

## 2027-01-01 — Abertura Definitiva OVA 16s (Musa Original + Ponta Matrix + HUD Panorâmica)

### Contexto
Montagem da versão definitiva da abertura pós-login de 16 segundos combinando `pilot.mp4` (`1920×1080 @ 24fps`, produzida via keyframes pixel-alinhados com encosto sólido estilo Matrix, ponta neural pontiaguda emergindo sem recuo, transição T-handle → manche duplo e HUD panorâmica `NEURAL LINK / システム / ONLINE / SYNC 100%`) e `Colossal_mecha_awakening_in_hangar.mp4` (`1280×720 @ 24fps`).

### Alterações
- Downscale nítido (`Lanczos`) de `pilot.mp4` (`1080p → 720p`) e concatenação frame-exata (`384` frames / `16.00s` a `24fps`, sem áudio) via `raw I420`, regerando `src/assets/img/opening-mecha.webm` (`991 KB`), `src/assets/img/opening-mecha.mp4` (`1,5 MB`), `src/assets/img/opening-mecha-frame0.webp` (`42 KB`, frame `0.00s` limpo em standby para o `/login`) e `src/assets/img/opening-mecha-poster.webp` (`94 KB`, frame `7.8s` com HUD panorâmica + cabo conectado para o `README.md`).
- Removidos os 2 clipes brutos (`pilot.mp4` e `Colossal_mecha_awakening_in_hangar.mp4`) para manter o repositório leve.

### Resultado
Frames `0.0s`, `4.0s`, `7.8s` e `8.1s` verificados visualmente; `npm run build` aprovado.

---

## 2026-12-31 — Atualização da Abertura OVA 16s (Parte 1 Full-Bleed 16:9 com Cabo Neural Flexível)

### Contexto
Substituição da Parte 1 da abertura por uma nova cena `1280×720 @ 24fps` 100% full-bleed `16:9` (sem barras pretas laterais), com cabo neural trançado flexível acoplado à nuca até o último frame, iluminação limpa nas costuras ciano do traje de combate (sem raios/faíscas elétricas) e atuação anime mais expressiva, mantendo a Parte 2 do despertar do mecha no hangar.

### Alterações
- Concatenação frame-exata (`384` frames / `16.00s` exatos a `24fps`, sem áudio) via `raw I420`, regerando `src/assets/img/opening-mecha.webm` (`705 KB`), `src/assets/img/opening-mecha.mp4` (`1,5 MB`), `src/assets/img/opening-mecha-frame0.webp` (`26 KB`, frame `0.00s` do `/login`) e `src/assets/img/opening-mecha-poster.webp` (frame `7.5s` com cabo conectado + HUD vaporwave para o `README.md`).
- Removidos os 2 clipes brutos (`Woman_in_cockpit_preparing.mp4` e `Colossal_mecha_awakening_in_hangar.mp4`) para manter o repositório enxuto.

### Resultado
Frames `0.0s`, `4.0s`, `7.5s` e `8.1s` inspecionados visualmente (16:9 full-bleed limpo e emenda frame-exata); `npm run build` aprovado.

---

## 2026-12-31 — Transição Cinematográfica Contínua Pós-Login (Opção B) & Montagem HUD do Cockpit

### Contexto
Transformação da abertura OVA de 16s em transição fluida pós-login sem bibliotecas externas: o fundo estático do `/login` passa a ser o próprio `<video>` pausado no frame `0.00s`, dando `.play()` sem salto visual ao confirmar o acesso, enquanto o card de login desliza para fora; ao fim (ou ao pular), ocorre fade-to-black suave (`500ms`) seguido de clareamento mais rápido (`280ms`) com montagem em cascata dos componentes do cockpit.

### Alterações
- Extraído frame exato `0.00s` em `src/assets/img/opening-mecha-frame0.webp` (`24 KB`) como `poster` do vídeo persistente.
- Criada máquina de estados leve com `useSyncExternalStore` em `src/lib/bootTransition.js` (`idle → exiting-auth → playing → fading-black → revealing → idle`), incluindo fluxo direto sem vídeo (card desliza + fade escuro `420ms` → clareia `280ms` montando o cockpit) quando `"Não exibir novamente"` ou `saveData` está ativo, e bypass instantâneo para `prefers-reduced-motion` e ambiente de testes.
- Criado `src/components/NeuralBootTransition.jsx` montado na raiz (`src/App.jsx`) com elemento `<video>` único persistente, vinheta lateral responsiva, atalhos `ESC`/`Enter`/`Espaço` (`PULAR_SEQUÊNCIA`), preferência `"Não exibir novamente"` e cortina `#050110`.
- Atualizados `src/layouts/AuthLayout.jsx`, `src/pages/LoginPage.jsx`, `src/components/PublicOnlyRoute.jsx`, `src/layouts/DashboardLayout.jsx`, `src/layouts/AdminLayout.jsx`, `src/components/dashboard/NavUser.jsx` (`REVER_ABERTURA`) e `src/index.css` (animações GPU `.ova-auth-exit`, `.ova-curtain-*` e `[data-boot-reveal="true"]` respeitando `prefers-reduced-motion`).

### Resultado
Aprovado pelo dono do produto em teste ao vivo; `npm run lint` (`0` erros), `npm run test:run` (`42/42` aprovados) e `npm run build` (`4.13s`, `0` avisos) validados.

---

## 2026-12-31 — Nova Abertura Cinematográfica OVA 1995 de 16s (`opening-mecha.webm` + `opening-mecha.mp4` + `opening-mecha-poster.webp`)

### Contexto
Montagem e otimização da nova abertura de 16 segundos (Parte 1: piloto operando console + HUD holográfica `NEURAL LINK: SYNCHRONIZED` + acoplamento neural na nuca; Parte 2: despertar do mecha colossal no hangar com vapor e olhos ciano) mantendo a fotografia OVA anos 90 unificada e peso reduzido para carregamento rápido.

### Alterações
- Concatenação frame-exata (`1280×720 @ 24fps`, sem áudio) via GStreamer (`raw I420` → VP9 + H.264 `faststart`), gerando `src/assets/img/opening-mecha.webm` (`595 KB`) e `src/assets/img/opening-mecha.mp4` (`2,0 MB`).
- Extraído e recortado (remoção de pillarbox lateral `53px` em `16:9`) o novo poster `src/assets/img/opening-mecha-poster.webp` (`62 KB`, `1280×720`) com o frame `NEURAL LINK: SYNCHRONIZED`.
- Removidos os 2 clipes brutos (`7,5 MB` somados) para manter o repositório enxuto e atualizada a legenda em `README.md`.

### Resultado
Vídeo de 16s e poster conferidos visualmente; `npm run build` aprovado (`0` avisos, `4.26s`).

---

## 2026-12-31 — Sidebar à Direita (`21rem`) + Uniformização Estética Global entre Estudante e Adm Master

### Contexto
Posicionamento da barra lateral na direita (com largura unificada em `21rem`), correção do overflow do avatar no modo colapsado e uniformização estética completa entre todas as telas do Estudante e do Adm Master.

### Alterações
- **Sidebar à direita & modo colapsado:** atualizados `src/components/ui/sidebar.jsx` (suporte `inset` à direita, `PanelRightIcon` em `SidebarTrigger` e tooltips automáticos para `side="left"`), `DashboardLayout.jsx`, `AdminLayout.jsx`, `SiteHeader.jsx`, `AppSidebar.jsx` e `NavUser.jsx` (`side="left"`, avatar `size-7` centralizado sem overflow quando colapsado).
- **Uniformização estética global (Estudante ↔ Adm Master):**
  - `AdminLayout.jsx` passou a reutilizar `<NavUser profilePath="/admin/perfil" />`, `Breadcrumb`, logo neon padrão e paleta ciano/magenta/lima idêntica ao `DashboardLayout`.
  - Todas as páginas do Adm Master (`AdminDashboardPage.jsx`, `AdminStudentsPage.jsx`, `AdminCohortsPage.jsx`, `AdminInvitesPage.jsx`, `AdminQuestionsPage.jsx`, `AdminStudioPage.jsx`) agora usam o mesmo padrão de cabeçalho HUD (`ova-glass-panel ova-hud-frame`, `ova-hazard-strip`, LED ciano `text-secondary/85`, `ova-chromatic-title ova-cursor sm:text-4xl`), mantendo âmbar apenas para alertas semânticos.

### Resultado
`npm run lint` (`0` erros/warnings), `npm run test:run` (`42/42` aprovados) e `npm run build` (`0` avisos) aprovados.

---

## 2026-12-31 — Evolução Multi-Trilha Code Wave: `CATÁLOGO_CODEWAVE`, `MINHAS_TRILHAS`, `Explorar_Trilhas`, Bloqueio Individual, Pacotes/Combos e Mensagens Diretas

### Contexto
Alinhamento semiótico completo da plataforma à escola **Code Wave** como casa de múltiplas trilhas (*Trilha Neon*, *Roughnecks*, *Antigos Soberanos* etc.), padronização global de títulos em `UPPER_SNAKE_CASE` com cursor terminal (`ova-cursor`), adoção do vocabulário **Disciplina** (`DIS.XX`) para cards internos, **Trilha** para cursos/produtos e **Jornada** reservada ao percurso de estudo do aluno, além de reengenharia multi-matrícula com bloqueio financeiro individual, pacotes consolidados e mensagens individuais por aluno.

### Alterações
- **Banco e RLS (`supabase/migrations/013_multi_track_billing_and_messages.sql` — aplicada remotamente):**
  - Adicionados campos comerciais em `public.journeys` (`level_label`, `monthly_price_cents`, `prerequisites`).
  - Criadas tabelas `public.billing_bundles`, `public.payment_allocations` e `public.student_messages` (com trigger `private.guard_student_message_update()` permitindo ao estudante marcar apenas `is_read/read_at`), além de `bundle_id` em `enrollments` e `payments`.
  - Criada função `private.can_access_journey(uuid, uuid, boolean)` e reforçada a política RLS `SELECT` de `public.lessons` para exigir matrícula ativa (não bloqueada) naquela `journey_id` (ou `admin_master`), preservando a vitrine comercial em `journeys`/`tracks`/`modules`.
- **Multi-Trilha & Acesso Individual (`profileService.js`, `AuthContext.jsx`, `AccessStatusGuard.jsx`, `DashboardLayout.jsx`):**
  - `fetchUserContext` carrega todas as `enrollments[]` e `bundles[]` do estudante; `evaluateMultiEnrollmentAccess` avalia bloqueio e régua de inadimplência individualmente por trilha.
  - Bloqueio global (`/acesso-bloqueado`) ocorre somente quando todas as matrículas do aluno estão bloqueadas; `DashboardLayout` exibe Soft Lock granular indicando exatamente qual trilha/pacote está em atraso.
- **Nova Experiência do Estudante & Tipografia Terminal (`terminalText.js`):**
  - Padronizados todos os títulos primários (`ova-chromatic-title ova-cursor` + `toTerminalTitle()`) em todas as telas de Estudante e Adm Master.
  - Removido item isolado `Mapa da Jornada` da sidebar; botão **`Explorar_Trilhas`** agora aponta para `/trilhas` (`ExploreJourneysPage.jsx`), exibindo trilhas matriculadas, suspensas e disponíveis (vitrine com solicitação no WhatsApp); clicar na trilha abre `/trilhas/:journeySlug` (`JourneyMapPage.jsx`, com barra neutra **`SINCRONIZAÇÃO`**).
  - Adicionado `EnrolledJourneysHud.jsx` acima de **`CATÁLOGO_CODEWAVE`** na `/home`, exibindo **Mensagens Diretas** para o aluno (`MENSAGEM_DIRETA` com botão `CIENTE`), cards HUD de **`MINHAS_TRILHAS`** (patente + barra de evolução + **Mensagens da Turma separadas por turma dentro de cada HUD**), e `CATÁLOGO_CODEWAVE` exibindo todas as **tecnologias** de todas as trilhas matriculadas juntas (Opção 1-B).
  - Evoluídos `LiveClassBar.jsx` (radar automático da próxima aula entre todas as turmas ativas), `MeetQuestionsPage.jsx` (seletor multi-turma), `TrackDetailPage.jsx`/`LessonPage.jsx` (bloqueio individual por trilha) e `StudentEnrollmentPanel.jsx` (resumo de todas as trilhas e pacotes).
- **Adm Master & Studio Code Wave (`adminService.js`, `AdminStudentExtras.jsx`, `AdminStudentsPage.jsx`, `JourneyEditorForm.jsx`, `studioService.js`):**
  - Drawer de `/admin/alunos` agora permite gerenciar múltiplas matrículas/trilhas individualmente, matricular aluno já cadastrado em nova trilha/turma com 1 clique, criar/desfazer **Pacotes/Combos financeiros consolidados** com desconto manual e enviar/acompanhar **Mensagens Diretas** (`aba Mensagens`).
  - `JourneyEditorForm` no Studio Code Wave agora edita `Nível`, `Mensalidade R$` e `Pré-requisito` da vitrine.
- **Asset:** regerado `src/assets/img/opening-mecha-poster.webp` (`115 KB`) a partir do novo `opening-mecha-poster.png` fornecido.
- Adicionados testes unitários em `src/test/domainAndSecurity.test.js` (`42/42` testes).

### Resultado
`npm run lint` (`0` erros/warnings), `npm run test:run` (`42/42` aprovados), `npm run build` (`0` avisos de chunk `> 500 kB`) e `get_advisors` (`security`/`performance` limpos para as novas tabelas) aprovados.

---

## 2026-12-31 — Novo `README.md` Vitrine (Curso/UI/UX + Portfólio Técnico para Recrutadores)

### Contexto
Reescrita do `README.md` como apresentação altiva, direta e visualmente atraente para dois públicos: futuros alunos/clientes (destacando a proposta prática e a UI/UX OVA da **Code Wave / Trilha Neon**) e recrutadores/lideranças técnicas (evidenciando maturidade arquitetural, segurança RLS/LGPD, CMS próprio e qualidade).

### Alterações
- Reescrito `README.md` ilustrado com os assets reais gerados para o produto: `public/og-image.jpg` (hero banner), `public/icon-512.png` (emblema HUD), `src/assets/img/opening-mecha-poster.webp` (abertura OVA) e `document/architecture-overview.webp` (mapa arquitetural renderizado a partir de `document/codewave-trilha-neon.excalidraw`).

### Resultado
`README.md` pronto para exibição nativa no GitHub, com todos os caminhos de imagens conferidos e documentação enxuta com links diretos para `document/`.

---

## 2026-12-31 — Atualização do Mapa Visual da Arquitetura (`codewave-trilha-neon.excalidraw`)

### Contexto
Sincronização completa do diagrama arquitetural [document/codewave-trilha-neon.excalidraw](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/codewave-trilha-neon.excalidraw) com o estado real entregue da plataforma **Code Wave** (`Trilha Neon` v2.0).

### Alterações
- Atualizado `document/codewave-trilha-neon.excalidraw` (`173` elementos Excalidraw v2) cobrindo:
  - Identidade **Code Wave** (Escola) + **Trilha Neon** (Jornada carro-chefe) + Emblema HUD `< ~ >` + `og-image.jpg` (`1200×630`).
  - Experiência completa do Estudante: `LiveClassBar` (Meet + `.ics` + Google), `CohortMissionsBanner`, `QuickSearchModal` (`Ctrl+K`), `/mapa` (patentes dinâmicas), `/duvidas` (Fila do Meet + `+1`), `/perfil` (Avatar + `StudentEnrollmentPanel` + RPC LGPD) e `LessonPage` (índice `H2`/`H3`, favoritos, cópia 1-clique).
  - Gestão Adm Master e **Studio Code Wave** (`/admin/studio`): árvore editável de 5 níveis (`Jornadas + Patentes` → `Blocos + Ícones` → `Trilhas + Prompt IA SVG` → `Módulos` → `Aulas` com reordenação `↑`/`↓`), `/admin/duvidas` e ciclo de vida de turmas + grade flexível + Google Calendar.
  - Camada de infraestrutura real: Supabase Cloud (`sa-east-1`, Postgres 17, 12 migrations, 18 tabelas RLS, 3 buckets, Edge Function `admin-delete-user`, RPCs), Netlify (`https://trilha-neon.netlify.app`), `supabase-keepalive.yml` e referência ao roadmap futuro em `ideias/AVALIADOR_AUTOMATICO_PRS_GITHUB.md`.

### Resultado
JSON Excalidraw v2 validado e layout conferido visualmente sem sobreposições ou cortes de texto.

---

## 2026-12-31 — Reformulação Semiótica da Marca (Opção B): Emblema HUD Holográfico `< ~ >` e Novo Banner Open Graph

### Contexto
Alinhamento visual da logo, favicons e banner Open Graph à hierarquia real da marca (**Code Wave** = escola de programação; **Trilha Neon** = jornada Full Stack carro-chefe), substituindo o antigo brasão Mecha abstrato por um emblema **HUD Holográfico / Head-Up Display translúcido** com semiótica explícita de **Code (`< >`) + Wave (`~`)**.

### Alterações
- Reformulados `public/favicon.svg`, `public/logo.svg` e `src/components/BrandLogo.jsx` (variantes `neon` e `admin`) com disco de vidro HUD translúcido, anéis/mira holográficos segmentados, colchetes `< >`, onda elétrica `~` + onda fantasma de osciloscópio e nó LED `#c4ff00`.
- Regerados `public/icon-512.png` (`512×512` transparente), `public/favicon-32x32.png` (`32×32` transparente) e `public/apple-touch-icon.png` (`180×180`) a partir do novo emblema HUD.
- Gerado e exportado novo `public/og-image.jpg` (`1200×630`, `124 KB` JPEG progressivo) em estética de visor HUD holográfico com emblema `< ~ >` à esquerda e hierarquia tipográfica à direita (`[ コードウェーブ // ネオン ]`, `CODE WAVE`, `TRILHA NEON // BOOTCAMP FULL STACK`, `ESCOLA DE PROGRAMAÇÃO`).
- Atualizados `og:image:alt` e `twitter:image:alt` em `index.html`.

### Resultado
`npm run lint` (`0` erros/warnings), `npm run test:run` (`41/41` aprovados) e `npm run build` (`0` avisos) aprovados.

---

## 2026-12-31 — Alinhamento de Marca: Escola Code Wave + Jornada Carro-Chefe Trilha Neon + Studio Code Wave

### Contexto
Padronização clara da hierarquia de marca em toda a plataforma e no banco remoto: **Code Wave** é a escola de cursos, **Trilha Neon** é a jornada Full Stack carro-chefe (`bootcamp-full-stack`), e o editor do painel administrativo chama-se **Studio Code Wave**.

### Alterações
- `supabase/migrations/012_brand_naming_code_wave.sql` (aplicada remotamente): atualizada a jornada `bootcamp-full-stack` para `name = 'Trilha Neon'`, `subtitle = 'Bootcamp Full Stack: do terminal ao deploy'`, `badge_label = 'CARRO-CHEFE'`.
- Atualizados `AppSidebar.jsx` (`CODE_WAVE` + nome dinâmico da jornada ativa), `AdminLayout.jsx` (`CODE_WAVE` / `ADM_MASTER` + item `Studio Code Wave`), `AuthLayout.jsx`, `SiteHeader.jsx` (`code_wave`), `TechCatalog.jsx` (título dinâmico `CATÁLOGO_<JORNADA>`), `HomePage.jsx`, `journeyDefaults.js`, `catalogConstants.js`, `index.html`, `public/site.webmanifest` e `AdminStudioPage.jsx` (`STUDIO_CODE_WAVE`).

### Resultado
`npm run lint` (`0` erros/warnings), `npm run test:run` (`41/41` aprovados) e `npm run build` (`0` avisos) aprovados.

---

## 2026-12-31 — Múltiplas Jornadas/Cursos e Controle Total no Studio (Patentes, Blocos, Trilhas, Módulos, Aulas e Reordenação)

### Contexto
Evolução do Studio (`/admin/studio`) e do banco de dados para permitir ao Adm Master criar e editar múltiplas Jornadas/Cursos completos (cada um com nome, subtítulo, descrição, selo, ícone, status, patentes customizadas `LVL.01..N`, seus próprios blocos/setores, trilhas, módulos editáveis e aulas com reordenação `↑`/`↓`), vinculando turmas diretamente à jornada desejada.

### Alterações
- **Banco e RLS (`supabase/migrations/011_journeys.sql` — aplicada remotamente):**
  - Criada tabela `public.journeys` com RLS estrito e seed da jornada principal `bootcamp-full-stack`.
  - Adicionada FK `journey_id` + índices em `public.track_blocks` (constraint `unique(journey_id, slug)`), `public.tracks` e `public.cohorts`, com backfill completo dos 4 blocos e 17 trilhas.
- **Studio Totalmente Editável (`/admin/studio`):**
  - Criados `src/lib/journeyDefaults.js`, `src/components/studio/JourneyEditorForm.jsx` (inclui editor dinâmico de patentes `LVL.01..N`) e `src/components/studio/ModuleEditorForm.jsx` (título, meta, tag, descrição, projeto prático, projeto em grupo e status).
  - Atualizados `src/services/studioService.js`, `src/components/studio/StudioExplorer.jsx` e `src/pages/admin/AdminStudioPage.jsx` com seletor/CRUD de Jornadas no topo do Explorador, edição/arquivamento de Módulos e reordenação `↑`/`↓` para Blocos, Trilhas, Módulos e Aulas.
- **Integração Estudante & Turmas:**
  - Criado `src/hooks/useActiveJourney.js` e atualizados `useTrackBlocks.js`, `contentService.js`, `profileService.js`, `adminService.js`, `AppSidebar.jsx` (seletor de jornada quando há mais de 1), `HomePage.jsx`, `JourneyMapPage.jsx` (nome, descrição e patentes 100% da jornada no banco) e `AdminCohortsPage.jsx` (campo `Jornada da Turma`).
- Adicionados testes unitários e de UI em `src/test/domainAndSecurity.test.js` e `src/test/studentAndAdminUi.test.jsx` (`41/41` testes).

### Resultado
`npm run lint` (`0` erros/warnings), `npm run test:run` (`41/41` aprovados), `npm run build` (`0` avisos) e `get_advisors` (`security`/`performance` limpos para `journeys`) aprovados.

---

## 2026-12-31 — Nova Logo Oficial, Favicon Completo, Imagem Open Graph (1200x630) e Meta Tags SEO/OG

### Contexto
Criação da identidade visual oficial de marca (brasão Mecha OVA + retículo HUD) unificando a logo nas telas da plataforma, favicons (SVG + PNG + Apple Touch + Web Manifest) e banner Open Graph de alta legibilidade para compartilhamento de `https://trilha-neon.netlify.app/`.

### Alterações
- Criados `public/favicon.svg`, `public/logo.svg`, `public/favicon-32x32.png`, `public/apple-touch-icon.png`, `public/icon-512.png`, `public/site.webmanifest` e `public/og-image.jpg` (`1200x630`, `126 KB` JPEG progressivo).
- Criado componente vetorial `src/components/BrandLogo.jsx` (variantes `neon` e `admin`) e integrado em `AppSidebar.jsx`, `AdminLayout.jsx` e `AuthLayout.jsx` (atualizado selo `trilha_neon_v_2.0`).
- Atualizado `index.html` com conjunto completo de meta tags SEO, Open Graph (`og:*`), Twitter/X Card (`twitter:*`), `canonical`, `theme-color`, favicons e `manifest`.

### Resultado
`npm run lint` (`0` erros/warnings), `npm run test:run` (`39/39` aprovados) e `npm run build` (`0` avisos) aprovados.

---

## 2026-12-31 — Missão da Semana & Mural de Avisos, Fila de Dúvidas do Meet, Mapa da Jornada Neon e Central de Matrícula/Indicações

### Contexto
Implementação dos 4 novos recursos aprovados para a experiência do estudante e sua gestão pelo Adm Master (sem caderno de anotações, flashcards ou certificados, respeitando o foco prático em código e empregabilidade).

### Alterações
- **Banco e RLS (`supabase/migrations/010_student_experience.sql` — aplicada remotamente):**
  - Criadas tabelas `public.cohort_missions`, `public.meet_questions` e `public.meet_question_votes` com RLS estrito por turma/autor/admin e índices em todas as FKs.
  - Criada RPC `public.get_my_referral_summary()` (`authenticated` apenas, zero PII de terceiros) retornando somente os contadores de indicações do próprio usuário.
- **Missão da Semana + Mural de Avisos:**
  - Criados `src/services/cohortEngagementService.js`, `src/components/dashboard/CohortMissionsBanner.jsx` (montado em `DashboardLayout.jsx`) e `src/components/admin/AdminMissionsPanel.jsx` (integrado em `/admin/turmas`).
- **Fila de Dúvidas para o Meet (`/duvidas` e `/admin/duvidas`):**
  - Criados `src/pages/MeetQuestionsPage.jsx` (cadastro com trecho de código, votos `+1`, filtro Na fila / FAQ) e `src/pages/admin/AdminQuestionsPage.jsx` (fila priorizada por votos para o professor responder e marcar como resolvida).
- **Mapa da Jornada Neon (`/mapa`):**
  - Criado `src/pages/JourneyMapPage.jsx` com patentes OVA progressivas (`LVL.01`..`LVL.05`), barra geral do bootcamp principal, contagem para o Módulo Especial e circuito visual conectado pelos blocos dinâmicos do banco.
- **Central de Matrícula & Indicações (`/perfil`):**
  - Criado `src/components/profile/StudentEnrollmentPanel.jsx` e integrado em `ProfilePage.jsx` com turma, grade, vencimento, desconto ativo (manual `BR-022`), prazo `+1 ano`, Módulo Especial, contadores de indicações ativas e botão WhatsApp.
- Atualizados `App.jsx`, `AppSidebar.jsx`, `SiteHeader.jsx`, `AdminLayout.jsx` e testes em `src/test/domainAndSecurity.test.js` (`39/39` testes).

### Resultado
`npm run lint` (`0` erros/warnings), `npm run test:run` (`39/39` aprovados), `npm run build` (`0` avisos) e `get_advisors` (`security`/`performance` limpos para as novas tabelas) aprovados.

---

## 2026-12-29 — Top 3 Experiência do Estudante: Próxima Aula ao Vivo, Busca Rápida (`Ctrl+K`) + Continuar e Índice/Favoritos/Cópia na Aula

### Contexto
Melhorias de alto impacto na experiência diária do estudante (aulas ao vivo no Google Meet + acervo de resumos e links do GitHub), mantendo a `/home` limpa focada no `CATÁLOGO_TRILHA_NEON` e sem adicionar queries extras ao Supabase Free Tier.

### Alterações
- **1. Próxima Aula ao Vivo + Meet + Agenda Universal (sem exigir Gmail):**
  - `src/lib/cohortSchedule.js`: adicionado `getNextClassOccurrence` (calcula próxima aula a partir de `cohorts.class_schedule` e detecta estado `AO_VIVO` / `COMEÇA_EM_BREVE` nos 15 min anteriores).
  - `src/services/profileService.js` e `src/context/AuthContext.jsx`: `enrollments` agora faz join direto de `cohort:cohorts(...)` na mesma query e expõe `cohort` em `useAuth()`.
  - Criado `src/components/dashboard/LiveClassBar.jsx` e acoplado em `src/layouts/DashboardLayout.jsx` com link direto do Google Meet, download universal `.ics` (Apple/Outlook/Samsung/Google) e atalho Google Calendar opcional.
- **2. Busca Rápida (`Ctrl+K`) + Continuar de onde parei:**
  - Criado `src/services/studyStateService.js` (histórico da última aula visitada e favoritos por usuário em `localStorage`, com sincronização reativa via evento).
  - Criado `src/components/dashboard/QuickSearchModal.jsx` (busca instantânea sem acento sobre trilhas/módulos/aulas em cache SWR, navegação por teclado `↑↓/Enter/Esc`, atalho "Continuar de onde parei" e lista "Marcadas para revisar").
  - Atualizado `src/components/dashboard/SiteHeader.jsx` com botão `BUSCAR (Ctrl+K)` e chip `Continuar: <última aula>`.
- **3. Melhorias na Página da Aula:**
  - Criado `src/lib/lessonOutline.js` (`extractLessonOutline`) gerando âncoras `id="sec-..."` para títulos `H2`/`H3`.
  - Atualizados `src/components/lesson/LessonRenderer.jsx`, `src/pages/LessonPage.jsx` e `src/index.css`: índice lateral/compacto (`ÍNDICE_DA_AULA`) com scroll suave, botão `MARCAR_REVISÃO` (favoritos) e feedback aprimorado no botão `COPIAR` (`COPIADO ✓`) em blocos `<pre><code>`.
- Adicionados testes unitários e de UI em `src/test/domainAndSecurity.test.js` e `src/test/studentAndAdminUi.test.jsx` (`38/38` testes).

### Resultado
`npm run lint` (`0` erros/warnings), `npm run test:run` (`38/38` aprovados) e `npm run build` (`0` avisos) aprovados.

---

## 2026-12-29 — Blocos de Trilhas 100% Dinâmicos no Banco com Editor de Ícones no Studio

### Contexto
Migração dos blocos de trilhas (`Fundamentos`, `Front-end`, `Back-end`, `Especial`) de listas fixas (`CHECK` + constantes hardcoded) para tabela dinâmica no Postgres (`public.track_blocks`), permitindo criar, renomear, reordenar, marcar como Extra, arquivar e editar facilmente o ícone de cada bloco (seletor visual de 20 ícones Lucide ou upload de SVG/PNG/WebP próprio) direto no Studio (`/admin/studio`), refletindo automaticamente na barra lateral, cabeçalho e catálogo do estudante.

### Alterações
- `supabase/migrations/009_track_blocks.sql` (aplicada remotamente): criada tabela `public.track_blocks` com RLS estrito, populados os 4 blocos iniciais com ícones, removidas as constraints `tracks_block_check`/`tracks_category_check`, adicionada FK `tracks.block_id` com índice `idx_tracks_block_id` e backfill das 17 trilhas.
- Criados `src/lib/blockIcons.js` (20 ícones vetoriais curados + seed local DEV), `src/components/BlockIcon.jsx` (renderizador estático compatível com React Compiler) e `src/hooks/useTrackBlocks.js` (cache SWR 5 min + sincronização instantânea via evento `CATALOG_UPDATED_EVENT`).
- Atualizados `src/services/contentService.js` e `src/services/studioService.js`: removido `BLOCK_MAP` fixo; adicionados `fetchBlocks`, `createBlock`, `updateBlock` (sincronizando trilhas vinculadas), `reorderBlock` e `deleteBlock` (bloqueia exclusão de bloco com trilhas).
- Criado `src/components/studio/BlockEditorForm.jsx` e atualizados `StudioExplorer.jsx`, `AdminStudioPage.jsx`, `AppSidebar.jsx`, `NavMain.jsx`, `SiteHeader.jsx`, `HomePage.jsx`, `TechCatalog.jsx` e `catalogConstants.js`.
- Adicionados testes unitários e de UI em `src/test/domainAndSecurity.test.js` e `src/test/studentAndAdminUi.test.jsx` (`36/36` testes).

### Resultado
`npm run lint` (`0` erros/warnings), `npm run test:run` (`36/36` aprovados em `2.84s`), `npm run build` (`0` avisos) e `get_advisors` (`security` e `performance` limpos para `track_blocks`) aprovados.

---

## 2026-12-29 — Prompt de Alta Precisão para Artes SVG no Studio (v2)

### Contexto
Refatoração do gerador de prompt IA em `/admin/studio` (`src/lib/trackIconPrompt.js`) para reproduzir na 1ª tentativa o nível de acerto obtido nos 17 ícones aprovados da plataforma.

### Alterações
- `src/lib/trackIconPrompt.js`: removida a interferência do `bloco` na paleta de cores (que conflita com a cor icônica real da marca); adicionada regra anti-distorção baseada na reestilização de `<path>` oficiais (`simpleicons.org` / `devicon.dev`), mapa cromático por identidade real da marca com `gradientUnits="objectBoundingBox"`, exemplo real aprovado (*few-shot*) e bloco pronto para colar o SVG base oficial.
- `src/test/domainAndSecurity.test.js`: atualizado o teste do gerador de prompt SVG.

### Resultado
`npm run lint`, `npm run test:run` (`34/34` aprovados) e `npm run build` aprovados.

---

## 2026-12-29 — Filtro Ativas / Arquivadas, Restauração e Exclusão Definitiva de Turmas (`/admin/turmas`)

### Contexto
Adicionada gestão completa do ciclo de vida de turmas arquivadas (soft delete) no painel do Adm Master, permitindo alternar entre turmas ativas e arquivadas, restaurar uma turma arquivada ou removê-la permanentemente do banco com confirmação digitada e trilha de auditoria.

### Alterações
- `src/services/adminService.js`: padronizado `deleteCohort` (soft delete em `deleted_at` + `status = 'archived'` também no modo DEV), adicionados `restoreCohort` (`deleted_at = null`, `status = 'active'`) e `hardDeleteCohort` (exige confirmação digitada `DELETAR` ou o código da turma, grava entrada imutável em `admin_audit_logs` e executa `DELETE` em `public.cohorts`).
- `src/pages/admin/AdminCohortsPage.jsx`: adicionadas abas/filtros **Ativas (N)** e **Arquivadas (M)**, botão **RESTAURAR** e painel inline de **EXCLUIR_DEFINITIVAMENTE** com confirmação digitada (`DELETAR` ou código da turma).
- `src/test/domainAndSecurity.test.js`: adicionado teste cobrindo `deleteCohort` (soft delete) → `restoreCohort` → rejeição de `hardDeleteCohort` com texto incorreto → execução válida de `hardDeleteCohort` (`34/34` testes).

### Resultado
`npm run lint` (`0` erros/warnings), `npm run test:run` (`34/34` aprovados em `2.90s`) e `npm run build` (`3.54s`, `0` avisos) aprovados.

---

## 2026-12-29 — Grade Flexível de Horários por Dia nas Turmas, Cálculo Automático de Horas e Integração Google Calendar

### Contexto
Evolução do cadastro de turmas (`/admin/turmas`) para permitir escolher os dias da semana, definir horários de início e fim independentes por dia, calcular automaticamente `h/sem` e enviar/importar a agenda recorrente diretamente no Google Calendar (incluindo link do Google Meet).

### Alterações
- `supabase/migrations/008_cohort_schedules.sql` (aplicada remotamente): adicionadas colunas `class_schedule` (`jsonb`), `timezone` e `meeting_url` em `public.cohorts`.
- Criado `src/lib/cohortSchedule.js`: cálculo automático de carga semanal (`calculateWeeklyHours`), agrupamento inteligente de dias por faixa horária (`groupScheduleByTime`), geração de links recorrentes `RRULE` do Google Calendar (`buildGoogleCalendarLinks`) e exportação `.ics` RFC 5545 (`buildCohortIcs`/`downloadCohortIcs`) suportando múltiplos horários distintos num único arquivo.
- Atualizados `src/services/adminService.js` e `src/pages/admin/AdminCohortsPage.jsx`: seletor visual de dias da semana, atalho de horário padrão + edição individual por dia, campo `h/sem` preenchido automaticamente, data de início, link do Google Meet e botões de Google Calendar / `.ics` em cada turma.
- Adicionados testes unitários em `src/test/domainAndSecurity.test.js` (`33/33` testes passando).

### Resultado
`npm run lint`, `npm run test:run` (`33/33` aprovados em `2.50s`) e `npm run build` (`2.83s`, `0` avisos) 100% aprovados.

---

## 2026-12-29 — Conclusão da Fase 05 (`TASK-017` e `TASK-018`): Suíte Vitest + RTL, Auditoria Final e Preparação de Deploy

### Contexto
Encerramento das duas últimas tarefas do plano de implementação v2.0: cobertura automatizada offline (Vitest + React Testing Library), resolução de vulnerabilidades transitivas, rewrites SPA de produção e substituição do `README.md` template.

### Alterações
- **`TASK-017` (Vitest + React Testing Library):**
  - Instalados `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event` e `jsdom`; configurados `vite.config.js`, `package.json` (`test`, `test:run`), `eslint.config.js` e `src/test/setup.js`.
  - Criadas 3 suítes (`31` testes): `src/test/domainAndSecurity.test.js` (acesso, 10 dias, +1 ano, Módulo Especial, CPF/menor `< 18`, `DOMPurify`/whitelist iframes, BI sem `admin_master`, desconto manual, hard-delete e prompt SVG), `src/test/routesAndGuards.test.jsx` (todos os guards dual-role + fluxo público completo) e `src/test/studentAndAdminUi.test.jsx` (`TechCatalog`, `CompleteProfilePage` menor `< 18`, `BlockedAccessPage`, `LessonRenderer` + Quiz e `StudioExplorer`).
- **`TASK-018` (Auditoria Final e Deploy):**
  - Executado `npm audit fix` zerando todas as 3 vulnerabilidades transitivas (`found 0 vulnerabilities`).
  - Segurança estática confirmada: zero `console.log`, `alert()` ou `service_role` em `src/`; único `dangerouslySetInnerHTML` protegido por `sanitizeLessonHtml`.
  - Criado `public/_redirects` para rewrites SPA em produção (Netlify / Cloudflare Pages); `vercel.json` removido por opção pela Netlify.
  - Reescrito `README.md` completo para v2.0 e atualizado `AGENTS.md` com `npm run test:run`.
  - Atualizados `document/IMPLEMENTATION_PLAN.md`, `document/IMPLEMENTATION_STATUS.md` e `document/DEVELOPMENT_LOG.md`.

### Resultado
Gate final 100% verde: `npm run lint` (`0` erros/warnings), `npm run test:run` (`3/3` arquivos, `31/31` testes aprovados em `2.94s`), `npm run build` (`0` avisos, `2.68s`, `index.js` = `119 kB` / `39 kB` gzip) e `npm audit` (`0` vulnerabilidades).

---

## 2026-12-29 — Otimização Completa de Performance e Supabase Free Tier (P0 + P1 + P2.12/13)

### Contexto
Execução do pacote aprovado de otimizações de performance em toda a aplicação visando carregamento rápido, baixo Egress/Storage no Supabase Free Tier e eliminação de alertas de chunk `> 500 kB` (preservando intactos os efeitos visuais `.ova-orb` / Glassmorphism).

### Alterações
- **P0 — Supabase Free Tier (Egress, Banco e Storage):**
  - `src/services/contentService.js`, `src/services/studioService.js`, `src/pages/LessonPage.jsx`, `src/pages/admin/AdminStudioPage.jsx`: removido `content_html`/`content_json` das listagens; carregamento sob demanda apenas da aula aberta (`fetchLessonContent` / `loadLessonContent`) e cache SWR em memória (TTL 5 min) com invalidação automática ao editar no Studio.
  - Criado `src/lib/imageOptimizer.js`: compressão/redimensionamento client-side via `<canvas>` para **WebP** antes do upload (Avatares `256px` em `{uid}/avatar.webp` com `upsert: true`, ícones PNG/JPG `256px` ou SVG minificado, mídias de aula máx. `1280px`) com `cacheControl: "31536000"`.
  - `src/services/adminService.js`, `AdminCohortsPage.jsx`, `AdminInvitesPage.jsx`, `AdminStudentsPage.jsx`: consultas separadas por página (`loadCohorts`, `loadInvites`, `loadStudents`, `loadSnapshot`) sem `SELECT *`, com projeções explícitas, limites de paginação e `trimAuditPayload` para manter `admin_audit_logs` enxuto.
- **P1 — Bundle JS, Fontes e Mídia:**
  - `vite.config.js` e `src/App.jsx`: configurado `build.rolldownOptions.output.codeSplitting` (`react-vendor`, `supabase-vendor`, `ui-vendor`) e `React.lazy` em todas as rotas secundárias e `AuthLayout`.
  - Removidos `@fontsource/monoton` e `@fontsource/press-start-2p`; criado `src/styles/fonts-latin.css` e restrito `vt323` a `latin`/`latin-ext` (de 16 para 4 arquivos `.woff2`).
  - Criado `src/lib/catalogConstants.js` desacoplando `src/data/technologies.js` (agora carregado dinamicamente apenas em `PREVIEW_DEV`).
  - Gerado `src/assets/img/opening-mecha-poster.webp` (`56 KB`) e adicionado respeito a `prefers-reduced-motion` / `saveData` em `AuthLayout.jsx`; adicionado `preconnect`/`dns-prefetch` ao Supabase em `index.html`.
- **P2 (itens 12 e 13):**
  - `src/pages/HomePage.jsx` e `src/components/dashboard/TechCatalog.jsx`: progresso carregado uma vez e consultado em `O(1)` via `Set`.
  - Criado `.github/workflows/supabase-keepalive.yml` (opcional, a cada 4 dias via RPC booleana) para evitar auto-pausa após 7 dias no Supabase Free.

### Resultado
- `npm run lint`: **0 erros, 0 warnings**.
- `npm run build`: **0 avisos de chunk `> 500 kB`** (`2.93s`); `index.js` caiu de `880 kB` (`262 kB` gzip) para `119 kB` (`39 kB` gzip); CSS gzip caiu de `27,4 kB` para `21,4 kB`; fontes caíram de `16` para `4` arquivos `.woff2`.

---

## 2026-12-29 — Gerador de Prompt IA para Artes SVG dos Novos Cards no Studio

### Contexto
Adicionada ferramenta no Studio (`/admin/studio`) para copiar um prompt técnico completo de geração de arte SVG coerente com a estética Vaporwave/OVA da Trilha Neon ao criar ou editar cards de trilhas.

### Alterações
- Criado `src/lib/trackIconPrompt.js` (`buildTrackSvgPrompt`), interpolando automaticamente nome da tecnologia, bloco (`Fundamentos`, `Front-end`, `Back-end`, `Especial`), paleta neon oficial, `viewBox="0 0 128 128"`, fundo transparente, traços arredondados, gradientes e limite de peso do arquivo.
- Atualizado `src/components/studio/StudioExplorer.jsx` com o botão **Copiar prompt IA (SVG)** tanto no formulário de criação (**+ Trilha**) quanto na edição inline de qualquer card existente.

### Resultado
`npm run lint` e `npm run build` aprovados (`0` erros, `0` warnings).

---

## 2026-12-29 — Catálogo/Aulas 100% no Banco, Migração dos 17 Ícones SVG e Sistema de Avatar (Estudante + Adm Master)

### Contexto
Eliminação completa de dados hardcoded/mocks quando conectado ao Supabase real: migração dos 17 ícones `.svg` de `public/img/` e de todos os módulos/tópicos para o Postgres (`public.tracks`, `public.modules`, `public.lessons`), suporte a upload de imagem ao criar/editar cards de trilhas no Studio e implementação de Avatar (upload do PC/dispositivo) para perfis de Estudante e Adm Master.

### Alterações
- **Banco e Storage (`005`..`007` aplicadas remotamente):**
  - `supabase/migrations/005_media_storage_and_avatars.sql`: adicionada coluna `profiles.avatar_url` e criados buckets `track-icons` (upload exclusivo `admin_master`) e `avatars` (isolado por pasta `{auth.uid()}/*` via RLS).
  - `supabase/migrations/006_migrate_track_icons.sql`: migrados os 17 `.svg` para `public.tracks.icon_url` e removidos todos os 17 `.svg` estáticos de `public/img/`.
  - `supabase/migrations/007_seed_modules_and_lessons.sql`: populados integralmente os `31` módulos e as `127` aulas oficiais em `public.modules` e `public.lessons`.
- **Catálogo e Studio 100% orientados ao banco:**
  - `src/services/contentService.js`, `src/pages/HomePage.jsx`, `src/pages/TrackDetailPage.jsx`, `src/pages/LessonPage.jsx`: removidos estados iniciais/fallbacks hardcoded quando o Supabase está configurado (com fallback visual `<Layers />` em `TechCatalog`/`TrackDetailPage` caso uma trilha nova não tenha imagem).
  - `src/services/studioService.js`, `src/components/studio/StudioExplorer.jsx`, `src/pages/admin/AdminStudioPage.jsx`: adicionados `uploadTrackIcon` (bucket `track-icons`), `updateTrack` e controles de upload/troca de imagem + arquivamento ao criar ou editar cards de trilhas no Explorador.
- **Avatar para Estudante e Adm Master:**
  - `src/services/profileService.js`: adicionados `avatar_url` no select de `profiles`, `uploadAvatar` (bucket `avatars`) e `removeAvatar`.
  - Criado `src/components/profile/AvatarUploader.jsx` integrado em `ProfilePage.jsx` e `CompleteProfilePage.jsx`.
  - Exibição real do avatar em `NavUser.jsx`, `AdminLayout.jsx` (com rota `/admin/perfil` em `App.jsx`) e `AdminStudentsPage.jsx` (lista e drawer lateral).
- Atualizados `document/ARCHITECTURE.md`, `document/IMPLEMENTATION_STATUS.md` e `document/DEVELOPMENT_LOG.md`.

### Resultado
- `execute_sql`: `17` trilhas com ícones no banco (`0` `/img/` legados), `31` módulos, `127` aulas e buckets `avatars` + `track-icons` confirmados.
- `get_advisors`: zero alertas de desempenho e nenhum novo alerta de segurança.
- `npm run lint` e `npm run build` aprovados (`0` erros, `0` warnings; `dist/img` vazio).

---

## 2026-12-29 — Correção de Bug: Perfil `admin_master` Contabilizado como Estudante Inadimplente no BI

### Contexto
No primeiro acesso real ao painel `/admin` com a conta `admin_master`, o próprio administrador aparecia como aluno inadimplente (`R$ 170,00`) nos indicadores porque a consulta de `profiles` não filtrava por `role = 'student'` e perfis sem registro em `enrollments` recebiam fallback de mensalidade ativa não paga.

### Alterações
- `src/services/adminService.js`: consulta de `profiles` filtrada com `.eq("role", "student")`, guarda adicional `role !== "admin_master"` em `mergedStudents` e `buildDashboardMetrics`, e estudantes sem matrícula vinculada (`!enr`) agora recebem `base_monthly_fee_cents: 0` e `enrollment_status: "unassigned"` em vez de gerar MRR/inadimplência fictícia.
- `src/pages/admin/AdminDashboardPage.jsx`: adicionados estados vazios claros em *Rendimento por Turma* e *Desempenho por Turma* quando ainda não há turmas cadastradas.

### Resultado
`npm run lint` e `npm run build` aprovados (`0` erros, `0` warnings).

---

## 2026-12-29 — Padronização Tipográfica de Formulários (`Input`, `select` e `Label`) e Validação do Primeiro Cadastro Real

### Contexto
Após confirmação do primeiro cadastro real `admin_master` via `/convite` → `/cadastro` conectado ao Supabase remoto, foi identificada inconsistência visual de fontes, tamanhos e alturas entre campos irmãos (`Input` e `<select>`) na tela de Convites e demais formulários administrativos.

### Alterações
- `src/components/ui/input.jsx`: removido `md:text-sm` que encolhia `<Input>` para `14px` no desktop em desacordo com `<select>` (`16px`).
- `src/index.css`: padronizada `.ova-input-hud` com `font-family: var(--font-sans)` (`Geist Variable`, preservando `.ova-input-hud.font-mono` quando explícito como no token de 10 caracteres em `/convite`) e estilo escuro nativo para `select.ova-input-hud option`.
- Unificados rótulos (`font-mono text-sm uppercase tracking-[0.14em]`) e campos (`ova-input-hud h-11 text-base` / `h-13 text-base`) em `AdminInvitesPage.jsx`, `AdminCohortsPage.jsx`, `AdminStudentsPage.jsx`, `AdminDashboardPage.jsx` e `CompleteProfilePage.jsx`.

### Resultado
`npm run lint` e `npm run build` aprovados (`0` erros, `0` warnings).

---

## 2026-12-29 — Provisionamento Completo e Hardening do Projeto Supabase (`Trilha Neon Platform`)

### Contexto
Conexão direta via plugin oficial `supabase_mcp` ao projeto remoto **Trilha Neon Platform** (`sa-east-1`, Postgres 17) para concluir `TASK-008` e `TASK-019` em produção, aplicar as migrations v2.0, publicar a Edge Function de exclusão permanente e auditar segurança/desempenho com os advisors oficiais do Supabase.

### Alterações
- Endurecidas `supabase/migrations/002_bootcamp_core.sql` e `supabase/migrations/003_cms_and_audit.sql`: adicionados `with (security_invoker = true)` na view `v_referral_eligibility`, `set search_path = public` em `prevent_audit_log_mutation()`, otimização `(select auth.uid())` nas políticas RLS, separação de políticas administrativas `for insert`/`update`/`delete` (evitando múltiplas políticas permissivas em `SELECT`) e índices para todas as chaves estrangeiras.
- Criada e aplicada `supabase/migrations/004_harden_security_definer_functions.sql`: criação do schema não-exposto `private`, migração dos helpers internos (`is_admin_master`, `can_access_extra_module`, `guard_profile_sensitive_columns`) para `private.*` e revogação de `EXECUTE` de `anon` em `consume_invite_key`.
- Aplicadas remotamente as 4 migrations (`001_invite_keys`, `002_bootcamp_core`, `003_cms_and_audit`, `004_harden_security_definer_functions`) e publicada a Edge Function `admin-delete-user` (`ACTIVE`, `verify_jwt: true`).
- Atualizados `document/IMPLEMENTATION_PLAN.md`, `document/IMPLEMENTATION_STATUS.md` e `document/DEVELOPMENT_LOG.md`.

### Resultado
- `list_tables`: 13 tabelas em `public` todas com `rls_enabled: true`.
- `execute_sql`: `17` trilhas populadas (`3` do bloco Especial), bucket `lesson-media` criado, view `v_referral_eligibility` ativa e teste RPC `validate_invite_key` retornando `false` para chave inexistente.
- `get_advisors`: zero alertas de desempenho (apenas `INFO` `unused_index` em banco novo) e zero helpers internos expostos na Data API; apenas as RPCs intencionais de convite (`validate_invite_key` e `consume_invite_key`) e o trigger de sistema `rls_auto_enable` permanecem em `public`.

---

## 2026-12-28 — Conclusão da Fase 09 (`TASK-029` a `TASK-032`): Studio de Conteúdo estilo VS Code (`/admin/studio`)

### Contexto
Implementação completa da IDE visual estilo VS Code para autoria padronizada de tecnologias, módulos, tópicos e aulas sincronizadas com o banco de dados (e refletidas em tempo real na visão do estudante mesmo em `PREVIEW_DEV`).

### Alterações
- Instalado ecossistema Tiptap (`@tiptap/react`, `@tiptap/pm`, `@tiptap/starter-kit`, `underline`, `link`, `image`, `task-list`, `task-item`), isolado 100% no chunk lazy de `/admin/studio`.
- **`TASK-029`:** criados `src/services/studioService.js` (CRUD completo de trilhas, módulos, aulas e upload no bucket `lesson-media`, com fallback sincronizado com `contentService.js`) e `src/components/studio/StudioExplorer.jsx` (árvore `Bloco → Tecnologia → Módulo → Aula` com criação inline e badges de status).
- **`TASK-030`:** criado `src/components/studio/RichLessonEditor.jsx` com toolbar intuitiva em `pt-BR` (Título, Seção, Subtítulo, Texto, Negrito, Sublinhado, Itálico, Listas, Checklist, Código, Citação, Caixas Dica/Atenção/Projeto, Links, Botões CTA, Imagens via Storage/URL e Vídeos/Iframes com conversão automática YouTube/Vimeo/Loom + validação `normalizeEmbedUrl` na whitelist `RNF-013`).
- **`TASK-031`:** criado `src/components/lesson/InteractiveFormBlock.jsx` e integrado ao `LessonRenderer.jsx` (Quiz de fixação, Checklist prático e Entrega de Projeto salvos em `lesson_form_responses` / `project_submissions`).
- **`TASK-032`:** criados `src/components/studio/LessonLivePreview.jsx` (prévia ao vivo PC, Celular 390px e HTML sanitizado) e `src/pages/admin/AdminStudioPage.jsx` com atalho `Ctrl+S`, rascunho/publicação atômica e barra de status VS Code; removido `AdminStudioPlaceholder.jsx`.

### Resultado
`npm run lint` e `npm run build` aprovados; `AdminStudioPage` gerado em chunk lazy independente (estudantes não baixam o editor Tiptap).

---

## 2026-12-28 — Acessibilidade para Baixa Visão, Console Lateral >=50%/100% e Limpeza de Estrangeirismos

### Contexto
Ajuste de UX e acessibilidade solicitado pelo usuário: remover estrangeirismos técnicos desnecessários na interface (`Override`, `blocked_overdue`, `grace_period`, `Action Queue`, `Soft/Hard Delete`, `alumni`, `MRR` isolado), preservando apenas o estilismo cyberpunk/katakana e termos consagrados; ampliar a largura da barra lateral direita de gerenciamento em `/admin/alunos` para `100%` no celular retrato e `>= 50%` em telas amplas/PC; e aumentar tamanhos de fonte, contraste e alvos de clique para acessibilidade de pessoas com pouca visão.

### Alterações
- Criado `src/lib/domainLabels.js` centralizando todos os rótulos humanos em `pt-BR` para situações de acesso, responsáveis legais, turmas e ações de auditoria.
- `src/components/ui/sheet.jsx`: botão de fechar ampliado (`size-10`) com `aria-label="Fechar painel"` e alto contraste.
- `src/pages/admin/AdminStudentsPage.jsx`: painel lateral ajustado para `data-[side=right]:w-full` (`100%` no celular) e `data-[side=right]:md:w-[70vw] lg:w-[55vw] xl:w-[50vw]` (`>= 50%` em PC/telas amplas, sobrescrevendo `sm:max-w-sm`), além de tipografia ampliada (`text-base`/`text-lg`), botões/inputs `min-h-12`–`h-13` e contraste elevado em toda a lista e nas 4 abas do console.
- Aplicada a mesma limpeza de termos em `pt-BR` e ampliação de legibilidade em `AdminDashboardPage.jsx`, `AdminCohortsPage.jsx`, `AdminInvitesPage.jsx`, `AdminLayout.jsx` e `ProfilePage.jsx`.

### Resultado
`npm run lint` e `npm run build` aprovados sem erros ou warnings.

---

## 2026-12-28 — Conclusão da Fase 08 (`TASK-025` a `TASK-028`): Painel Executivo e Governança Soberana do Adm Master

### Contexto
Implementação completa do Caminho 2 (Adm Master) em chunks `React.lazy` isolados do estudante, com BI executivo, controle soberano de estados/descontos/exclusões, gestão de turmas e emissor de convites em lote.

### Alterações
- **`TASK-025` (`AdminLayout.jsx` lazy):** criada barra lateral administrativa dedicada (`/admin`, `/admin/alunos`, `/admin/turmas`, `/admin/convites`, `/admin/studio`) com botão `Ver_como_Estudante` e retorno instantâneo `VOLTAR_ADM`.
- **`TASK-026` (`/admin` — BI Executivo):** instalado `recharts`, criado `src/services/adminService.js` (compatível com Supabase real e store interativo em `PREVIEW_ADM_MASTER [DEV]`) e `AdminDashboardPage.jsx` com 6 KPIs (alunos, turmas, MRR previsto/realizado, descontos manuais, inadimplência, funil Especial), gráfico de rendimento por turma, desempenho por turma, risco de evasão (>14d) e Central de Pendências clicável.
- **`TASK-027` (`/admin/alunos` — Gestão Soberana):** criada `AdminStudentsPage.jsx` com busca/filtros, alertas visuais de indicação (`🟢 2+` / `🔴 revisar desconto`) e drawer em 4 abas (alteração de qualquer estado/override, **desconto 100% manual** sem cálculo automático, aprovação de responsável legal `< 18`, trilha `admin_audit_logs`, Soft Delete e Hard Delete com confirmação digitada via Edge Function `admin-delete-user`).
- **`TASK-028` (`/admin/turmas` e `/admin/convites`):** criadas `AdminCohortsPage.jsx` (CRUD turmas 20–30 alunos, >=4h/sem, >=10m, >=R\$170 e toggle startup da turma) e `AdminInvitesPage.jsx` (gerador seguro 1–30 chaves de 10 chars UPPER com cópia individual/em lote e revogação).
- Atualizado `src/App.jsx` com todas as rotas `/admin/*` sob `RoleRoute` + `React.lazy` e removido `AdminEntryPlaceholder.jsx`.

### Resultado
`npm run lint` e `npm run build` aprovados; chunks lazy independentes gerados para `AdminLayout`, `AdminDashboardPage` (Recharts), `AdminStudentsPage`, `AdminCohortsPage` e `AdminInvitesPage`.

---

## 2026-12-28 — Conclusão da Fase 07 (`TASK-022`, `TASK-023`, `TASK-024`): Jornada Completa do Estudante

### Contexto
Implementação integral do Caminho 1 (Estudante) conforme v2.0: onboarding obrigatório com legalização para menores de 18 anos, régua de inadimplência (10 dias) e tela de bloqueio, além da página padronizada de leitura de aulas com sanitização XSS/iframe.

### Alterações
- **`TASK-022` (`/completar-perfil` + CEP + Menor `< 18`):**
  - Criado `src/lib/cepLookup.js` com máscaras (`formatCep`, `formatPhoneBr`, `formatCpf`), validação de dígitos verificadores `isValidCpf` e busca ViaCEP com timeout de 6s e fallback manual.
  - Criada `src/pages/CompleteProfilePage.jsx` coletando nome completo, celular + WhatsApp, data de nascimento, endereço completo, indicação e bloco condicional obrigatório de **Autorização de Responsável Legal (LGPD Art. 14)** para menores de 18 anos.
  - Expandida `src/pages/ProfilePage.jsx` com card resumo do cadastro/status de acesso e link para atualizar cadastro.
- **`TASK-023` (Régua Soft Lock + `/acesso-bloqueado`):**
  - Adicionados banners contextuais de atraso em `src/layouts/DashboardLayout.jsx` (dias 1–7 aviso discreto; dias 8–10 alerta regressivo com botão WhatsApp).
  - Criada `src/pages/BlockedAccessPage.jsx` exibindo motivo exato (`blocked_overdue`, `expired_post_grad`, `blocked_manual`), botão WhatsApp, botão `VERIFICAR_NOVAMENTE` (`refreshProfile`) e logout.
- **`TASK-024` (Leitura de Aula Padronizada, `DOMPurify` e Progresso na Nuvem):**
  - Instalado `dompurify` e criado `src/lib/sanitizeHtml.js` com whitelist estrita de tags/atributos, bloqueio de `iframe` fora da `ALLOWED_IFRAME_HOSTS` e `rel="noopener noreferrer"` automático.
  - Adicionado stylesheet canônico `.cw-lesson-prose` em `src/index.css` e criado `src/components/lesson/LessonRenderer.jsx` (com botões de cópia rápida em blocos `<pre>`).
  - Criada `src/pages/LessonPage.jsx` (`/trilha/:slug/aula/:lessonSlug`) com proteção `BR-015` para módulos extras bloqueados, navegação *Anterior / Próxima aula* e sincronização real com `public.user_lesson_progress` via `src/services/progressService.js`.
  - Atualizados `TrackDetailPage.jsx` (link direto `AULA >>` em cada tópico + checkbox rápido), `SiteHeader.jsx`, `NavMain.jsx` e `App.jsx`.

### Resultado
`npm run lint` e `npm run build` aprovados sem erros ou warnings; zero `console.log`/`alert()` em `src/`.

---

## 2026-12-28 — Conclusão da Fase 06 (`TASK-019`, `TASK-020`, `TASK-021`): Schema v2.0, Auth Dual-Role, Guards e Vitrine Travada do Especial

### Contexto
Retomada da implementação após aprovação da governança v2.0, construindo toda a fundação de banco de dados, segurança, bifurcação pós-login (`student` vs. `admin_master`) e consumo dinâmico do catálogo.

### Alterações
- **`TASK-019` (Banco v2.0, CMS, Auditoria e Edge Function):**
  - Revisado `supabase/migrations/002_bootcamp_core.sql`: removida coluna gerada automática de desconto; adicionados campos completos em `profiles` + trigger `guard_profile_sensitive_columns` contra auto-escalada de `role`, `guardian_consents` (LGPD menores `< 18`), `payments`, `enrollments` com `access_status`, `manual_access_override`, `platform_access_until`, `extra_access_until` e desconto 100% manual (`applied_discount_cents`), evolução de `invite_keys` (`cohort_id`, `target_role`, `referred_by_user_id`, `expires_at`) e view `v_referral_eligibility` (alertas de ganho/perda de elegibilidade).
  - Criado `supabase/migrations/003_cms_and_audit.sql`: `tracks`, `modules`, `lessons` (`content_json` + `content_html`), `user_lesson_progress`, `project_submissions`, `lesson_form_responses`, `admin_audit_logs` (imutável via trigger), helper `can_access_extra_module`, bucket `lesson-media`, políticas RLS e seed idempotente das 17 trilhas oficiais.
  - Criada Edge Function `supabase/functions/admin-delete-user/index.ts` validando JWT `admin_master`, exigindo confirmação digitada, gravando auditoria e deletando com segurança em `auth.users`.
- **`TASK-020` (Auth Dual-Role, Guards, `BR-006` e `PREVIEW_DEV` Dual):**
  - Criado `src/services/profileService.js` com `calculateAge`, `isMinorFromBirthDate`, `evaluateAccessState` (Soft Lock dias 1–10, Hard Lock dia 11+, `+1 ano` pós-conclusão e override manual) e queries Supabase.
  - Evoluído `src/context/AuthContext.jsx` para expor `role`, `isAdminMaster`, `profile`, `enrollment`, `accessState`, `viewAsStudent` e `enterDevPreview("student" | "admin_master")` (exclusivo `DEV`).
  - Criados `RoleRoute.jsx`, `ProfileCompletionGuard.jsx`, `AccessStatusGuard.jsx` e `src/pages/admin/AdminEntryPlaceholder.jsx` (carregado via `React.lazy` em `src/App.jsx`).
  - Atualizada política de senha (`BR-006`) para `8–64` caracteres em `LoginPage.jsx`, `RegisterPage.jsx` e `ProfilePage.jsx`; adicionados botões `PREVIEW_ESTUDANTE` e `PREVIEW_ADM_MASTER` (DEV) em `LoginPage.jsx` e botão `VOLTAR_ADM` em `SiteHeader.jsx`.
- **`TASK-021` (Catálogo Dinâmico e Vitrine Travada do Módulo Especial):**
  - Criado `src/services/contentService.js` (leitura de `tracks`/`modules`/`lessons` no Supabase com fallback transparente para o seed oficial).
  - Atualizados `HomePage.jsx`, `TechCatalog.jsx` e `TrackDetailPage.jsx` para exibir cadeado tático (`VITRINE`) nas trilhas do bloco `Especial` até conclusão 100% do curso principal e CTA `DESBLOQUEAR_MÓDULO_EXTRA` quando elegível.

### Resultado
`npm run lint` e `npm run build` aprovados com chunk lazy separado para `/admin/*` e zero `console.log`/`alert()` em `src/`.

---

## 2026-12-28 — Expansão Documental v2.0: Dois Caminhos (Estudante + Adm Master) e Studio VS Code

### Contexto
O dono do produto definiu a arquitetura funcional completa da plataforma em dois caminhos pós-login (**Estudante** e **Adm Master**), incluindo perfil obrigatório com legalização para menores de 18 anos, regras de inadimplência (máx. 10 dias) e acesso pós-conclusão (+1 ano), trava de compra do Módulo Especial condicionada à conclusão 100% do primeiro curso, descontos por indicação aplicados **exclusivamente de forma manual pelo Adm Master**, painel executivo/BI com poder soberano de edição/exclusão e Studio de Conteúdo estilo VS Code gerando HTML/CSS padronizado sincronizado ao banco de dados. Após revisão e aprovação das melhorias propostas, foi solicitada exclusivamente a atualização da documentação de governança (sem alterações de código nesta etapa).

### Alterações
- `document/PRODUCT_SPEC.md` (v2.0): formalizados os 2 caminhos, novas entidades (`guardian_consents`, `payments`, `tracks`, `modules`, `lessons`, `lesson_form_responses`, `admin_audit_logs`), regras `BR-018` a `BR-025`, revisão de `BR-006` (senha 8–64 chars), `BR-015` (vitrine travada no Especial) e `BR-022` (desconto manual).
- `document/REQUIREMENTS.md` (v2.0): adicionados `RF-015` a `RF-025`, `RNF-013` a `RNF-015` (sanitização `DOMPurify`/whitelist de iframes, code-splitting por papel e auditoria/soft+hard delete) e matriz completa de rastreabilidade (`BR-001..025 → RF/RNF → TASK-001..032 → TEST-001..030`).
- `document/ARCHITECTURE.md` (v2.0): atualizado diagrama Mermaid para 3 shells (`AuthLayout`, `DashboardLayout`, `AdminLayout`/`Studio` lazy), separada estrutura real em disco vs. expansão planejada, detalhada modelagem Supabase v2.0 + Edge Function `admin-delete-user` + Storage `lesson-media` e adicionados `ADR-008` a `ADR-012`.
- `document/IMPLEMENTATION_PLAN.md` (v2.0): adicionadas Fases 06 a 09 (`TASK-019` a `TASK-032`) preservando todos os IDs existentes (`TASK-001` a `TASK-018`).
- `document/IMPLEMENTATION_STATUS.md` e `AGENTS.md`: sincronizados com o novo contrato operacional v2.0, alerta explícito sobre a revisão necessária em `002_bootcamp_core.sql` antes de aplicar no Supabase e `HANDOFF` apontando para `TASK-019`.
- `document/codewave-trilha-neon.excalidraw`: redesenhado integralmente para a arquitetura v2.0 (Quadro 1: `AuthLayout` + bifurcação por papel; Quadro 2: Caminho 1 Estudante com guards de onboarding/menor `< 18`, régua de 10 dias, `DashboardLayout` e `LessonPage`; Quadro 3: Caminho 2 Adm Master lazy-loaded com BI, gestão soberana/desconto manual/auditoria e Studio VS Code em 3 painéis; Quadro 4: camadas, segurança LGPD/XSS e Supabase v2.0).

### Decisões
- Desconto por indicação **nunca** é calculado/aplicado automaticamente (`ADR-009` / `BR-022`): o banco oferece apenas view de alerta (`v_referral_eligibility`) para ganho ou perda de 2 indicados ativos, cabendo 100% ao Adm Master aplicar/remover o valor.
- Studio VS Code adotará editor estruturado Tiptap/ProseMirror salvando `content_json` + `content_html` sanitizado com `DOMPurify`, whitelist de domínios para `iframe`, stylesheet canônico `.cw-lesson-prose` e presets interativos reais para `forms` (`ADR-010`).
- Rotas `/admin/*` e `/admin/studio` serão obrigatoriamente lazy-loaded (`ADR-008`), e exclusões permanentes em `auth.users` rodarão em Edge Function validando JWT `admin_master` com trilha em `admin_audit_logs` (`ADR-011`).

### Resultado
Governança v2.0 100% sincronizada e rastreável; código-fonte preservado intacto conforme escopo solicitado.

### Documentos afetados
- `AGENTS.md`
- `document/PRODUCT_SPEC.md`
- `document/REQUIREMENTS.md`
- `document/ARCHITECTURE.md`
- `document/IMPLEMENTATION_PLAN.md`
- `document/IMPLEMENTATION_STATUS.md`
- `document/DEVELOPMENT_LOG.md`

---

## 2026-12-28 — Expansão para 17 Trilhas em 4 Blocos Oficiais, Correção dos SVGs e Schema Core do Bootcamp

### Contexto
Revisão visual e pedagógica do usuário apontou: necessidade de incluir `Bootstrap`, `Tailwind CSS`, `React Native`, `Sequelize` e `AWS`; mover tópicos conceituais/transversais (como *Como a Web funciona*) para um card próprio chamado `Fundamentos`; refazer os SVGs de `CSS3` (aberração geométrica) e `PostgreSQL` (imagem ininteligível); reutilizar o ícone anterior de `Linux` em `Fundamentos` e desenhar um novo pinguim Tux para `Linux`; e alinhar arquitetura, UI/UX e banco de dados às regras reais do curso em `https://bootcampjs.netlify.app/`.

### Alterações
- **Emblemas vetoriais (`public/img/*.svg` — 17 arquivos, verificados visualmente em contact sheet renderizado):**
  - `fundamentos.svg`: recebeu exatamente o ícone anterior do card `Linux`.
  - `linux.svg`: novo mascote pinguim Tux estilizado em estética dark OVA neon.
  - `css3.svg`: refeito com numeral geométrico `3` limpo sem linhas cruzadas.
  - `postgre.svg`: substituído pela geometria vetorial oficial do elefante Slonik (PostgreSQL) estilizada no gradiente neon dark-OVA (`#00f5ff` → `#38bdf8` → `#818cf8`, `12 KB`).
  - `nodejs.svg` e `express.svg`: atualizados com as geometrias vetoriais oficiais do hexágono JS (Node.js em gradiente `#c4ff00` → `#22c55e` → `#00f5ff`, `2,4 KB`) e da ligatura `ex` (Express.js em gradiente `#f4feff` → `#00f5ff` → `#ff14c8` dentro de anel cyber, `1,9 KB`).
  - Criados `bootstrap.svg`, `tailwind.svg`, `react-native.svg`, `sequelize.svg` (geometria isométrica oficial Sequelize em 3 faces neon ciano/azul/violeta, `3,4 KB`) e `aws.svg`; removido o legado `src/assets/img/bootstrap.png`.
- **Alinhamento pedagógico e de negócio (`src/data/technologies.js`, `AppSidebar.jsx`, `TechCatalog.jsx`, `TrackDetailPage.jsx`):**
  - Reestruturados os canais da `AppSidebar` para os **4 blocos oficiais** do Bootcamp (`Visão Geral`, `Fundamentos`, `Front-end`, `Back-end`, `Especial (Extra)`).
  - Centralizados em `Fundamentos` os módulos conceituais/transversais (*Como a Web funciona*, *System Design/SOLID/DDD/TDD/MSC*, *Modelagem de banco de dados* e *Desafio final: a startup da turma*).
  - Adicionados metadados oficiais do curso (`COURSE_META`), badge `EXTRA`, nota de elegibilidade do Módulo Especial e suporte a `mod.desc` / `mod.tag` (`Opcional`) na `TrackDetailPage`.
  - Extraído `src/services/progressService.js` como ponto único de persistência de progresso (preparado para sync com Supabase).
- **Modelagem de banco de dados (`supabase/migrations/002_bootcamp_core.sql`):**
  - Criada migration com `profiles`, `cohorts` (20–30 alunos, >= 4h/semana, >= 10 meses, mensalidade >= R\$ 170), `enrollments` (`has_extra_module` + coluna gerada de desconto R\$ 20 a cada 2 indicações), `user_topic_progress` e `project_submissions`, todas protegidas por RLS.

### Resultado
`npm run lint` e `npm run build` aprovados; todos os 17 SVGs verificados visualmente sem distorções.

---

## 2026-12-28 — Novos Emblemas Vetoriais `.svg`, Cards Grandes Clicáveis e `TrackDetailPage` (Ementa Oficial)

### Contexto
Os 11 `.png` legados em `public/img/` somavam `2,7 MB` e conflituavam com o tema dark glassmorphism; além disso, o usuário definiu a interação ao clicar nos cards (trocar o conteúdo do `SidebarInset` pela lista oficial de tópicos/lições extraída de `https://bootcampjs.netlify.app/`).

### Alterações
- Substituídos todos os 11 `.png` de `public/img/` (`2,7 MB`) por emblemas vetoriais `.svg` autorais harmonizados ao tema dark Vaporwave/Cyberpunk OVA (`~13 KB` de dados totais — redução superior a 200×).
- Atualizado `src/data/technologies.js` com a ementa oficial (módulos, tópicos e projetos práticos) extraída diretamente de `https://bootcampjs.netlify.app/`.
- Redesenho de `src/components/dashboard/TechCatalog.jsx`: cards clicáveis (`/trilha/:slug`) com emblema vetorial grande e centralizado (`size-24` em dock `size-32`), sem parágrafo descritivo.
- Criada `src/pages/TrackDetailPage.jsx` e registrada rota protegida `/trilha/:slug` em `src/App.jsx`, renderizando todos os módulos, tópicos marcáveis (persistência em `localStorage`), barra de progresso e projetos práticos dentro do `SidebarInset`.
- Atualizados `SiteHeader.jsx` (breadcrumb dinâmico `trilha_neon > Categoria > Tecnologia`) e `NavMain.jsx` (destaque ativo da categoria ao navegar na trilha).

### Resultado
`npm run lint` e `npm run build` aprovados; `TASK-016` / `RF-013` desbloqueados e implementados.

---

## 2026-12-28 — Refinamento dos Botões `.ova-btn-cyber` para Estética Dark Industrial de Cockpit

### Contexto
Os botões primários (`.ova-btn-cyber`) com gradiente rosa/ciano saturado e texto preto pareciam desconexos e infantis frente à estética dark industrial de OVA 1988.

### Alterações
- `src/index.css`: `.ova-btn-cyber` redesenhado como interruptor tático escuro em vidro fumê translúcido (`rgba(36, 12, 64, 0.88)` → `rgba(11, 4, 28, 0.95)`), cantos técnicos mais firmes, filetes laterais de ignição magenta/ciano (`inset 3px`), texto fósforo claro (`#f4feff`) e reflexo sutil ciano/magenta no hover; `.ova-hazard-strip` também suavizado para tom fumê escuro.
- `src/components/dashboard/NavMain.jsx`: removida sobrescrita `text-[#070116]` do botão `Explorar_Trilhas` para herdar a nova tipografia clara do `.ova-btn-cyber`.

### Resultado
`npm run lint` e `npm run build` aprovados; todos os botões primários alinhados à estética dark madura de cockpit de mecha.

---

## 2026-12-28 — Pós-Produção, Padronização Fotográfica e Emenda dos 2 Clipes do Google Flow (Veo)

### Contexto
Integração dos 2 clipes reais de anime OVA 1988 gerados pelo usuário no Google Flow (`clip1-cockpit.mp4` e `clip2-hangar.mp4`), corrigindo divergências fotográficas (tom mais quente/oliva e barras letterbox no Clipe 1 vs. tom azul-violeta full-bleed no Clipe 2) e otimizando o peso final para web.

### Alterações
- Removidas as barras letterbox horizontais do Clipe 1 com recorte proporcional exato 16:9 (`1280×720` full-bleed em ambos os atos).
- Aplicada LUT unificada de filme 35mm OVA (alinhando sombras do Clipe 1 ao índigo/violeta frio do Clipe 2, preservando o âmbar dos manômetros, ciano dos osciloscópios e magenta/ciano dos cabos da nuca) + vinheta cinematográfica unificada.
- Emendados os 2 atos (`223 frames`, **`11,15s @ 20 FPS`**, sem faixa de áudio) com corte sombrio/divisão cromática entre cenas e hold lento de `1,4s` no clímax dos olhos acesos com fade suave para loop infinito.
- Comprimido via GStreamer de `5,3 MB` brutos para **`src/assets/img/opening-mecha.webm` (`371,6 KB` VP9 — redução de 14×)** + `src/assets/img/opening-mecha.mp4` (`1,69 MB` H.264 fallback).
- Arquivados os originais `clip1-cockpit.mp4` e `clip2-hangar.mp4` de `public/img/` para `document/flow-assets/` (mantendo `public/img/` limpo para o build).

### Resultado
`npm run lint` e `npm run build` aprovados; abertura unificada full-bleed pronta em `AuthLayout.jsx`.

---

## 2026-12-27 — Abertura OVA 1988 de 16 Segundos (*MADOX-01 × Akira × U.S. Manga Corps*)

### Contexto
Ajuste de direção artística solicitado pelo usuário: substituir o fotorrealismo por estética cel-animation 1987–1991 (*Metal Skin Panic MADOX-01*, *Akira*, *U.S. Manga Corps*) e ampliar a duração mínima para 15+ segundos mantendo o arquivo leve.

### Alterações
- Gerados 2 cels mestres desenhados à mão em estética 1988 (cockpit *MADOX-01* com piloto já plugado na nuca e Mecha colossal no hangar em guache escuro).
- Aplicada animação multicamadas em Python (`384 frames`, **`16,0s @ 24 FPS`**, `1280×720`):
  - **Ato 1 (`0s – 8s`):** ignição progressiva dos manômetros analógicos âmbar com ponteiros móveis, boot dos 2 monitores CRT com osciloscópio e barras de telemetria, cascata de LEDs/gatilhos, pulsos ciano/magenta pelos cabos neurais na nuca, engajamento dos manches e mira HUD no vidro frontal.
  - **Ato 2 (`8s – 16s`):** recorte em camada independente da cabeça blindada do Mecha erguendo-se suavemente sobre pistões hidráulicos com liberação de vapor, culminando nos olhos ópticos ciano-brancos acendendo com halation airbrush, cone volumétrico e flare anamórfico 1988.
- Codificação via GStreamer em `src/assets/img/opening-mecha.webm` (VP9 — **`751,5 KB`**) + `src/assets/img/opening-mecha.mp4` (H.264 fallback — `2,71 MB`).

### Resultado
`npm run lint` e `npm run build` aprovados; abertura de 16 segundos revisada visualmente frame a frame com transição suave e peso mínimo em VP9.

---

## 2026-12-27 — Nova Abertura Cinematográfica Dark Visceral Fotorrealista (`6,5s` @ 24 FPS em `.webm` VP9 Ultraleve)

### Contexto
Refinamento da abertura conforme direção artística do usuário: textura fotorrealista dark visceral, mínimo de 5 segundos, personagem já plugado na nuca operando os comandos do cockpit e clímax com o Mecha ligando (cabeça se erguendo suavemente e olhos acendendo), priorizando o formato mais leve possível.

### Alterações
- Produzidos 5 keyframes fotorrealistas dark viscerais travados pixel a pixel:
  - Ato 1 (Cockpit): piloto já plugado na nuca operando os manches duplos e acionando a ignição com pulso de fibra ótica ciano/magenta e osciloscópios acesos.
  - Ato 2 (Hangar): Mecha colossal roxo-escuro desgastado na névoa, com cabeça abaixada → cabeça subindo suavemente → cabeça erguida com olhos ciano-brancos acendendo com flare anamórfico e luzes de status no peito.
- Renderizados 156 frames (`1280×720`, `6,50s` @ 24 FPS) e codificados via GStreamer em `src/assets/img/opening-mecha.webm` (VP9 — **`299,3 KB`**, ~19× mais leve que `.jxl`) + `src/assets/img/opening-mecha.mp4` (H.264 fallback — `882,6 KB`).
- Atualizado `src/layouts/AuthLayout.jsx` para reproduzir `.webm` com fallback `.mp4`; removidos os antigos `opening-mecha-ova.jxl`, `opening-mecha-ova.webp` e `assetsInclude` de `vite.config.js`.

### Resultado
`npm run lint` e `npm run build` aprovados; abertura de `6,5s` em 24 FPS com apenas `299 KB` em VP9.

---

## 2026-12-27 — Substituição do `background.mp4` por Abertura Animada `.jxl` (OVA Mecha Evangelion × Matrix)

### Contexto
Substituição do vídeo `background.mp4` da tela de abertura por um `.jxl` animado autoral em estética de anime OVA dos anos 80/90 retratando um piloto em cockpit de mecha passando pela conexão neural na nuca (inspiração Evangelion Entry Plug × Matrix jack-in).

### Alterações
- Criados 3 keyframes travados pixel a pixel em estilo cel-animation OVA anos 80/90 (pré-encaixe com faíscas → impacto do encaixe neural na nuca com flare anamórfico → sincronização total com anéis concêntricos e chuva digital Matrix nos monitores).
- Composta animação contínua em loop infinito de 48 frames (`1280×720`, `3.755s`) e codificada via `libjxl 0.11` nativo em `src/assets/img/opening-mecha-ova.jxl` (`5.63 MB`) + fallback idêntico em `src/assets/img/opening-mecha-ova.webp` (`3.97 MB`).
- Configurado `assetsInclude: ["**/*.jxl"]` em `vite.config.js`.
- Atualizado `src/layouts/AuthLayout.jsx` com `<picture>` priorizando `image/jxl` com fallback `.webp`, reposicionando o card glassmorphism à direita em desktop (`lg:justify-end`) para destacar a cena da nuca do piloto sem obstrução.
- Removido o antigo `src/assets/img/background.mp4`.

### Resultado
`npm run lint` e `npm run build` aprovados; `.jxl` animado verificado com `JxlDecoder` nativo (`anim=1`, `loops=0`, `48 frames`).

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
