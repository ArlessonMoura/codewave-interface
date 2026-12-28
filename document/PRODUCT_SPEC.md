# PRODUCT_SPEC.md — Especificação do Produto

**Produto:** CodeWave Interface (`Trilha Neon` v1.0)  
**Repositório:** `codewave-interface`  
**Versão da especificação:** 1.2  
**Última atualização:** 2026-12-28  
**Diagrama visual:** [codewave-trilha-neon.excalidraw](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/codewave-trilha-neon.excalidraw)  
**Status:** Requalificada para arquitetura limpa `AuthLayout` + `DashboardLayout` (`shadcn dashboard-01`)

> [!NOTE]
> Este documento define o comportamento conceitual e funcional esperado do produto. Pontos ainda não definidos pelo dono do produto permanecem marcados como **[A DEFINIR]** para que agentes de IA não inventem regras de negócio.

---

## 1. Visão Geral e Propósito do Produto

O **CodeWave Interface** — apresentado ao usuário sob a marca **Trilha Neon (`trilha_neon_v_1.0`)** — é uma aplicação web com identidade visual **Vaporwave / Retro-Terminal** voltada à organização, descoberta e acompanhamento de uma trilha de aprendizagem em desenvolvimento de software full-stack, protegida por controle de acesso baseado em convites.

A experiência divide-se claramente em dois ambientes coerentes:
1. **Ambiente de Acesso (`AuthLayout`):** entrada imersiva sobre abertura animada em estilo OVA 1988 gerada no Google Flow (Veo) e pós-produzida localmente (`11,15s`, `opening-mecha.webm` VP9 ultraleve `372 KB` + fallback `.mp4` — piloto já plugado na nuca acionando manches/manômetros/CRTs seguido do Mecha colossal liberando vapor, erguendo a cabeça e acendendo os olhos no hangar).
2. **Ambiente Autenticado (`DashboardLayout` — padrão `shadcn dashboard-01`):** dashboard estruturado com navegação lateral retrátil (`inset`), cabeçalho contextual e área principal focada no catálogo visual das tecnologias da Trilha Neon.

---

## 2. Problema que o Software Pretende Resolver

1. **Acesso controlado e curado:** Restringir a criação de contas apenas a participantes previamente convidados via token único.
2. **Centralização visual da jornada full-stack:** Reunir tecnologias de Frontend, Backend, Bancos de Dados, Desktop e DevOps em um painel estruturado, responsivo e fácil de navegar.
3. **Identidade autoral sem sacrificar usabilidade:** Unir estética Vaporwave/Neon com ergonomia moderna de dashboard (navegação lateral, breadcrumbs, cards e tabela filtrável).

---

## 3. Objetivos e Resultados Esperados

- Garantir ingresso exclusivo de novos usuários mediante validação prévia e consumo único de um **token de convite**.
- Oferecer autenticação persistente (login, logout, recuperação de senha) e gestão do próprio perfil.
- Disponibilizar um dashboard responsivo fiel à estrutura do `dashboard-01` com tema Vaporwave exibindo os indicadores, o catálogo visual e a tabela das tecnologias da Trilha Neon.
- **[A DEFINIR]** Evoluir cada tecnologia do catálogo para páginas internas de trilha com módulos, aulas, recursos e progresso persistido.

---

## 4. Público-Alvo e Perfis de Usuários

| Perfil / Ator | Descrição | Responsabilidades e Permissões |
| --- | --- | --- |
| **Visitante (Não Autenticado)** | Pessoa sem sessão ativa. | Acessa apenas as rotas públicas (`/login`, `/convite`, `/cadastro` após token válido, `/recuperar-chave`). Não acessa o dashboard nem dados internos. |
| **Usuário Autenticado (Estudante / Membro)** | Participante com conta ativa. | Acessa `/home`, navega pelas categorias na sidebar, filtra tecnologias, acessa `/perfil` para atualizar suas próprias credenciais e encerra sua sessão. |
| **Administrador (Operador de Convites)** | Responsável pela gestão da plataforma e emissão de convites (atualmente via console/backend Supabase). | Gera, distribui e revoga chaves na tabela `invite_keys`. **[A DEFINIR]** se haverá painel administrativo dedicado no futuro. |

---

## 5. Módulos e Funcionalidades

### 5.1. Acesso e Controle por Convite (`AuthLayout`)
- **Login (`/login`):** Autenticação por e-mail e chave de acesso, com links para recuperação de chave e criação de perfil.
- **Validação de Token de Convite (`/convite`):** Verificação obrigatória de código de 10 caracteres (maiúsculas) ainda não utilizado antes de liberar o cadastro.
- **Criação de Novo Perfil (`/cadastro`):** Cadastro acessível apenas após validação de token na sessão atual; cria a conta e consome o token (`is_used = true`).
- **Recuperação de Chave (`/recuperar-chave`):** Solicitação de envio de link de redefinição de senha por e-mail.

