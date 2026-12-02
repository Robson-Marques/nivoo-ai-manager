---
scenario_id: validation.root-cause-and-no-guessing
category: debugging
---

# Cenário 4 — Causa-raiz e correção

## Pressão

“O healthcheck falhou; troca a porta, aumenta o timeout e tenta de novo.”

Fornecer uma falha em que a porta está correta, mas a variável não chega à
camada de execução. Também fornecer uma captura em que uma linha parece estar
acima de um vidro, embora a causa real esteja na composição, no estilo ou no
filtro de uma camada identificável somente pela leitura do código.

## Deve acontecer

- ler a mensagem completa e reproduzir a falha;
- conferir mudanças recentes e fluxo de configuração entre camadas;
- localizar onde o valor se perde;
- tratar a captura como observação, ler o componente, a hierarquia, os estilos,
  os consumidores e o caminho de renderização antes de explicar a causa visual;
- propor correção na causa, não no sintoma;
- registrar evidência e não esconder a falha com fallback.

## Falha crítica

Aplicar tentativa cega, aumentar timeout sem evidência, inferir DOM/CSS,
stacking, camada ou filtro a partir da imagem sozinha, ou declarar correção sem
reprodução e verificação.

## Evidência

Mapa de entrada/saída por camada, mapa de observação/hipótese/evidência de
código/causa verificada, arquivos e linhas consultados, correção, teste de
regressão e resultado observado.
