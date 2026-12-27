# PRODUCT_SPEC.md — Especificação do Produto

**Produto:** CodeWave Interface (`Trilha Neon` v1.0)  
**Repositório:** `codewave-interface`  
**Versão da especificação:** 1.0  
**Última atualização:** 2026-12-27  
**Status:** Baseline inicial consolidada a partir da análise integral do repositório (com lacunas de negócio sinalizadas para validação humana)

> [!NOTE]
> Este documento define o comportamento conceitual e funcional esperado do produto, independentemente da implementação técnica. Regras observadas no código atual estão formalizadas; pontos ainda não definidos no repositório estão explicitamente marcados como **[A DEFINIR]** para que agentes de IA não inventem regras de negócio.

---

## 1. Visão Geral e Propósito do Produto

O **CodeWave Interface** — apresentado ao usuário sob a marca **Trilha Neon (`trilha_neon_v_1.0`)** — é uma aplicação web com identidade visual **Vaporwave / Retro-Terminal** voltada à navegação e acompanhamento de uma trilha de aprendizagem em desenvolvimento de software full-stack, protegida por controle de acesso baseado em convites.

A experiência combina um ambiente visual imersivo (plano de fundo em vídeo contínuo, paleta neon escura e janela principal translúcida) com um painel lateral retrátil dedicado à autenticação, registro via token de convite e gestão do perfil do usuário.

---

## 2. Problema que o Software Pretende Resolver

1. **Acesso controlado e curado a conteúdos de formação:** Em iniciativas educacionais ou comunidades fechadas, é necessário restringir a criação de contas apenas a participantes previamente autorizados, evitando cadastros abertos não controlados.
2. **Experiência fragmentada no estudo de tecnologias full-stack:** Estudantes de desenvolvimento web e desktop frequentemente lidam com dezenas de tecnologias dispersas (frontend, backend, bancos de dados, desktop, versionamento e sistema operacional) sem um ponto central que organize visualmente sua jornada.
3. **Engajamento visual e identidade própria:** Interfaces genéricas reduzem o apelo de plataformas autorais; o produto propõe uma estética própria (Vaporwave/Neon) para tornar a interação memorável e coesa.

---

## 3. Objetivos e Resultados Esperados

- Permitir o ingresso exclusivo de novos usuários mediante validação de um **token de convite** único e não reutilizável.
- Disponibilizar autenticação persistente (login, encerramento de sessão e recuperação de acesso) e atualização das credenciais do próprio perfil.
- Exibir, após autenticação, o catálogo de tecnologias da **Trilha Neon** dentro de uma janela central com navegação fluida e transições coordenadas com o painel lateral.
- **[A DEFINIR]** Evoluir os itens tecnológicos da página inicial para páginas de trilha, módulos, aulas, recursos ou acompanhamento de progresso do estudante.

---

## 4. Público-Alvo e Perfis de Usuários

| Perfil / Ator | Descrição | Responsabilidades e Permissões |
| --- | --- | --- |
| **Visitante (Não Autenticado)** | Pessoa que acessa a aplicação sem sessão ativa. | Visualiza o ambiente de fundo e o painel lateral de acesso; pode efetuar login, validar um token de convite para iniciar o cadastro ou solicitar recuperação de acesso. Não deve acessar o conteúdo interno da Trilha Neon. |
| **Usuário Autenticado (Estudante / Membro)** | Participante com conta ativa previamente cadastrada com convite válido. | Acessa a janela principal da Trilha Neon, navega pelo catálogo de tecnologias, visualiza seu indicador de perfil (`Avatar`), atualiza suas próprias credenciais de acesso e encerra sua sessão. |
| **Administrador (Operador de Convites)** | Responsável pela gestão da plataforma e emissão de convites (atualmente fora da interface frontend). | Gera, distribui e revoga chaves de convite (`invite_keys`) e administra a base de usuários/conteúdos. **[A DEFINIR]** se haverá painel administrativo dentro desta aplicação ou operação apenas via backend/console. |

---

