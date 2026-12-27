# REQUIREMENTS.md — Requisitos do Sistema

**Projeto:** CodeWave Interface (`Trilha Neon` v1.0)  
**Versão:** 1.0  
**Última atualização:** 2026-12-27  
**Referência de produto:** [PRODUCT_SPEC.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/PRODUCT_SPEC.md)

> [!IMPORTANT]
> Um requisito somente pode ser marcado como **ATENDIDO** quando sua implementação estiver concluída e seus critérios de aceitação tiverem sido efetivamente verificados (build, lint e testes correspondentes).

---

## 1. Requisitos Funcionais (RF)

| ID | Requisito | Descrição Objetiva | Regras de Negócio | Critérios de Aceitação | Tarefas | Testes | Status Atual |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **RF-001** | Shell visual Vaporwave e layout raiz | Renderizar layout persistente com vídeo de fundo em loop, janela central translúcida (`trilha_neon_v_1.0`) e painel lateral flutuante à direita com controles de voltar/avançar. | BR-001, BR-008, BR-011 | 1. Vídeo de fundo reproduz em loop, silenciado e sem bloquear cliques.<br>2. Janela central só é renderizada quando o usuário está autenticado.<br>3. Painel lateral abre à direita e respeita o modo `offcanvas` (deslogado) e `icon` (logado).<br>4. Tema `vaporwave` e fontes configuradas aplicam-se consistentemente. | TASK-001, TASK-002, TASK-004 | TEST-001 | PARCIAL |
| **RF-002** | Transição coordenada entre painel lateral e janela central | Coordenar o fechamento da sidebar, fade-out da janela principal, navegação de rota, fade-in da janela e reabertura da sidebar sem vazamento de timers. | BR-008 | 1. Ao acionar `navigateWithTransition`, `RootLayout` efetivamente anima a visibilidade do `<main>`.<br>2. Navegação ocorre no tempo planejado sem erros no console.<br>3. Timers pendentes são limpos ao desmontar componentes. | TASK-005 | TEST-002 | PARCIAL (com bug de estado isolado) |
| **RF-003** | Navegação entre telas do painel lateral | Permitir alternar fluidamente no painel lateral entre `Login`, `Token de Convite`, `Criar Perfil`, `Avatar` (logado) e `Editar Perfil` conforme estado de sessão. | BR-002, BR-008 | 1. Deslogado: usuário navega de `Login` → `Token de Convite` → `Criar Perfil` e pode retornar ao `Login`.<br>2. Logado: painel exibe `Avatar` com opção de abrir `Editar Perfil` e encerrar sessão.<br>3. Não é possível abrir `Criar Perfil` sem token previamente validado. | TASK-006 | TEST-003 | PENDENTE |
| **RF-004** | Validação de token de convite | Validar token de 10 caracteres (normalizado em maiúsculas) contra a tabela `invite_keys` verificando existência e `is_used = false`. | BR-002, BR-003, BR-004, BR-012 | 1. Campo aceita exatamente 10 caracteres em maiúsculas.<br>2. Botão exibe estado de carregamento (`VALIDANDO...`) e previne duplo envio.<br>3. Token válido exibe `ACESSO_AUTORIZADO` e libera o cadastro.<br>4. Token inválido ou usado exibe `CHAVE_INVÁLIDA_OU_JÁ_UTILIZADA`.<br>5. Erro de rede exibe `ERRO_DE_CONEXÃO`. | TASK-007, TASK-008, TASK-009 | TEST-004 | PARCIAL (UI existe; lógica desconectada) |
| **RF-005** | Cadastro de novo perfil com baixa de convite | Criar conta no Supabase Auth usando e-mail e chave de acesso confirmada, marcando o token de convite como utilizado (`is_used = true`) de forma segura. | BR-002, BR-003, BR-005, BR-006, BR-007, BR-012 | 1. Botão `FINALIZAR_REGISTRO` dispara submissão do formulário corretamente.<br>2. Senhas divergentes bloqueiam envio com feedback visual (sem `alert()`).<br>3. E-mail é normalizado em minúsculas e validado (máx. 50 chars).<br>4. Conta é criada e o token tem `is_used = true` atualizado de forma atômica.<br>5. Erros da API são tratados e exibidos ao usuário. | TASK-008, TASK-010 | TEST-005 | PARCIAL (UI existe; submit quebrado e sem integração) |
| **RF-006** | Autenticação (Login) | Autenticar usuário existente via e-mail e chave de acesso no provedor de autenticação e iniciar sessão. | BR-001, BR-005, BR-006, BR-012 | 1. Credenciais válidas autenticam o usuário, atualizam o estado global de sessão e navegam para `/home`.<br>2. Credenciais inválidas exibem erro padronizado e mantêm o usuário deslogado.<br>3. Estado de carregamento desabilita reenvio durante requisição.<br>4. Nenhuma senha ou credencial é registrada em `console.log`. | TASK-007, TASK-011 | TEST-006 | PARCIAL (mockado com `success = true`) |
| **RF-007** | Persistência de sessão, Logout e proteção de rotas | Sincronizar sessão real do provedor de autenticação ao carregar a aplicação, proteger rotas privadas e permitir logout completo. | BR-001, BR-008, BR-009 | 1. Ao abrir a aplicação sem sessão ativa, `logged` é `false` e `/home` redireciona para `/`.<br>2. Recarregar a página com sessão válida preserva a autenticação.<br>3. Acionar logout encerra a sessão no provedor, oculta `<main>` e retorna ao painel de login. | TASK-011 | TEST-007 | PENDENTE (`logged` hardcoded `true`) |
| **RF-008** | Recuperação de chave de acesso | Permitir que o usuário solicite redefinição de senha a partir do link "Esqueceu a chave?" no formulário de login. | BR-005, BR-012, BR-013 | 1. Link aciona fluxo de recuperação válido (não `#`).<br>2. Usuário informa e-mail e recebe confirmação de envio das instruções (sem revelar se o e-mail existe, quando aplicável).<br>3. Erros de rede/API são tratados com feedback claro. | TASK-012 | TEST-008 | PENDENTE |
| **RF-009** | Exibição do perfil autenticado (`Avatar`) | Exibir resumo do usuário logado no painel lateral com navegação para edição de perfil e ação de logout. | BR-008, BR-014 | 1. Exibe ao menos o e-mail/identificador do usuário autenticado.<br>2. Oferece botões funcionais para `EDITAR_PERFIL` e `SAIR`.<br>3. Mantém identidade visual Vaporwave. | TASK-006, TASK-013 | TEST-009 | PENDENTE (stub `<p>Avatar</p>`) |
| **RF-010** | Edição de perfil e credenciais | Permitir que o usuário autenticado atualize seu e-mail e/ou sua chave de acesso. | BR-005, BR-006, BR-012, BR-014 | 1. Botão `ATUALIZAR_DADOS` submete o formulário corretamente.<br>2. Atualização é enviada ao provedor de auth somente para o usuário logado.<br>3. Exibe feedback visual de sucesso ou erro e permite retornar ao `Avatar`.<br>4. Nenhum dado sensível é registrado em `console.log`. | TASK-013 | TEST-010 | PARCIAL (UI existe; submit quebrado e sem integração) |
| **RF-011** | Catálogo visual da Trilha Neon (`Home`) | Renderizar o catálogo de tecnologias da Trilha Neon com imagens válidas, layout responsivo em grade e chaves React únicas. | BR-001, BR-010 | 1. Todas as imagens de tecnologia carregam com HTTP 200 em dev e build de produção (via caminho `/img/...`, com case exato para `Electronjs.png` ou nome normalizado).<br>2. Todos os itens possuem `key` única e texto alternativo (`alt`) descritivo.<br>3. Layout em grade responsivo dentro do `CardContent` com estética Vaporwave. | TASK-003, TASK-014 | TEST-011 | PARCIAL (caminhos e case quebrados; sem estilização) |
| **RF-012** | Página de erro 404 (`NotFound`) e rota raiz (`/`) | Tratar rotas não mapeadas com tela 404 estilizada e definir o comportamento coerente da rota raiz `/`. | BR-009 | 1. Qualquer rota inexistente exibe tela 404 no tema Vaporwave com botão para voltar à rota segura (`/` ou `/home`).<br>2. Rota `/` comporta-se consistentemente para usuário logado e deslogado. | TASK-015 | TEST-012 | PARCIAL (`NotFound` sem estilização; `/` vazio) |
| **RF-013** | Detalhamento interativo das trilhas tecnológicas **[A DEFINIR]** | Permitir que o usuário selecione uma tecnologia na `Home` e acesse conteúdo/detalhes da trilha correspondente. | BR-010 | A ser detalhado após definição humana das lacunas do `PRODUCT_SPEC.md` (Seção 11). | TASK-016 | TEST-013 | BLOQUEADO (aguardando definição de produto) |
| **RF-014** | Sistema padronizado de notificações (Toasts) | Fornecer feedback visual não bloqueante para sucessos, validações e erros de rede em todos os fluxos. | BR-012 | 1. Provedor de notificações (`Toaster`) montado na raiz da aplicação.<br>2. Nenhum uso de `window.alert()` ou `window.confirm()` para feedback de formulário.<br>3. Mensagens legíveis no tema Vaporwave. | TASK-007 | TEST-014 | PENDENTE |

