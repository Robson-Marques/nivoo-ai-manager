# Esqueleto Liquid Glass — fundação pronta

Este é um projeto React + Vite + TypeScript que **já renderiza Liquid Glass de
verdade** em todas as telas (login, shell, dashboard, lista e formulário),
usando o motor óptico original que o Nivoo entrega em
`design-system/liquid-glass/engine/`. Ele **compila e renderiza** como está —
não é um exemplo decorativo, é o ponto de partida do produto.

## Como usar (projeto novo de interface Liquid Glass)

1. Copie estes arquivos para a raiz do projeto e mantenha o motor em
   `design-system/liquid-glass/engine/` (os arquivos `engine/*` que o Nivoo
   forneceu). `src/App.tsx` importa o motor de
   `../design-system/liquid-glass/engine/nivoo`.
2. `npm install && npm run build` deve passar. `npm run dev` abre a prévia.
3. Construa as telas reais do produto **adicionando** conteúdo dentro de
   `NivooGlassSurface` (use o wrapper `Surface` de `src/App.tsx`), ligando os
   dados e a API reais. Não troque o layout de vidro por cartões chapados.

## Regras invioláveis

- **Toda tela** (inclusive **login/entrada**) usa `NivooGlassSurface` sobre o
  `NivooGlassBackdrop` — nunca um `<div>`/card com CSS comum no lugar do vidro.
- **Não reimplemente** o efeito óptico com CSS, nem substitua o motor. O vidro
  vem do motor; o CSS do app (`src/app.css`) só organiza conteúdo e estiliza
  controles nativos usando as variáveis do tema (`--lq-text`, `--lq-text-dim`,
  `--lq-accent`).
- Superfície **opaca só** em grade de dados densa ou confirmação destrutiva —
  nunca uma tela inteira chapada.
- Preserve React + React DOM como única dependência do núcleo de vidro. Se for
  usar os controles do registry (`design-system/liquid-glass/registry`), aí sim
  configure Tailwind v4 + Base UI conforme `components.md` — mas o visual de
  vidro já funciona sem isso.
- Acessibilidade e operação reais: foco, teclado, toque, contraste e os fluxos
  do produto continuam valendo.

## O que já vem montado

- `src/App.tsx` — `NivooGlassRoot` + `NivooGlassBackdrop`, shell com nav e
  sidebar de vidro, navegação persistente no topo, fundo ambiente em camadas,
  alternância de tema claro/escuro e o wrapper `Surface`.
- `src/screens/Login.tsx` — login em vidro.
- `src/screens/Workspace.tsx` — dashboard (métricas + tabela), lista e
  formulário, todos em superfícies de vidro, com dados de exemplo para você
  substituir pelos reais.

## Contrato de composição

- A navegação principal deve continuar alcançável durante o scroll. Em telas de
  seções ancoradas, use `position: sticky` ou um shell equivalente, `z-index`
  explícito e `scroll-margin-top` nos alvos; nunca deixe a pessoa presa numa
  seção sem voltar ao topo.
- O material não é uma cor única aplicada em tudo: use superfície neutra,
  vidro com tonalidade da marca e vidro de destaque conforme a função. Ações
  comuns, filtros, tabs e controles continuam translúcidos; cor sólida fica
  reservada a estados críticos ou destrutivos.
- O fundo precisa oferecer contraste e camadas para o motor óptico trabalhar.
  Uma cor lisa atrás de todos os painéis não demonstra Liquid Glass.
