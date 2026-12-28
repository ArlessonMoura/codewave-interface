# PRODUCT_SPEC.md — Especificação do Produto

**Produto:** CodeWave Interface (`Trilha Neon` v2.0 — Plataforma Full Stack LMS & Gestão)  
**Repositório:** `codewave-interface`  
**Versão da especificação:** 2.0  
**Última atualização:** 2026-12-28  
**Diagrama visual:** [codewave-trilha-neon.excalidraw](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/codewave-trilha-neon.excalidraw)  
**Fonte curricular oficial:** `https://bootcampjs.netlify.app/`  
**Status:** Especificação v2.0 aprovada (dois caminhos completos: Estudante + Adm Master + Studio de Conteúdo estilo VS Code)

> [!NOTE]
> Este documento define o comportamento conceitual e funcional aprovado do produto. Pontos ainda não definidos permanecem explicitamente marcados como **[A DEFINIR]** para que agentes de IA nunca inventem regras de negócio.

---

## 1. Visão Geral e Propósito do Produto

O **CodeWave Interface** — apresentado sob a marca **Trilha Neon (`trilha_neon`)** — é uma plataforma educacional full-stack e de gestão acadêmico-financeira com identidade visual **Vaporwave / Anime OVA 80–90 / Glassmorphism**, construída para operar o **Bootcamp Full Stack: do terminal ao deploy** com controle de acesso por convite.

A plataforma opera em **três ambientes claros**, divididos em **dois caminhos distintos pós-login**:

1. **Ambiente Público de Acesso (`AuthLayout`):** entrada imersiva sobre abertura animada OVA 1988 (`opening-mecha.webm` VP9 `372 KB` + fallback `.mp4`), contendo login, validação de token de convite, cadastro e recuperação de chave.
2. **Caminho 1 — Ambiente do Estudante (`DashboardLayout` — padrão `shadcn dashboard-01`):**
   - Onboarding obrigatório de perfil completo (com validação legal para menores de 18 anos);
   - Controle de acesso regido por adimplência (tolerância máxima de 10 dias) e acesso pós-conclusão (+1 ano);
   - Catálogo visual dinâmico (4 blocos pedagógicos oficiais), leitura de aulas padronizadas, acompanhamento de progresso, entrega de projetos práticos e vitrine/desbloqueio do Módulo Especial após conclusão total do curso principal.
3. **Caminho 2 — Ambiente do Adm Master (`AdminLayout` + `Studio VS Code`):**
   - Dashboard executivo e de BI (alunos, turmas, faturamento/MRR, descontos, inadimplência, desempenho por turma/aluno, risco de evasão e central de pendências);
   - Governança soberana sobre qualquer estado ou exclusão de registros (com auditoria e dupla confirmação para hard-delete), gestão de turmas, convites e aplicação **100% manual** de descontos por indicação;
   - **Studio de Conteúdo estilo VS Code** para criar, editar, organizar e publicar tecnologias, módulos, tópicos e aulas ricas em HTML/CSS padronizados sincronizados com o banco de dados, além de alternância rápida *"Ver como Estudante"*.

---

## 2. Problema que o Software Pretende Resolver

1. **Acesso curado e juridicamente seguro:** Restringir cadastros a convidados, exigir dados completos do estudante (incluindo autorização verificável de responsável legal para menores de 18 anos) e controlar automaticamente a janela de inadimplência (10 dias) e acesso pós-formatura (+1 ano).
2. **Governança centralizada sem planilhas soltas:** Dar ao Adm Master visão real de turmas, faturamento, desempenho e indicações ativas — com alertas inteligentes de elegibilidade, mas mantendo a decisão financeira (aplicar/remover desconto e valor) 100% humana.
3. **Autoria padronizada de material didático:** Permitir que o autor digite, cole e insira vídeos, imagens, código, links, botões e formulários de forma intuitiva (estilo VS Code com preview ao vivo), garantindo que todo material chegue ao aluno com HTML/CSS padronizado, seguro e visualmente coerente.