---

## 2. Requisitos Não Funcionais (RNF)

### 2.1. Segurança

| ID | Categoria | Requisito | Critério de Aceitação | Tarefas | Testes |
| --- | --- | --- | --- | --- | --- |
| **RNF-001** | Segurança — Sigilo de credenciais | Credenciais, senhas, tokens de convite e tokens de sessão jamais podem ser impressos em `console.log` ou armazenados em texto plano no repositório. | Busca estática no código (`src/`) confirma ausência de logs de `password`, `email`, `inviteKey` ou chaves de API. | TASK-007, TASK-010, TASK-011, TASK-013 | TEST-015 |
| **RNF-002** | Segurança — Gestão de segredos | Chaves de serviços externos (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) devem ser carregadas exclusivamente por variáveis de ambiente e jamais versionadas no Git; chaves privilegiadas (`service_role`) nunca podem existir no frontend. | `.env.local` listado em `.gitignore`; `.env.example` documentado apenas com placeholders; nenhuma chave sensível em arquivos versionados. | TASK-007 | TEST-015 |
| **RNF-003** | Segurança — Integridade de convites e RLS | A validação e o consumo de `invite_keys` devem ser protegidos por Row Level Security (RLS) e/ou função RPC no banco, evitando enumeração de chaves e condição de corrida (dois cadastros simultâneos com o mesmo token). | Política RLS e/ou RPC documentada e validada: consulta não expõe lista completa de convites e segunda tentativa com o mesmo token falha. | TASK-008 | TEST-004, TEST-005 |
| **RNF-004** | Segurança — Isolamento de dados do usuário | Um usuário autenticado somente pode ler e alterar seus próprios dados de perfil; rotas privadas não renderizam dados protegidos para visitantes não autenticados. | Tentativa de acesso a `/home` sem sessão redireciona para `/`; atualização de perfil atua apenas sobre `auth.uid()`. | TASK-008, TASK-011, TASK-013 | TEST-007, TEST-010 |