### 5.2. Dashboard da Trilha Neon (`DashboardLayout` — `dashboard-01`)
- **Navegação Lateral (`AppSidebar`):** Marca `Trilha Neon v1.0`, ação rápida de exploração, menu principal por categoria de trilha (`NavMain`) e menu do usuário (`NavUser` com avatar, e-mail, acesso a `/perfil` e logout).
- **Cabeçalho (`SiteHeader`):** Botão para recolher/expandir a sidebar, breadcrumb dinâmico da rota atual e indicador de sessão.
- **Painel Inicial (`/home`):**
  - **Catálogo Visual (`CATÁLOGO_TRILHA_NEON` / `TechCatalog`):** Único container principal da página inicial, exibindo a grade responsiva com **17 cards clicáveis** e emblemas vetoriais `.svg` grandes e centralizados (`/img/*.svg`), sem texto descritivo no card, organizados nos **4 blocos pedagógicos oficiais** do curso (`https://bootcampjs.netlify.app/`):
    - **Bloco 01 — Fundamentos (`fundamentos`):** `Fundamentos` (módulos conceituais/transversais: *Como a Web funciona*, *System Design/SOLID/DDD/TDD/MSC*, *Modelagem de banco de dados* e *Desafio final: a startup da turma*), `Linux`, `GitHub`, `HTML5`, `CSS3`, `Bootstrap`, `Tailwind CSS` e `JavaScript`.
    - **Bloco 02 — Front-end (`frontend`):** `React` (inclui *Projeto React em grupo* e *Projeto final Front-end*).
    - **Bloco 03 — Back-end (`backend`):** `Node.js`, `Express` (inclui *Projeto em grupo: Back-end*), `PostgreSQL` (inclui *Supabase*), `Sequelize` e `MongoDB`.
    - **Bloco 04 — Especial / Extra (`especial`):** `Electron.js`, `React Native` e `AWS` (marcados com badge `EXTRA` e aviso oficial de contratação separada após o bootcamp principal).
  - **Detalhamento de Trilha (`/trilha/:slug` — `TrackDetailPage`):** Ao clicar em qualquer card do catálogo, o conteúdo do `SidebarInset` muda para a lista completa de módulos, tópicos, projetos individuais/em grupo e desafio opcional daquela tecnologia, com marcação de conclusão via `src/services/progressService.js` e barra de progresso.

### 5.3. Gestão de Perfil (`/perfil`)
- Atualização de e-mail e/ou nova chave de acesso do usuário autenticado, acessível diretamente pelo dropdown do usuário (`NavUser`).

### 5.4. Tratamento de Rotas Inexistentes (`404`)
- Tela 404 estilizada no padrão Vaporwave com ação clara de retorno para `/home` (autenticado) ou `/login` (visitante).

---

## 6. Fluxos Operacionais e Jornadas dos Usuários

### Jornada 1 — Primeiro Acesso via Convite
1. Visitante acessa `/` e é redirecionado para `/login`.
2. Aciona **CRIAR_NOVO_PERFIL** e navega para `/convite`.
3. Informa o token de convite (10 caracteres) e aciona **VERIFICAR_AUTORIZAÇÃO**.
4. Sistema valida via RPC se o token existe e possui `is_used = false`:
   - Inválido/usado → toast `CHAVE_INVÁLIDA_OU_JÁ_UTILIZADA`.
   - Válido → toast `ACESSO_AUTORIZADO`, guarda token em memória e navega para `/cadastro`.
5. Visitante informa e-mail, chave de acesso e confirmação de chave e aciona **FINALIZAR_REGISTRO**.
6. Sistema cria a conta, marca o token como utilizado (`is_used = true`) e direciona para `/home` (ou instrui confirmação de e-mail, conforme configuração do Supabase).

### Jornada 2 — Login e Exploração do Dashboard
1. Visitante informa e-mail e chave de acesso em `/login` e aciona **EXECUTAR_LOGIN**.
2. Com credenciais válidas, a sessão é estabelecida e o usuário é levado para `/home` dentro do `DashboardLayout`.
3. Usuário navega pelas categorias na `AppSidebar`, filtra o catálogo visual e consulta a tabela de módulos.

### Jornada 3 — Edição de Perfil e Logout
1. Pelo menu `NavUser` no rodapé da sidebar, usuário acessa `/perfil` ou aciona **ENCERRAR_SESSÃO**.
2. Em `/perfil`, atualiza e-mail e/ou nova chave de acesso com feedback imediato via toast.
3. Ao encerrar sessão, volta automaticamente para `/login`.

