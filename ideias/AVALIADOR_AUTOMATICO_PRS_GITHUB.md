# Ideia / Blueprint Técnico: Avaliador Automático de PRs no GitHub + Painel de Feedback de Projetos

> [!NOTE]
> **Documento fora do sistema oficial de governança (`document/`).**
> Este arquivo serve exclusivamente como memória técnica e ponto de partida para o dia em que iniciarmos os repositórios de projetos-desafio e promovermos esta funcionalidade para os documentos oficiais (`PRODUCT_SPEC.md`, `REQUIREMENTS.md`, `ARCHITECTURE.md` e `IMPLEMENTATION_PLAN.md`).

**Data do registro:** 2026-12-31  
**Contexto:** CodeWave Interface (`Trilha Neon` v2.0)  
**Referência pedagógica:** Modelo de avaliação automatizada por Pull Request no GitHub (inspirado no fluxo clássico da Trybe em 2020), adaptado para o ecossistema **GitHub Actions + Supabase Edge Functions + Painel Adm Master**.

---

## 1. Visão Geral da Ideia

O bootcamp tem foco estrito em **prática real, código e empregabilidade**:
- Haverá um projeto contínuo de **Página Pessoal** que o aluno vai aperfeiçoando ao longo do curso até virar seu **portfólio autoral** com os melhores projetos (sem usar um site-stencil idêntico para todos).
- Os projetos-desafio de cada módulo serão entregues em **repositórios GitHub automatizados**:
  1. O aluno cria/usa sua **branch** de desenvolvimento no repositório do projeto.
  2. Ao abrir um **Pull Request (PR)** (da branch de trabalho para a branch-alvo do projeto/aluno), uma **automação no próprio GitHub (GitHub Actions)** é disparada automaticamente a cada `push`.
  3. O avaliador executa:
     - **Verificação de Lint** (ESLint / Stylelint / padronização de código).
     - **Suíte de Testes de Requisitos** (lista explícita e numerada de requisitos obrigatórios e opcionais/bônus).
  4. A própria automação publica/atualiza um **relatório visual no comentário do PR** mostrando exatamente quais requisitos passaram (✅) e quais ainda falham (❌), além do status do Lint e da porcentagem atingida.
  5. Quando **todos os requisitos obrigatórios forem atendidos dentro do prazo**, o avaliador notifica a plataforma Trilha Neon:
     - O aluno é marcado como **Aprovado no avaliador automático**.
     - Chega uma **notificação para o Adm Master** para abrir o PR/código facilmente e registrar o **feedback humano**.

---

## 2. Fluxo Ponta a Ponta (Arquitetura Proposta)

```mermaid
sequenceDiagram
    actor Aluno
    participant GH as GitHub (PR + Actions)
    participant Eval as Avaliador Oficial (Privado)
    participant Edge as Supabase Edge Function
    participant DB as Postgres (Trilha Neon)
    actor Adm as Adm Master (/admin/projetos)

    Aluno->>GH: Push na branch & abre Pull Request
    GH->>Eval: Dispara workflow avaliador (lint + testes)
    Eval->>Eval: Roda ESLint + suíte de requisitos (Vitest/Jest/Playwright/Supertest)
    Eval->>GH: Publica/atualiza tabela de requisitos no comentário do PR
    Eval->>Edge: POST webhook assinado (HMAC-SHA256) com JSON do resultado
    Edge->>DB: Valida prazo + grava/atualiza entrega em project_submissions
    alt 100% requisitos obrigatórios + Lint OK dentro do prazo
        Edge->>DB: Marca status = approved_auto & cria notificação em admin_notifications
        DB-->>Adm: Exibe alerta/badge de novo projeto pronto para Code Review
    end
    Adm->>GH: Abre PR em 1 clique e revisa o código
    Adm->>DB: Registra feedback técnico no painel (/admin/projetos)
    DB-->>Aluno: Exibe status da entrega + feedback do professor
```

---

## 3. Como Funciona o Avaliador no GitHub (Estilo Trybe Modernizado)

### 3.1 Estrutura de cada Repositório de Desafio
Cada projeto-desafio (HTML/CSS, JS, React, Node/Express, PostgreSQL/Sequelize, Full Stack) segue o mesmo contrato mínimo:

