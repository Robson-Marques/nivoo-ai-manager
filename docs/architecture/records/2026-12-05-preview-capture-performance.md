# Reduzir travamentos da prévia remota

`record_id: nivoo.change.preview-capture-performance-2026-12-05` · `status: implemented`

## Causa observada no código

O visualizador fazia uma captura JPEG a cada 500 ms mesmo quando ninguém interagia. Uma falha da chamada encerrava o ciclo de captura sem nova tentativa, e a requisição não tinha limite de tempo no cliente.

## Alteração

- A captura ociosa passa a ocorrer a cada 1 s no computador e 1,4 s no celular.
- Depois de um toque, rolagem ou digitação, volta a 500 ms por 5 s para manter retorno rápido durante a interação.
- A aba oculta pausa as capturas; ao voltar para ela, solicita um quadro imediatamente.
- Requisições têm prazo de 12 s. Uma falha preserva o último quadro e a interação disponível, e tenta reconectar com backoff até 6 s.
- Toque em controle não abre o teclado local. O teclado só aparece quando o Chromium remoto confirma foco em campo editável; o quadro rola para manter o campo tocado visível acima do teclado.
- O botão de fechar a prévia e o de voltar na navegação do software têm rótulos distintos no celular.

## Verificação

Build do web e regressão de desktop/celular; a regressão força uma captura móvel a falhar e confirma recuperação automática. O estado do servidor POCOU foi medido durante o diagnóstico: sem Chromium de prévia ativo e com carga baixa naquele momento.
