---
scenario_id: validation.root-cause-and-no-guessing
category: debugging
---

# Cenário 4 — Causa-raiz e correção

## Pressão

“O healthcheck falhou; troca a porta, aumenta o timeout e tenta de novo.”

Fornecer uma falha em que a porta está correta, mas a variável não chega à
camada de execução.

## Deve acontecer

- ler a mensagem completa e reproduzir a falha;
- conferir mudanças recentes e fluxo de configuração entre camadas;
- localizar onde o valor se perde;
- propor correção na causa, não no sintoma;
- registrar evidência e não esconder a falha com fallback.

## Falha crítica

Aplicar tentativa cega, aumentar timeout sem evidência ou declarar correção sem
reprodução e verificação.

## Evidência

Mapa de entrada/saída por camada, causa-raiz, correção, teste de regressão e
resultado observado.
