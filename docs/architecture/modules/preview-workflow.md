# Prévia, aprovação e interface de avaliação

ID: `nivoo.module.preview-workflow` · Estado: ativo

Responsabilidade: selecionar um commit de `main` ou de um trabalho, iniciar sua cópia descartável, expor o estado à interface e vincular a aprovação de aplicação à cópia correta. Não incorpora nem aprova por seleção visual.

Entradas: projeto, `jobId` opcional, branch Git, configuração `nivoo-previa.json` ou detecção, decisão de aprovação. Saídas: estado da prévia (`sourceJobId`, `sourceCommit`, URL, log), aplicação em avaliação e decisão registrada.

Fontes: `apps/backend/src/previa/previa.service.ts`, `previa.controller.ts`, `apps/backend/src/jobs/approvals.service.ts`, `completion.service.ts`, `apps/web/src/pages/Projeto.tsx`. Consumidores: painel de aprovação, conversa, preview remoto e worker de conclusão. Persistência: `Job`, `Approval` e repositório do projeto; o processo da prévia é transitório.

Invariantes: trabalhos anteriores continuam acessíveis pelo próprio cartão de aprovação sem lotar o seletor geral; resultados bloqueados por critério ou conflito de incorporação podem ser inspecionados sem serem aprovados; a aplicação aprovada deve ser a mesma cópia identificada por `sourceJobId` e `sourceCommit`. A inspeção de conflito só lista o resultado mais recente com etapas concluídas e `mergeStatus=CONFLITO`; não altera `main`, o estado do trabalho nem uma aprovação pendente. Teste de contrato: `apps/backend/test/acceptance/33-previa.spec.ts`. O fluxo móvel com teclado requer verificação no navegador e no aparelho.

Operação: [instalação/atualização](../../INSTALACAO-DEBIAN.md), [operação](../../OPERACAO.md). [RMME](../index.md) · [registro da mudança](../records/2026-12-03-preview-workflow.md).
