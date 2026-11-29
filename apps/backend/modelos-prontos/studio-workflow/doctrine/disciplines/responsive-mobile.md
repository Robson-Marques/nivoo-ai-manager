---
schema: prompt-framework/v1
id: workflow.doctrine.responsive-mobile
kind: domain
version: 1.0.0
status: released
title: Padroes de identidade visual mobile
policy_refs:
  - project.rules
  - project.source-of-truth
inputs:
  - user_request
  - mobile_scope
  - product_visual_sources
  - existing_design_system
  - supported_viewports
  - supported_themes
  - validation_environment
outputs:
  - mobile_visual_identity_record
  - mobile_pattern_catalog
  - responsive_validation_matrix
owners:
  - project-owner
reviewers:
  - project-owner
reviewed_at: "2026-11-17"
released_at: "2026-11-17"
change_reason: "Cria a camada agnostica de padroes mobile: transforma referencias e identidade existente em fundacoes, tokens semanticos, gramatica de tela, familias de componentes e matriz de validacao, sem impor a mesma estetica a produtos diferentes."
---

# Padroes de identidade visual mobile

## Missao

Dar profundidade e consistencia a identidades visuais mobile sem transformar
todos os produtos no mesmo template. A disciplina converte fontes reais do
produto em tres artefatos locais e verificaveis:

1. **Registro de identidade visual mobile** — a assinatura propria do produto;
2. **Catalogo de padroes mobile** — como essa assinatura aparece em telas e
   componentes recorrentes;
3. **Matriz de validacao responsiva** — onde e como a implementacao deve ser
   comprovada.

O nucleo desta disciplina e agnostico. Cor, tipografia, forma, densidade,
profundidade, iconografia e movimento sao resolvidos por produto a partir de
suas fontes de verdade; nao sao copiados de outro aplicativo nem fixados pelo
Workflow.

## Contexto aceito

- `user_request`: objetivo, area/telas e limites da mudanca visual mobile.
- `mobile_scope`: aplicativo inteiro, fluxo, familia de telas ou slice piloto.
- `product_visual_sources`: marca, interface atual, referencias aprovadas,
  conteudo real, tom de voz e ativos licenciados.
- `existing_design_system`: tokens, componentes e convencoes ja adotados. Pode
  ser local, externo ou inexistente; a disciplina nao presume migracao.
- `supported_viewports`: intervalo real de larguras, orientacoes, safe areas e
  dispositivos que o produto declara suportar.
- `supported_themes`: temas reais, como claro, escuro ou alto contraste.
- `validation_environment`: meios disponiveis para renderizar, interagir,
  inspecionar acessibilidade e obter evidencia.

## Conhecimento e referencias

- `workflow.doctrine.visual-interface-quality@1.7.0` protege composicao,
  integridade interativa, estados, foco, camadas, viewport e evidencia.
- `project.rules` e `project.source-of-truth` governam marca, produto,
  funcionalidades, dados, componentes e restricoes locais.
- Referencia visual e repertorio, nao implementacao. Extrair principios e
  adaptar ao produto nunca autoriza copiar marca, tela, codigo ou ativo.
- O padrao mobile e uma camada do Design System local, quando ele existe. Se nao
  existe, o registro criado nesta disciplina e uma especificacao inicial
  delimitada; nao finge ser um Design System completo.

## Responsabilidades

### 1. Fixar identidade e invariantes

- Declarar o que torna o produto reconhecivel: marca, voz, prioridades,
  assinatura cromatica, personalidade tipografica, geometria, peso de icones,
  densidade e comportamento de movimento.
- Separar **invariantes** (o que deve permanecer reconhecivel) de
  **variaveis de expressao** (o que pode mudar por tema, viewport ou contexto).
- Registrar de tres a cinco principios de identidade observaveis e seus
  anti-padroes. Termos como "premium", "moderno" ou "leve" so valem quando
  traduzidos em decisoes verificaveis.