### 2.2. Desempenho

| ID | Categoria | Requisito | Critério de Aceitação | Tarefas | Testes |
| --- | --- | --- | --- | --- | --- |
| **RNF-005** | Desempenho — Mídia e assets | O vídeo de fundo (`background.mp4`) e as imagens das tecnologias devem carregar sem travar a interação principal (`pointer-events-none` no vídeo, atributos `loading="lazy"` quando aplicável e resolução adequada). | Vídeo não bloqueia interação; imagens carregam sem 404 e sem layout shift excessivo; build `vite build` conclui sem alertas críticos de bundle. | TASK-003, TASK-014, TASK-018 | TEST-011 |
| **RNF-006** | Desempenho — Animações e compilação | Transições de UI devem usar propriedades aceleradas por GPU (`transform`, `opacity`) e permanecer compatíveis com o React Compiler configurado no Vite. | Animações executam suavemente sem warnings do React Compiler ou do ESLint (`eslint-plugin-react-hooks`). | TASK-002, TASK-005 | TEST-002 |

### 2.3. Acessibilidade e Responsividade

| ID | Categoria | Requisito | Critério de Aceitação | Tarefas | Testes |
| --- | --- | --- | --- | --- | --- |
| **RNF-007** | Acessibilidade | Todos os inputs devem estar associados a `<Label htmlFor="...">`, botões devem possuir rótulos claros ou `aria-label` (incluindo ícones de voltar/avançar), navegação por teclado deve funcionar em formulários e sidebar (`Ctrl/Cmd + B`), e o contraste sobre o fundo escuro deve preservar legibilidade. | Inspeção de acessibilidade em formulários e navegação por teclado (`Tab`, `Enter`, `Escape`) aprovada sem elementos interativos sem rótulo (ex.: substituir ícones `<ChevronLeft>` clicáveis por `<button aria-label="...">`). | TASK-004, TASK-009, TASK-010, TASK-011, TASK-013, TASK-018 | TEST-001, TEST-015 |
| **RNF-008** | Responsividade | A interface deve adaptar-se a viewports mobile (`< 768px`, via `useIsMobile` + `Sheet` da sidebar) e desktop (`>= 768px`) sem sobreposição quebrada ou corte de formulários. | Validação visual em mobile (375px), tablet (768px) e desktop (1280px+) sem overflow horizontal indesejado e com formulários totalmente utilizáveis. | TASK-004, TASK-014, TASK-018 | TEST-001, TEST-011 |

### 2.4. Compatibilidade, Qualidade e Confiabilidade