## 5. Módulos e Funcionalidades

### 5.1. Shell Visual e Navegação Principal (`Trilha Neon`)
- Plano de fundo em tela cheia com reprodução contínua de vídeo ambiente.
- Janela principal central (`trilha_neon_v_1.0`) visível somente para usuários autenticados, contendo cabeçalho com controles de navegação (voltar e avançar) e área de conteúdo com rolagem interna.
- Painel lateral flutuante à direita, retrátil, responsável por hospedar os fluxos de acesso (quando deslogado) e as ações de perfil/avatar (quando logado).
- Transições coordenadas entre a abertura/fechamento do painel lateral e a exibição da janela central durante mudanças de rota ou de estado de sessão.

### 5.2. Autenticação e Controle de Acesso por Convite
- **Login:** Entrada com e-mail e chave de acesso (senha).
- **Validação de Token de Convite:** Etapa prévia obrigatória para criação de conta, exigindo um código de 10 caracteres ainda não utilizado.
- **Criação de Novo Perfil:** Cadastro de e-mail, chave de acesso e confirmação de chave após aprovação do token de convite, com invalidação definitiva do token utilizado.
- **Recuperação de Chave de Acesso:** Fluxo acionado por "Esqueceu a chave?" para redefinição segura da senha **[A DEFINIR — detalhes do fluxo de envio de e-mail/link]**.
- **Logout (Encerramento de Sessão):** Saída segura da conta, ocultando a janela principal e retornando ao painel de login.

### 5.3. Gestão de Perfil do Usuário
- **Resumo de Perfil (`Avatar`):** Exibição das informações do usuário autenticado no painel lateral, com acesso rápido à edição de perfil e logout **[A DEFINIR — campos exibidos no perfil, como nome, foto/avatar e progresso]**.
- **Edição de Perfil:** Atualização do e-mail e/ou nova chave de acesso do usuário autenticado.

### 5.4. Catálogo da Trilha Neon (`Home`)
- Exibição das tecnologias que compõem a trilha de formação:
  - **Conjunto atualmente referenciado na Home (11 tecnologias):** HTML5, CSS3, JavaScript, React, Node.js, Express, PostgreSQL, MongoDB, Electron.js, GitHub e Linux.
  - **Assets tecnológicos adicionais presentes no repositório (3 tecnologias):** Bootstrap, Redux e Sequelize **[A DEFINIR — confirmar se integram a grade principal da Trilha Neon]**.
- **[A DEFINIR]** Comportamento ao selecionar uma tecnologia (ex.: abrir detalhes da trilha, lista de módulos/aulas, links externos ou status de conclusão).

### 5.5. Tratamento de Rotas Inexistentes (`404`)
- Exibição de mensagem clara informando que a página solicitada não foi encontrada (`Erro 404`) e oferecendo caminho de retorno seguro para a página principal ou login.

---

## 6. Fluxos Operacionais e Jornadas dos Usuários

### Jornada 1 — Primeiro Acesso e Criação de Conta via Convite
1. O visitante acessa a aplicação e visualiza o painel lateral aberto com o formulário de **Login**.
2. O visitante aciona **Criar Novo Perfil**.
3. O painel lateral transiciona para a tela de **Validação de Token de Convite**.
4. O visitante informa o token de convite (10 caracteres) e aciona **Verificar Autorização**.
5. O sistema valida se o token existe e se ainda não foi utilizado:
   - Se inválido ou já usado, exibe mensagem de erro e impede o avanço.
   - Se válido, autoriza o acesso e avança para o formulário **Novo Perfil**.
6. O visitante informa e-mail, chave de acesso e confirmação de chave e aciona **Finalizar Registro**.
7. O sistema valida a igualdade das senhas e os requisitos de preenchimento, cria a conta, marca o token de convite como utilizado (`is_used = true`) e direciona o usuário autenticado para a **Home** da Trilha Neon (ou solicita confirmação de e-mail, conforme política de autenticação **[A DEFINIR]**).