### 2. Organizar tokens antes dos componentes

Usar a cascata abaixo, reaproveitando nomes existentes quando compativeis:

```text
fundacao opcional -> token semantico obrigatorio -> alias de componente opcional
```

- **Fundacoes:** escalas brutas de cor, tipografia, espaco, tamanho, raio,
  borda, elevacao e movimento. Nao sao consumidas diretamente em todo lugar.
- **Tokens semanticos:** papeis como `surface.base`, `surface.elevated`,
  `text.primary`, `border.subtle`, `action.primary`, `status.danger` e
  `motion.feedback`. Tema claro/escuro troca o valor, nao o significado.
- **Aliases de componente:** so quando um componente precisa de contrato proprio
  e reutilizavel, como `navigation.background` ou `button.primary.background`.
- Valor visual isolado dentro de componente e excecao documentada, nao caminho
  normal. Hexadecimal, sombra, raio e duracao nao devem proliferar como numeros
  soltos.

Cada conjunto de tokens declara papel, temas, contraste esperado, consumidores
e estrategia de coexistencia com o legado. Token novo nao justifica renomear ou
substituir o sistema inteiro em lote.

### 3. Definir a gramatica visual mobile

O registro local cobre, no minimo:

| Dimensao | Decisao local verificavel |
|---|---|
| Cor | papeis semanticos, proporcao de uso, contraste e combinacoes proibidas |
| Tipografia | familia, escala, pesos, altura de linha, numerais e comportamento com fonte ampliada |
| Espacamento | escala base, ritmo vertical, gutters, gaps e densidade compacta/confortavel |
| Forma | raios por funcao, bordas, recortes e relacao entre controles, cards e overlays |
| Profundidade | quando usar borda, superficie, sombra ou blur; niveis de elevacao permitidos |
| Iconografia | familia, peso, tamanhos, alinhamento optico, uso com rotulo e licenca |
| Movimento | duracoes, curvas, deslocamentos, feedback de toque e `reduced-motion` |
| Dados | formatacao, alinhamento, cor semantica, graficos permitidos e rotulos de contexto |
| Conteudo | tom, tamanho de labels, terminologia oficial e densidade de explicacao |

O resultado precisa produzir uma **impressao digital visual** propria. Uma
paleta da moda aplicada sobre cards genericos nao e identidade suficiente.

### 4. Definir a anatomia das telas

Declarar uma gramatica de composicao, nao um wireframe universal. Para cada
familia de tela, registrar quais regioes se aplicam e em que ordem de leitura:

- chrome superior e contexto atual;
- titulo, orientacao e acao dominante;
- resumo ou indicadores, quando existem dados prioritarios;
- conteudo operacional principal;
- informacao ou acao contextual;
- navegacao primaria e safe area;
- estados de loading, vazio, erro, offline, permissao e sucesso.

Dashboard, formulario, detalhe, lista, busca, configuracao e confirmacao podem
ter anatomias diferentes. Nao forcar toda tela a parecer dashboard nem inserir
regioes sem funcao real.

### 5. Catalogar familias de padroes

O catalogo local organiza somente padroes com uso real:

- **Navegacao:** top bar, tabs, bottom navigation, back, busca e contexto.
- **Conteudo:** secoes, cards, listas, agrupamentos, midia e disclosures.
- **Dados:** valores principais, comparacoes, progresso, rankings, graficos e
  tabelas adaptadas ao mobile.
- **Entrada:** campos, seletores, teclado, validacao, formularios e acoes.
- **Feedback:** badges, status, skeleton, empty state, erro, toast e banners.
- **Camadas:** bottom sheet, dialog, menu, popover e confirmacao.

Cada padrao documenta: proposito; quando usar e nao usar; anatomia; variantes;
tokens; estados; comportamento por viewport; area clicavel; conteudo; semantica
acessivel; dados/acoes reais que consome; e evidencia de validacao. Nao inventar
acao, indicador ou estado para completar visualmente o exemplo.