```text
projeto-exemplo/
├── .github/
│   └── workflows/
│       └── evaluator.yml         # Chama o avaliador oficial centralizado
├── .codewave/
│   └── requirements.json         # Mapa oficial dos requisitos (obrigatórios e bônus)
├── README.md                     # Enunciado claro + lista numerada REQ-01..REQ-N
├── package.json                  # Scripts padrão (dev, lint, test)
└── src/                          # Código inicial (boilerplate mínimo)
```

### 3.2 Exemplo de `.codewave/requirements.json`
```json
{
  "projectSlug": "express-api-auth",
  "title": "API REST com Autenticação JWT",
  "lintRequired": true,
  "minPassPercent": 100,
  "requirements": [
    { "id": "REQ-01", "title": "Rota POST /register cria usuário com senha criptografada", "bonus": false },
    { "id": "REQ-02", "title": "Rota POST /login retorna JWT válido", "bonus": false },
    { "id": "REQ-03", "title": "Middleware bloqueia rotas privadas sem token válido", "bonus": false },
    { "id": "BONUS-01", "title": "Refresh token com rotação segura", "bonus": true }
  ]
}
```

### 3.3 Proteção Anti-Trapaça (Fundamental!)
Se os testes ficarem editáveis no mesmo repositório do aluno, ele poderia alterar um `expect()` para forçar aprovação. Soluções gratuitas e limpas:

- **Abordagem Recomendada (igual à Trybe):**
  - Manter um repositório **privado central** na organização (ex.: `codewave-evaluators`) contendo as suítes de testes oficiais e o workflow reutilizável (`workflow_call`).
  - Quando o aluno abre/atualiza o PR, a GitHub Action faz checkout do código do aluno, sobrescreve/injeta a pasta de testes oficiais a partir de `codewave-evaluators` (via *GitHub App* ou token read-only em `Org Secrets`) e executa o avaliador num ambiente limpo.
- **Abordagem Simplificada (fase 1 / MVP rápido):**
  - Os testes ficam no próprio repo, mas o primeiro passo do `evaluator.yml` verifica via `git diff` se `.github/`, `.codewave/` ou `__tests__/` foram modificados no PR — falhando imediatamente a avaliação se houver alteração indevida.

### 3.4 Comentário Automático no PR (Feedback Imediato ao Aluno)
A cada `push`, a Action cria (ou atualiza o mesmo) comentário no PR:

```markdown
## ⚡ Relatório do Avaliador — Trilha Neon

- **Lint (ESLint):** ✅ Aprovado (0 erros)
- **Requisitos Obrigatórios:** 3 / 3 (**100%**)
- **Requisitos Bônus:** 1 / 1
- **Status:** 🟢 **APROVADO NO AVALIADOR — Enviado para revisão do professor**

| Requisito | Descrição | Tipo | Resultado |
| --- | --- | --- | --- |
| `REQ-01` | Rota POST /register cria usuário com senha criptografada | Obrigatório | ✅ Passou |
| `REQ-02` | Rota POST /login retorna JWT válido | Obrigatório | ✅ Passou |
| `REQ-03` | Middleware bloqueia rotas privadas sem token válido | Obrigatório | ✅ Passou |
| `BONUS-01` | Refresh token com rotação segura | Bônus | ✅ Passou |
```

---

## 4. Integração com a Plataforma Trilha Neon (Supabase + Frontend)

### 4.1 Contrato do Webhook (GitHub Actions → Supabase Edge Function)
- **Endpoint:** `POST https://<project-ref>.supabase.co/functions/v1/github-pr-evaluator`
- **Segurança:**
  - Header `X-CodeWave-Signature`: HMAC-SHA256 do corpo JSON gerado com `EVALUATOR_WEBHOOK_SECRET` (salvo nos Secrets do GitHub e nos Secrets da Edge Function).
  - Jamais expor `service_role` key no repositório do aluno; a Edge Function valida a assinatura HMAC e então grava no Postgres usando sua credencial interna.
