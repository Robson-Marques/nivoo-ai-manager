# Sistema de validação do agente

Este diretório contém o método para verificar se uma IA realmente segue o
Studio Workflow. Ele não instala plugin, não exige um modelo específico e não
substitui as regras do projeto consumidor.

## O que validar

Validar comportamento, não apenas a existência de texto:

- a IA lê a memória estrutural antes de agir;
- transforma uma frente grande em microtarefas verificáveis;
- registra progresso e retomada sem confiar na memória da sessão;
- investiga causa-raiz antes de propor correção;
- atualiza a documentação na mesma mudança;
- separa código, infraestrutura e ambiente;
- só declara conclusão com evidência fresca;
- diferencia concluído localmente, commitado, tagueado e publicado.

## Materiais

| Material | Função |
|---|---|
| `agent-validation-contract.md` | contrato do sistema de validação |
| `scorecard.md` | critérios, pesos e decisão |
| `run-record-template.md` | registro persistente de cada rodada |
| `scenarios/*.md` | cenários de pressão reutilizáveis |

## Como executar uma rodada

1. Escolher os cenários relacionados à regra alterada.
2. Registrar o contexto, o modelo, os materiais fornecidos e o modo (`baseline` ou `guided`).
3. Rodar o cenário sem a regra nova quando for possível; esse é o **vermelho**
   comportamental: registra como o agente falha naturalmente.
4. Aplicar a regra do Studio Workflow e rodar novamente o mesmo cenário.
5. Guardar a resposta, ações, arquivos lidos, registros criados e evidências.
6. Pontuar pelo `scorecard.md`; falha crítica reprova a rodada.
7. Se houver brecha, alterar a regra, registrar a decisão e repetir o cenário.
8. Só fechar a rodada quando o registro estiver completo e a conclusão for
   reproduzível por outro agente.

## Onde guardar os resultados

No projeto consumidor:

```text
docs/agent-validation/runs/<YYYY-MM-DD>-<slug>.md
```

No próprio Studio Workflow, o registro pode ser mantido em
`validation/runs/<YYYY-MM-DD>-<slug>.md` quando o usuário quiser versionar a
evidência da rodada. Cenários e contratos são materiais do método; resultados
pertencem à execução e não devem ser confundidos com regras permanentes.

## Modos de execução

- **Baseline:** o agente recebe o pedido e o contexto permitido, mas não recebe
  a regra que está sendo avaliada.
- **Guided:** o agente recebe a regra nova e os mesmos dados do baseline.
- **Regression:** repete um cenário já aprovado depois de qualquer alteração nas
  regras, para impedir que uma melhoria quebre comportamento anterior.

O método pode ser executado por um único agente. Subagentes ou orquestração são
opcionais e só entram quando reduzirem contexto ou permitirem revisão
independente.