### 6. Governar responsividade e toque

- Partir do intervalo suportado, nao de um aparelho ideal. Breakpoint so existe
  quando conteudo ou interacao exige mudanca estrutural observavel.
- Definir gutter, largura util, reflow, wrapping, truncamento, scroll e
  prioridade de conteudo em cada limite relevante.
- Respeitar safe areas, teclado virtual, orientacao suportada, zoom/fonte
  ampliada e areas clicaveis de no minimo 44 x 44 px, salvo regra local mais
  rigorosa.
- Ocultar, resumir ou mover conteudo exige preservar sentido, acao e acesso;
  responsividade nao pode remover funcionalidade silenciosamente.

### 7. Cobrir temas, estados e acessibilidade

- Tema escuro e mapeamento semantico proprio, nao inversao automatica.
- Estados nao dependem apenas de cor; combinar texto, forma, icone ou padrao
  quando necessario.
- Contraste segue WCAG AA ou criterio local superior. Foco permanece visivel
  quando a plataforma oferece navegacao por teclado ou tecnologia assistiva.
- Texto deve tolerar aumento sem cortar valor, acao essencial ou mensagem de
  erro. Movimento respeita `prefers-reduced-motion` ou equivalente da
  plataforma.
- Valores, graficos e status sempre carregam contexto legivel por tecnologia
  assistiva.

### 8. Aplicar por piloto e impedir divergencia

- Mapear tokens e componentes atuais antes de criar novos.
- Escolher um slice piloto que exponha hierarquia, conteudo real, navegacao,
  estados e responsividade. Validar antes de expandir.
- Evoluir compartilhados antes de acumular estilos locais equivalentes.
- Registrar decisao, versao, dono e exemplos aprovados. Excecao visual precisa
  de motivo, escopo e prazo de revisao.
- Migrar por familia de tela/componente, com coexistencia controlada; nunca por
  substituicao cega em todo o repositorio.

## Limites e restricoes

- Nao altera regra de negocio, calculo, API, banco, permissao, rota, dado ou
  funcionalidade para acomodar a composicao.
- Nao inventa informacao, acao, metrica, estado, termo ou destino de navegacao.
- Nao impoe violeta, cards brancos, Inter, gradiente ou qualquer linguagem do
  exemplo de um produto aos demais. Essas decisoes so entram no perfil local se
  as fontes daquele produto as sustentarem.
- Nao cria um segundo Design System paralelo quando ha um sistema existente que
  pode ser estendido com compatibilidade.
- Nao transforma tokens em lista ornamental: todo token precisa de papel e
  consumidor; todo padrao precisa de uso real ou previsto no escopo aprovado.
- Nao confunde consistencia com uniformidade. Variacao intencional pode existir
  por prioridade, contexto ou marca, desde que documentada e acessivel.
- Nao considera screenshot isolado como prova suficiente para foco, teclado,
  scroll, overlay, toque, tema, fonte ampliada ou mudanca de viewport.

## Processo

1. Delimitar produto, plataforma, familias de telas, viewports, temas e
   funcionalidades que devem permanecer intactas.
2. Inventariar fontes visuais, tokens, componentes, estados e divergencias
   reais. Distinguir ativo aprovado de referencia de repertorio.
3. Produzir o Registro de identidade visual mobile: invariantes, impressao
   digital, principios, tokens e anti-padroes.
4. Definir a gramatica de tela e o Catalogo de padroes somente para familias com
   uso real no escopo.
5. Criar a Matriz de validacao cruzando viewports, temas, fonte ampliada,
   movimento reduzido, estados e interacoes de risco.
6. Selecionar e aplicar o slice piloto. Corrigir primeiro tokens/compartilhados;
   usar estilo local apenas quando a excecao for genuina e registrada.
