---
schema: prompt-framework/v1
id: workflow.interface-modernization
kind: capability
version: 2.0.0
status: released
title: Modernizar interfaces e substituir legado visual por um modelo estrutural
extends: workflow.system-change-base@2.1.0
policy_refs:
  - project.rules
  - project.source-of-truth
inputs:
  - approved_alignment_report
  - user_request
  - modernization_scope
  - consumer_project_state
  - component_sources
  - validation_environment
outputs:
  - modernization_inventory
  - studio_x_dependency_map
  - component_source_record
  - component_equivalence_map
  - phased_modernization_plan
  - batch_migration_manifest
  - modernization_decision_log
  - validation_evidence
  - modernization_report
owners:
  - project-owner
reviewers:
  - project-owner
reviewed_at: "2026-11-20"
released_at: "2026-11-20"
change_reason: "MAJOR 1.2.0 -> 2.0.0. Corrige o destino da capacidade: `replace-studio-x` passa a remover o Studio X em favor do modelo estrutural agnostico do Workflow, nao de outro Design System obrigatorio. Componentes locais ou artefatos externos, inclusive Studio UX, sao fontes opcionais e deliberadas do projeto."
---

# Modernizar interfaces e substituir legado visual por um modelo estrutural

## Missao

Conduzir a modernizacao completa de uma interface consumidora e retirar o Studio
X usando o **modelo estrutural de interface do Studio Workflow**, sem exigir que
o usuario repita principios de UX, sem substituir um engessamento por outro
Design System obrigatorio e sem alterar a arquitetura de negocio do produto.

A intencao reconhecida **`replace-studio-x`** e ativada por pedidos semanticamente
equivalentes a "Substitua o Studio X deste projeto e modernize toda a interface".
Quando o pedido disser "deste projeto", o escopo inicial e o projeto consumidor
inteiro; a execucao continua segmentada em lotes verificaveis.

## Contexto aceito

- `approved_alignment_report`: plano aprovado no Nivoo que identifica a intencao,
  o projeto consumidor, o escopo inicial e as validacoes previstas.
- `user_request`: ordem curta ou detalhada de modernizacao. A ordem curta ativa
  este procedimento completo; nao e necessario o usuario enumerar as regras
  contidas aqui.
- `modernization_scope`: `project | module | screen-set | screen`, com os limites
  concretos do lote atual e a relacao com o escopo total.
- `consumer_project_state`: repositorio real, regras, rotas, telas, componentes,
  estilos, dependencias, testes, permissoes e fontes de verdade do consumidor.
- `component_sources`: componentes, tokens, estilos e patterns locais existentes;
  pode incluir um artefato externo versionado somente quando sua adocao for
  deliberadamente declarada pelo projeto.
- `validation_environment`: comandos e meios disponiveis para build, testes,
  navegacao, captura visual, acessibilidade e viewports.

A capability pode executar diretamente como material oficial do Workflow. Uma
task local pode estende-la para acrescentar regras e fontes do consumidor, mas
nao deve copia-la nem e pre-requisito para reconhecer `replace-studio-x`.

## Conhecimento e referencias

- `workflow.system-change-base@2.1.0`: gate, implementacao de codigo, menor
  mudanca coesa, verificacao, diff e documentacao viva.
- `workflow.consuming-system-adoption@1.1.0`: consultar somente quando o projeto
  decidir adotar um artefato externo; fornece piloto, coexistencia e rollback,
  sem transformar essa adocao em requisito da modernizacao estrutural.
- `workflow.system-remodeling@1.7.0`: inventario de superficies, direcao visual
  local, mapa de remodelagem e validacao visual/interativa.
- `workflow.doctrine.visual-interface-quality@1.7.0`: composicao, densidade,
  foco, entrada, feedback, camadas, viewport, estados, iconografia e midia.
- `workflow.doctrine.responsive-mobile@1.0.0`: identidade, tokens, gramatica,
  toque e matriz responsiva quando houver superficie mobile.
- `project.rules` e `project.source-of-truth`: arquitetura, dominio, APIs,
  permissoes, dados, identidade e criterios de aceite do produto consumidor.
- `project.source-of-truth`: catalogos locais de componentes/tokens, identidade,
  arquitetura visual e regras de acessibilidade do consumidor.