| ID | Categoria | Requisito | Critério de Aceitação | Tarefas | Testes |
| --- | --- | --- | --- | --- | --- |
| **RNF-009** | Compatibilidade de navegadores | A aplicação deve funcionar nas duas versões mais recentes de Chrome, Firefox, Edge e Safari, usando sintaxe padrão ES Modules e CSS suportado pelo Tailwind v4. | Build de produção carrega e executa sem erros de runtime em navegadores modernos; HTML declara `lang="pt-BR"`. | TASK-002, TASK-018 | TEST-015 |
| **RNF-010** | Qualidade de código (Lint & Build) | O repositório deve passar integralmente em `npm run lint` (zero erros) e `npm run build` (exit code 0) antes de qualquer tarefa ser marcada como concluída. | Execução limpa de `npm run lint` e `npm run build` registrada em `IMPLEMENTATION_STATUS.md`. | TASK-002 (e todas as tarefas seguintes) | TEST-015 |
| **RNF-011** | Testabilidade e cobertura automatizada | Os fluxos críticos (roteamento, transições, validação de convite, cadastro, login, edição de perfil e catálogo `Home`) devem possuir testes automatizados executáveis localmente sem depender de backend real (mocks controlados). | Suíte Vitest + React Testing Library configurada em `package.json` (`npm test`) executando com 100% de aprovação. | TASK-017 | TEST-001 a TEST-015 |
| **RNF-012** | Resiliência a falhas externas | Falhas na comunicação com Supabase ou recursos estáticos não podem quebrar a renderização da aplicação (evitar tela branca) e devem oferecer recuperação ao usuário. | Erros assíncronos capturados com `try/catch/finally`, estado `loading` sempre restaurado e feedback exibido. | TASK-007, TASK-009, TASK-010, TASK-011, TASK-013 | TEST-004, TEST-005, TEST-006 |

---

## 3. Restrições Técnicas e Operacionais

1. **Stack Frontend:** JavaScript (JSX, sem TypeScript no momento), React 19 com React Compiler, Vite 8, Tailwind CSS v4 e shadcn/ui (`radix-nova`).
2. **Case-sensitivity de arquivos:** O ambiente de desenvolvimento e deploy (Linux) diferencia maiúsculas de minúsculas; todos os imports e caminhos em `public/` devem corresponder exatamente ao nome do arquivo no disco.
3. **Sem backend customizado próprio na v1.0:** A arquitetura prevê uso direto do Supabase (Auth + PostgreSQL/RLS) como BaaS; caso surja uma API REST própria no futuro, a decisão sobre `axios` deverá ser formalizada em `ARCHITECTURE.md`.
4. **Independência de ambiente local:** `node_modules/` não é versionado; qualquer novo ambiente exige `npm install` e configuração de `.env.local`.

---

## 4. Matriz de Rastreabilidade

| Regra de Negócio | Requisitos | Tarefas | Testes Planejados |
| --- | --- | --- | --- |
| BR-001 | RF-001, RF-006, RF-007, RF-011, RNF-004 | TASK-004, TASK-011, TASK-014 | TEST-001, TEST-006, TEST-007, TEST-011 |
| BR-002 | RF-003, RF-004, RF-005, RNF-003 | TASK-006, TASK-008, TASK-009, TASK-010 | TEST-003, TEST-004, TEST-005 |
| BR-003 | RF-004, RF-005, RNF-003 | TASK-008, TASK-009, TASK-010 | TEST-004, TEST-005 |
| BR-004 | RF-004 | TASK-009 | TEST-004 |
| BR-005 | RF-005, RF-006, RF-008, RF-010 | TASK-010, TASK-011, TASK-012, TASK-013 | TEST-005, TEST-006, TEST-008, TEST-010 |
| BR-006 | RF-005, RF-006, RF-010 | TASK-010, TASK-011, TASK-013 | TEST-005, TEST-006, TEST-010 |
| BR-007 | RF-005 | TASK-010 | TEST-005 |
| BR-008 | RF-001, RF-002, RF-003, RF-007, RF-009 | TASK-004, TASK-005, TASK-006, TASK-011, TASK-013 | TEST-001, TEST-002, TEST-003, TEST-007, TEST-009 |
| BR-009 | RF-007, RF-012 | TASK-011, TASK-015 | TEST-007, TEST-012 |
| BR-010 | RF-011, RF-013, RNF-005 | TASK-003, TASK-014, TASK-016 | TEST-011, TEST-013 |
| BR-011 | RF-001, RNF-007, RNF-008 | TASK-001, TASK-002, TASK-004 | TEST-001 |
| BR-012 | RF-004, RF-005, RF-006, RF-008, RF-010, RF-014, RNF-001, RNF-012 | TASK-007, TASK-009, TASK-010, TASK-011, TASK-012, TASK-013 | TEST-004, TEST-005, TEST-006, TEST-014, TEST-015 |
| BR-013 | RF-008 | TASK-012 | TEST-008 |
| BR-014 | RF-009, RF-010, RNF-004 | TASK-008, TASK-013 | TEST-009, TEST-010 |