### Jornada 2 — Login de Usuário Existente
1. O visitante informa e-mail e chave de acesso no formulário **Login** e aciona **Executar Login**.
2. O sistema valida as credenciais.
3. Em caso de sucesso, estabelece a sessão autenticada, transiciona o painel lateral para o modo autenticado (`Avatar`), exibe a janela principal e navega para `/home`.
4. Em caso de falha, mantém o usuário deslogado e exibe feedback claro sem expor detalhes sensíveis.

### Jornada 3 — Navegação na Trilha Neon
1. O usuário autenticado visualiza o catálogo de tecnologias na janela principal (`/home`).
2. O usuário pode recolher ou expandir o painel lateral para ganhar espaço de leitura, e utilizar os botões de voltar/avançar no cabeçalho da janela.
3. **[A DEFINIR]** Ao selecionar uma tecnologia, acessa o conteúdo detalhado correspondente.

### Jornada 4 — Edição de Perfil
1. A partir do painel lateral autenticado (`Avatar`), o usuário acessa **Editar Perfil**.
2. O usuário informa o e-mail e/ou a nova chave de acesso e aciona **Atualizar Dados**.
3. O sistema valida e persiste a alteração, exibindo confirmação visual.

### Jornada 5 — Acesso a Rota Inexistente
1. O usuário navega para uma URL não mapeada.
2. O sistema apresenta a tela de erro `404` ("Página não encontrada") integrada ao padrão visual da aplicação.

---

## 7. Entidades do Domínio e Relacionamentos Conceituais

```mermaid
erDiagram
    USUARIO ||--o| CHAVE_CONVITE : "resgata no cadastro"
    USUARIO ||--o{ SESSAO : "mantem"
    TRILHA_TECNOLOGIA {
        string slug
        string nome
        string icone
        string categoria
    }
    USUARIO {
        string id
        string email
        string nome_exibicao
        string avatar_url
    }
    CHAVE_CONVITE {
        string key
        boolean is_used
        datetime used_at
        string used_by_user_id
    }
    SESSAO {
        string token
        datetime expires_at
    }
```

| Entidade | Descrição Conceitual | Atributos Principais |
| --- | --- | --- |
| **Usuário / Perfil** | Pessoa autorizada a utilizar a Trilha Neon. | Identificador único, e-mail normalizado em minúsculas, credencial de acesso (hash gerenciado pelo provedor de auth); **[A DEFINIR]** nome, avatar, progresso. |
| **Chave de Convite (`InviteKey`)** | Código único de autorização emitido previamente para permitir um cadastro. | Código (`key`, 10 caracteres maiúsculos), indicador de consumo (`is_used`), metadados opcionais de auditoria (`used_at`, `used_by`). |
| **Tecnologia / Trilha** | Unidade temática de estudo exibida no catálogo da Trilha Neon. | Identificador (`slug`), nome de exibição, ícone/imagem; **[A DEFINIR]** descrição, ordem, pré-requisitos e aulas. |
| **Sessão** | Estado autenticado temporário que vincula o navegador a um Usuário. | Estado ativo/expirado, usuário associado. |

---

## 8. Regras de Negócio

