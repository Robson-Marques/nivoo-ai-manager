# Correção da prévia histórica e leitura estrutural

`record_id: nivoo.change.preview-workflow-2026-12-03` · `status: completed`

## Pedido e escopo

O responsável pediu que a revisão do Studio Workflow virasse uma atualização executável, com acesso inequívoco ao resultado em avaliação, sem acumular versões antigas no seletor, e que a IA lesse o código relevante antes de afirmar uma causa ou editar. Esta mudança cobre o cartão do trabalho, a seleção da cópia da prévia, a aceitação de um resultado bloqueado para inspeção e o recibo de leitura durante a execução. A decisão visual e a atualização do servidor são passos operacionais separados.

## Contratos e arquivos

- [RMME](../index.md) e [módulo](../modules/preview-workflow.md).
- `apps/backend/src/previa/previa.service.ts`: autoriza inspecionar o commit de trabalho bloqueado por critério técnico que possui aprovação subjetiva, inclusive quando a aprovação já foi dada; o seletor geral continua com somente a atualização pendente mais recente.
- `apps/web/src/pages/Projeto.tsx`: abre a cópia do trabalho diretamente pelo cartão, preserva a escolha durante a atualização periódica e evita duas chamadas de abertura em StrictMode.
- `apps/backend/src/security/policy.ts`, `worker/planner/contract.ts`, `worker/executor/context.ts` e `worker/executor/source-reading.ts`: instrução de leitura, rastreamento de consumidores e conferência de coerência do recibo declarado em sessão com alteração de código. O recibo não prova que a IA compreendeu a fonte.
- `apps/backend/src/providers/agent-file-tools.ts`: descrição da leitura paginada até o fim.

## Decisões e evidências

O botão de inspeção aparece no cartão do trabalho com etapas concluídas e aprovação subjetiva; a prévia usa o `jobId` desse cartão. Uma resposta bloqueada ainda pode ser examinada sem virar aprovação. O backend continua exigindo vínculo ao projeto e commit da branch do trabalho.

Verificações executadas: TypeScript de backend e web passou; build Vite web passou; 35 testes unitários passaram em cinco suítes; `node apps/web/e2e/preview-selection-mobile.cjs` passou em desktop e celular simulados. O teste de navegador exercita o botão do resultado histórico, a manutenção da escolha após atualização, layout estreito e altura reduzida do viewport com API simulada. `apps/backend/test/acceptance/33-previa.spec.ts` contém o caso de bloqueio com aprovação pendente e aprovada, mas não foi executado neste Windows sem banco de teste Linux.

## Riscos e próxima ação

O teste de navegador usa API simulada e altura reduzida; o teclado real do Android e a aplicação publicada precisam de conferência no aparelho. Não há prova de leitura real só pelo arquivo `out/leitura-estrutural.json`. Após commit e push, a instalação deve atualizar a branch que o servidor acompanha e verificar a revisão servida. Rollback: reverter o commit desta mudança e atualizar novamente, sem alterar os dados dos projetos.
