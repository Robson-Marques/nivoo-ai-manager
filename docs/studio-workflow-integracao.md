# Studio Workflow no Nivoo — pacote 4.2.2
O pacote em `apps/backend/modelos-prontos/studio-workflow` é sincronizado com a tag `v4.2.2` do repositório oficial do Studio Workflow (`https://git.nivoo.dev.br/nivoo-dev/studio-workflow/-/tree/v4.2.2`, commit `1cb87954b2ec96c4d8a36ead11e604cfb0879537`). Não é Studio UX/Studio X nem um novo executor: é o método selecionável ao lado da base Software nativa.

A versão 4.2.2 adiciona o contrato de software instalável/atualizável/conferível, o Registro-Mestre da Memória Estrutural e o sistema de validação comportamental do agente. O Nivoo injeta essas referências no perfil e no planejamento; o seed repõe materiais ausentes e acrescenta a regra de validação às áreas Studio Workflow já instaladas, preservando edições anteriores.

O planejador aplica o alinhamento pré-gate e não injeta orientações executoras de Skills nessa fase. Na execução aprovada, o contexto e seleção de Skills já existentes continuam funcionando. Não criar novo executor, fila, revisão, CI ou etapa genérica de teste. Os critérios e comandos usam o mecanismo de conclusão já existente. A metodologia distingue validação mínima de slice e aceitação integrada, não prova automaticamente que um software atende a um contrato.

Projetos na base Geral ou Software nativa não são movidos automaticamente. Para usar o método em um projeto existente, selecione a base Software — Studio Workflow em seus ajustes. Não se modifica o projeto de teste, o renderer nem o design system neste trabalho.

Validação: verificar a instalação da base, contexto real de um projeto e um plano de software com Capability relevante, execução, evidência de integração e aceite. Testes adicionados; resultado no POCOU ainda precisa ser comprovado.