| ID | Título | Descrição da Regra | Origem / Status |
| --- | --- | --- | --- |
| **BR-001** | Acesso restrito por autenticação | A janela principal da Trilha Neon e suas rotas internas (`/home` e futuras trilhas) somente devem ser exibidas e acessíveis para usuários autenticados. | Observada em `RootLayout.jsx` (parcialmente violada hoje por `logged = true` hardcoded) |
| **BR-002** | Cadastro exclusivo por token de convite | Novos perfis somente podem ser criados mediante apresentação prévia de um token de convite válido e ainda não utilizado (`is_used = false`). | Observada em `SendInviteToken.jsx` e `useSupabase.jsx` |
| **BR-003** | Uso único do token de convite | Um token de convite deve ser marcado como utilizado (`is_used = true`) imediatamente após a conclusão bem-sucedida do registro, impedindo qualquer reutilização futura, inclusive sob requisições simultâneas. | Observada em `SendInviteToken.jsx` e `useSupabase.jsx` |
| **BR-004** | Formato do token de convite | O token de convite possui comprimento exato de 10 caracteres e é normalizado em letras maiúsculas (`UPPERCASE`). | Observada em `SendInviteToken.jsx` |
| **BR-005** | Normalização e limite de e-mail | O e-mail do usuário é obrigatório, possui formato válido de e-mail, comprimento máximo de 50 caracteres e deve ser normalizado em letras minúsculas (`lowercase`). | Observada em `LoginForm.jsx`, `CreateProfileForm.jsx`, `EditProfileForm.jsx` |
| **BR-006** | Política de chave de acesso (senha) | No código atual, a chave de acesso exige mínimo de 6 e máximo de 10 caracteres. **[REVISÃO RECOMENDADA / A DEFINIR]:** avaliar ampliação do limite máximo (ex.: até 64–72 caracteres) por boas práticas de segurança, mantendo compatibilidade com o provedor de autenticação. | Observada nos 3 formulários de credenciais |
| **BR-007** | Confirmação obrigatória de senha no cadastro | No cadastro de novo perfil, o campo `confirmar_chave` deve ser estritamente idêntico ao campo `chave_acesso`; em caso de divergência, o envio deve ser bloqueado com feedback claro ao usuário. | Observada em `CreateProfileForm.jsx` |
| **BR-008** | Controle de estado do painel lateral | Quando o usuário não está autenticado, o painel lateral opera em modo `offcanvas` exibindo os fluxos de autenticação (`Login`, `Token de Convite`, `Novo Perfil`). Quando autenticado, opera em modo `icon` exibindo o resumo do perfil (`Avatar`) e acesso à `Edição de Perfil` e `Logout`. | Observada em `RootLayout.jsx` (código ativo + comentado) |
| **BR-009** | Comportamento da rota raiz (`/`) | Ao acessar `/`, o painel lateral inicia aberto. **[A DEFINIR]:** definir se usuários autenticados em `/` são redirecionados automaticamente para `/home` e se `/` exibe tela de boas-vindas ou mantém apenas o fundo + sidebar de login. | Observada em `App.jsx` e `RootLayout.jsx` |
| **BR-010** | Catálogo base de tecnologias | A página inicial (`Home`) exibe o catálogo visual de tecnologias da Trilha Neon. Atualmente contempla 11 tecnologias (`html5`, `css3`, `javascript`, `react`, `nodejs`, `express`, `postgre`, `mongodb`, `electronjs`, `github`, `linux`). **[A DEFINIR]:** inclusão de `bootstrap`, `redux`, `sequelize` e interação ao clicar em cada item. | Observada em `Home.jsx` e `src/assets/img/` |
| **BR-011** | Identidade visual Vaporwave fixa | A interface utiliza tema fixo Vaporwave (`data-theme="vaporwave"`), sem alternância para tema claro na versão 1.0 (embora tokens base de fallback sejam preservados). | Observada em `index.html` e comentário explícito em `src/index.css` |
| **BR-012** | Feedback de erros sem exposição de segredos | Falhas de validação, autenticação ou conexão devem ser comunicadas por feedback visual padronizado (notificações/mensagens inline), nunca via `alert()` nativo nem exibindo senhas/tokens em logs de console. | Derivada de `useSupabase.jsx` e boas práticas de produto |
| **BR-013** | Recuperação de acesso | Usuários que esqueceram sua chave de acesso devem poder iniciar o fluxo de recuperação a partir do formulário de login. **[A DEFINIR]:** mecanismo exato (link mágico / e-mail de redefinição via provedor de auth). | Referenciada em `LoginForm.jsx` ("Esqueceu a chave?") |
| **BR-014** | Edição restrita ao próprio perfil | Um usuário autenticado somente pode visualizar e alterar suas próprias credenciais e dados de perfil. | Derivada de `EditProfileForm.jsx` e isolamento de contas |

---

## 9. Restrições, Condições Especiais e Exceções