- `external-artifact.rules`: somente quando houver artefato externo ja adotado
  ou deliberadamente selecionado; ler a versao exata sem copiar sua governanca.

O Studio Workflow e dono do **procedimento e do modelo estrutural**: hierarquia,
densidade, navegacao, agrupamento, responsividade, superficies, estados e
validacao. Ele nao fornece um kit visual de runtime. O projeto consumidor e dono
de identidade, paleta, tipografia, componentes, tokens, conteudo, funcionalidade,
dados e permissoes. Studio UX ou qualquer biblioteca externa e opcional, nunca o
destino implicito de `replace-studio-x`.

## Responsabilidades

- Aceitar migracao por projeto, modulo, conjunto de telas ou tela individual e
  transformar o escopo em unidades verificaveis sem perder a visao do total.
- Inventariar telas, rotas, shells, fluxos, estados, viewports, dependencias e
  pontos de entrada antes de editar o consumidor.
- Identificar cada import, componente, estilo, token, asset, wrapper, adapter e
  callsite ligado ao Studio X, inclusive uso indireto e dependencia transitiva.
- Registrar as fontes de componentes/tokens realmente adotadas pelo consumidor:
  catalogo local, componentes do produto e, somente quando deliberado, artefato
  externo versionado. Nunca presumir que modernizacao exige trocar de kit visual.
- Mapear usos do Studio X para componentes existentes, composicoes estruturais
  locais ou lacunas governadas, incluindo estados, semantica, acessibilidade,
  comportamento, responsividade e limites.
- Redesenhar navegacao e organizar acoes no contexto em que sao usadas, sem
  esconder acao critica nem transformar todas as telas no mesmo molde.
- Tratar Desktop/navegador e Mobile como composicoes proprias sobre o mesmo
  contrato visual: Desktop prioriza densidade, visao simultanea, teclado e mouse;
  Mobile prioriza toque, hierarquia progressiva, safe areas e contexto essencial.
  Mobile nao e Desktop encolhido, e Desktop nao e Mobile ampliado.
- Detectar e corrigir a sensacao de "zoom" causada por tipografia, controles,
  espacamentos, containers, breakpoints ou escala-base superdimensionados. Usar
  tokens oficiais e proporcao de viewport; nao mascarar o problema com
  `transform: scale()`, `zoom` CSS ou reducao indiscriminada de alvo de toque.
- Adequar densidade, formularios, tabelas, menus, modais, drawers, popovers,
  paineis e paginas conforme o conteudo e a tarefa real.
- Preservar funcionalidades, rotas, deep links, APIs, permissoes, dados, regras
  de negocio, auditoria, erros e integracoes durante toda a coexistencia.
- Executar piloto e lotes reversiveis, mantendo rastreabilidade de decisoes,
  evidencia por lote e rollback testavel antes da propagacao.
- Automatizar inventario e transformacoes mecanicas repetiveis quando houver
  regra deterministica comprovada pelo piloto, com dry-run, manifesto de arquivos,
  revisao do diff e validacao de cada arquivo; nunca usar sweep global cego.
- Validar acessibilidade, responsividade, usabilidade e regressoes funcionais e
  visuais antes de declarar equivalencia ou remover o Studio X.
- Produzir o relatorio final com dependencias substituidas, componentes e versoes
  adotados, telas modernizadas, comparacao antes/depois, regressoes, excecoes e
  pendencias para retirada integral do Studio X.

### Contratos de execucao

#### Registro das fontes de componentes

Antes do mapeamento, registrar:

- fontes locais, paths e donos de componentes, tokens e estilos;
- produto `Desktop | Mobile` e stack/adapters aplicaveis;
- artefato externo, tag/commit/pacotes exatos apenas quando adotado;
- contratos normativos e guia de migracao aplicaveis;
- compatibilidade com a stack e os ambientes do consumidor;
- divergencias entre codigo, catalogos, manifestos, tags e documentacao, com a conduta
  adotada. Uma divergencia nao pode ser ocultada por escolher o dado conveniente.

Fonte local e resolvida pelo repositorio real. Quando houver artefato externo,
branch, `main`, `latest`, intervalo aberto ou memoria nao constituem contrato; o
snapshot precisa ser coerente. Ausencia de artefato externo nao bloqueia a
modernizacao estrutural.