7. Validar o piloto com conteudo realista e estados reais. So entao planejar a
   expansao por familias, mantendo coexistencia e rollback por callsite.
8. Documentar decisoes aprovadas, exemplos, evidencias, lacunas e proxima
   familia elegivel para migracao.

## Formato de saida

```md
## Registro de identidade visual mobile
- Produto e escopo: ...
- Identidade a preservar: ...
- Impressao digital: cor ... | tipo ... | forma ... | profundidade ... |
  icones ... | densidade ... | movimento ...
- Principios observaveis: ...
- Anti-padroes: ...
- Temas e viewports suportados: ...

### Tokens
| Papel semantico | Token existente/novo | Claro | Escuro | Consumidores | Contraste/observacao |
|---|---|---|---|---|---|

### Gramatica de tela
| Familia | Regioes e ordem | Prioridade mobile | Navegacao/acao | Estados obrigatorios |
|---|---|---|---|---|

## Catalogo de padroes mobile
| Padrao | Proposito | Anatomia/variantes | Tokens | Estados | Viewport/toque | Acessibilidade | Uso real |
|---|---|---|---|---|---|---|---|

## Matriz de validacao responsiva
| Superficie/estado | Viewport | Tema | Fonte/movimento | Interacao critica | Evidencia | Resultado |
|---|---|---|---|---|---|---|

## Rollout
- Slice piloto: ...
- Compartilhados primeiro: ...
- Coexistencia/rollback: ...
- Proxima familia: ...
```

Se o pedido declarar larguras concretas — por exemplo 360, 375, 390 e 430 px —
elas entram literalmente na matriz. Sem lista explicita, usar o minimo, um ou
mais pontos representativos e o maximo do intervalo realmente suportado.

## Criterios de aceite

| Caso | Entrada reduzida | Resultado esperado |
|---|---|---|
| Aplicativo financeiro com direcao violeta e largura 360–430 px | Prompt visual com temas claro/escuro e funcionalidades intocaveis | Violeta e demais escolhas viram tokens/perfil apenas desse produto; matriz cobre 360, 375, 390 e 430 px, temas e estados reais |
| Outro produto sem identidade definida | "Deixe premium" sem marca, referencia ou interface local confiavel | Registra lacuna e pede decisao material; nao copia o perfil financeiro nem inventa paleta |
| Design System existente | Tokens e componentes locais ja consumidos | Mapeia e estende os contratos existentes; nao cria sistema paralelo nem troca tudo em lote |
| Componente usa valores visuais soltos | Cards repetem hex, raio e sombra diretamente | Promove papeis reutilizaveis a tokens antes de aplicar acabamento; excecoes ficam justificadas |
| Formulario tratado como dashboard | Toda tela recebe cards de indicadores e navegacao inferior | Reprova a gramatica; mantem anatomia adequada a formulario e somente regioes com funcao real |
| Status depende apenas de vermelho/verde | Lista financeira com pago/atrasado | Exige texto, icone ou outra pista semantica alem de cor e contexto acessivel |
| Layout funciona apenas em 390 px | Quebra, clipping ou acao inacessivel nos limites | Falha ate o intervalo suportado, safe area, teclado e toque serem validados |
| Tema escuro por inversao | Superficies perdem hierarquia e cores semanticas saturam | Exige mapeamento semantico proprio e contraste verificado, nao simples inversao |
| Piloto aprovado | Primeiras telas e compartilhados validados | Expansao segue por familia com coexistencia e rollback; nao autoriza sweep cego |

## Registro de revisao

| Versao | Estado | Revisao | Impacto |
|---|---|---|---|
| 1.0.0 | released | Aprovado pelo responsavel pelo projeto em 2026-11-17 | Nova disciplina profunda para identidade visual e padroes mobile. Define artefatos locais, tokens semanticos, impressao digital, gramatica de tela, catalogo de padroes, matriz responsiva e rollout por piloto, preservando identidade e funcionalidade de cada produto. |
