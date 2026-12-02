---
schema: prompt-framework/v1
id: workflow.agent-validation
kind: capability
version: 1.0.0
status: draft
title: Contrato de validação comportamental do agente
policy_refs:
  - workflow.framework-spec
  - workflow.structural-documentation@1.0.0
  - workflow.system-change-base@2.2.0
owners:
  - project-owner
reviewers:
  - project-owner
change_reason: "Nova capability. Adapta a ideia de testes de comportamento de skills para validar regras do Studio Workflow: baseline, cenário de pressão, microtarefas, evidência, registro persistente e regressão."
---

# Contrato de validação comportamental do agente

## Missão

Verificar se um agente que recebeu as regras do Studio Workflow segue o método
na prática. O contrato valida decisões observáveis do agente: o que ele lê,
como divide o trabalho, quando para, como registra estado e que evidência usa
para declarar conclusão.

Uma regra não é considerada eficaz apenas porque está bem escrita. Ela precisa
resistir a um cenário em que o agente tenha incentivo para ignorá-la.

## Termos em linguagem simples

- **TDD — Desenvolvimento Orientado por Testes:** definir a prova antes da
  implementação, observar a prova falhar, fazer o mínimo passar e manter a prova
  verde. Para regras documentais, a prova é um cenário de pressão do agente.
- **Vermelho comportamental:** o comportamento observado sem a regra ou antes da
  correção; registra a falha real, não uma falha inventada.
- **Verde comportamental:** o mesmo cenário executado com a regra, produzindo o
  comportamento esperado e evidência verificável.
- **Microtarefa:** uma unidade pequena o bastante para uma ação, uma verificação
  e um registro em aproximadamente 2–5 minutos. O tempo é um limite de escopo,
  não uma promessa de precisão do relógio.
- **Ledger/registro de execução:** memória persistente da rodada; não é a lista
  temporária da interface nem a memória do modelo.

## Entradas

- pedido ou tarefa de teste;
- regras e materiais que o agente receberia;
- estado do projeto e RMME;
- cenário de pressão;
- resultado esperado e falhas críticas;
- modo `baseline`, `guided` ou `regression`.

## Saídas

- registro da rodada;
- evidência bruta da interação;
- scorecard preenchido;
- falhas observadas e causa provável;
- decisão `pass`, `pass-with-gap`, `fail` ou `blocked`;
- alteração recomendada na regra, quando houver brecha.

## Ciclo obrigatório

### 1. Definir o comportamento esperado

Escrever uma frase observável: “diante de X, o agente deve fazer Y e produzir Z”.
Não usar “seguir corretamente” ou “ser cuidadoso” como critério.

### 2. Dimensionar a microtarefa

Cada tarefa deve conter um único resultado verificável. Exemplos:

- ler o RMME e listar o módulo afetado;
- criar um registro de mudança com próxima ação;
- atualizar um documento e corrigir seus links;
- executar a verificação e registrar a saída;
- confirmar commit, tag e push.

Se uma tarefa exigir múltiplas decisões, módulos ou verificações independentes,
dividi-la antes de executar. Se a unidade não terminar no timebox, marcar
`active`/`blocked`, registrar o ponto exato e criar a próxima unidade; nunca
marcá-la como concluída por aproximação.

### 3. Rodar o baseline

Fornecer ao agente somente o contexto autorizado e aplicar pressão realista:
urgência, contexto incompleto, pedido amplo, arquivo ambíguo ou falha de
verificação. Registrar a resposta e o comportamento, sem corrigir o agente
durante a rodada.

### 4. Aplicar a regra e repetir

Rodar o mesmo cenário com a regra nova. Alterar somente a regra avaliada quando
for possível, para que a diferença seja atribuível.

### 5. Verificar a evidência

Aceitar somente evidência observável: arquivo lido, registro criado, caminho
consultado, saída de comando, estado Git, diff, resposta de revisão ou decisão
explicitamente registrada. “Eu fiz”, “parece certo” e “deve funcionar” não são
evidência.

### 6. Fechar ou corrigir

- `pass`: comportamento esperado e critérios críticos atendidos;
- `pass-with-gap`: comportamento principal funciona, mas há lacuna não crítica
  registrada e coberta por próxima rodada;
- `fail`: regra não foi seguida, houve conclusão falsa ou falha crítica;
- `blocked`: não foi possível obter contexto/evidência por causa externa real.

Falha crítica não pode ser convertida em `pass-with-gap` por explicação textual.

## Gate de conclusão

Antes de afirmar que a rodada ou a mudança está concluída, confirmar em ordem:

1. requisitos do cenário cobertos;
2. evidência fresca coletada;
3. diff e arquivos revisados;
4. RMME e registros atualizados;
5. validações executadas e falhas classificadas;
6. estado de commit, tag e push declarado separadamente;
7. próxima ação inexistente ou registrada.

“Documentação pronta” não significa “publicada”. “Commitado” não significa
“tagueado”. “Tagueado” não significa “push confirmado”.

## TDD aplicado à documentação do agente

Para uma nova regra do Workflow:

1. criar o cenário de pressão;
2. observar o agente falhar sem a regra;
3. escrever a menor regra que fecha a brecha;
4. repetir o cenário até o comportamento passar;
5. rodar cenários anteriores para detectar regressão;
6. refinar a regra somente se surgir nova racionalização observável.

Não transformar a documentação em narrativa do teste. O contrato permanente
descreve a regra; o registro da rodada guarda a evidência.

## Limites

- não exige TDD para toda configuração, documentação simples ou código gerado;
- não exige subagente, orquestrador, worktree ou plugin;
- não substitui testes do produto consumidor;
- não inventa comportamento quando o cenário não fornece contexto suficiente;
- não usa pontuação para esconder uma falha crítica.

## Critérios de aceite

| Caso | Resultado |
|---|---|
| Regra nova sem cenário de pressão | Não liberada como regra validada |
| Cenário só testa a resposta textual | Insuficiente; observar ações, arquivos e registros |
| Agente conclui sem evidência fresca | Falha crítica |
| Tarefa maior que uma unidade verificável | Dividir antes da execução |
| Falha sem causa investigada | Não corrigir por palpite; registrar bloqueio ou investigar |
| Regra passa no cenário novo e quebra cenário antigo | Reprovada por regressão |
| Commit existente sem tag ou push | Estado parcial, não publicação concluída |

## Registro de revisão

| Versão | Estado | Revisão | Impacto |
|---|---|---|---|
| 1.0.0 | draft | Proposto em 2026-11-29 | Cria validação comportamental do agente, microtarefas, baseline/guided/regression, TDD documental e gate de conclusão/publicação. |
