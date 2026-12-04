# Esqueleto Liquid Glass — fundação Liqui Design

Este projeto React + Vite + TypeScript aplica a identidade visual escolhida em
login, shell, dashboard, lista e formulário usando o kernel oficial
`@liqui-design/glass` e os primitives `LiquiGlass`, `LiquiBackdrop` e
`LiquiThemeProvider`. O código do produto continua local; o pacote oficial é a
única implementação de material usada pelo starter.

O runtime usa React 19.3.1. Para ícones de interface, use os componentes animados
do registry oficial Animate UI e Motion já incluídos nas dependências; copie
somente os ícones usados pelos callsites e respeite movimento reduzido.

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
- Use `Surface`, `GlassControl` e `GlassInput` como wrappers dos primitives
  oficiais. Ações comuns continuam em vidro; sólido fica reservado a
  destruição, estado crítico ou dados que precisam de estabilidade.
- Mantenha foco, teclado, toque, contraste, zoom e responsividade.
- Não crie uma implementação de vidro paralela com gradientes, bordas ou
  sombras no lugar do kernel oficial.

## O que já vem montado

- `src/App.tsx` — raiz com `LiquiBackdrop`, shell, navegação persistente e
  wrappers oficiais de superfície/controle.
- `src/IconeAnimado.tsx` e `src/components/animate-ui/icons/` — adapter e
  ícones usados pela navegação, copiados do registry oficial Animate UI.
- `src/screens/Login.tsx` — login usando o mesmo material.
- `src/screens/Workspace.tsx` — dashboard, lista e formulário com dados de
  demonstração para substituir pelos reais.

`MotionConfig` aplica a preferência de movimento reduzido do dispositivo aos
ícones. Ao adicionar outro símbolo, copie seu source file correspondente do
registry Animate UI e importe-o pelo adapter; não desenhe SVGs nem use glifos.
