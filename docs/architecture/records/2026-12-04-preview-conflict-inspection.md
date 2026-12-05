# Inspeção de resultado bloqueado por conflito de incorporação

Estado: implementação e verificações locais concluídas; atualização do servidor pendente.

## Problema observado

O trabalho Validar `103458f5-a78b-4bcf-b492-7de2d078f7f0` tem a revisão nova em sua branch, mas termina bloqueado como `CONFLITO_INCORPORACAO`. A tela da prévia só oferecia snapshots aguardando aprovação ou bloqueados por critério; portanto, o commit do trabalho não podia ser selecionado para inspeção. A prévia voltava à versão principal antiga.

## Correção

- O seletor geral inclui no máximo um resultado concluído: a aprovação subjetiva pendente mais recente ou, na ausência dela, o conflito de incorporação mais recente.
- A API aceita esse último caso apenas se todas as etapas estiverem concluídas e o estado de merge for `CONFLITO`.
- A cópia aberta carrega `sourceInspection=true`; a interface identifica que o resultado não foi incorporado.
- A rota de aprovação continua exigindo job em `AGUARDANDO_APROVACAO` e aprovação subjetiva pendente. O snapshot de inspeção não altera `main` nem o estado do job.

## Verificação

Backend typecheck e build, build web e teste Playwright `preview-selection-mobile.cjs` passaram em desktop e celular. O teste de aceitação em `apps/backend/test/acceptance/33-previa.spec.ts` cobre o conteúdo servido, a preservação de `main` e a aprovação que continua pendente; a execução contra PostgreSQL isolado e a atualização do servidor ainda estão pendentes.