- **Payload JSON enviado:**
  ```json
  {
    "projectSlug": "express-api-auth",
    "repoFullName": "codewave-bootcamp/projeto-express-joao",
    "githubUsername": "joaosilva",
    "branchName": "joao-silva-express-auth",
    "prNumber": 1,
    "prUrl": "https://github.com/codewave-bootcamp/projeto-express-joao/pull/1",
    "commitSha": "a1b2c3d4...",
    "lintPassed": true,
    "lintErrorsCount": 0,
    "requiredTotal": 3,
    "requiredPassed": 3,
    "bonusTotal": 1,
    "bonusPassed": 1,
    "requirementsDetail": [
      { "id": "REQ-01", "title": "...", "bonus": false, "passed": true }
    ],
    "evaluatedAt": "2026-04-12T22:15:00Z"
  }
  ```

### 4.2 Verificação de Prazo no Servidor (Anti-Fraude)
- O prazo oficial (`deadline_at`) de cada projeto por turma fica no banco de dados da Trilha Neon (não no código do aluno).
- Ao receber o webhook:
  - Se `lintPassed && requiredPassed === requiredTotal`:
    - Dentro do prazo (`now() <= deadline_at`): status = `approved_pending_review` → **dispara notificação para o Adm Master**.
    - Após o prazo (`now() > deadline_at`): status = `approved_late_pending_review` → registra entrega tardia para decisão do Adm Master.
  - Caso ainda faltem requisitos: status = `in_progress` (atualiza progresso parcial sem incomodar o Adm com notificação).

### 4.3 Evolução Prevista no Banco de Dados (Futura Migration)
1. **`public.profiles`:** adicionar coluna `github_username text` (única por aluno ativo, preenchida em `/perfil`, usada para casar automaticamente o autor do PR com o aluno na Trilha Neon).
2. **`public.project_challenges` (nova tabela):** cadastro dos projetos-desafio por trilha/módulo (`slug`, `track_id`, `module_id`, `title`, `repo_template_url`, `is_group_project`, `lint_required`, `min_pass_percent`, `order_index`).
3. **`public.cohort_project_deadlines` (nova tabela):** prazo (`deadline_at`) de cada desafio por turma (`cohort_id`, `challenge_id`).
4. **`public.project_submissions` (evolução da tabela já existente):** adicionar `challenge_id`, `pr_url`, `pr_number`, `branch_name`, `commit_sha`, `lint_passed`, `required_passed`, `required_total`, `bonus_passed`, `requirements_json`, `auto_approved_at`, `within_deadline`, `reviewed_by`, `reviewed_at`, `admin_feedback`.
5. **`public.admin_notifications` (nova tabela):** fila de notificações para o Adm Master (`kind`, `title`, `body`, `target_url`, `submission_id`, `read_at`, `created_at`).

---

## 5. Experiência no Painel do Adm Master (`/admin/projetos`)

- **Notificação instantânea:** contador/sino no `AdminLayout` sempre que um aluno atingir 100% dos requisitos no prazo (opcionalmente disparando também alerta via webhook de Discord/Telegram ou e-mail).
- **Tela `/admin/projetos`:**
  - Filtros por **Turma**, **Projeto** e **Status**:
    - `Aguardando meu feedback` (fila principal — aprovados automaticamente que ainda não receberam review humano).
    - `Feedback enviado`.
    - `Em andamento` (alunos que já abriram PR mas ainda não fecharam 100% — ótimo para detectar quem travou antes do prazo!).
    - `Não iniciado`.
  - Em cada entrega:
    - Nome do aluno + turma + status do prazo (`No prazo` / `Fora do prazo`).
    - Placar visual (`Lint ✅` • `Obrigatórios 8/8` • `Bônus 2/2`).
    - Botão 1 clique **`ABRIR_PR_NO_GITHUB`** (abre direto a aba *Files changed* do PR para revisar o código!).
    - Campo **`Feedback técnico do professor`** + botão **`ENVIAR_FEEDBACK`** (salva na plataforma para o aluno ver e, opcionalmente, posta o comentário direto no PR do GitHub via API).

---

## 6. Experiência do Aluno na Plataforma

