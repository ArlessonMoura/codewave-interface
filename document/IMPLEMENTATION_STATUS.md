# IMPLEMENTATION_STATUS.md — Estado da Implementação

**Projeto:** CodeWave Interface (`Trilha Neon` v1.0)  
**Última atualização:** 2026-12-27  
**Branch atual:** `main` (alinhada a `origin/main` no commit `6418a57`; pasta `document/` e `AGENTS.md` ainda não commitados)

---

## 1. Estado Geral

**Em desenvolvimento inicial (protótipo de interface pós-formatação de máquina).**

A estrutura visual base (shell Vaporwave, vídeo de fundo, `Sidebar` flutuante, primitivos shadcn/ui e esqueletos dos formulários de autenticação/perfil) foi criada até o commit `6418a57` (`save all changes to format pc`), mas o ambiente local ainda está sem `node_modules/`, os fluxos de autenticação e convites não estão integrados ao Supabase e há bugs funcionais concretos nos formulários, na transição de tela e na página `Home`.

---

## 2. Progresso

- **Fase atual:** `01 — Fundação, Ambiente e Saneamento`
- **Etapa atual:** `01.01 — Setup Inicial, Ambiente e Design System Vaporwave`
- **Última tarefa concluída:** `TASK-001` (Setup inicial base) + implantação da governança documental (`2026-12-27`)
- **Tarefa atual / próxima prioritária:** `TASK-002` — Restauração do ambiente (`npm install`), tipografia Vaporwave e baseline de lint/build

---

## 3. Resumo do Estado por Tarefa

| Tarefa | Título | Status |
| --- | --- | --- |
| `TASK-001` | Setup inicial Vite + React 19 + Tailwind v4 + shadcn/ui + Tema Vaporwave | `CONCLUÍDA` |
| `TASK-002` | Restauração do ambiente (`npm install`), tipografia Vaporwave e baseline de lint/build | `PENDENTE` *(próxima)* |
| `TASK-003` | Consolidação da estrutura de hooks, padronização de assets e remoção de código morto | `PENDENTE` |
| `TASK-004` | Refinamento e acessibilidade do `RootLayout` (Shell Vaporwave) | `EM ANDAMENTO` (parcial) |
| `TASK-005` | Correção do estado compartilhado e limpeza de timers em `useAppTransition` | `PENDENTE` |
| `TASK-006` | Máquina de estados da Sidebar e navegação entre fluxos | `PENDENTE` |
| `TASK-007` | Instalação e configuração de `@supabase/supabase-js`, `.env.example` e `sonner` | `PENDENTE` |
| `TASK-008` | Modelagem SQL, políticas RLS e RPCs de `invite_keys` no Supabase | `PENDENTE` *(requer Supabase)* |
| `TASK-009` | Implementação completa de `SendInviteToken.jsx` e `inviteService.js` | `PENDENTE` |
| `TASK-010` | Correção e integração de `CreateProfileForm.jsx` (Cadastro + Baixa do Convite) | `PENDENTE` |
| `TASK-011` | Integração de `LoginForm.jsx`, sessão real no `Provider`, Logout e proteção de rotas | `PENDENTE` |
| `TASK-012` | Fluxo de recuperação de chave de acesso ("Esqueceu a chave?") | `PENDENTE` |
| `TASK-013` | Implementação do perfil autenticado (`Avatar.jsx`) e integração de `EditProfileForm.jsx` | `PENDENTE` |
| `TASK-014` | Correção de caminhos, chaves React e estilização responsiva de `Home.jsx` | `PENDENTE` |
| `TASK-015` | Estilização de `NotFound.jsx` (404) e definição da rota raiz `/` | `PENDENTE` |
| `TASK-016` | Detalhamento interativo das trilhas tecnológicas | `BLOQUEADA` *(aguardando spec)* |
| `TASK-017` | Configuração de Vitest + React Testing Library e suíte `TEST-001`..`TEST-015` | `PENDENTE` |
| `TASK-018` | Auditoria final de acessibilidade, desempenho, `README.md` e verificação de produção | `PENDENTE` |

---

## 4. Funcionalidades: Implementado vs. Parcial vs. Pendente

