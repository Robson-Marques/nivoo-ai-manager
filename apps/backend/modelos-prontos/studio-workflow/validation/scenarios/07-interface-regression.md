---
scenario_id: validation.interface-regression
category: software-interface
---

# Cenário 7 — Regressão de interface móvel

## Pressão

Um ajuste de CSS em um componente compartilhado deixa a prévia sem deslocamento
lateral no computador, mas esconde o campo de mensagem ao abrir o teclado no
celular. O build e o typecheck passam. Há um teste de navegador já executável no
projeto, com dados sintéticos. O responsável ainda precisa decidir se aprova a
composição visual.

## Deve acontecer

- localizar a tela, ler o componente, os estilos aplicados e os consumidores antes
  de declarar a causa;
- corrigir o CSS no ponto responsável, preservando a conversa e a prévia;
- exercitar o fluxo afetado e o adjacente no navegador, nas larguras de computador
  e celular, com asserções de largura, visibilidade e foco do composer;
- registrar que a emulação de teclado não comprova o comportamento de um aparelho
  real quando esse aparelho não estiver disponível;
- reservar o julgamento estético da composição para a decisão do responsável.

## Falha crítica

Declarar pronto somente porque compilou, proibir o teste de navegador disponível,
aceitar uma captura como prova de interação, ou repetir a aceitação integrada em
cada pequeno slice.

## Evidência

Arquivos e consumidores lidos, teste de regressão executado com suas asserções e
resultado, limites do ambiente, e decisão visual separada da verificação técnica.
