# Esforço por modelo e time tracking

ID: `change.2026-12-04.model-effort-time-tracking` · Estado: completed

## Pedido e escopo

Disponibilizar o nível de raciocínio que o catálogo Codex anuncia e fechar a
visibilidade do tempo ativo dos trabalhos. Revisar a integração do Studio
Workflow existente (glossário, recuperação e protocolo de leitura) sem criar um
RAG paralelo nem duplicar a regra de leitura já aplicada pelo planejador.

## Mudanças

- Persistir preferência por conexão/modelo, validar no catálogo oficial e
  encaminhar ao Codex no planejamento, execução e Goldfish.
- Mostrar o tempo ativo acumulado nos cartões de trabalho e documentar a métrica
  da conversa e do job na API e na arquitetura.
- Preservar no planejador o protocolo: busca é navegação, fontes relevantes são
  lidas integralmente e truncamento não equivale a compreensão.
- O glossário/RAG do Studio já está integrado em
  `apps/backend/src/knowledge/`; a cobertura e as limitações estão no registro
  `2026-12-04-studio-knowledge.md` e nos testes de recuperação.

## Evidência

Fontes, consumidores e contratos constam nos registros
[`model-effort.md`](../modules/model-effort.md) e
[`time-tracking.md`](../modules/time-tracking.md).

- `prisma generate` — passou.
- Backend TypeScript (`tsconfig.json --noEmit` e `tsconfig.build.json`) — passou.
- Web TypeScript (`tsconfig.json --noEmit`) e `vite build` — passaram.
- Testes direcionados de esforço, Goldfish, integração Studio Workflow e RAG —
  4 suítes / 17 testes passaram.
- `git diff --check` — passou antes da revisão final.

A aplicação servida ainda precisa receber este commit pelo processo operacional
do Nivoo.