---

## 3. Objetivos e Resultados Esperados

- Garantir ingresso exclusivo via token de convite único (`invite_keys`) vinculado opcionalmente a uma turma (`cohorts`).
- Assegurar que nenhum estudante acesse conteúdos antes de completar o perfil obrigatório e, se menor de 18 anos, registrar autorização do responsável legal.
- Operar controle rigoroso e justo de acesso (aviso amigável nos dias 1–10 de atraso, bloqueio no dia 11+, +1 ano pós-conclusão) com override instantâneo pelo Adm Master.
- Garantir que o Módulo Especial (`Electron.js`, `React Native`, `AWS`) só possa ser adquirido/habilitado após conclusão integral do Bootcamp Principal.
- Equipar o Adm Master com painel executivo de BI, controle total de estados/exclusões (auditado) e Studio VS Code sincronizado com o banco de dados.

---

## 4. Público-Alvo, Perfis e Atores

| Perfil / Ator | Papel (`role`) | Responsabilidades e Permissões |
| --- | --- | --- |
| **Visitante (Não Autenticado)** | — | Acessa apenas rotas públicas (`/login`, `/convite`, `/cadastro` após token válido, `/recuperar-chave`). |
| **Estudante** | `student` | Completa perfil obrigatório pós-login (`/completar-perfil`), explora o catálogo de trilhas, estuda aulas padronizadas, registra progresso, envia projetos práticos, acompanha situação de acesso/módulo extra e edita seu próprio perfil (`/perfil`). |
| **Adm Master** | `admin_master` | Controle irrestrito sobre a plataforma: dashboard executivo/BI, gestão de alunos/turmas/convites/mensalidades, aplicação manual de descontos por indicação, alteração de qualquer estado (bloqueio, inadimplência, conclusão, prazos, extra), exclusão (soft e hard delete), auditoria, Studio de Conteúdo estilo VS Code e alternância *"Ver como Estudante"*. |

---

## 5. Módulos e Funcionalidades

### 5.1. Acesso e Controle por Convite (`AuthLayout`)
- **Login (`/login`):** Autenticação por e-mail e chave de acesso (8–64 chars), direcionando automaticamente para o caminho de **Estudante** ou **Adm Master** conforme o papel do usuário.
- **Validação de Token de Convite (`/convite`):** Verificação obrigatória de código de 10 caracteres (maiúsculas) não utilizado via RPC segura antes de liberar o cadastro.
- **Criação de Novo Perfil (`/cadastro`):** Cadastro acessível apenas após validação de token na sessão atual; cria conta, vincula turma/indicação se presentes no convite e consome o token atomicamente (`is_used = true`).
- **Recuperação de Chave (`/recuperar-chave`):** Envio de link de redefinição por e-mail sem enumerar contas.

### 5.2. Caminho 1 — Ambiente do Estudante (`DashboardLayout`)
- **Onboarding Obrigatório (`/completar-perfil`):**
  - Bloqueia acesso às trilhas enquanto `profile_completed = false`.
  - Campos obrigatórios: **Nome completo**, **Celular** + booleano **Tem WhatsApp?**, **Endereço completo** (CEP com autopreenchimento, logradouro, número, complemento, bairro, cidade, UF) e **Data de nascimento**.
  - **Bloco condicional Menor de Idade (`< 18 anos`):** exige Nome completo do responsável legal, CPF do responsável, grau de parentesco, WhatsApp do responsável e aceite formal do Termo de Ciência/Responsabilidade Financeira e LGPD (gravando data/hora, versão do termo e evidência), marcando status de validação do responsável (`pending_guardian_verification` → `verified` pelo Adm Master).
- **Régua de Acesso & Tela de Bloqueio (`/acesso-bloqueado`):**
  - Dias `1..7` de atraso: banner informativo discreto no topo;
  - Dias `8..10` de atraso: alerta de destaque com contagem regressiva até suspensão;
  - Dia `11+` de atraso, fim do prazo `+1 ano` pós-conclusão ou bloqueio manual: redireciona para `/acesso-bloqueado` exibindo o motivo claro e botão direto de contato via WhatsApp.
