# Registro-Mestre da Memória Estrutural — Nivoo

ID: `nivoo.system-memory` · Estado: ativo

## Sistema e limites

O Nivoo combina a interface React em `apps/web`, a API NestJS/Prisma e um worker separado em `apps/backend`. PostgreSQL guarda projetos, conversas, trabalhos, aprovações e fila. Cada projeto possui repositório e worktrees próprios. A [arquitetura](../ARQUITETURA.md) descreve os fluxos; o [Baseline](../architecture-baseline.md) permanece parcial. O [Blueprint Motion](modules/motion.md) cobre somente Motion; não presume maturidade equivalente dos demais módulos.

## Mapa para a frente de planejamento, execução e prévia

| Módulo | Fonte autoritativa e responsabilidade | Consumidores diretos |
|---|---|---|
| Planejador | `apps/backend/src/worker/planner/contract.ts`: protocolo e instruções de reparo; `apps/backend/src/worker/planner/context.ts`: contexto permitido; `apps/backend/src/worker/planner.service.ts`: validação e reparo de plano; `apps/backend/src/projects/project-profile.service.ts`: perfil visual estruturado injetado | planejamento e reparos no `PlannerService`, testes unitários |
| Conhecimento do Studio | `apps/backend/src/knowledge/studio-glossary.ts`: conceitos, sinônimos e dependências; `studio-retrieval.ts`: seleção de trechos com origem e hash | prompts do planejador e executor, testes de recuperação |
| [Esforço do modelo](modules/model-effort.md) | `apps/backend/src/providers/model-catalog.service.ts`: níveis que o CLI anuncia; `model-effort.ts`: validação e seleção por conexão/modelo; `projects.service.ts`: persistência validada | seletor de modelo em `apps/web/src/Pecas.tsx`, planejador, executor e revisão Goldfish |
| [Time tracking](modules/time-tracking.md) | `apps/backend/src/worker/step-executor.service.ts`: acumula duração de tentativas em `Job.activeSeconds`; `apps/backend/src/jobs/jobs.service.ts`: relatório `tempoAtivoSeg`; `apps/web/src/pages/Projeto.tsx`: exibe duração acumulada | UI de andamento/entrega e consumidores da API de relatório |
| Execução e leitura | `apps/backend/src/worker/step-executor.service.ts`: ciclo da tentativa; `apps/backend/src/worker/executor/context.ts`: prompt; `apps/backend/src/worker/executor/source-reading.ts`: consistência do recibo declarado; `apps/backend/src/providers/agent-file-tools.ts`: leitura paginada em conectores que usam ferramentas de arquivo | provedores, verificador, finalização e testes de execução |
| Prévia | `apps/backend/src/previa/previa.service.ts`: versão Git, cópia e servidor; `previa.controller.ts`: API; `apps/backend/src/jobs/approvals.service.ts`: decisão manual; `completion.service.ts`: incorporação | `apps/web/src/pages/Projeto.tsx`, `PreviaRemota.tsx`, testes de aceitação da prévia |
| Interface | `apps/web/src/pages/Projeto.tsx`: conversa, aprovação e seletor da prévia; `apps/web/src/Layout.tsx`: shell e foco; `apps/web/src/main.tsx`: altura do viewport; `apps/web/src/styles.css`: responsividade e material | usuário em computador/celular, testes de interface |
| Perfil visual e ícones | `apps/backend/src/projects/visual-style-catalog.ts`, `visual-typography-catalog.ts` e `visual-discovery.ts`: escolhas novas; `apps/web/src/Icones.tsx`: ícones do Manager; `apps/backend/assets/liquid-glass-starter/src/IconeAnimado.tsx`: ícones em projetos novos; `docs/third-party/animate-ui/README.md`: adoção | planejador, seletor visual, Manager e starter de novos produtos |

O [registro do módulo de prévia](modules/preview-workflow.md) detalha entradas, saída e limites dessa frente. Os materiais do método estão em `apps/backend/modelos-prontos/studio-workflow/`; a [adaptação](../../apps/backend/modelos-prontos/studio-workflow/ADAPTACAO-NIVOO.md) explica seu uso pelo Nivoo.

## Contratos e operação

- Os resultados em avaliação usam commit do worktree do trabalho; a versão aprovada usa `main`. A aprovação de aplicação verifica que a prévia aberta corresponde ao trabalho.
- A conferência do backend e a decisão visual do responsável são etapas distintas. Um recibo declarado pela IA não prova compreensão de código.
- Instalação, atualização e saúde: [instalação Debian](../INSTALACAO-DEBIAN.md) e [operação](../OPERACAO.md). A existência de commit não comprova atualização no servidor.
- Testes relevantes: `apps/backend/test/acceptance/33-previa.spec.ts`, `apps/backend/test/unit/source-reading.spec.ts` e `apps/web/e2e/chat-smoke.cjs`.

## Registros e lacunas

- [Correção da prévia e do protocolo de leitura](records/2026-12-03-preview-workflow.md): registro desta mudança.
- [Recuperação de conhecimento e lacunas do Studio](records/2026-12-04-studio-knowledge.md): escopo, método, evidência e pendências da integração.
- [Seleção visual como fonte e reparo de planos](records/2026-12-05-planner-visual-source.md): uso do perfil estruturado sem print redundante e instruções específicas para corrigir `verifyCommand` ausente.
- [Esforço por modelo e time tracking](records/2026-12-04-model-effort-time-tracking.md): seleção dinâmica de esforço Codex e duração ativa de trabalhos.
- [React 19 e ícones Animate UI](records/2026-12-04-react-animate-ui.md): versões, regra do planejador, catálogos e starter.
- A validação de teclado em aparelho real e a aceitação visual no servidor dependem da atualização operacional e de conferência no dispositivo. Typecheck e teste unitário não substituem essa prova.