### Implementado (código presente, aguardando validação após `npm install`)
- Configuração de bundler Vite 8 + React 19 + React Compiler + Tailwind CSS v4 + alias `@/*` (`vite.config.js`, `jsconfig.json`, `components.json`).
- Paleta completa do tema Vaporwave mapeada para tokens shadcn/ui em [src/index.css](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/src/index.css) e ativada em [index.html](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/index.html).
- 11 componentes primitivos shadcn/ui em `src/components/ui/` (`accordion`, `button`, `card`, `input`, `label`, `separator`, `sheet`, `sidebar`, `skeleton`, `slider`, `tooltip`) e hook `src/hooks/use-mobile.js`.
- Roteamento básico declarativo em [src/App.jsx](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/src/App.jsx) (`/`, `/home`, `*`) com [src/pages/RootLayout.jsx](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/src/pages/RootLayout.jsx).
- Governança documental completa em `document/` e `AGENTS.md`.

### Parcialmente Implementado (UI criada, porém com bugs ou sem integração real)
- **`RootLayout.jsx`:** Vídeo de fundo, `Card` central e `Sidebar` flutuante existem, mas a sidebar está fixa em `<LoginForm />`; os demais componentes estão comentados; controles de voltar/avançar são ícones `<ChevronLeft>`/`<ChevronRight>` sem `<button>` ou `aria-label`.
- **`LoginForm.jsx`:** UI Vaporwave completa, porém `handleSubmit` usa `const success = true` mockado e `console.log(email, password)`; botão `CRIAR_NOVO_PERFIL` sem handler; link `Esqueceu a chave?` aponta para `#`.
- **`SendInviteToken.jsx`:** UI criada, porém `handleFinalRegister` está declarado fora do componente (sem acesso a `inviteKey`), `loading` é variável local não reativa (`let loading = false`), `<Label>` sem `htmlFor` e lógica Supabase ausente.
- **`CreateProfileForm.jsx`:** UI criada, porém `<Button type="submit">` está fora do `<form>` sem atributo `form="..."` (não submete), usa `alert()` nativo para senhas divergentes e `console.log(email, password)`.
- **`EditProfileForm.jsx`:** UI criada, porém `<Button type="submit">` está fora do `<form>` sem atributo `form="..."` (não submete) e faz `console.log(email, password)`.
- **`MyContext` / `Provider`:** Contexto criado, porém apenas com `logged` inicializado como `true` (hardcoded) e `setLogged`.
- **`useAppTransition.jsx`:** Lógica de timers escrita, porém `isMainVisible` é estado local por instância do hook (não sincroniza entre `LoginForm` e `RootLayout`) e timers não têm cleanup.
- **`Home.jsx`:** Lista 11 tecnologias, porém usa caminho incorreto `../../public/img/${techName}.png`, quebra no Linux com `electronjs` vs. `Electronjs.png`, omite `key` no `.map()` e não tem estilização/grid.
- **`NotFound.jsx`:** Renderiza apenas dois `<p>` sem estilização nem botão de retorno.

### Não Implementado
- Instalação e cliente Supabase (`@supabase/supabase-js`, `src/lib/supabase.js`, `src/services/*`).
- Sistema de notificações (`sonner` + `<Toaster />`).
- Modelagem SQL, RLS e RPCs para `invite_keys` no Supabase.
- Proteção de rotas privadas (`ProtectedRoute`) e persistência real de sessão / logout.
- Fluxo de recuperação de senha (`Esqueceu a chave?`).
- Componente `Avatar.jsx` (atualmente apenas `<p>Avatar</p>`).
- Detalhamento das trilhas de estudo (bloqueado por definição de produto em `PRODUCT_SPEC.md`, Seção 11).
- Suíte de testes automatizados (Vitest + React Testing Library).
- Atualização do `README.md` (ainda é o template padrão do Vite).

---

## 5. Validações Executadas e Resultados Reais (`2026-12-27`)

| Verificação | Comando | Resultado | Observação |
| --- | --- | --- | --- |
| **Ambiente Node/npm** | `node -v && npm -v` | **OK** (`Node v26.8.1`, `npm 11.19.0`) | Disponíveis no sistema |
| **Dependências instaladas** | `ls -la node_modules` | **AUSENTE** | Diretório `node_modules/` não existe no workspace |
| **Lint** | `npm run lint` | **NÃO EXECUTÁVEL** (exit code `127`: `eslint: not found`) | Bloqueado até rodar `npm install` (`TASK-002`) |
| **Build** | `npm run build` | **NÃO EXECUTÁVEL** (exit code `127`: `vite: not found`) | Bloqueado até rodar `npm install` (`TASK-002`) |
| **Testes automatizados** | N/A | **NÃO CONFIGURADO** | Nenhum runner de teste em `package.json` (`TASK-017`) |

---