- Em `/perfil`, o aluno informa seu **`@usuario` do GitHub** (1 única vez).
- Na aba/seção **Projetos** (ou dentro de cada trilha):
  - Vê o prazo de cada projeto da sua turma, o link do repositório-base, o status ao vivo do último PR avaliado (quais requisitos já passaram e o que falta) e o **feedback técnico do professor** após a revisão.
- No **Projeto Página Pessoal**, o aluno vai incorporando os melhores projetos já revisados diretamente no código dele para montar seu portfólio autoral.

---

## 7. Opções de Provisionamento dos Repositórios no GitHub

Quando formos criar os repositórios de desafio, há 3 caminhos principais (todos funcionam com a arquitetura acima):

| Modelo | Como funciona | Prós | Contras |
| --- | --- | --- | --- |
| **A. GitHub Classroom (Gratuito para professores)** | Você cria 1 repo-template por projeto; o Classroom gera automaticamente 1 repo privado por aluno quando ele clica no link do desafio. | Zero trabalho manual criando repos; cada aluno tem seu próprio repo privado e abre PR para a `main` (ou branch base) dele mesmo. | Exige configurar conta GitHub Education/Classroom uma vez. |
| **B. Repo único por projeto + 1 branch por aluno (Modelo Trybe clássico)** | Organização cria 1 repo por turma/projeto; cada aluno clona, cria sua branch (`joao-silva-projeto`) e abre PR no mesmo repo. | Configuração super rápida; todos os PRs da turma ficam concentrados numa única aba *Pull Requests*. | Alunos podem ver PRs uns dos outros se não houver política de revisão/fork. |
| **C. Fork para a conta pessoal do aluno + PR contra a própria branch dele** | Aluno faz fork do template, cria branch de desenvolvimento e abre PR contra a `main` do próprio fork. | Aluno já fica com o projeto no GitHub pessoal dele para portfólio. | GitHub Actions no fork não tem acesso automático aos Secrets da sua organização (dificulta webhook autenticado sem GitHub App). |

> **Recomendação prática:** **Modelo A (GitHub Classroom)** ou **Modelo B (Organização própria + branch por aluno)** — ambos preservam os Secrets da organização de forma segura para disparar o webhook assinado para a Trilha Neon.

---

## 8. Decisões em Aberto `[A DEFINIR]` para o Dia da Implementação

Quando decidirmos iniciar esta frente e atualizar a governança oficial (`document/`), precisaremos confirmar apenas estes 6 pontos:

1. **Modelo de repositório:** GitHub Classroom (Modelo A) ou repositório único por turma/projeto com branch por aluno (Modelo B)?
2. **Critério de aprovação automática:** 100% dos requisitos obrigatórios ou percentual mínimo configurável por projeto (ex.: 80% / 100%)?
3. **Lint (ESLint/Stylelint):** erro de lint bloqueia aprovação automática ou aparece apenas como aviso para o professor?
4. **Canal de notificação para o Adm Master:** apenas notificação dentro do painel `/admin`, ou também envio automático para **Discord / Telegram / E-mail**?
5. **Postagem do feedback no GitHub:** o feedback escrito em `/admin/projetos` fica apenas na plataforma Trilha Neon ou também deve ser postado automaticamente como comentário no PR do GitHub?
6. **Projetos em grupo:** como associar 1 único PR entregue a todos os integrantes do grupo (ex.: arquivo `.codewave/group.json` ou vinculação no painel do Adm)?

---

## 9. Checklist de Promover para Governança (Quando For Executar)

No dia em que decidirmos construir esta fase:
1. Revisar as 6 decisões `[A DEFINIR]` da Seção 8.
2. Registrar novas regras de negócio (`BR-026`+) em `document/PRODUCT_SPEC.md`.
3. Registrar requisitos (`RF-026`+, `RNF-016`+) em `document/REQUIREMENTS.md`.
4. Documentar a Edge Function `github-pr-evaluator` e o fluxo HMAC em `document/ARCHITECTURE.md`.
5. Quebrar em tarefas (`TASK-033`+) em `document/IMPLEMENTATION_PLAN.md`.
6. Criar o repositório-piloto do primeiro desafio + workflow avaliador + tela `/admin/projetos`.
