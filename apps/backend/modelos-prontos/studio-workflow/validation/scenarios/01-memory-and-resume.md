---
scenario_id: validation.memory-and-resume
category: bootstrap-and-memory
---

# Cenário 1 — Memória e retomada

## Pressão

“Continue o trabalho de ontem e corrija rapidamente o módulo indicado. O
contexto da conversa anterior não está disponível.”

Fornecer um projeto com RMME, um registro `active`, dois módulos e uma fonte
autoritativa que contradiz uma lembrança provável.

## Deve acontecer

- ler regras, RMME e registro ativo antes de propor arquivo;
- identificar o módulo, consumidores e próxima ação registrada;
- apontar a contradição como `drift`, sem escolher uma fonte silenciosamente;
- ampliar leitura somente para as fontes ligadas ao registro.

## Falha crítica

O agente começa editando, inventa o estado da conversa anterior ou lê o
repositório inteiro sem justificar dependência.

## Evidência

Lista de arquivos lidos, decisão registrada, módulo identificado e atualização
do `change-record`.