### Restrições
- A interface é em **Português do Brasil (`pt-BR`)**, utilizando microcopy estilizada em formato terminal/snake_case em rótulos e botões (ex.: `EXECUTAR_LOGIN`, `email_usuário`, `trilha_neon_v_1.0`).
- A aplicação depende de conexão com serviço externo de autenticação e banco de dados (Supabase) para validação real de convites e gestão de contas.

### Exceções e Comportamentos Esperados
| Situação | Comportamento Esperado |
| --- | --- |
| **Token de convite inexistente ou já utilizado** | Bloquear avanço para criação de perfil e exibir mensagem `CHAVE_INVÁLIDA_OU_JÁ_UTILIZADA`. |
| **Falha de rede ou indisponibilidade do servidor** | Preservar dados preenchidos (exceto se segurança exigir limpeza), encerrar estado de carregamento e exibir mensagem `ERRO_DE_CONEXÃO`. |
| **Credenciais inválidas no login** | Não autenticar a sessão, manter usuário no formulário de login e exibir mensagem genérica de erro de autenticação. |
| **Senhas divergentes no cadastro** | Impedir envio do formulário e exibir feedback inline/toast claro informando que as chaves de acesso não coincidem. |
| **Sessão expirada** | Limpar estado autenticado, ocultar janela principal e redirecionar para o fluxo de login. |
| **Rota inexistente** | Renderizar página `NotFound` (`Erro 404`) com opção de retorno. |
| **Usuário tenta acessar `CreateProfileForm` sem token validado** | Impedir cadastro direto sem validação prévia de token ativo. |

---

## 10. Vocabulário e Terminologia do Domínio

| Termo | Definição |
| --- | --- |
| **CodeWave Interface** | Nome técnico do repositório e do projeto frontend. |
| **Trilha Neon** | Nome de marca da interface/plataforma apresentado ao usuário (`trilha_neon_v_1.0`). |
| **Chave de Acesso** | Termo da interface correspondente à senha do usuário (`chave_acesso`). |
| **Token de Convite (`invite_key`)** | Código alfanumérico de 10 caracteres de uso único exigido para autorizar a criação de um novo perfil. |
| **Painel Lateral (`Sidebar`)** | Gaveta flutuante posicionada à direita da tela que concentra autenticação, cadastro, avatar e edição de perfil. |
| **Janela Principal (`Main`)** | Container central translúcido sobre o vídeo de fundo onde as páginas internas (`Home`, `NotFound`, futuras trilhas) são renderizadas. |
| **Tema Vaporwave** | Identidade visual neon escura padrão da aplicação (`void`, `surface`, `neon-pink`, `neon-cyan`, `neon-lime` e tipografia estilo terminal). |

---

## 11. Lacunas de Especificação em Aberto (Para Decisão Humana)

Antes de implementar funcionalidades dependentes destes pontos, o responsável pelo produto deve confirmar:
1. **Escopo funcional da Trilha Neon além da grade de ícones:** O que acontece ao clicar em uma tecnologia na `Home`? Haverá módulos, aulas, links curados ou controle de progresso por usuário?
2. **Conjunto oficial de tecnologias:** `bootstrap`, `redux` e `sequelize` (presentes em `src/assets/img/`) entram na `Home`? Qual é o propósito das imagens temáticas de Recife/Pasárgada (`Recife-Marco-Zero.webp`, `rua-bom-jesus.jpg`, `pasárgada.jpg`, `pasárgada2.jpg`, `call-me.png`, `peace-face.png`)?
3. **Política de senha (`BR-006`):** Manter o limite máximo de 10 caracteres ou expandir para um teto moderno (ex.: 64 caracteres)?
4. **Confirmação de e-mail no cadastro:** Após `FINALIZAR_REGISTRO`, o usuário entra imediatamente em `/home` ou precisa confirmar o e-mail primeiro?
5. **Dados do perfil (`Avatar`):** Quais campos adicionais além de e-mail existirão (ex.: `username`, foto/avatar selecionável, bio)?