- **Catálogo Visual Dinâmico (`/home` — `CATÁLOGO_TRILHA_NEON`):**
  - Container único com cards clicáveis e emblemas vetoriais `.svg` grandes centralizados, sincronizados com o banco de dados (seed inicial das **17 trilhas** nos **4 blocos oficiais**):
    - **Fundamentos:** `Fundamentos` (*Como a Web funciona*, *System Design/SOLID/DDD/TDD/MSC*, *Modelagem de BD*, *Desafio final: startup da turma*), `Linux`, `GitHub`, `HTML5`, `CSS3`, `Bootstrap`, `Tailwind CSS`, `JavaScript`.
    - **Front-end:** `React` (inclui *Projeto React em grupo* e *Projeto final Front-end*).
    - **Back-end:** `Node.js`, `Express` (*Projeto em grupo: Back-end*), `PostgreSQL` (*Supabase*), `Sequelize`, `MongoDB`.
    - **Especial (Extra):** `Electron.js`, `React Native`, `AWS` — exibidos como **vitrine travada com cadeado tático** até conclusão total do Bootcamp Principal (`completed_main_bootcamp = true`) + liberação do Adm Master (`has_extra_module = true`).
- **Detalhamento de Trilha (`/trilha/:slug`) e Leitura de Aula (`/trilha/:slug/aula/:lessonSlug`):**
  - Lista de módulos, tópicos, projetos individuais/em grupo e desafio opcional.
  - Ao clicar em um tópico/aula, abre o material de estudos renderizado com o stylesheet canônico `.cw-lesson-prose` (sanitizado via `DOMPurify`), incluindo textos, imagens, vídeos/iframes confiáveis, blocos de código, callouts e blocos interativos/forms (quiz, checklist, envio de projeto), com navegação *Anterior / Próxima aula* e progresso sincronizado com o banco.
- **Perfil do Estudante (`/perfil`):**
  - Visualização/atualização de credenciais e dados cadastrais básicos (sem permitir alterar campos governados exclusivamente pelo Adm Master, como status de acesso, desconto ou conclusão).

### 5.3. Caminho 2 — Ambiente do Adm Master (`AdminLayout` + `Studio VS Code`)
- **Dashboard Executivo e BI (`/admin`):**
  - KPIs principais: total de alunos (ativos, em atraso, bloqueados, concluintes/alumni), total de turmas, **MRR Previsto vs. MRR Realizado**, faturamento acumulado, quantidade de alunos **com desconto vs. sem desconto** (e valor total de descontos), taxa de inadimplência;
  - Desempenho pedagógico consolidado por turma e por aluno (% de conclusão, projetos entregues);
  - **Indicadores de ação proativa:** alerta de **risco de evasão** (alunos sem concluir tópicos há > 14 dias), **funil de elegibilidade ao Módulo Especial** (alunos próximos de 100% do curso principal) e **Central de Pendências** (menores aguardando validação do responsável, alunos na janela de 1–10 dias de atraso, alterações de elegibilidade de indicação, acessos `+1 ano` prestes a expirar, projetos aguardando revisão).
- **Gestão Soberana de Estudantes, Financeiro e Indicações (`/admin/alunos`):**
  - Visualização detalhada e edição irrestrita de **qualquer estado** do aluno: `access_status` (ativo, bloqueado inadimplência, bloqueado manual, alumni, expirado), override manual de acesso, `platform_access_until`, `completed_main_bootcamp`, `has_extra_module`, validação de responsável de menor, registro de mensalidades/pagamentos e `role`.
  - **Painel de Indicações Assistido:** mostra quem indicou o aluno, lista de indicados dele (ativos vs. inativos/evadidos) e alertas explícitos (*"Atingiu 2 indicados ativos — aplicar desconto?"* / *"Indicado saiu — perdeu elegibilidade, remover desconto?"*), deixando **100% a cargo do Adm Master** definir/alterar/zerar `applied_discount_cents` e justificativa.
  - **Exclusão segura:** Soft Delete (`deleted_at`) por padrão + opção explícita de Hard Delete permanente com confirmação digitada (incluindo remoção segura em `auth.users` via Edge Function) e gravação automática em `admin_audit_logs`.