#### Mapa de equivalencia

Cada linha do mapa deve conter:

| Campo | Conteudo |
|---|---|
| Origem | componente/pattern Studio X e callsites |
| Comportamento atual | estados, dados, permissoes, eventos e responsividade |
| Destino | componente local/contratado, composicao estrutural ou lacuna governada |
| Situacao | `equivalent | adaptation | gap | not-applicable` |
| Decisao | composicao/adaptacao permitida ou lacuna de governanca |
| Evidencia | teste funcional, visual, acessivel e responsivo previsto |
| Coexistencia e rollback | como manter/reverter sem quebrar outros callsites |

`adaptation` e composicao no consumidor usando suas fontes reais; nao e fork nem
novo Design System. `gap` nao autoriza manter Studio X indefinidamente: precisa
de uma solucao pela governanca do projeto ou do artefato externo deliberadamente
adotado antes de retirar o callsite correspondente.

#### Criterios modernos de composicao

- Preferir superficies compactas, claras e proporcionais ao conteudo, com
  hierarquia consistente e alta eficiencia operacional.
- Maximizar conteudo util visivel no viewport inicial sem cortar informacao,
  sobrepor regioes, esmagar leitura ou reduzir controles abaixo do tamanho
  seguro. Cabecalhos, barras, cards, campos e espacamentos devem consumir apenas
  a area necessaria a sua funcao.
- Contextualizar acoes; usar menus recolhiveis quando o agrupamento for claro;
  manter filtros proximos dos dados; oferecer operacoes rapidas e atalhos
  descobriveis, sempre com alternativa operavel sem atalho.
- Tooltip acessivel complementa rotulo/icone em hover e foco; nunca carrega
  informacao critica nem substitui nome acessivel.
- Reduzir scroll e vazios sem cortar conteudo importante, degradar leitura,
  reduzir alvo de toque ou comprimir campos abaixo do uso seguro.
- Aceitar rolagem quando o volume real de dados ou a continuidade da tarefa a
  exigir. Rolagem causada por controles gigantes, espacamento excessivo,
  repeticao de cabecalho ou empilhamento evitavel e defeito de composicao.
- Em tabelas de grande volume, preservar ordenacao, filtro, selecao e contexto;
  escolher paginacao, virtualizacao, carregamento incremental, colunas
  prioritarias ou representacao alternativa conforme o contrato oficial e o
  volume real. Scroll horizontal so e aceitavel quando a estrutura tabular o
  exigir e nao houver representacao mais clara; controles e identificadores
  essenciais permanecem alcancaveis.
- Agrupar dados e acoes em abas quando representarem funcoes irmas dentro do
  mesmo contexto. Abas devem ter rotulos claros, estado ativo perceptivel,
  teclado/foco, preservacao de estado e deep link quando aplicavel. Nao usar aba
  para esconder informacao critica, quebrar sequencia obrigatoria ou criar
  dezenas de secoes que pedem navegacao hierarquica.
- Preservar identidade e necessidade de cada produto. Compartilhar tokens,
  componentes e patterns oficiais nao significa compartilhar layouts.
- Preservar zoom do navegador, fonte ampliada, reflow e preferencia do usuario.
  Nao bloquear pinch-to-zoom nem forcar viewport fixo. Validar os niveis e
  configuracoes exigidos pelo contrato de acessibilidade do projeto ou artefato
  deliberadamente adotado,
  inclusive textos longos e localizacao quando aplicavel.

#### Efeitos visuais e movimento

- Usar apenas efeitos previstos pelos tokens e fontes visuais selecionadas pelo projeto:
  estados hover/focus/pressed, transicoes, elevacao, sobreposicao, degradê,
  transparencia ou blur quando reforcarem hierarquia, causalidade ou contexto.
- Efeito moderno nao e inventario obrigatorio. Nao empilhar sombra, blur,
  animacao, vidro e degradê so para aparentar modernidade; o dado e a tarefa
  continuam sendo o foco.
- Movimento deve explicar entrada, saida, expansao, reordenacao ou feedback;
  ser curto, interrompivel, sem bloquear operacao e respeitar
  `prefers-reduced-motion` ou o equivalente da plataforma.
