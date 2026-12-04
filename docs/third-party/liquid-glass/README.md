# Liqui Design — integração original
Fonte: https://github.com/leefanv/liqui-design/tree/27fea1b66069fcb8dcce133486c6fe5f49744db9
Versão do núcleo: 0.8.0. Licença MIT, Copyright (c) 2026 Fan Li.
O repositório atual entrega o adaptador em `apps/backend/src/projects/liquid-glass-template.ts` e a dependência `@liqui-design/glass` no starter. Não há fonte rastreada do núcleo em `apps/web/src/vendor/liqui`; o pacote deve ser instalado e sua versão conferida no projeto destino.
O manifesto de 38 famílias em `apps/backend/src/projects/liquid-glass-components.ts` registra nomes e dependências, mas não inclui os arquivos de cada componente do registry. A aplicação precisa integrar os componentes compatíveis e comprovar seus callsites; o manifesto sozinho não os implementa.
O Prism usa prismGlassTheme oficial, Frosted usa defaultGlassTheme, Crystal e Dark adaptam parâmetros do mesmo núcleo. Os IDs persistidos são preservados. A prévia utiliza LiquiBackdrop e LiquiGlass do código original. Chromium permite refração do backdrop; Safari/Firefox usam copy quando há fundo conhecido ou frost/clear, conforme detecção do núcleo.
Não copiamos fotografias do site, prompts da galeria, nem tecnologia proprietária Apple. O fundo da prévia é uma composição geométrica diagnóstica, não uma imitação de refração.
As sessões recebem o adaptador e o manifesto, não os binários do núcleo nem os arquivos completos do registry. Verifique instalação, versão, licença, compatibilidade, contraste, desempenho e renderização no produto antes da entrega. A integração dos componentes depende da pilha e das dependências reais.

## Direção de uso no Studio Workflow

As referências públicas de `liquidglassdesign.com/prompts` orientam princípios
observáveis — superfícies foscas, realces especulares, camadas, profundidade e
controles que também têm material de vidro — e não são copiadas como código ou
ativos. O Workflow deve aplicar uma matriz de materiais: ações comuns e
navegação permanecem em vidro; a ação primária usa vidro tonalizado/elevado; o
preenchimento sólido fica para destruição, estados críticos ou dados densos.
Toda tela longa mantém a navegação alcançável durante o scroll e todo fundo
oferece camadas/contraste suficientes para o motor óptico ser percebido.