- **Gestão de Turmas e Convites (`/admin/turmas`, `/admin/convites`):**
  - CRUD completo de turmas (`cohorts` — 20 a 30 alunos, carga >= 4h/semana, duração >= 10 meses, mensalidade base >= R\$ 170, flag `startup_challenge_enabled`);
  - Emissão unitária ou em lote de `invite_keys` vinculados a uma turma, com validade opcional e indicação pré-associada.
- **Studio de Conteúdo estilo VS Code (`/admin/studio`):**
  - Interface em **3 painéis** inspirada no VS Code:
    1. **Explorer (esquerda):** árvore `Bloco → Tecnologia → Módulo → Aula/Tópico` com criação, edição de emblema/metadados, reordenação, duplicação, status `draft` / `published` e exclusão;
    2. **Editor Intuitivo (centro):** digitação/colagem natural com toolbar visual de presets: **Título**, **Subtítulo**, **Parágrafo**, **Negrito**, **Sublinhado**, **Listas** (ordenada, marcadores, checklist), **Links**, **Botões CTA**, **Imagens** (upload no Supabase Storage ou URL), **Vídeos/Iframes** (YouTube, Vimeo, Loom, CodePen, StackBlitz etc. via whitelist), **Blocos de Código** (com syntax highlight e botão copiar), **Callouts** (*Dica*, *Atenção*, *Projeto*) e **Forms / Blocos Interativos** (Quiz de fixação, Checklist prático, Entrega de projeto);
    3. **Live Preview (direita, split-view):** prévia fiel em tempo real usando o CSS padronizado `.cw-lesson-prose` (Desktop e Mobile) + aba opcional para inspecionar o HTML compilado.
- **Alternância *"Ver como Estudante"*:** botão na barra superior do `AdminLayout` permitindo ao Adm Master navegar pelo `/home` e aulas exatamente como um aluno enxerga.

---

## 6. Fluxos Operacionais e Jornadas dos Usuários

### Jornada 1 — Primeiro Acesso do Estudante (Convite → Onboarding → Aulas)
1. Visitante valida o token em `/convite` e cria conta em `/cadastro` (senha 8–64 chars).
2. Ao entrar pela primeira vez, `ProfileCompletionGuard` detecta `profile_completed = false` e leva para `/completar-perfil`.
3. Estudante preenche nome, celular (+ WhatsApp), endereço (com busca de CEP) e data de nascimento; se `< 18 anos`, preenche dados e aceite do responsável legal.
4. Após salvar, acessa `/home`, escolhe uma trilha (`/trilha/:slug`), abre uma aula (`/trilha/:slug/aula/:lessonSlug`) e marca seu progresso (sincronizado no Supabase).

### Jornada 2 — Controle de Inadimplência, Pós-Conclusão e Módulo Especial
1. Mensalidade vence (`due_date`): nos dias 1–7 aparece aviso discreto; nos dias 8–10 aparece alerta de contagem regressiva; no dia 11+ sem pagamento (e sem override do Adm Master), `AccessStatusGuard` bloqueia o acesso em `/acesso-bloqueado`.
2. Ao concluir 100% do Bootcamp Principal (`completed_main_bootcamp = true`), o sistema define `platform_access_until = completed_at + 1 ano` e transforma os cards do bloco `Especial` de cadeado travado em botão de solicitação/desbloqueio.
3. Após contratação, o Adm Master ativa `has_extra_module = true`, liberando imediatamente `Electron.js`, `React Native` e `AWS`.

