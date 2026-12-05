# Barra compacta da prévia no celular

`record_id: nivoo.change.mobile-preview-toolbar-2026-12-05` · `status: completed`

## Problema

Na largura de celular, o overlay da prévia empilhava o estado do servidor, o seletor de versão, ações de atualização e tamanho, aviso de versão, navegação remota e instruções. Isso empurrava a aplicação para baixo e deixava controles do Nivoo competindo com o sistema que a pessoa queria conferir.

## Decisão

A prévia móvel mostra uma única barra com o título, **Opções** e **Voltar**. Seleção de versão, atualização, recarga, tamanho da tela, nova aba e desligamento ficam em um painel fechado com fundo opaco. A tela do projeto continua ocupando o restante da área e recebe os toques e a digitação. A ajuda repetida permanece oculta no celular; erros e credenciais de teste continuam visíveis.

## Arquivos e verificação

- `apps/web/src/pages/Projeto.tsx`: ações móveis reunidas em `details`, sem alterar os controles de desktop nem as chamadas do serviço de prévia.
- `apps/web/src/styles.css`: cabeçalho de uma linha e menu opaco sobreposto, preservando a área flexível da tela.
- `docs/architecture/modules/preview-workflow.md`: contrato da interface móvel.

TypeScript do web e build Vite passaram. `apps/web/e2e/preview-selection-mobile.cjs` passou em Chrome simulado em desktop (1360×850) e celular (393×852), incluindo seleção de versão, fechamento automático do menu, cabeçalho compacto e área de prévia em tela cheia. A confirmação final da tela publicada e do teclado real fica disponível no aparelho Android depois da atualização.
