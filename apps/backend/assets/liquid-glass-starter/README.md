# Esqueleto Liquid Glass — fundação estática pronta

Este projeto React + Vite + TypeScript aplica a identidade visual escolhida em
login, shell, dashboard, lista e formulário usando componentes semânticos,
tokens e CSS/DOM estático. Não depende de site externo, CDN, motor óptico,
WebGL, WebGPU, Canvas, shader, filtro de backdrop ou loop de animação.

## Como usar

1. Copie os arquivos para a raiz do projeto e mantenha o perfil aprovado em
   `design-system/liquid-glass/approved-profile.json`.
2. Execute `npm install && npm run build` e depois `npm run dev`.
3. Substitua os dados de demonstração pelas telas, API e regras reais do
   produto. Preserve a navegação persistente e a composição de superfícies.

## Regras do contrato

- Toda tela, inclusive login, usa o mesmo sistema de `Surface`, `GlassControl`
  e `GlassInput`.
- As cores, densidade, raios, sombras, fontes e fundo vêm do perfil escolhido;
  não invente outra identidade por conta própria.
- Use superfícies translúcidas estáticas com bordas, gradientes e sombras.
  Ações comuns continuam em vidro; sólido fica reservado a destruição, estado
  crítico ou dados que precisam de estabilidade.
- Mantenha foco, teclado, toque, contraste, zoom, responsividade e operação
  sem animação.
- Não adicione WebGL, WebGPU, Canvas, shaders, filtros de backdrop,
  displacement maps ou animações contínuas ao Liquid Glass.

## O que já vem montado

- `src/App.tsx` — raiz, fundo estático, shell, navegação persistente e wrappers
  de superfície/controle.
- `src/screens/Login.tsx` — login usando o mesmo material.
- `src/screens/Workspace.tsx` — dashboard, lista e formulário com dados de
  demonstração para substituir pelos reais.