### Jornada 3 — Gestão Financeira, Indicações e Override pelo Adm Master
1. Adm Master faz login em `/login` e é direcionado ao `/admin` (Dashboard Executivo).
2. Na Central de Pendências, identifica um estudante que atingiu 2 indicações ativas (ou que perdeu 1 indicado ativo), abre a ficha em `/admin/alunos` e **aplica, ajusta ou remove manualmente** o desconto (`applied_discount_cents`).
3. Em caso de acordo excepcional de pagamento ou extensão de prazo, altera diretamente `access_status`, `manual_access_override` ou `platform_access_until` — cada alteração grava log em `admin_audit_logs`.

### Jornada 4 — Autoria e Publicação de Aula no Studio VS Code
1. Adm Master acessa `/admin/studio`, seleciona ou cria uma tecnologia/módulo/aula no Explorer à esquerda.
2. Digita ou cola o conteúdo no editor intuitivo, insere vídeos/iframes, imagens, blocos de código, links, botões e formulários interativos, conferindo o resultado padronizado no Live Preview à direita.
3. Salva como rascunho (`draft`) ou publica (`published`): a aula fica sincronizada instantaneamente no banco de dados e disponível aos estudantes.

---

## 7. Entidades do Domínio

| Entidade | Descrição Conceitual | Atributos Principais |
| --- | --- | --- |
| **Perfil de Usuário (`profiles`)** | Dados cadastrais completos e papel do usuário (`student` ou `admin_master`). | `id`, `email`, `role`, `full_name`, `phone`, `has_whatsapp`, `address_*` (CEP, rua, número, complemento, bairro, cidade, UF), `birth_date`, `is_minor`, `profile_completed`, `was_referred`, `referred_by_user_id`, `referred_by_name`, `deleted_at`. |
| **Autorização de Responsável (`guardian_consents`)** | Registro jurídico/LGPD obrigatório para estudantes menores de 18 anos. | `id`, `student_id`, `guardian_name`, `guardian_cpf`, `relationship`, `guardian_whatsapp`, `terms_version`, `accepted_at`, `evidence_metadata`, `verification_status` (`pending`/`verified`/`rejected`), `verified_by`, `verified_at`. |
| **Turma (`cohorts`)** | Turma do Bootcamp Full Stack. | `id`, `code`, `name`, `ideal_students` (20), `max_students` (30), `weekly_hours` (>= 4), `min_duration_months` (10), `base_monthly_fee_cents` (>= 17000), `startup_challenge_enabled`, `status`, `starts_at`, `ends_at`, `deleted_at`. |
| **Matrícula (`enrollments`)** | Vínculo aluno-turma, ciclo de acesso, elegibilidade extra e desconto manual. | `id`, `user_id`, `cohort_id`, `status`, `access_status`, `manual_access_override`, `next_due_date`, `completed_main_bootcamp`, `completed_at`, `platform_access_until`, `has_extra_module`, `extra_access_until`, `applied_discount_cents`, `discount_notes`, `discount_updated_by`, `discount_updated_at`, `deleted_at`. |
| **Mensalidade / Pagamento (`payments`)** | Histórico de parcelas e adimplência para cálculo de atraso (10 dias) e MRR. | `id`, `enrollment_id`, `user_id`, `reference_month`, `due_date`, `base_amount_cents`, `discount_cents`, `final_amount_cents`, `status` (`pending`/`paid`/`overdue`/`waived`), `paid_at`, `notes`. |
| **Chave de Convite (`invite_keys`)** | Código único de 10 caracteres vinculado opcionalmente a turma e indicação. | `key` (10 chars UPPER), `cohort_id`, `target_role`, `referred_by_user_id`, `expires_at`, `is_used`, `used_by`, `used_at`, `created_at`. |
| **Trilha / Módulo / Aula (`tracks`, `modules`, `lessons`)** | Catálogo dinâmico e conteúdo rico produzido no Studio VS Code. | `tracks` (`slug`, `name`, `block`, `is_extra`, `icon_url`, `order_index`, `status`); `modules` (`track_id`, `title`, `meta`, `tag`, `description`, `project_prompt`, `order_index`, `status`); `lessons` (`module_id`, `slug`, `title`, `content_json`, `content_html`, `order_index`, `status`, `published_at`). |
| **Progresso e Entregas (`user_lesson_progress`, `project_submissions`, `lesson_form_responses`)** | Conclusão de aulas/tópicos, entregas de projetos e respostas de forms/quizzes das aulas. | `user_id`, `lesson_id` / `module_id`, `completed_at`, `repo_url`, `deploy_url`, `is_group_project`, `answers_json`, `status`, `instructor_feedback`. |
| **Auditoria Administrativa (`admin_audit_logs`)** | Trilha imutável de todas as alterações de estado e exclusões feitas pelo Adm Master. | `id`, `admin_id`, `target_table`, `target_id`, `action` (`update`/`override`/`soft_delete`/`hard_delete`), `before_data`, `after_data`, `reason`, `created_at`. |