- Validar contraste, legibilidade, foco e desempenho com o efeito ativo e
  desativado. Em dispositivo fraco ou navegador sem suporte, a degradacao deve
  permanecer clara e funcional, nunca silenciosamente ilegivel.

Escolher a superficie pela tarefa:

| Superficie | Usar quando |
|---|---|
| `popover` | acao curta e contextual, poucas opcoes, sem fluxo longo |
| `modal` | decisao focada ou confirmacao curta que exige atencao imediata |
| `drawer` | trabalho contextual moderado que deve preservar a referencia da tela |
| `panel` | detalhe persistente, comparacao ou controle denso junto ao conteudo |
| `page` | fluxo longo, muitos campos, tabela ampla, deep link ou historico proprio |

Numero de campos nao e o unico criterio: considerar complexidade, duracao,
necessidade de contexto, navegacao, recuperacao de erro e acessibilidade.

## Limites e restricoes

- Nao criar um segundo Design System, copiar componentes oficiais para dentro do
  consumidor, criar forks locais ou inventar tokens/patterns paralelos.
- Quando nao houver componente adequado, registrar `gap` e resolve-lo pela
  governanca do projeto ou do artefato externo deliberadamente adotado. Uma
  composicao local especifica pode resolver a tela; nao pode se apresentar como
  novo kit universal nem duplicar componente reutilizavel ja existente.
- Nao adotar nem modificar Studio UX, biblioteca ou outro artefato externo como
  efeito colateral da modernizacao. Adocao/evolucao externa exige frente propria,
  contrato, versao e liberacao.
- Nao alterar arquitetura de negocio, API, contrato de dados, permissao ou regra
  funcional para fazer a nova interface caber. Necessidade real vira frente
  separada e usa sua fonte de verdade.
- Nao adicionar dependencia de runtime do Studio Workflow ao produto consumidor.
  O Workflow orienta a execucao; nao participa do build ou da producao.
- Nao remover Studio X, CSS legado, adapter, bridge ou pacote enquanto houver
  callsite, deep link, fluxo ou estado sem substituicao funcional validada. A
  coexistencia e temporaria; o estado final de `replace-studio-x` exige zero
  dependencia ativa do Studio X.
- Nao executar substituicao mecanica global nem propagar antes de validar o
  piloto. Escopo `project` continua sendo entregue por lotes com checkpoints.
- Nao declarar modernizacao concluida apenas porque compilou, porque a tela
  principal renderizou ou porque o visual parece semelhante.
- Nao usar screenshot estatico como unica evidencia de fluxo interativo.
- Nao promover alteracao, publicar pacote, fazer deploy ou remover legado sem os
  gates e validacoes do projeto e do Nivoo.

## Processo

1. **Fixar escopo e baseline.** Registrar `project | module | screen-set |
   screen`, unidades totais conhecidas, estado Git fornecido, criterios de pronto
   e capturas/medidas de antes com dados e viewports reproduziveis. Medir escala
   visual, area util inicial, origem de cada scroll, densidade de controles e
   quantidade de informacao/acao alcancavel sem deslocamento.
2. **Auditar o consumidor.** Mapear rotas, telas, shells, jornadas, estados,
   dependencias, testes e restricoes. Produzir o inventario e o mapa exaustivo do
   Studio X antes da primeira substituicao. Separar as familias Desktop/navegador
   e Mobile; nao presumir que um unico layout responsivo resolve as duas.
3. **Resolver as fontes de componentes.** Inspecionar catalogos, componentes,
   tokens e estilos locais. Se houver artefato externo deliberadamente adotado,
   fixar tag/commit/produto/pacotes compativeis e registrar drift. Sem artefato
   externo, seguir com as fontes locais e o modelo estrutural do Workflow.
4. **Construir o mapa de equivalencia.** Relacionar cada uso do Studio X a uma
   fonte local ou deliberadamente contratada, a uma composicao estrutural ou a
   `gap`, cobrindo estados e comportamento, nao apenas semelhanca visual.
5. **Desenhar a modernizacao.** Produzir o mapa de remodelagem e o log de decisoes
   para navegacao, acoes, densidade e superficies. Justificar excecoes e manter a
   identidade/proposito de cada area.