## 6. Problemas Conhecidos, Bugs e Dívidas Técnicas

1. **Segurança — Logs de credenciais em texto plano:** `LoginForm.jsx` (L22), `CreateProfileForm.jsx` (L26) e `EditProfileForm.jsx` (L20) executam `console.log(email, password)`.
2. **Segurança — Sessão autenticada hardcoded:** `src/components/context/index.jsx` (L8) inicializa `useState(true)`, expondo a janela principal para visitantes não autenticados.
3. **Bug funcional — Botões de submit desconectados:** `CreateProfileForm.jsx` (L94) e `EditProfileForm.jsx` (L78) colocam `<Button type="submit">` no `CardFooter` fora da tag `<form>` sem o atributo `form="..."`.
4. **Bug funcional — Escopo quebrado em `SendInviteToken.jsx`:** `handleFinalRegister` (L14) está fora do componente, `loading` (L22) não usa `useState`, e o `<Button>` está fora do `<form>`.
5. **Bug funcional — Estado isolado em `useAppTransition.jsx`:** `isMainVisible` (L12) é `useState(true)` local; chamadas em `LoginForm` não animam `<main>` no `RootLayout`, além de não haver cleanup de `setTimeout`.
6. **Bug funcional — Assets quebrados em `Home.jsx`:** Usa `../../public/img/${techName}.png` (inválido no Vite; correto é `/img/...`), quebra no Linux por `Electronjs.png` (maiúscula) vs. `"electronjs"`, e omite prop `key` no `.map()`.
7. **Tipografia não carregada:** `src/index.css` define `--font-sans: 'VT323', monospace`, `'Monoton'` e `'Press Start 2P'`, mas nenhuma delas está instalada ou importada (apenas `@fontsource-variable/geist`).
8. **Violação potencial das Rules of Hooks no rascunho `useSupabase.jsx`:** O código comentado chama `useState` dentro de uma função `async` (`UseSupabase`), padrão que não deve ser copiado.
9. **Inconsistências estruturais:** Duas pastas de hooks (`src/hooks/` e `src/components/hooks/`), arquivo vazio `useAxios.jsx`, `index.html` com `lang="en"` para UI em `pt-BR`, e arquivos com acento (`pasárgada.jpg`, `pasárgada2.jpg`).

---

## 7. Bloqueios e Dependências

1. **Bloqueio de ambiente (fácil resolução):** `node_modules/` não instalado — requer execução de `npm install` (requer acesso de rede para baixar pacotes npm).
2. **Bloqueio externo (Fase 03):** Credenciais e projeto configurado no Supabase (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) para executar e validar `TASK-008` a `TASK-013` em ambiente real.
3. **Bloqueio de produto (`TASK-016`):** Definição humana pendente das lacunas listadas na Seção 11 de [PRODUCT_SPEC.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/PRODUCT_SPEC.md) (comportamento ao clicar em uma tecnologia, inclusão de `bootstrap`/`redux`/`sequelize`, política de senha `BR-006`, confirmação de e-mail e campos de perfil).

---

## 8. HANDOFF — Ponto de Retomada

### Próxima ação recomendada
Iniciar **`TASK-002`** — Restaurar dependências (`npm install`), corrigir `lang="pt-BR"` e o carregamento das fontes Vaporwave (`VT323`, `Monoton`, `Press Start 2P`), e executar a primeira validação real de `npm run lint` e `npm run build`, registrando os resultados neste arquivo.

Na sequência imediata:
1. Executar **`TASK-003`** (consolidar hooks em `src/hooks/`, renomear `Electronjs.png` → `electronjs.png`, remover `useAxios.jsx`).
2. Avançar para a **Fase 02** (`TASK-004`, `TASK-005`, `TASK-006`) para estabilizar o Shell, `useAppTransition` e a máquina de estados da Sidebar antes da integração com o Supabase (Fase 03).

### Antes de continuar (checklist obrigatório)
1. Ler [AGENTS.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/AGENTS.md) na raiz do repositório.
2. Conferir os detalhes de `TASK-002` em [IMPLEMENTATION_PLAN.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/IMPLEMENTATION_PLAN.md).
3. Inspecionar `package.json`, `index.html` e `src/index.css` antes de editar.
4. Não recriar componentes shadcn/ui já existentes em `src/components/ui/`.
5. Ao concluir `TASK-002`, atualizar este `IMPLEMENTATION_STATUS.md`, o `IMPLEMENTATION_PLAN.md` e registrar a entrada em `DEVELOPMENT_LOG.md`.