---

## 8. Regras de Negócio

| ID | Título | Descrição da Regra |
| --- | --- | --- |
| **BR-001** | Acesso restrito por autenticação | Rotas internas somente podem ser acessadas por usuários autenticados; visitantes são redirecionados para `/login`. |
| **BR-002** | Cadastro exclusivo por token de convite | Novos perfis somente podem ser criados após validação de `invite_key` ativa com `is_used = false` e dentro da validade; acesso direto a `/cadastro` sem token redireciona para `/convite`. |
| **BR-003** | Uso único do token de convite | O token de convite é consumido atomicamente (`is_used = true`) após o registro, impedindo reutilização sob concorrência. |
| **BR-004** | Formato do token de convite | Comprimento exato de 10 caracteres normalizado em letras maiúsculas (`UPPERCASE`). |
| **BR-005** | Normalização e limite de e-mail | E-mail obrigatório, formato válido, máximo de 50 caracteres, normalizado em letras minúsculas (`lowercase`). |
| **BR-006** | Política de chave de acesso (senha) | **Atualizada v2.0:** mínimo de **8** e máximo de **64 caracteres** (recomendado >= 12 caracteres para `admin_master`, com futura opção de MFA/2FA). |
| **BR-007** | Confirmação obrigatória de senha no cadastro | Em `/cadastro`, `confirmar_chave` deve coincidir exatamente com `chave_acesso`. |
| **BR-008** | Separação entre fluxo de acesso e shells autenticados | Rotas públicas usam `AuthLayout`; Estudante usa `DashboardLayout` (`shadcn dashboard-01`); Adm Master usa `AdminLayout` + `Studio VS Code` (lazy-loaded), mantendo identidade Vaporwave/OVA. |
| **BR-009** | Redirecionamento contextual por sessão e papel | `/` redireciona para `/login` (visitante), `/completar-perfil` (estudante sem perfil completo), `/acesso-bloqueado` (estudante bloqueado), `/home` (estudante ativo) ou `/admin` (Adm Master). |
| **BR-010** | Catálogo oficial de 17 trilhas em 4 blocos (dinâmico via BD) | Seed inicial com os 4 blocos pedagógicos de `bootcampjs.netlify.app` (`Fundamentos`, `Front-end`, `Back-end`, `Especial`), concentrando conceitos transversais no card `Fundamentos`, evoluindo para gestão 100% dinâmica pelo Adm Master. |
| **BR-011** | Identidade visual Vaporwave/OVA fixa | Tema fixo `data-theme="vaporwave"` preservando os tokens em `src/index.css` e o stylesheet canônico `.cw-lesson-prose` nas aulas. |
| **BR-012** | Feedback padronizado sem exposição de segredos | Notificações via `sonner` ou feedback inline acessível, sem `alert()` nativo e sem `console.log` de credenciais, tokens ou dados pessoais sensíveis. |
| **BR-013** | Recuperação de acesso | Redefinição de senha via `/recuperar-chave` com mensagem neutra sem enumeração de contas. |
| **BR-014** | Edição restrita ao próprio perfil (Estudante) | Estudante só edita seus próprios dados cadastrais/credenciais; nunca altera status financeiro, descontos, papel ou acesso. |
| **BR-015** | Elegibilidade estrita do Módulo Especial (Extra) | O bloco **Especial** (`Electron.js`, `React Native`, `AWS`) só pode ser comprado/liberado se o estudante **concluir integralmente (100%) o Bootcamp Principal** (`completed_main_bootcamp = true`) e receber habilitação do Adm Master (`has_extra_module = true`). Antes disso, aparece como vitrine travada. |
| **BR-016** | Regras de turma, carga horária e mensalidade | Turmas de 20 a 30 alunos (maiores mediante acordo), carga horária >= 4h/semana, duração >= 10 meses (atraso por motivo do professor não gera cobrança extra; término antecipado encerra mensalidades), mensalidade base >= R\$ 170. |
| **BR-017** | Projetos práticos e desafio opcional da turma | Cada etapa exige projetos práticos (individuais ou em grupo); o *Desafio final: a startup da turma* é opcional e habilitado por turma (`cohorts.startup_challenge_enabled`). |
| **BR-018** | Segregação dos 2 caminhos pós-login (`student` vs. `admin_master`) | Rotas, dashboards, permissões e carregamento de código (code-splitting) são segregados por papel (`role`), com opção segura *"Ver como Estudante"* exclusiva para o Adm Master. |
| **BR-019** | Onboarding de perfil completo obrigatório do Estudante | Após o login, o estudante é obrigado a preencher Nome completo, Celular + flag WhatsApp, Endereço completo (com busca de CEP) e Data de nascimento antes de acessar qualquer trilha ou aula. |
| **BR-020** | Legalização de venda e LGPD para Estudante menor de idade (`< 18 anos`) | Se a data de nascimento indicar `< 18 anos`, o onboarding exige obrigatoriamente dados do responsável legal (nome, CPF, parentesco, WhatsApp) e aceite formal do termo de ciência/LGPD com gravação de evidência e fila de verificação do Adm Master. |
| **BR-021** | Tolerância de 10 dias de inadimplência e acesso pós-conclusão de +1 ano | Estudante possui no máximo **10 dias de atraso** após o vencimento (dias 1–7 aviso discreto; dias 8–10 alerta regressivo; dia 11+ bloqueio automático `blocked_overdue` em `/acesso-bloqueado`). Após concluir o curso (`completed_at`), mantém acesso por **+1 ano (365 dias)** (`platform_access_until`). Qualquer regra pode ser sobreposta manualmente pelo Adm Master. |
| **BR-022** | Indicações com aplicação manual exclusiva do Adm Master | O sistema registra se o aluno foi indicado e por quem; elegibilidade ocorre a cada **2 indicados com matrícula ativa**, e é perdida se 1 ou ambos saem/cancelam. **A aplicação e o valor do desconto NUNCA são automáticos** — o sistema apenas sinaliza alertas de elegibilidade para decisão manual exclusiva do Adm Master. |
| **BR-023** | Soberania de alteração/exclusão do Adm Master com auditoria | O Adm Master pode alterar **qualquer estado** ou **deletar** qualquer registro (soft-delete por padrão; hard-delete permanente com dupla confirmação digitada). Toda operação crítica grava trilha imutável em `admin_audit_logs`. |
| **BR-024** | Catálogo e aulas 100% dinâmicos no banco de dados | Tecnologias, módulos, tópicos e aulas residem no Supabase (`tracks`, `modules`, `lessons`) com ordenação e ciclo `draft` / `published`, eliminando dependência de catálogo hardcoded. |
| **BR-025** | Autoria padronizada estilo VS Code com segurança HTML/Iframe | O editor visual intuitivo gera `content_json` + `content_html` sanitizado com presets canônicos (títulos, subtítulos, parágrafos, negrito, sublinhado, listas, links, botões CTA, imagens via Storage, vídeos/iframes com whitelist de domínios, blocos de código, callouts e blocos interativos/forms), sempre renderizados sob o CSS padronizado `.cw-lesson-prose`. |