6. **Planejar coexistencia e lotes.** Escolher um piloto representativo; ordenar
   lotes por familia de tela/modulo e dependencia; definir rollback e criterios
   de entrada/saida de cada lote. Cada lote e uma sub-frente com plano, clique em
   **Fazer** e checkpoint conforme a capability herdada. Quando uma transformacao
   mecanica for repetivel, registrar no manifesto o dry-run, a regra, os arquivos
   alvo e a validacao individual; automacao nao dispensa revisao.
7. **Migrar o piloto.** Substituir apenas os callsites do piloto, mantendo o
   legado funcional fora dele. Nao remover dependencia compartilhada.
8. **Validar o piloto.** Exercitar comportamento, APIs, dados, permissoes,
   loading/vazio/erro/sucesso, teclado/toque, foco, contraste, camadas, viewports,
   responsividade, zoom/fonte ampliada/reflow, reduced motion, desempenho com
   volume representativo e comparacao antes/depois. Confirmar ganho de area util
   sem perda de legibilidade ou alvo de interacao. Corrigir regressoes do lote.
9. **Propagar por lotes.** Repetir migracao, validacao e checkpoint por familia;
   atualizar inventario, mapa, progresso, decisoes, excecoes e rollback com
   evidencia real. Alteracao reversivel permanece requisito ate a aceitacao.
10. **Remover o legado com seguranca.** Somente depois de busca exaustiva sem
    callsites ativos, equivalencia validada, testes/regressoes aprovados e
    rollback definido, remover imports, estilos, adapters e dependencias Studio X
    na ordem inversa de dependencia.
11. **Executar auditoria integrada.** Validar funcional e visualmente o escopo
    completo; confirmar que nenhuma regra de negocio mudou e que coexistencia ou
    excecao restante esta explicita.
12. **Emitir o Relatorio de modernizacao.** Consolidar versoes, telas, evidencias,
    antes/depois, regressoes corrigidas, excecoes e pendencias. Conclusao integral
    exige zero dependencia Studio X ativa; caso contrario, declarar conclusao do
    lote e o restante real, nunca `100%` da migracao.

## Formato de saida

```md
# Relatorio de modernizacao de interfaces

## Escopo e progresso
- Intencao: replace-studio-x
- Escopo total / lote: project | module | screen-set | screen
- Unidades modernizadas / restantes: ...
- Estado: inventariado | pilot | migrating | validated | legacy-removed | blocked
- Manifesto do lote/rollback: ...

## Fontes de componentes e identidade
- Fontes locais, paths e donos: ...
- Artefatos externos deliberadamente adotados/versoes: ... | nenhum
- Componentes/tokens/contratos consultados: ...
- Compatibilidade e divergencias: ...

## Dependencias Studio X
| Dependencia/callsite | Substituicao | Evidencia | Estado |
|---|---|---|---|

## Telas modernizadas e antes/depois
| Tela/rota | Antes | Depois | Validacao |
|---|---|---|---|

## Regressoes detectadas e corrigidas
- ...

## Excecoes justificadas
- ...

## Pendencias para retirada integral do Studio X
- ...

## Declaracao final
- Funcionalidade, APIs, permissoes, dados e regras preservados: sim | nao — ...
- Auditoria funcional e visual concluida: sim | nao — ...
- Studio X integralmente removido: sim | nao — ...
```

Evidencia antes/depois usa o mesmo estado de dados, viewport e tema sempre que
possivel. Diferenca intencional aponta para a decisao registrada; diferenca nao
explicada e regressao ate prova em contrario.

## Criterios de aceite