---

## 7. Entidades do Domínio

| Entidade | Descrição Conceitual | Atributos Principais |
| --- | --- | --- |
| **Usuário / Perfil (`profiles`)** | Participante autenticado da Trilha Neon (aluno, instrutor ou admin). | `id`, `email` (lowercase), `full_name`, `whatsapp`, `role`, `referred_by_name`, `referred_by_user_id`. |
| **Turma (`cohorts`)** | Turma do Bootcamp Full Stack (20 a 30 alunos, >= 4h/semana, >= 10 meses). | `id`, `code`, `name`, `ideal_students` (20), `max_students` (30), `weekly_hours` (>= 4), `min_duration_months` (10), `base_monthly_fee_cents` (>= 17000), `startup_challenge_enabled`, `status`. |
| **Matrícula (`enrollments`)** | Vínculo do aluno com uma turma, controle de indicações e acesso ao Módulo Especial. | `user_id`, `cohort_id`, `status`, `completed_main_bootcamp`, `has_extra_module`, `referral_count`, `monthly_discount_cents` (`floor(referral_count / 2) * 2000`). |
| **Chave de Convite (`invite_keys`)** | Código único de 10 caracteres que autoriza um cadastro (opcionalmente vinculado a uma turma). | `key` (10 chars UPPER), `cohort_id`, `is_used`, `used_by`, `used_at`, `created_at`. |
| **Trilha / Módulo / Progresso (`user_topic_progress`)** | Unidades temáticas do catálogo (17 cards em 4 blocos) e progresso marcado por usuário. | `slug`, `name`, `block`, `extra`, `modules[]`, `user_id`, `item_key`, `completed_at`. |
| **Entrega de Projeto (`project_submissions`)** | Submissão de projetos práticos individuais, em grupo ou desafio startup da turma. | `user_id`, `cohort_id`, `track_slug`, `module_id`, `repo_url`, `deploy_url`, `is_group_project`, `status`, `instructor_feedback`. |
| **Sessão** | Vínculo autenticado ativo entre navegador e usuário. | `session`, `user`, expiração JWT. |

---

## 8. Regras de Negócio

| ID | Título | Descrição da Regra |
| --- | --- | --- |
| **BR-001** | Acesso restrito por autenticação | Rotas internas (`/home`, `/perfil` e futuras trilhas) somente podem ser acessadas por usuários autenticados; visitantes são redirecionados para `/login`. |
| **BR-002** | Cadastro exclusivo por token de convite | Novos perfis somente podem ser criados após validação de um token de convite existente com `is_used = false`; acesso direto a `/cadastro` sem token validado redireciona para `/convite`. |
| **BR-003** | Uso único do token de convite | O token de convite deve ser marcado como `is_used = true` de forma atômica após o registro, impedindo reutilização mesmo sob concorrência. |
| **BR-004** | Formato do token de convite | O token possui comprimento exato de 10 caracteres e é normalizado em letras maiúsculas (`UPPERCASE`). |
| **BR-005** | Normalização e limite de e-mail | E-mail obrigatório, formato válido, máximo de 50 caracteres e normalizado em letras minúsculas (`lowercase`). |
| **BR-006** | Política de chave de acesso (senha) | No estado atual exige mínimo de 6 e máximo de 10 caracteres. **[REVISÃO RECOMENDADA / A DEFINIR]:** confirmar se o teto de 10 caracteres deve ser mantido ou ampliado. |
| **BR-007** | Confirmação obrigatória de senha no cadastro | No cadastro (`/cadastro`), `confirmar_chave` deve coincidir exatamente com `chave_acesso`. |
| **BR-008** | Separação entre fluxo de acesso e shell autenticado | Rotas públicas usam `AuthLayout` (abertura cinematográfica `.webm`/`.mp4` + card glassmorphism); rotas autenticadas usam `DashboardLayout` (`AppSidebar variant="inset"` + `SidebarInset` + `SiteHeader`). |
| **BR-009** | Redirecionamento da rota raiz (`/`) | `/` redireciona para `/home` quando autenticado ou `/login` quando deslogado; usuários autenticados acessando rotas públicas são redirecionados para `/home`. |
| **BR-010** | Catálogo oficial de 17 trilhas em 4 blocos | A `Home` exibe as **17 trilhas** alinhadas aos 4 blocos pedagógicos de `bootcampjs.netlify.app`: **Fundamentos** (`fundamentos`, `linux`, `github`, `html5`, `css3`, `bootstrap`, `tailwind`, `javascript`), **Front-end** (`react`), **Back-end** (`nodejs`, `express`, `postgre`, `sequelize`, `mongodb`) e **Especial** (`electronjs`, `react-native`, `aws`). Tópicos conceituais/transversais ficam concentrados no card `Fundamentos`. |
| **BR-011** | Identidade visual Vaporwave fixa | Tema fixo `data-theme="vaporwave"` na v1.0, preservando os tokens CSS em `src/index.css`. |
| **BR-012** | Feedback padronizado sem exposição de segredos | Notificações de erro/sucesso devem usar `sonner` ou feedback inline acessível, sem `alert()` nativo e sem `console.log` de credenciais ou tokens. |
| **BR-013** | Recuperação de acesso | Usuários podem solicitar redefinição de senha em `/recuperar-chave` a partir do link no login, recebendo confirmação neutra sem enumerar contas. |
| **BR-014** | Edição restrita ao próprio perfil | Usuário autenticado só pode visualizar e alterar suas próprias credenciais em `/perfil`. |
| **BR-015** | Elegibilidade do Módulo Especial (Extra) | As trilhas do bloco **Especial** (`Electron.js`, `React Native`, `AWS`) constituem um módulo extra adquirido separadamente por alunos que concluíram o bootcamp principal (não integram a duração mínima de 10 meses) e devem ser sinalizadas como `EXTRA` na UI e controladas por `enrollments.has_extra_module` no banco. |
| **BR-016** | Regras de turma, carga horária e desconto por indicações | Turmas possuem ideal de 20 e limite de 30 alunos (maiores mediante acordo), carga horária mínima de 4h/semana, duração mínima de 10 meses (sem cobrança extra em caso de atraso do professor; término antecipado encerra mensalidades), mensalidade a partir de R\$ 170 e desconto automático de R\$ 20 a cada 2 indicações confirmadas (`floor(referral_count / 2) * 2000` centavos). |
| **BR-017** | Projetos práticos e desafio opcional da turma | Cada etapa contém projetos práticos (individuais ou em grupo); o *Desafio final: a startup da turma* é opcional e habilitado por turma (`cohorts.startup_challenge_enabled`) caso os alunos decidam executá-lo. |