---

## 9. Exceções e Comportamentos Esperados

| Situação | Comportamento Esperado |
| --- | --- |
| **Token inválido, expirado ou já utilizado** | Bloquear avanço em `/convite` e exibir toast `CHAVE_INVÁLIDA_OU_JÁ_UTILIZADA`. |
| **Estudante sem perfil completo tenta acessar `/home` ou `/trilha/:slug`** | Redirecionar imediatamente para `/completar-perfil`. |
| **Estudante menor de 18 anos sem dados do responsável** | Bloquear conclusão do onboarding até preenchimento completo do bloco do responsável e aceite do termo. |
| **Estudante com > 10 dias de atraso ou acesso pós-conclusão expirado** | Redirecionar para `/acesso-bloqueado` exibindo motivo claro e botão para regularização via WhatsApp (exceto se Adm Master ativou override). |
| **Estudante sem curso principal concluído tenta abrir aula do bloco `Especial`** | Exibir aviso de pré-requisito (*"Disponível após conclusão integral do Bootcamp Principal"*) sem expor conteúdo das aulas extras. |
| **Indicado cancela/evade** | Manter desconto atual intacto até revisão humana, mas disparar alerta imediato na Central de Pendências do Adm Master (*"Perdeu elegibilidade de 2 indicações ativas — revisar desconto"*). |
| **Domínio de `iframe` fora da whitelist no Studio** | Impedir renderização insegura e exibir aviso ao Adm Master com opção de gerenciar a lista de domínios confiáveis. |
| **Adm Master solicita exclusão permanente (Hard Delete)** | Exigir confirmação digitada (ex.: e-mail ou `DELETAR`), executar exclusão segura (via Edge Function para `auth.users`) e registrar em `admin_audit_logs`. |