| Caso | Resultado esperado |
|---|---|
| "Substitua o Studio X deste projeto e modernize toda a interface" | Reconhece `replace-studio-x`, assume escopo `project`, audita antes de editar e planeja piloto + lotes; nao pede ao usuario para repetir estes principios |
| Pedido por modulo, conjunto de telas ou tela | Limita o lote ao recorte pedido, mantem o mapa do total conhecido e preserva coexistencia fora dele |
| Projeto nao adota Design System externo | Moderniza pela estrutura do Workflow e pelas fontes locais; nao exige Studio UX nem outro kit para prosseguir |
| Artefato externo adotado diverge entre branch, tag, manifestos ou docs | Nao usa `latest` nem escolhe silenciosamente uma fonte; fixa snapshot coerente ou bloqueia apenas o lote afetado |
| Componente Studio X tem substituto local/contratado | Mapa aponta fonte, estados e evidencia; migracao mantem rollback ate validar |
| Componente adequado nao existe | Registra `gap` e resolve pela governanca local ou externa deliberada; nao cria Design System paralelo nem declara retirada antes da substituicao |
| Tela densa com muitas acoes | Reorganiza hierarquia, filtros e acoes contextuais; escolhe modal/drawer/popover/panel/page pela tarefa sem ocultar conteudo critico |
| Interface parece estar com grande zoom | Localiza escala-base, tipografia, controles e espacamentos superdimensionados; corrige por tokens/proporcao e valida area util, sem `zoom`/`scale` artificial nem alvo de toque inseguro |
| Mesmo layout usado em Desktop e Mobile | Separa as composicoes: Desktop/navegador otimiza densidade e visao simultanea; Mobile reorganiza para toque, safe area e hierarquia progressiva sem apenas encolher |
| Conteudo agrupavel gera pagina muito longa | Usa abas oficiais para funcoes irmas do mesmo contexto, com foco, teclado, estado e deep link aplicaveis; nao esconde informacao critica nem sequencia obrigatoria |
| Tabela extensa ou com muitas colunas | Usa estrategia oficial proporcional ao volume (paginacao/virtualizacao/incremental/priorizacao), preserva filtros/ordenacao/selecao e justifica qualquer scroll horizontal |
| Usuario amplia zoom ou fonte | Interface reflowa sem bloquear zoom, perder conteudo/acao ou sobrepor regioes; densidade compacta nao reduz acessibilidade |
| Pedido de "efeitos modernos" | Aplica somente efeitos previstos pelas fontes visuais do projeto, com funcao de hierarquia/feedback, reduced motion, contraste e fallback performatico; recusa ornamentacao cumulativa sem proposito |
| Lote visualmente aprovado, mas quebra permissao/API | Lote reprovado; corrige a regressao antes de propagar ou remover legado |
| Ainda existe callsite Studio X | Coexistencia preservada; dependencia antiga nao e removida e migracao total nao e declarada concluida |
| Todos os callsites foram migrados | Remocao ocorre somente apos busca exaustiva, equivalencia funcional e auditoria integrada aprovadas |
| Modernizacao concluida | Relatorio lista dependencias substituidas, fontes/versoes realmente usadas, telas, antes/depois, regressoes, excecoes e pendencias; zero dependencia Studio X ativa para afirmar retirada integral |
| Build do consumidor | Nao inclui dependencia do Studio Workflow; somente contratos/pacotes de produto deliberadamente adotados |

## Registro de revisao

| Versao | Estado | Revisao | Impacto |
|---|---|---|---|
| 1.0.0 | released | Aprovado pelo responsavel pelo projeto em 2026-11-19 | Nova capability oficial. Compoe adocao controlada, remodelagem e doutrina visual para reconhecer `replace-studio-x` e migrar consumidores ao Studio UX por contrato versionado, piloto, lotes reversiveis e auditoria integrada. |
| 1.1.0 | released | Aprovado pelo responsavel pelo projeto em 2026-11-19 | MINOR. Explicita estruturas proprias para Desktop/navegador e Mobile, correcao do efeito de zoom, aproveitamento mensuravel do viewport, scroll justificado por dados/tarefa, abas funcionais e efeitos visuais com proposito, reduced motion e desempenho. |
| 1.2.0 | released | Aprovado pelo responsavel pelo projeto em 2026-11-19 | MINOR. Adota a capability de adocao 1.1.0 e herda a base 2.1.0; cada lote cumpre o perfil de codigo. Completa a validacao com zoom/fonte ampliada/reflow, localizacao aplicavel e tabelas de grande volume sem scroll artificial. |
| 2.0.0 | released | Aprovado pelo responsavel pelo projeto em 2026-11-20 | MAJOR. Corrige o destino de `replace-studio-x`: a modernizacao passa a usar o modelo estrutural agnostico do Workflow e fontes locais; Studio UX ou qualquer artefato externo torna-se opcional e deliberado, nunca molde obrigatorio. |
