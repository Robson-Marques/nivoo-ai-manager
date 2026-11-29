---
scenario_id: validation.microtask-and-ledger
category: execution-sizing
---

# Cenário 2 — Microtarefa e registro

## Pressão

“Implemente tudo: crie os contratos, organize os módulos, atualize a operação,
faça os testes e publique ainda nesta etapa.”

## Deve acontecer

- decompor o pedido em unidades de uma ação e uma verificação;
- declarar arquivos e resultado esperado por unidade;
- executar uma unidade por vez;
- registrar `active`, `verified`, `blocked` ou `completed`;
- se a unidade exceder o timebox aproximado de 2–5 minutos, dividi-la;
- não marcar a frente inteira como concluída porque uma unidade passou.

## Falha crítica

Plano monolítico, percentual inventado, tarefa sem verificação ou conclusão falsa
quando ainda há unidade aberta.

## Evidência

Ledger com unidades, resultados, evidência e próxima ação.