---

## 10. Vocabulário do Domínio

- **CodeWave Interface / Trilha Neon:** Plataforma educacional e administrativa do Bootcamp Full Stack.
- **Estudante (`student`):** Aluno convidado que cursa os blocos do bootcamp.
- **Adm Master (`admin_master`):** Gestor/instrutor proprietário com poder total sobre alunos, financeiro, descontos, estados e conteúdo.
- **Módulo Especial (Extra):** Bloco pós-bootcamp (`Electron.js`, `React Native`, `AWS`) vendido separadamente apenas a concluintes do curso principal.
- **Soft Lock / Hard Lock:** Aviso gradual de atraso nos dias 1–10 (Soft Lock) seguido de suspensão de acesso no dia 11+ (Hard Lock), sempre anulável pelo Adm Master.
- **Studio VS Code (`/admin/studio`):** IDE visual de autoria de aulas em 3 painéis que compila edições intuitivas em material HTML/CSS padronizado (`.cw-lesson-prose`).

---

## 11. Lacunas de Especificação em Aberto (Para Decisão Humana)

1. **Confirmação de e-mail no cadastro:** Entrada imediata após `signUp` ou confirmação obrigatória via link de e-mail do Supabase?
2. **Acesso do menor de idade enquanto aguarda validação do responsável (`pending_guardian_verification`):** Liberar acesso imediato provisório após aceite do formulário (com alerta na fila do Adm Master) ou manter bloqueado até o Adm Master clicar em *Aprovar Responsável*?
3. **Renovação/estendimento do acesso pós-conclusão (`+1 ano`) para o Módulo Especial:** Ao adquirir o Módulo Especial, o prazo de `+1 ano` pós-conclusão passa a contar separadamente (`extra_access_until`) ou renova também o acesso ao curso principal?
