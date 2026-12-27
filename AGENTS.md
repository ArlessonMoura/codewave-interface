# AGENTS.md — Diretrizes Operacionais para Agentes de IA

Este repositório adota a metodologia de governança documental descrita em [document/DOCUMENTATION_STANDARD.md](file:///home/arlesson-moura/Documentos/projetos/codewave-interface/document/DOCUMENTATION_STANDARD.md). Este arquivo funciona como contrato operacional persistente para qualquer agente de IA atuando no projeto **CodeWave Interface (`Trilha Neon` v1.0)**.

---

## 1. Contexto Obrigatório e Ordem de Leitura

Antes de iniciar qualquer tarefa, consulte os documentos nesta ordem e inspecione o código-fonte envolvido:

1. `document/PRODUCT_SPEC.md` — Visão do produto, domínio, jornadas e regras de negócio (`BR-*`).
2. `document/REQUIREMENTS.md` — Requisitos funcionais (`RF-*`), não funcionais (`RNF-*`), critérios de aceitação e matriz de rastreabilidade.
3. `document/ARCHITECTURE.md` — Stack vigente, estrutura real de pastas, camadas, Supabase/RLS e ADRs.
4. `document/IMPLEMENTATION_PLAN.md` — Fases, etapas e tarefas detalhadas (`TASK-*`).
5. `document/IMPLEMENTATION_STATUS.md` — Estado real atual, bugs conhecidos, bloqueios e seção **`HANDOFF`** (ponto exato de retomada).
6. `document/DEVELOPMENT_LOG.md` — Histórico cronológico de mudanças e decisões, quando relevante.

> Nunca implemente funcionalidades com base apenas em suposições ou no histórico de conversas anteriores.

---

## 2. Stack e Convenções do Projeto

- **Linguagem e Runtime:** JavaScript (ES Modules / `.js` e `.jsx`, sem TypeScript atualmente), React 19 (com React Compiler), Vite 8, React Router 7, Tailwind CSS v4, shadcn/ui (`radix-nova` + Radix UI + Lucide).
- **Alias de imports:** Prefira o alias `@/*` (mapeado para `./src/*` em `jsconfig.json`).
- **Idioma:** Documentação, mensagens ao usuário e textos de interface em **Português do Brasil (`pt-BR`)**, mantendo a estética terminal/snake_case já adotada na UI (ex.: `EXECUTAR_LOGIN`, `email_usuário`).
- **Identidade visual:** Tema fixo Vaporwave (`data-theme="vaporwave"`). Use os tokens CSS definidos em `src/index.css` e os primitivos de `src/components/ui/` em vez de recriar componentes básicos.
- **Nomenclatura:**
  - Componentes React e páginas: `PascalCase.jsx` (ex.: `LoginForm.jsx`, `RootLayout.jsx`).
  - Hooks customizados: `useCamelCase.js`/`.jsx` em `src/hooks/` (estrutura consolidada conforme `ADR-006`).
  - Serviços e utilitários: `camelCase.js` em `src/services/` e `src/lib/`.
  - Assets em `public/img/`: nomes em `lowercase` sem espaços nem acentos (referenciados sempre como `/img/<arquivo>`, nunca `../../public/img/...`).

---

## 3. Restrições Arquiteturais e de Segurança

- **Separação de camadas:** Componentes de UI não devem instanciar nem consultar o Supabase diretamente; centralize o cliente em `src/lib/supabase.js` e a lógica de acesso em `src/services/`.
- **Regras de Hooks e React Compiler:** Nunca invoque hooks React dentro de funções `async`, condicionais ou handlers (não copie o padrão comentado em `useSupabase.jsx`).
- **Sigilo de credenciais (`RNF-001`, `RNF-002`):**
  - Nunca imprima senhas, e-mails sensíveis, tokens de convite ou sessões em `console.log`.
  - Nunca armazene chaves reais, tokens ou `.env.local` no repositório ou na documentação.
  - Nunca utilize `service_role` key do Supabase no frontend.
- **Sem `alert()` nativo (`BR-012`):** Use notificações `sonner` ou feedback inline acessível.
- **Proteção de `invite_keys` (`BR-002`, `BR-003`, `RNF-003`):** Validação e consumo de convites devem respeitar RLS e operação atômica (via RPC), sem expor leitura aberta da tabela para usuários anônimos.

---

## 4. Comandos Oficiais

```bash
# Instalar dependências (obrigatório quando node_modules não existir)
npm install

# Servidor de desenvolvimento local
npm run dev

# Análise estática (ESLint)
npm run lint

# Build de produção (gera dist/)
npm run build

# Pré-visualização do build de produção
npm run preview
```

*(Quando a `TASK-017` configurar a suíte Vitest, adicione aqui os comandos oficiais de teste, ex.: `npm run test:run`.)*

---

## 5. Regras de Execução e Escopo

- **Não invente regras de negócio:** Se encontrar uma lacuna marcada como `[A DEFINIR]` (ver Seção 11 de `document/PRODUCT_SPEC.md`) ou um comportamento não especificado, pare a decisão dependente e peça esclarecimento ao usuário antes de assumir um comportamento.
- **Escopo estrito:** Execute apenas a tarefa acordada (`TASK-XXX`), sem refatorações ou funcionalidades paralelas fora do escopo.
- **Não recrie o que já existe:** Inspecione `src/components/ui/`, `src/components/` e `src/pages/` antes de criar novos arquivos.
- **Resolução de divergências:** Siga a hierarquia de autoridade de `document/DOCUMENTATION_STANDARD.md` (Seção 6):
  1. Código executável = estado efetivamente implementado (não substitui o comportamento desejado).
  2. `PRODUCT_SPEC.md` → `REQUIREMENTS.md` → `ARCHITECTURE.md` → `IMPLEMENTATION_PLAN.md` → `IMPLEMENTATION_STATUS.md` → `DEVELOPMENT_LOG.md`.
  Ao detectar divergência, investigue a causa, não escolha uma versão arbitrariamente e registre a resolução nos documentos afetados (ou peça confirmação humana se a intenção for ambígua).

---

## 6. Protocolo de Validação e Atualização Documental

### Antes de considerar qualquer tarefa concluída
1. Verifique todos os critérios de aceitação da `TASK-XXX` em `document/IMPLEMENTATION_PLAN.md`.
2. Execute `npm run lint`, `npm run build` e os testes automatizados aplicáveis (`TEST-XXX`).
3. Nunca marque uma tarefa, requisito ou teste como concluído sem execução real; caso alguma validação esteja bloqueada (ex.: ausência de ambiente/credenciais), registre a limitação explicitamente.

### Matriz obrigatória de atualização documental
| Acontecimento | Documentos a avaliar e atualizar |
| --- | --- |
| Nova ou alterada regra de negócio / escopo | `PRODUCT_SPEC.md`, `REQUIREMENTS.md`, `IMPLEMENTATION_PLAN.md`, `IMPLEMENTATION_STATUS.md` |
| Novo ou alterado requisito | `REQUIREMENTS.md`, `IMPLEMENTATION_PLAN.md`, `IMPLEMENTATION_STATUS.md` |
| Mudança de dependência, tecnologia ou estrutura de pastas | `ARCHITECTURE.md`, `IMPLEMENTATION_PLAN.md`, `IMPLEMENTATION_STATUS.md`, `DEVELOPMENT_LOG.md` |
| Conclusão ou avanço de tarefa / correção de bug | `IMPLEMENTATION_PLAN.md`, `IMPLEMENTATION_STATUS.md`, `DEVELOPMENT_LOG.md` |
| Interrupção parcial ou bloqueio | `IMPLEMENTATION_STATUS.md` (especialmente seção `HANDOFF`) |
| Mudança nas regras operacionais dos agentes | `AGENTS.md` |

---

## 7. Encerramento de Sessão e HANDOFF

Antes de encerrar qualquer sessão ou entrega:
1. Atualize `document/IMPLEMENTATION_STATUS.md`, especialmente a seção **`HANDOFF — Ponto de retomada`**, deixando explícito o ponto exato de continuação, arquivos alterados, resultados reais de validação e bloqueios.
2. Registre alterações e decisões relevantes em `document/DEVELOPMENT_LOG.md`.
3. Na resposta final ao usuário, informe objetivamente:
   - O que foi implementado.
   - O que foi validado (com resultados reais dos comandos).
   - O que ficou pendente ou bloqueado.
   - Quais documentos foram atualizados.
   - Qual é a próxima ação recomendada.