---

## 9. Exceções e Comportamentos Esperados

| Situação | Comportamento Esperado |
| --- | --- |
| **Token inválido ou já utilizado** | Bloquear avanço para `/cadastro` e exibir toast `CHAVE_INVÁLIDA_OU_JÁ_UTILIZADA`. |
| **Acesso direto a `/cadastro` sem token** | Redirecionar imediatamente para `/convite`. |
| **Falha de rede ou Supabase não configurado** | Exibir feedback claro (`ERRO_DE_CONEXÃO` ou aviso de configuração) sem quebrar a renderização. |
| **Credenciais inválidas no login** | Manter em `/login` e exibir toast de erro sem expor detalhes sensíveis. |
| **Senhas divergentes no cadastro** | Impedir envio e exibir feedback via toast/inline (sem `alert()`). |
| **Rota inexistente** | Renderizar página `NotFoundPage` (`404`) com botão de retorno seguro. |

---

## 10. Vocabulário do Domínio

- **CodeWave Interface / Trilha Neon:** Nome do projeto e da marca da plataforma (`trilha_neon_v_1.0`).
- **Chave de Acesso:** Senha do usuário (`chave_acesso`).
- **Token de Convite (`invite_key`):** Código de 10 caracteres de uso único obrigatório para criar conta.
- **`AuthLayout`:** Layout público com vídeo ambiente Vaporwave e card focado para autenticação/convite.
- **`DashboardLayout`:** Layout autenticado replicando o padrão `shadcn/ui dashboard-01` (`SidebarProvider` + `AppSidebar inset` + `SidebarInset` + `SiteHeader`).

---

## 11. Lacunas de Especificação em Aberto (Para Decisão Humana)

1. **Bloqueio de acesso vs. visualização do Módulo Especial:** Confirmar se alunos sem `has_extra_module = true` podem visualizar a ementa das trilhas `Especial` em modo leitura (prévia/vitrine) ou se devem ver um bloqueio visual de desbloqueio.
2. **Política de senha (`BR-006`):** Manter limite máximo de 10 caracteres ou expandir para um teto moderno (ex.: 64 caracteres)?
3. **Confirmação de e-mail no cadastro:** Entrada imediata após `signUp` ou confirmação obrigatória via e-mail do Supabase?
4. **Painel do instrutor e submissão de projetos na UI:** Confirmar prioridade para a tela de envio de links de repositório/deploy (`project_submissions`) e painel de gestão de turmas/indicações (`cohorts`, `enrollments`).
