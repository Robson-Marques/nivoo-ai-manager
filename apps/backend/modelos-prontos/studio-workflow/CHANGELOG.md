# CHANGELOG — Studio Workflow

Formato: [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/). SemVer conforme `framework.md` §7.

---

## [4.3.0] — 2026-12-05

**Atualização documental proposta.** Proíbe fallback em código e ocultação de
implementação para manter funções mortas. Ausências e falhas necessárias devem
parar com causa explícita; quando pedirem ocultação em vez de remoção, a IA
informa a regra e oferece remover de verdade ou manter funcional.

### Alterado (Changed)

- `NIVOO-REGRAS.md` e `COMO-INTERAGIR-COM-O-RESPONSAVEL.md` — tornam a regra
  transversal e aplicável a todos os materiais do Workflow.

## [4.2.2] — 2026-11-29

**Atualização documental proposta.** Adiciona um sistema nativo de validação do
comportamento do agente, com microtarefas, registro persistente, cenários de
pressão, scorecard e gate de publicação.

### Adicionado (Added)

- `validation/agent-validation-contract.md` — contrato
  `workflow.agent-validation@1.0.0` para testar regras do agente com baseline,
  rodada guiada, regressão e evidência.
- `validation/README.md`, `validation/scorecard.md`,
  `validation/run-record-template.md` e seis cenários de pressão — método
  reutilizável para validar memória, microtarefas, causa-raiz, documentação,
  conclusão e release.

### Alterado (Changed)

- `NIVOO-REGRAS.md`, `README.md` e `shared/system-change-base.md` — exigem
  validação comportamental quando o próprio Workflow for alterado.

### Limites preservados

- Não exige plugin, modelo, subagente ou orquestrador específico.
- Não transforma TDD em obrigação universal para documentação, configuração ou
  código gerado; usa cenários de comportamento quando a regra do agente muda.

## [4.2.1] — 2026-11-29

**Atualização documental proposta.** Formaliza a memória estrutural do projeto e o contrato
operacional mínimo de qualquer software entregue pelo Studio Workflow.

### Adicionado (Added)

- `shared/structural-documentation.md` — novo contrato
  `workflow.structural-documentation@1.0.0`, com o **Registro-Mestre da Memória
  Estrutural (RMME)** em `docs/architecture/index.md`, registros de módulo e de
  mudança, inventário de arquivos autoritativos e protocolo obrigatório de
  leitura seletiva.
- `shared/software-delivery-contract.md` — novo contrato
  `workflow.software-delivery-contract@1.0.0`, com instalação, atualização,
  migração, rollback/roll-forward, backup/recuperação, healthcheck, portas,
  prévia real e separação entre código, infraestrutura e ambiente.
- `examples/architecture-index.md`, `examples/module-record.md` e
  `examples/software-delivery-contract.md` — templates agnósticos para adoção.

### Alterado (Changed)

- `README.md`, `NIVOO-REGRAS.md` e `COMO-INTERAGIR-COM-O-RESPONSAVEL.md` —
  tornam o RMME e os registros ativos parte da reancoragem obrigatória e
  indexam os novos contratos.
- `architecture-blueprint.md`, `prompt-alinhamento.md`,
  `shared/system-change-base.md` e `doctrine/engineering-doctrine.md` —
  alinham a leitura seletiva, os caminhos canônicos, a atualização documental e
  os critérios operacionais.

### Limites preservados

- A mudança é exclusivamente documental e agnóstica de produto, stack e
  identidade visual.
- Não altera Nivoo AI Manager, motor de prévia, Liquid Glass ou qualquer projeto
  consumidor; o pacote apenas define contratos e critérios.

## [4.2.0] — 2026-11-20

**MAJOR.** Introduz a capability oficial **Modernizacao de Interfaces**
e a intencao reconhecida `replace-studio-x`. Um pedido curto de substituicao do
Studio X passa a acionar inventario, modelo estrutural, mapa de equivalencia,
piloto, rollout reversivel e auditoria funcional/visual completa. O destino nao
e outro Design System: identidade e componentes continuam pertencendo ao projeto;
artefato externo e opcional e deliberado.

### Adicionado (Added)

- `interface-modernization.md` — novo ativo
  `workflow.interface-modernization@2.0.0` (`kind: capability`, `released`).
  Estende `workflow.system-change-base@2.1.0`, compoe a remodelagem e a
  doutrina visual existentes e reconhece `replace-studio-x`. Aceita escopo por
  projeto, modulo, conjunto de telas ou tela; aplica o modelo estrutural do
  Workflow, fontes locais, mapa de equivalencia, piloto, lotes, coexistencia,
  rollback, retirada integral do legado e relatorio final antes/depois.

### Alterado (Changed)

- `workflow.system-change-base` `2.0.0` -> `2.1.0` (`released`). Adiciona o
  **Perfil de implementacao de codigo**: evidencia local antes de editar,
  desenho coeso, reuso, contratos/tipos, falhas observaveis, fronteiras de
  confianca, dependencias/configuracao, codigo gerado, testes em camadas,
  documentacao e revisao integral do diff. Proibe placeholder, stub, `TODO`
  obrigatorio, tipo enfraquecido e fallback silencioso como entrega concluida.
- `workflow.consuming-system-adoption` `1.0.0` -> `1.1.0` (`released`) e
  `workflow.system-remodeling` `1.6.0` -> `1.7.0` (`released`) adotam a base
  2.1.0 para pilotos, adapters, bridges, componentes, estilos e testes.
- `workflow.specialty-creation` `1.0.0` -> `1.1.0` (`released`) e atualizado
  para a base 2.1.0; como cria somente documentacao, o perfil de codigo permanece
  inativo nessa task.
- `workflow.interface-modernization` `1.0.0` -> `2.0.0` (`released`). Explicita
  estruturas proprias para Desktop/navegador e Mobile, correcao do efeito de
  zoom por escala/densidade, aproveitamento mensuravel do viewport, scroll apenas
  por necessidade real, abas funcionais e efeitos visuais com proposito,
  acessibilidade, zoom/reflow, tabelas de grande volume, reduced motion e
  desempenho; passa a herdar o perfil de codigo. A versao 2.0.0 corrige o destino:
  usa o modelo estrutural agnostico do Workflow, nao outro Design System.
- `workflow.prompt-alignment` `2.13.0` -> `3.0.0` (`released`). Pedido curto para
  substituir o Studio X e modernizar a interface e roteado para a nova capability
  com a intencao `replace-studio-x`; toda demanda de codigo ganha o Refinamento
  da implementacao, mantendo auditoria e edicao depois do clique em **Fazer**.
  Design System externo nao e ativado sem decisao explicita do projeto.
- `README.md` e `NIVOO-REGRAS.md` — incluem a nova capacidade no indice e no
  roteamento dos materiais do modelo.

### Mantido

- O Workflow governa estrutura, densidade, navegacao, responsividade, superficies,
  estados e validacao; nao fornece kit visual de runtime nem identidade universal.
- Componentes, tokens e identidade continuam sob governanca do projeto. Studio
  UX ou qualquer biblioteca externa e opcional e deliberada; nao nasce fork local.
- Funcionalidades, APIs, permissoes, dados, regras de negocio e identidade do
  produto consumidor permanecem preservados.
- O Studio Workflow orienta a execucao e nao entra como dependencia de runtime
  ou producao dos projetos consumidores.
- Studio X so e removido apos equivalencia funcional, busca de callsites e
  auditoria funcional/visual validadas.
- O perfil de codigo nao impoe linguagem, framework ou arquitetura e nao amplia
  o escopo aprovado; ele obriga aderencia as fontes e convencoes reais do projeto.

## [4.1.0] — em revisao

**MINOR proposta.** Cria uma estrutura agnostica para identidades e padroes
mobile mais elaborados. A direcao visual de cada aplicativo passa a ser
documentada como perfil local — com impressao digital, tokens semanticos,
gramatica de tela, familias de padroes e matriz responsiva — sem transformar o
exemplo de um produto em tema universal para os demais.

### Adicionado (Added)

- `doctrine/disciplines/responsive-mobile.md` — novo ativo
  `workflow.doctrine.responsive-mobile@1.0.0` (`kind: domain`, `released`).
  Define o Registro de identidade visual mobile, o Catalogo de padroes e a
  Matriz de validacao responsiva; cobre tokens, tipografia, espacamento, forma,
  profundidade, iconografia, movimento, anatomia de telas, temas, safe areas,
  toque, acessibilidade e rollout por piloto.

### Alterado (Changed)

- `workflow.engineering-doctrine` `1.6.0` -> `1.7.0` (`draft`). A disciplina
  `responsive-mobile` deixa de depender conceitualmente de especialista externo
  e passa a ter ownership `doctrine`, mantendo valores visuais e componentes no
  projeto consumidor.
- `workflow.system-remodeling` `1.5.0` -> `1.6.0` (`released`). Remodelagens
  mobile passam a produzir o perfil local antes de aplicar estilos e a validar
  temas, estados e viewports declarados.
- `workflow.prompt-alignment` `2.12.0` -> `2.13.0` (`released`). Demandas mobile
  ganham a secao condicional **Identidade e padroes mobile** e o roteamento de
  remodelagem aponta para a task atualizada.
- `README.md` — inclui a nova disciplina no indice de materiais.

### Mantido

- Regras de negocio, dados, APIs, rotas, permissoes e funcionalidades nao sao
  alterados por esta camada visual.
- Nenhuma paleta, fonte, card, gradiente ou estetica do exemplo financeiro se
  torna padrao global. Cada produto preserva e aprofunda sua identidade propria.
- Adocao de Design System externo continua deliberada e separada; o novo ativo
  estrutura o perfil local e reutiliza o sistema existente quando houver.

## [4.0.0] — em revisao

**MAJOR proposta.** Cria o fluxo executavel de **alinhamento e remodelagem de
interface** e uma autorizacao integrada, estrita e opt-in para ele. O dono pode
pedir que a IA diagnostique e remodele um sistema usando referencias visuais;
antes de editar, a IA registra escopo, direcao visual local, mapa de mudancas,
baseline e validacao. Continua obrigada a parar em decisao material nao resolvida,
gate, bloqueio externo, expansao de escopo ou acao externa.

### Adicionado (Added)

- `system-remodeling.md` — novo ativo `workflow.system-remodeling@1.0.0`
  (`kind: task`, `released`). Converte prints/links/preferencias em principios
  de composicao e identidade para o sistema alvo; inventaria superficies,
  registra direcao visual local, mapeia `estado atual -> mudanca -> motivo ->
  validacao`, executa por slices e valida densidade, foco, erros, camadas,
  viewports, icones/midia e comportamento preservado. Inclui comando curto e
  comando com autorizacao integrada explicita.

### Alterado (Changed)

- `workflow.system-change-base` `1.1.0` -> `2.0.0` (`released`). Mantem o gate
  normal para todo o fluxo existente, mas permite que uma task especializada
  declare autorizacao integrada de um comando humano expresso. A alteracao e
  MAJOR porque cria uma segunda forma, deliberada e auditavel, de autorizar
  execucao; consumidores que permanecem em `1.x` nao mudam.
- `workflow.doctrine.visual-interface-quality` `1.1.0` -> `1.2.0` (`released`).
  Formaliza referencias como fonte de principios em remodelagem e exige direcao
  local/motivo por mudanca. Referencia nao da direito de copiar asset, tela,
  marca ou codigo de terceiro.
- `workflow.doctrine.visual-interface-quality` `1.2.0` -> `1.3.0` (`released`).
  Icons8 passa a ser a fonte padrao para icones de UI novos/alterados. Cada uso
  registra familia/identificador e a condicao de licenca/atribuicao; o fluxo nao
  presume que recurso gratuito dispense credito nem exige migracao em lote.
- `workflow.doctrine.visual-interface-quality` `1.3.0` -> `1.5.0` (`released`).
  Se o projeto adotar superficie global de creditos/informacoes, ela concentra
  fornecedores tecnicos e atribuicoes aplicaveis (como Icons8 e Nivo Dev/Power
  BI); a IA nao repete texto em telas operacionais.
- `workflow.doctrine.visual-interface-quality` `1.5.0` -> `1.6.0` (`released`).
  Flaticon entra como catalogo aprovado junto do Icons8. Quando a familia nao
  estiver definida, a IA pode apresentar ao dono ate tres candidatos equivalentes
  e aplica a escolha consistentemente; rastreia autor e licenca Flaticon.
- `workflow.doctrine.visual-interface-quality` `1.6.0` -> `1.7.0` (`released`).
  Iconoir, Phosphor, Tabler e Font Awesome Free tornam-se as fontes primarias de UI, sem credito
  visual ao usuario final; Simple Icons atende marcas apos validacao individual.
  Icons8 e Flaticon permanecem apenas como excecoes licenciadas.
- `workflow.engineering-doctrine` `1.2.0` -> `1.3.0` (`draft`). Reconhece
  remodelagem/redesign e referencias visuais como gatilhos/contexto da lente
  visual, sem acionar Design System externo.
- `workflow.engineering-doctrine` `1.3.0` -> `1.4.0` (`draft`). Atualiza o
  contexto visual para Icons8, incluindo familia/identificador e
  licenca/atribuicao para icones novos/alterados.
- `workflow.engineering-doctrine` `1.4.0` -> `1.5.0` (`draft`). Inclui Flaticon,
  autor/licenca e selecao assistida de familia no contexto visual esperado.
- `workflow.engineering-doctrine` `1.5.0` -> `1.6.0` (`draft`). Atualiza o
  contexto visual para as fontes primarias open-source e separa marcas verificadas
  de catalogos que exigem estrategia de licenca/atribuicao.
- `workflow.prompt-alignment` `2.6.0` -> `2.7.0` (`released`). Atualiza as
  versoes da lente visual e roteia pedido de remodelagem integral com referencias
  para a task executora, preservando o comportamento pre-gate do alinhador
  generico.
- `workflow.prompt-alignment` `2.7.0` -> `2.8.0` (`released`). Declara Icons8
  e a condicao de licenca/credito no recorte visual de novos icones.
- `workflow.prompt-alignment` `2.8.0` -> `2.10.0` (`released`). Registra a
  superficie global de creditos/informacoes quando adotada, em vez de prescrever
  texto em dashboard, formulario ou tela secundaria.
- `workflow.prompt-alignment` `2.10.0` -> `2.11.0` (`released`). Declara os dois
  catalogos aprovados e a selecao assistida limitada a tres candidatos.
- `workflow.prompt-alignment` `2.11.0` -> `2.12.0` (`released`). Encaminha
  iconografia nova para Iconoir, Phosphor, Tabler ou Font Awesome Free; Simple Icons cobre marca
  validada e Icons8/Flaticon ficam restritos a excecao licenciada.
- `workflow.system-remodeling` `1.0.0` -> `1.1.0` (`released`). Remodelagem
  passa a selecionar exclusivamente Icons8 para icones novos/alterados e a
  validar a atribuicao ou licenca antes de embarcar o ativo.
- `workflow.system-remodeling` `1.1.0` -> `1.3.0` (`released`). Nao injeta
  credito visual automaticamente; consolida fornecedores e atribuicoes na
  superficie global do produto quando essa estrategia estiver definida.
- `workflow.system-remodeling` `1.3.0` -> `1.4.0` (`released`). Usa Icons8 ou
  Flaticon, registra autoria/licenca e oferece selecao assistida de familia antes
  de padronizar o escopo.
- `workflow.system-remodeling` `1.4.0` -> `1.5.0` (`released`). Usa Iconoir,
  Phosphor, Tabler ou Font Awesome Free como fontes primarias; Simple Icons para marca validada e
  catalogos com atribuicao apenas sob excecao de licenca confirmada.
- `README.md` — documenta os novos ativos e a forma de uso.

### Mantido

- Cada sistema continua dono de sua paleta, tipografia, gradientes, sombras,
  componentes e linguagem de marca. Nenhum Studio UX/DS ou kit de componentes e
  adotado por padrao; a regra apenas prioriza fontes permissivas e coerentes para
  iconografia nova/alterada, sem definir estilo grafico entre produtos.
- Emoji continua proibido como elemento desenhado de UI; kits externos so podem
  fornecer repertorio ate que sua licenca e uso sejam explicitamente aprovados.
- Nenhum projeto consumidor, tela, dependencia ou repositorio externo foi
  alterado nesta etapa.

## [3.21.0] — em revisao

**MINOR proposta.** A camada de composicao e integridade de interface passa a
proteger tambem iconografia e midia: **emoji nao e elemento de UI**. Cada sistema
continua livre para escolher sua propria fonte de icones e imagens; o Workflow so
exige semantica, proposito e qualidade verificavel.

### Alterado (Changed)

- `workflow.doctrine.visual-interface-quality` `1.0.0` -> `1.1.0` (`released`).
  Proibe emoji em controles, status, graficos e representacoes visuais do produto.
  Exige icone/ativo semantico da fonte local aprovada ou, sem ativo adequado,
  rotulo textual claro. Imagem deve explicar dado, contexto ou identidade; nao
  mascara ausencia de conteudo/interacao. Emoji informado pelo usuario permanece
  conteudo, nao elemento desenhado da UI.
- `workflow.engineering-doctrine` `1.1.0` -> `1.2.0` (`draft`) e
  `workflow.prompt-alignment` `2.5.0` -> `2.6.0` (`released`) passam a pedir e
  relatar fonte/proposito de iconografia e midia quando a lente visual for
  ativada.
- `README.md` — atualiza versoes e descricao da camada.

### Mantido

- Nenhuma biblioteca de icones, gerador de imagens, paleta ou estetica comum e
  imposta. A decisao da fonte visual pertence a cada projeto.
- Nenhum produto consumidor, tela ou dependencia externa foi alterado.

## [3.20.0] — em revisao

**MINOR proposta.** Introduz uma camada agnostica de **composicao e integridade
de interface** para que o alinhamento de mudancas de UI trate qualidade visual e
interativa sem impor identidade grafica compartilhada. Cada sistema continua dono
de paleta, tipografia, componentes, degradês e linguagem visual; a nova lente
trata densidade, hierarquia, agrupamento, scroll, foco, entrada, erro, camadas,
viewport e estados como comportamentos verificaveis.

### Adicionado (Added)

- `doctrine/disciplines/visual-interface-quality.md` — ativo
  `workflow.doctrine.visual-interface-quality@1.0.0` (`kind: domain`,
  `released`). Lente condicional de qualidade de interface: identifica invariantes
  de densidade/composicao, continuidade de digitacao e foco, feedback recuperavel,
  limites de viewport/reflow, camadas/sobreposicoes, agrupamento e estados do
  fluxo. Nao implementa, nao prescreve estetica e nao substitui testes ou
  acessibilidade.

### Alterado (Changed)

- `workflow.engineering-doctrine` `1.0.0` -> `1.1.0` (`draft`). Adiciona a
  disciplina condicional `visual-interface-quality` e restringe
  `ux-design-system` a adocao deliberada de artefato visual externo; uma demanda
  comum de UI nao passa a exigir Studio UX ou qualquer biblioteca compartilhada.
- `workflow.prompt-alignment` `2.4.0` -> `2.5.0` (`released`). Para demanda com
  evidencia de interface, a secao condicional **Composicao e integridade de
  interface** declara superficie/fluxo, fonte visual local, densidade/hierarquia,
  foco/digitacao, feedback, camadas/viewport, evidencia e lacunas antes do gate.
  O alinhador continua sem abrir codigo ou renderizar tela nessa etapa.
- `README.md` — atualiza a versao de trabalho e o catalogo de ativos.

### Mantido

- A identidade grafica e a liberdade visual pertencem a cada projeto. Nenhuma
  regra sobre paleta, degradê, tipografia, componente ou layout foi introduzida.
- A disciplina de testes continua dona da estrategia/evidencia de validacao; a
  nova lente apenas declara o que observar na interface.
- Nenhum projeto consumidor, tela ou dependencia de Design System foi alterado.

## [3.19.0] — em revisao

**MINOR proposta.** Incorpora a politica geral de **progresso de execucao**
validada no piloto do IA Studio ao ativo compartilhado
`workflow.system-change-base`. Aditiva e compativel: nao altera nenhum projeto
consumidor nem o Capability Contract; especialidades que fixaram a versao anterior
seguem inalteradas ate adocao deliberada.

### Alterado (Changed)

- `shared/system-change-base.md` — ativo `workflow.system-change-base` `1.0.0`
  -> `1.1.0` (`kind: capability`, `released`). Para frente unica e coesa, relata
  `100%` somente apos conclusao validada, sem progresso artificial. Para
  Architecture Recovery, Capability, migracao, conversao arquitetural, refactor
  transversal e demais execucoes segmentadas, exige **Progress Model**
  persistente: escopo/nivel, estado, baseline inicial e versoes posteriores,
  unidades ou pesos objetivos, evidencia, restante, bloqueantes, principal
  bloqueio e proximo marco. Percentual deriva somente de denominador objetivo;
  sem ele, usa fases/marcos. Alteracao real de denominador e registrada de forma
  auditavel e pode reduzir o percentual. Bloqueante temporario continua pendente.
  Relato distingue slice, etapa/frente e Capability; slice `100%` nao conclui
  Capability `in-progress`. Criterio de Acceptance mensuravel pode contribuir
  para progresso, sem converter criterio qualitativo em contagem artificial.
  Cadencia prefere avancos materiais (~5%), marco, mudanca de bloqueio/risco ou
  decisao real, e continua dentro da frente aprovada sem atravessar gates. O
  percentual nao substitui validacao nem Capability Acceptance.
- `README.md` — atualiza a versao de trabalho para `3.19.0-draft` e descreve a
  responsabilidade de `workflow.system-change-base@1.1.0`.

### Mantido

- `workflow.capability-contract` permanece dono dos estados, Definition of Done
  e Capability Acceptance; a politica de progresso apenas os referencia.
- Gates humanos, checkpoint estrutural, validacao proporcional e a regra de nao
  iniciar nova frente sem decisao aplicavel permanecem vigentes. A continuidade
  automatica vale somente dentro da frente ja aprovada.
- Nenhum projeto consumidor, especialidade local ou contrato de Capability foi
  alterado nesta etapa.

## [3.18.0] — em revisao

**MINOR proposta.** Nova frente: **completude estrutural**. Ataca a fragmentacao de
conclusao (modulos validados isolados, dependencias descobertas tarde, partes
"funcionando" enquanto a capacidade maior segue incompleta). Introduz o Architecture
Baseline (suficiencia estrutural global), o Architecture Recovery (reconstruir o
baseline de sistema existente), o Capability Contract + Capability Acceptance
(completude por capacidade) e ajusta a politica de validacao para distinguir
validacao tecnica minima durante construcao de aceitacao integrada. Aditiva e
compativel; nenhum projeto consumidor alterado (Connect Nivoo, Financas Pessoais
intocados), nenhuma implementacao de produto criada, nenhum `draft` promovido.
Regra de ouro codificada: **implementacao pode ser incremental; aceitacao nao deve
ser fragmentada enquanto a capacidade tiver dependencias estruturais abertas.**

### Adicionado (Added)

- `architecture-baseline.md` — ativo `workflow.architecture-baseline@1.0.0`
  (`kind: shared`, `status: draft`). Contrato agnostico do Architecture Baseline:
  suficiencia estrutural **global** do produto para construir integrado (cobertura
  minima conceitual — visao, dominios, glossario, modulos, entidades, ERD, estados,
  invariantes, auth/authz, matriz de permissoes, integracoes, eventos, fluxos
  criticos, contratos, superficies, auditoria, seguranca, retencao, observabilidade,
  dependencias, consumidores, estrategia de testes, mapa de capacidades), criterio
  de suficiencia **relativo a demanda**, vocabulario de maturidade (`baseline-
  disponivel`/`parcial`/`ausente`/`indisponivel`), distincao formal **Baseline
  (transversal/global) x Blueprint (estrutural/por-area)**, **Architecture Recovery**
  (reconstruir o baseline atual de sistema existente — existe/parcial/planejado/
  ausente/desconhecido, Gap/Drift — sem reescrita, sem reconstruir a historia) e
  **Architecture Baseline Gate** (projeto novo). Reutiliza o vocabulario de estado/
  Gap/Drift do `workflow.architecture-blueprint`. Nao implanta baseline, nao contem
  fato de projeto, nao integra Studio DS.
- `capability-contract.md` — ativo `workflow.capability-contract@1.0.0`
  (`kind: shared`, `status: draft`). Contrato agnostico de Capability: definicao de
  capacidade de produto (atravessa camadas; nao e arquivo/endpoint/componente/
  tabela/task), Capability Map, Capability Contract (campos conceituais extensiveis),
  **cobertura implicita** (considerar o espaco esperado a partir de especialidade/
  dominio/contratos/doc/Blueprint — nunca inventar; declarar o que entra e o que
  fica fora), implementacao em **slices** ligados ao mesmo contrato, **estados**
  enxutos (`planned`/`in-progress`/`structurally-complete`/`accepted`/`blocked`),
  politica de validacao (mecanica da aceitacao: Capability Acceptance so quando
  `structurally-complete`, gate no contrato; a **lente** — validacao durante
  construcao x aceitacao integrada, evitar aceitacao prematura repetitiva, testes
  como regressao — e delegada por referencia a `workflow.doctrine.testing`, SSOT,
  sem duplicacao), **Definition of Done** e **rastreabilidade** `Capability -> Rule
  -> Entity/Data -> Contract/API/Event -> UI -> Test`. Nao implementa capacidade
  real, nao contem fato de projeto.

### Alterado (Changed)

- `workflow.prompt-alignment` 2.3.0 -> 2.4.0 (`kind: task`, `released`). Adiciona o
  **Project Maturity Check**: antes do gate, resolve o *estado* do Architecture
  Baseline (`baseline-disponivel`/`parcial`/`ausente`/`indisponivel` — existencia/
  adocao/identidade/cobertura declarada, sem ler conteudo) e roteia (projeto novo +
  construcao estrutural significativa -> Architecture Baseline Gate; existente
  fragmentado -> Architecture Recovery; maduro + mudanca local -> fluxo normal).
  **Reconhece** se a demanda e (parte de) uma Capability e indica criar/identificar
  o Capability Contract com cobertura implicita, sem construir. Distingue validacao
  tecnica minima por slice de Capability Acceptance. Novas secoes de relatorio
  **"Maturidade estrutural"** e **"Capacidade"**; 5 casos de aceite conceituais.
  Consulta os dois contratos novos **por referencia** (nao `uses` — ambos `draft`;
  §7 proibe `released` consumir `draft`; §5 reserva `uses` a 2+ consumidores).
- `workflow.doctrine.testing` 1.0.0 -> 1.1.0 (`kind: domain`, segue `draft`). Nova
  secao **"Validacao durante construcao x aceitacao integrada"**: distingue
  validacao tecnica minima por slice de aceitacao integrada, bloqueia a aceitacao
  prematura/repetitiva e afirma que testes uteis persistem como regressao. A
  mecanica da aceitacao (gate no contrato, Definition of Done) fica no
  `workflow.capability-contract`, referenciado; esta lente fornece so a evidencia.
  Tres casos de aceite novos; nenhuma dimensao existente alterada.
- `README.md` — adiciona `architecture-baseline.md` e `capability-contract.md` a
  tabela de arquivos; atualiza as linhas de `prompt-alinhamento` (2.4.0) e `testing`
  (1.1.0); **realinha o cabecalho de versao do repositorio** (estava defasado em
  `3.8.0-draft`) para `3.18.0-draft`, refletindo o estado real (doc viva,
  `COMO-INTERAGIR §4`).

### Mantido

- Consulta por referencia (nao por `uses`); §5/§7 preservados. Apos a revisao
  §8/§10 desta leva (que corrigiu a unica duplicacao encontrada — a lente de
  validacao, agora SSOT em `workflow.doctrine.testing`), os tres ativos da frente
  foram promovidos `draft -> reviewed`: `workflow.architecture-baseline@1.0.0`,
  `workflow.capability-contract@1.0.0` e `workflow.doctrine.testing@1.1.0`.
  Promocao a `released` e ligacao via `uses` ficam para um piloto real (evita §7 —
  `released` nao consome `draft` — e formalizacao precoce); ate la o consumo segue
  **por referencia**. Nenhum outro `draft` promovido. O alinhador **nao fecha
  baseline, nao roda Recovery, nao escreve
  Capability Contract e nao constroi slices** nesta fase — tudo isso e pos-gate. O
  gate humano, a classificacao por especialidade, o catalogo local e as secoes
  "Disciplinas envolvidas"/"Contexto estrutural" permanecem. `framework.md`,
  `workflow.engineering-doctrine` (Baseline e Capability sao **artefatos**, nao
  disciplinas — como o Blueprint, ja fora do indice), as disciplinas de arquitetura/
  dominio/seguranca, `workflow.architecture-blueprint`, `workflow.system-change-base`
  e `workflow.consuming-system-adoption` **inalterados**. Nenhum projeto consumidor
  tocado; Connect Nivoo e Financas Pessoais intocados; nenhuma arquitetura de
  produto criada; Studio DS nao integrado; nenhum deploy.

## [3.17.0] — em revisao

**MINOR proposta.** Etapa 6 da Project Engineering Doctrine: o alinhador passa a
resolver o *estado* do Architecture Blueprint do projeto para disciplinas com
`ownership: blueprint`. Aditiva e compativel; nenhum projeto consumidor alterado,
nenhum Blueprint real criado, nenhum `draft` promovido.

### Alterado (Changed)

- `workflow.prompt-alignment` 2.2.0 -> 2.3.0 (`kind: task`, `released`). Quando uma
  disciplina ativada tem `ownership: blueprint`, o alinhador resolve o estado real
  do Blueprint do projeto (`disponivel`/`parcial`/`nao-adotado`/`indisponivel`) e
  define a conduta antes da execucao (A disponivel; B parcial; C nao-adotado —
  leitura direcionada de codigo, adocao incremental; D indisponivel). Nova secao
  **"Contexto estrutural"** no relatorio; a antiga *Fontes a ler* separa-se em
  **pre-gate** (ja consideradas) x **pos-gate** (a consultar apos aprovacao);
  `ownership` distinguido de `disponibilidade`; cruzamento **local x transversal**
  via `workflow.doctrine.architecture`; distincao **especialidade x Blueprint**.
  Novos casos de aceite (Blueprint disponivel / nao-adotado / ausencia em alvo
  local).

### Mantido

- Consulta por referencia (nao por `uses`); §5/§7 preservados. O alinhador **nao le
  o conteudo** do Blueprint nesta fase — apenas resolve existencia/adocao/abrangencia;
  a leitura de conteudo permanece etapa pos-gate. Gate humano, classificacao por
  especialidade e catalogo local inalterados. Contrato `workflow.architecture-blueprint`,
  disciplinas da doutrina e projetos consumidores (Financas Pessoais, Connect Nivoo)
  nao foram tocados; Studio DS nao integrado.

## [3.16.0] — em revisao

**MINOR proposta.** Etapa 5.3 da Project Engineering Doctrine: refinamentos do
contrato do Architecture Blueprint derivados do primeiro piloto real. Aditiva e
compativel; Blueprints conformes a 1.0.0 permanecem validos.

### Alterado (Changed)

- `workflow.architecture-blueprint` 1.0.0 -> 1.1.0 (`kind: shared`, segue `draft`).
  Nova secao *Convencoes transversais* com: vocabulario recomendado de estado
  (`existente`/`parcial`/`planejado`/`ausente`/`desconhecido`/`nao-se-aplica`;
  `documentado-nao-implementado` = `planejado`+evidencia; `conflito` e Drift, nao
  estado), `evidencia` opcional direcionada e principio de promocao de entidade a
  arquivo proprio (sem limite de linhas). A secao Lacuna/Drift passa a separar
  **Gap** (`status`/`impact`/`relevant_to`/`blocks_when`/`source`; lacuna nao e
  bloqueio global) de **Drift** (`tipo` opcional e extensivel:
  documentation/domain-rule/implementation/model/contract/security/unknown). Todos
  os campos novos sao opcionais; nenhum quebra instancias existentes.

### Mantido

- Conteudo e semantica da 1.0.0 preservados (auditavel via SemVer + registro de
  revisao). O piloto do Connect Nivoo nao foi alterado e nao precisa de migracao;
  sua adocao da 1.1.0 sera deliberada por `policy_refs` em etapa futura (5.4).
  Nenhum `draft` promovido; `workflow.prompt-alignment` e as disciplinas
  inalterados.

## [3.15.0] — em revisao

**MINOR proposta.** Etapa 4 da Project Engineering Doctrine: contrato agnostico do
Architecture Blueprint. Aditiva; nenhum ativo existente nem projeto consumidor
alterado.

### Adicionado (Added)

- `architecture-blueprint.md` — ativo `workflow.architecture-blueprint@1.0.0`
  (`kind: shared`, `status: draft`). Define o contrato estrutural que qualquer
  Architecture Blueprint de projeto devera obedecer: modelo de entidades (sistema,
  modulo, invariante, fluxo, dependencia/consumidor, contrato, ponto compartilhado,
  dados, seguranca, dominio, testes, integracao, observabilidade, infraestrutura,
  decisao, referencia externa, lacuna/drift), contratos de campo com obrigatorio/
  opcional e ausencia explicita, identificadores estaveis, granularidade por porte
  de projeto, leitura seletiva (custo de contexto), regras de autoridade/conflito,
  atualizacao, Architecture Drift, mapeamento Doctrine->Blueprint, lifecycle e
  conformidade por referencia versionada (nao por `extends`). Nao implanta Blueprint
  em nenhum projeto, nao cria scanner/grafo, nao integra Studio DS e nao altera o
  `workflow.prompt-alignment`.

### Mantido

- Doutrina (indice + 4 lentes `core`), `workflow.prompt-alignment` (`2.2.0`),
  `workflow.system-change-base` e `workflow.consuming-system-adoption` inalterados.
  Instancia piloto do Blueprint, integracao com o alinhador, Studio DS e analise de
  impacto seguem como etapas futuras. Nenhum `draft` foi promovido.

## [3.14.0] — em revisao

**MINOR proposta.** Etapa 3.5 da Project Engineering Doctrine: lente minima de
dominio/regra de negocio. Aditiva; nenhum ativo existente alterado no comportamento.

### Adicionado (Added)

- `doctrine/disciplines/domain.md` — ativo `workflow.doctrine.domain@1.0.0`
  (`kind: domain`, `status: draft`). Lente MINIMA (propositalmente mais curta que
  arquitetura/seguranca/testes) que fecha a pergunta transversal orfa da Etapa 3.4:
  "qual e o comportamento correto segundo a regra de negocio?". Orienta a IA a
  localizar a regra e sua fonte de verdade, nao inventa-la, distinguir regra de
  implementacao (codigo nao e fonte de verdade), distinguir correcao vs alteracao
  de regra e sinalizar ambiguidade/conflito entre fontes. Checklist de 8 perguntas
  e fronteiras com arquitetura/testes/seguranca e o Blueprint futuro. Sem regra de
  projeto, sem metodologia de dominio (DDD, bounded contexts) imposta, sem alterar
  o gate. Corpo (minimo) da entrada `workflow.doctrine.domain` (tier `core`).

### Mantido

- Tier `core` fechado com quatro lentes profundas/minima (arquitetura, seguranca,
  testes, dominio); `documentation` permanece so no indice + referencias
  normativas (`COMO-INTERAGIR §4`), por decisao da Etapa 3.4. Indice, disciplinas
  irmas, `workflow.prompt-alignment` (`2.2.0`), `workflow.system-change-base` e
  `workflow.consuming-system-adoption` inalterados. Blueprint, Studio DS e analise
  de impacto seguem como etapas futuras.

## [3.13.0] — em revisao

**MINOR proposta.** Etapa 3.3 da Project Engineering Doctrine: terceiro corpo
profundo de disciplina. Aditiva; nenhum ativo existente alterado no comportamento.

### Adicionado (Added)

- `doctrine/disciplines/testing.md` — ativo `workflow.doctrine.testing@1.0.0`
  (`kind: domain`, `status: draft`). Lente agnostica de testes/validacao orientada
  a evidencia: 12 dimensoes (comportamento alterado/preservado, criterio de aceite,
  risco, nivel de validacao, cenarios positivo/negativo, regressao, contratos/
  integracoes, estado/persistencia, interface, evidencia), estrategia agnostica de
  metodologia (sem TDD/piramide/percentual imposto), classificacao qualitativa
  basica/ampliada/rigorosa, checklist de 12 perguntas, tratamento de falhas de
  validacao e fronteiras com arquitetura/seguranca/dominio/UX-DS e o Blueprint
  futuro. Bloqueia o antipadrao "compilou = pronto". Nao escreve testes, nao roda
  suite, nao mede cobertura e nao contem fato de projeto. Corpo profundo da entrada
  `workflow.doctrine.testing` (tier `core`) do indice.

### Mantido

- `workflow.engineering-doctrine` (`1.0.0`/`draft`), `workflow.doctrine.architecture`
  e `workflow.doctrine.security` (`1.0.0`/`draft`), `workflow.prompt-alignment`
  (`2.2.0`), `workflow.system-change-base` e `workflow.consuming-system-adoption`
  inalterados. O indice nao foi alterado; o alinhador nao foi ligado a este arquivo
  profundo; Blueprint, Studio DS e analise de impacto seguem como etapas futuras.

## [3.12.0] — em revisao

**MINOR proposta.** Etapa 3.2 da Project Engineering Doctrine: segundo corpo
profundo de disciplina. Aditiva; nenhum ativo existente alterado no comportamento.

### Adicionado (Added)

- `doctrine/disciplines/security.md` — ativo `workflow.doctrine.security@1.0.0`
  (`kind: domain`, `status: draft`). Lente agnostica de risco de seguranca: 10
  dimensoes (superficie exposta, dados, identidade/autenticacao, autorizacao,
  segredos, entrada nao confiavel, saida/exposicao, integracoes externas, estado/
  persistencia, observabilidade segura), principios operacionais (menor privilegio,
  confianca explicita, falhar seguro, etc.), escala de risco qualitativa
  (baixo/moderado/alto), checklist de 12 perguntas e fronteiras explicitas com as
  disciplinas de arquitetura, autenticacao, autorizacao, integracoes e com o
  Blueprint futuro. Nao implementa seguranca, nao audita, nao roda scanner/pentest,
  nao impoe OWASP/threat model e nao contem fato de projeto. Corpo profundo da
  entrada `workflow.doctrine.security` (tier `core`) do indice.

### Mantido

- `workflow.engineering-doctrine` (`1.0.0`/`draft`), `workflow.doctrine.architecture`
  (`1.0.0`/`draft`), `workflow.prompt-alignment` (`2.2.0`),
  `workflow.system-change-base` e `workflow.consuming-system-adoption` inalterados.
  O indice nao foi alterado; o alinhador nao foi ligado a este arquivo profundo;
  Blueprint, Studio DS e analise de impacto seguem como etapas futuras.

## [3.11.0] — em revisao

**MINOR proposta.** Etapa 3.1 da Project Engineering Doctrine: primeiro corpo
profundo de disciplina. Aditiva; nenhum ativo existente alterado no comportamento.

### Adicionado (Added)

- `doctrine/disciplines/architecture.md` — ativo `workflow.doctrine.architecture@1.0.0`
  (`kind: domain`, `status: draft`). Lente agnostica de arquitetura/impacto
  estrutural: 10 dimensoes de analise (responsabilidade, fronteiras, dependencias,
  consumidores, contratos, invariantes, compartilhamento, fluxo, escopo estrutural,
  risco), escala de risco qualitativa (baixo/moderado/alto), checklist obrigatorio
  de 10 perguntas e fronteira explicita com o futuro Architecture Blueprint. Nao
  descreve nenhum sistema, nao impoe padrao arquitetural, nao audita codigo e nao
  localiza dependencias/consumidores. Corpo profundo da entrada
  `workflow.doctrine.architecture` (tier `core`) do indice.

### Mantido

- `workflow.engineering-doctrine` (`1.0.0`/`draft`), `workflow.prompt-alignment`
  (`2.2.0`), `workflow.system-change-base` e `workflow.consuming-system-adoption`
  inalterados. O alinhador nao foi ligado a este arquivo profundo; Architecture
  Blueprint, Studio DS e analise de impacto seguem como etapas futuras.

## [3.10.0] — em revisao

**MINOR proposta.** Etapa 2 da Project Engineering Doctrine: integra o indice de
disciplinas ao fluxo de alinhamento. Aditiva; nenhum comportamento existente do
alinhador foi removido.

### Alterado (Changed)

- `workflow.prompt-alignment` 2.1.0 -> 2.2.0. O alinhador passa a consultar o
  indice `workflow.engineering-doctrine@1.0.0` (pela lista de "Conhecimento e
  referencias", nao por `uses` — §5 reserva `uses` para 2+ consumidores e §7
  proibe `released` consumir `draft`) e a declarar a nova secao "Disciplinas
  envolvidas" no relatorio: todas as `core`, mais as `conditional` ativadas por
  gatilho. Classificacao por especialidade local e gate preservados; taxonomia
  nao duplicada (a doutrina segue SSOT).

### Mantido

- `workflow.engineering-doctrine` permanece `1.0.0`/`draft` e SSOT; nao foi
  promovido nem alterado. `workflow.system-change-base` e
  `workflow.consuming-system-adoption` inalterados. Integracao real com o Studio
  DS, Architecture Blueprint e analise de impacto seguem como etapas futuras.

## [3.9.0] — em revisao

**MINOR proposta.** Etapa 1 da Project Engineering Doctrine: cria o indice
esqueleto de disciplinas de engenharia. Aditiva; nenhum ativo `released` foi
alterado.

### Adicionado (Added)

- `doctrine/engineering-doctrine.md` — ativo `workflow.engineering-doctrine@1.0.0`
  (`kind: shared`, `status: draft`). Indice agnostico das disciplinas de
  engenharia: 5 `core` (arquitetura, dominio, testes, seguranca, documentacao) e
  14 `conditional`. Cada entrada declara `id`, `tier`, `ownership`
  (`doctrine`/`blueprint`/`external`), gatilhos e tipos de contexto esperados.
  Nao contem conhecimento profundo, nao classifica demandas, nao le Blueprint e
  nao integra especialista externo — o Studio DS aparece apenas como exemplo
  conceitual de ownership `external`.

### Mantido

- `workflow.prompt-alignment`, `workflow.system-change-base` e
  `workflow.consuming-system-adoption` permanecem inalterados. A ligacao do
  indice ao alinhador e sua promocao a `released` sao etapas posteriores.

## [3.8.0] — em revisao

**MINOR proposta.** Retorna o Studio Workflow ao seu escopo documental e
mantem o metodo disponivel diretamente para IAs em nuvem.

### Removido (Removed)

- Executor local de codigo, fila, reconciliacao, manutencao e Observer PWA.
- Manifestos e documentos operacionais dos pilotos locais concluidos.

### Adicionado (Added)

- `CLOUD-USAGE.md` documenta o consumo direto por Codex, ChatGPT e Claude Code,
  sem API ou servico residente.
- A tag `archive/local-code-runner-2026-08-12` preserva o ultimo estado do
  piloto para auditoria e recuperacao, sem mante-lo ativo na `main`.

### Mantido

- Framework, prompts de alinhamento, criacao de especialidades, capacidades
  compartilhadas e regras de interacao continuam como fonte unica do metodo.

## [3.7.3] — em revisao

**PATCH proposta.** Corrige a leitura de caminhos modificados pelo Git durante
a reconciliacao de dependencias.

### Corrigido (Fixed)

- O parser de `git status --porcelain -z` preserva o primeiro caractere de
  arquivos modificados, impedindo que `admin-panel/package-lock.json` seja
  lido incorretamente como `dmin-panel/package-lock.json`.

---

## [3.7.2] — em revisao

**PATCH proposta.** Faz a reconciliacao respeitar o `.npmrc` versionado do
consumidor sem expor a credencial de leitura.

### Corrigido (Fixed)

- A etapa injeta `GITLAB_PACKAGE_TOKEN` somente nos subprocessos npm a partir
  do `.npmrc` protegido do `studio-runner`, permitindo a expansao segura do
  placeholder do AquaPark.

---

## [3.7.1] — em revisao

**PATCH proposta.** Remove uma dependencia desnecessaria de formato de diff da
LLM durante a reconciliacao mecanica de versoes exatas.

### Corrigido (Fixed)

- A reconciliacao agora exige worktree limpa e troca somente as quatro
  referencias `~1.2.72` por `1.2.72` com substituicoes textuais verificadas;
  lockfile, remocoes e build continuam deterministas e auditaveis.

---

## [3.7.0] — em revisao

**MINOR proposta.** Permite reconciliar dependencias publicadas do Studio UX
sem abrir permissao generica para mutacao de pacotes.

### Adicionado (Added)

- `reconcile_studio_ux_dependencies.py` executa uma sequencia fixa e auditavel:
  lockfile pelo registry privado, verificacao de integridade, remocao dos quatro
  tarballs 1.2.9 autorizados, `npm ci`, build e `git diff --check`.
- O manifesto pode declarar `studio_ux_dependency_reconciliation`, limitado aos
  quatro pacotes Studio UX, uma versao SemVer exata, `admin-panel` e os quatro
  caminhos legados conhecidos.

### Seguranca

- O contrato normal continua proibindo comandos que mutam dependencias; esta
  etapa nao aceita comandos livres, outros pacotes, outras pastas ou remocoes.

---

## [3.6.3] — em revisao

**PATCH proposta.** Mantem a tarefa aprovada como a ultima instrucao recebida
pelo modelo, mesmo quando o Work inclui contexto de um projeto consumidor.

### Corrigido (Fixed)

- `generate_local_patch.py` delimita o contexto somente-leitura e posiciona a
  tarefa literal depois de `<FIM_DO_CONTEXTO>`, reduzindo recusas ou desvio de
  atencao causados por manifestos e arquivos de configuracao.

---

## [3.6.2] — em revisao

**PATCH proposta.** Impede que uma resposta local truncada seja tratada como
artefato pronto para validacao.

### Corrigido (Fixed)

- `generate_local_patch.py` agora valida o diff extraido com `git apply --check`
  antes de gravar o patch; hunks incompletos encerram em `failed_generation`.
- O prompt deixa explicito que objetivo, escopo e contexto sao metadados de
  referencia e jamais devem ser copiados para o arquivo gerado.

---

## [3.6.1] — em revisao

**PATCH proposta.** Aceita a moldura comum de resposta de modelos locais sem
afrouxar a exigencia de unified diff valido.

### Corrigido (Fixed)

- `generate_local_patch.py` agora extrai o trecho iniciado em `diff --git`
  quando o modelo inclui introducao ou cerca Markdown; respostas sem diff e
  `PATCH_UNAVAILABLE` continuam bloqueadas.

---

## [3.6.0] — em revisao

**MINOR proposta.** Faz do orcamento de inferencia uma decisao aprovada do
Work, adequada ao modelo local em CPU.

### Adicionado (Added)

- Bloco obrigatorio `generation` no manifesto, com limites para contexto,
  saida e timeout.

### Corrigido (Fixed)

- O gerador deixa de usar 1.200 tokens e 180 segundos fixos, que podiam tornar
  uma tarefa simples aparentemente travada em hardware CPU.

---

## [3.5.0] — em revisao

**MINOR proposta.** Separa de forma verificavel o contexto de leitura do
escopo de escrita da IA local.

### Adicionado (Added)

- `scope.context_paths` opcional no Work Manifest para limitar os arquivos que
  podem ser enviados ao modelo somente para leitura.
- Validacao de contexto protegido e testes para impedir que leitura autorize
  alteracao fora de `scope.allowed_paths`.

### Corrigido (Fixed)

- O gerador deixa de exigir que contratos e documentacao de contexto tambem
  sejam arquivos autorizados para escrita.

---

## [3.4.0] — em revisao

**MINOR proposta.** Fecha a etapa de Git do executor local sem permitir merge,
tag, release ou deploy automatico.

### Adicionado (Added)

- `execution/runner/complete_validated_work.py` revalida um Work cujo patch ja
  foi aceito, cria commit somente em `work/<work_id>`, faz push dessa branch e
  solicita MR para `main` por push option do GitLab.
- A etapa registra commit, arquivos, validacoes e estado da solicitacao de MR;
  ela rejeita origem, branch, commit, relatorio ou arquivo divergente.

### Nao incluido

- Confirmacao automatica de merge, tag, release, deploy ou alteracao de branch
  protegida.

---

## [3.3.0] — em revisao

**MINOR proposta.** Introduz a primeira barreira executavel do contrato de Work,
sem ativar a execucao automatica de tarefas.

### Adicionado (Added)

- `execution/runner/preflight_work.py` — valida aprovacao, commit imutavel,
  origem do repositorio, referencias do contrato tecnologico, limites de
  caminho e comandos, somente com Python padrao e Git.
- Criacao opcional e local de branch/worktree `work/<work_id>`, sem executar
  comando de projeto ou qualquer acao de rede.
- `execution/runner/README.md` — procedimento operacional seguro para o
  servidor `studio-runner`.

### Nao incluido

- O componente nao executa tarefas, nao modifica codigo, nao cria commit, nao
  faz push, nao abre MR e nao possui auto-merge, deploy ou release.

---

## [3.2.0] — em revisao

**MINOR proposta.** Adiciona o contrato formal de Work para que uma IA local possa executar apenas tarefas previamente planejadas e aprovadas, sem transformar o framework documental em um servico de infraestrutura.

### Adicionado (Added)

- `execution/work-contract.md` — ativo `workflow.local-work-contract@1.0.0` em estado `draft`. Define pre-condicoes, escopo permitido, checkpoints, parada obrigatoria, evidencias e limites de GitLab para um Work executado localmente.
- `execution/work-manifest.schema.json` — schema mecanicamente verificavel para o manifesto imutavel de cada Work.
- `execution/README.md` — fronteira entre o contrato central e o executor instalado no servidor.

### Limites desta proposta

- Nenhum executor e ativado por este release candidato.
- Nenhum Work pode ser executado enquanto o contrato estiver em `draft` e sem aprovacao explicita do dono.
- O contrato nao autoriza deploy, release, tag, merge automatico, acesso amplo a rede ou alteracao direta de `main`.

---

## [3.1.0] — 2026-07-23

**MINOR.** Fecha o loop deixado aberto pela v3.0.0 quando o alinhador retorna `especialidade não catalogada` e adiciona a capability agnóstica de adoção controlada.

### Origem

Duas lacunas detectadas durante a primeira aplicação real do framework (adoção do Studio UX no AquaPark, em 2026-07-23):

- **Loop de criação em aberto:** o `workflow.prompt-alignment` **detectava** especialidades ausentes mas **parava** após o `ok` do dono, sem apontar quem executava a criação do arquivo. Ficava limbo — na prática, criava manualmente na conversa.
- **Padrão de adoção controlada sem dono:** três casos recorrentes (Meta API no Studio UX; STUDIO-WORKFLOW nos 5 projetos; Studio UX no AquaPark) revelaram um padrão comum — "governar adoção de artefato externo por consumidor" — sem especialidade catalogada.

### Adicionado (Added)

- `specialty-creation.md` — ativo `kind: task`, id `workflow.specialty-creation@1.0.0`, `extends: workflow.system-change-base@1.0.0`. **Executa** a criação de uma especialidade nova após o `ok` do dono num relatório de `especialidade não catalogada`: confirma escopo/namespace, escreve o arquivo no schema formal, atualiza catálogo, bumpa CHANGELOG e para (não roda a especialidade recém-criada — isso é próximo alinhamento).
- `shared/consuming-system-adoption.md` — ativo `kind: capability`, id `workflow.consuming-system-adoption@1.0.0`, `extends: workflow.system-change-base@1.0.0`. Governa **adoção controlada** de qualquer artefato externo (DS, framework, biblioteca, plataforma) por um sistema consumidor. Codifica: adoção não é implementação em lote; escolher tela piloto antes; coexistência entre padrão antigo e novo é regra; rollback por callsite; conflito com regras do artefato externo prevalece sobre conveniência do consumidor.

### Alterado (Changed)

- `prompt-alinhamento.md` — bump `2.0.0 → 2.1.0` (MINOR). Adiciona `uses: workflow.specialty-creation@1.0.0` no front matter; formato do relatório de `Especialidade ausente` ganha campo **Escopo alvo** (agnóstico vs local); texto do campo **Aprovação necessária** aponta explicitamente para `workflow.specialty-creation@1.0.0` como executor; nova seção "Regra explícita de continuidade" fecha o loop.
- `README.md` — versão do repositório `3.0.0 → 3.1.0`; tabela de arquivos ganha entradas para `specialty-creation.md` e `shared/consuming-system-adoption.md`.

### Impacto nos projetos consumidores

- **Não obrigatório atualizar stubs** para v3.1.0. A v3.0.0 continua válida — os novos ativos são **compatíveis por adição** (nenhuma regra existente muda comportamento). Projetos adotam v3.1.0 deliberadamente quando quiserem consumir os novos ativos.
- **AquaPark** já consome a v3.1.0 nesta mesma leva — nova task local `aquapark.studio-ux-adoption@1.0.0` que herda `workflow.consuming-system-adoption@1.0.0`.

### Não incluído nesta versão

- Validador automatizado do schema (`extends`/`uses`, resolução de ids). Convenção documental segue.
- Automação total da criação (a `specialty-creation` ainda **pergunta** escopo/namespace ao dono; não é 100% automática por design — decisões humanas críticas ficam humanas).

---

## [3.0.0] — 2026-07-23

**MAJOR.** Promocao ao paradigma formal `prompt-framework/v1` (schema YAML, tipos, `extends`/`uses`, SemVer por ativo, ciclo de vida). O paradigma anterior (v2.1.0, markdown livre) fica obsoleto; a migracao dos catalogos e especialidades de cada projeto e frente separada, com aprovacao por projeto.

### Origem da promocao

- O framework do Delivery System (v1.0.0 do paradigma) ja tinha evoluido para esse formato mais rigoroso independentemente. Auditoria em 2026-07-23 detectou que o AquaPark v2.1.0 (que virou canonico em v2.1.0 do STUDIO-WORKFLOW) era **menos** formal que o Delivery, nao mais.
- Diante de dois paradigmas convivendo, a decisao foi promover o mais rigoroso a canonico agnostico, evitando divergencia silenciosa.

### Adicionado (Added)

- `framework.md` — especificacao normativa do paradigma. Adaptacao agnostica de `delivery/docs/prompt-framework/framework.md` v1.0.0: schema YAML, `kind` (`core/domain/capability/task/shared`), heranca `extends`/`uses` com versao exata, SemVer por ativo, ciclo `draft → reviewed → released → deprecated`, template do ativo, checklist de liberacao. **Nova secao 5 sobre namespace por projeto** (`workflow.*` para agnosticos; `{projeto}.*` para especificos). **Nova secao 11 sobre estrutura recomendada** no repositorio consumidor.
- `shared/system-change-base.md` — ativo `kind: capability`, id `workflow.system-change-base@1.0.0`. Promocao agnostica de `delivery.system-change@1.0.0`. E a base comum que **todas** as especialidades executoras de qualquer projeto herdam.

### Alterado (Changed)

- `prompt-alinhamento.md` — reescrito no schema formal. Agora e ativo `kind: task`, id `workflow.prompt-alignment@2.0.0`. Front matter YAML, `inputs/outputs`, `policy_refs`, criterios de aceite tabulados, registro de revisao. Formato do relatorio essencialmente preservado; adiciona leitura obrigatoria do framework agnostico antes do catalogo local do projeto.
- `architecture-review.md` — reescrito. Funde o ADR do Delivery com o historico da extracao para SSOT central, decisoes de namespace e migracao v2.1.0 → v3.0.0.
- `README.md` — reescrito para refletir a nova estrutura (`framework.md`, `shared/`, novos arquivos) e a versao do repositorio.

### Removido (Removed)

- `specification.md` — absorvido por `framework.md`. Respondia pergunta similar (princípios/governança do framework), agora unificado.
- `template-especialidade.md` — redundante com `framework.md §3` (contrato do ativo, com template de front matter e secoes obrigatorias).

### Preservado (Unchanged)

- `COMO-INTERAGIR-COM-ROBSON.md` — nao alterado. E ortogonal ao paradigma de prompt: regras de comportamento com o Robson (idioma, re-ancora, erro silencioso, docs vivos, ambiente/deploy, rollover PATCH 99, tom) valem em qualquer paradigma.

### Impacto nos projetos consumidores

- **Frente 2 (imediata):** atualizar stubs dos 5 projetos citando os arquivos novos e a versao v3.0.0. Mecanica.
- **Frente 3 (por projeto, com ok separado):**
  - Delivery System: `catalogo-especialidades.md` local ja esta no schema; renomear `extends: delivery.system-change@1.0.0` → `extends: workflow.system-change-base@1.0.0` em cada especialidade e deprecar o `pilots/delivery-system-change.md` local (o dono agora e o STUDIO-WORKFLOW).
  - AquaPark, Studio UX: `catalogo-especialidades.md` e `especialidades/*.md` locais em markdown livre → migrar para o schema formal. Cada especialidade recebe front matter, `extends: workflow.system-change-base@1.0.0`, `inputs/outputs`, criterios de aceite tabulados.
  - Financas Pessoais, IA Studio: ainda sem catalogo local. Nao ha migracao — criam catalogo direto no schema quando fizer sentido.

### Nao incluido nesta versao

- Git remoto proprio para `STUDIO-WORKFLOW` (segue como pasta local `C:\Users\Flowspec\Documents\STUDIO-WORKFLOW`). Promocao para remoto e fácil quando/se justificar.
- Ferramenta/script/hook que valide se um projeto esta consumindo a versao declarada, ou que faca resolucao automatica de `extends`/`uses`. Hoje e convencao documental.
- Migracao automatica de catalogos existentes: e frente por projeto, com aprovacao explicita.

---

## [2.1.0] — 2026-07-23

Extracao inicial do metodo para repositorio proprio, agnostico e unico (`STUDIO-WORKFLOW`). Eliminava a divergencia silenciosa entre copias que ja existia entre `AquaPark`, `Studio UX` e demais projetos, adotando como canonico o formato markdown livre do AquaPark v2.1.0. **Superada pela v3.0.0**, que adotou o paradigma mais rigoroso ja em uso no Delivery System.

### Origem
- **Base canonica:** a versao v2.1.0 do framework do AquaPark (a mais evoluida das copias markdown livres — tinha catalogo separado, `specification.md`, `architecture-review.md`, SemVer proprio e classificacao por missao/responsabilidade coesa).
- **Versao descontinuada:** a versao anterior/simples que vivia em `Studio UX` como um unico `docs/prompt-framework/prompt-alinhamento.md` — cobria menos principios, nao tinha catalogo proprio, contrato de saida ou ADR.
- **Divergencia silenciosa detectada e resolvida:** os `COMO-INTERAGIR-COM-ROBSON.md` do AquaPark e do Studio UX ja haviam divergido (o do AquaPark ganhou a regra do "Rollover do PATCH no 99"; o do Studio UX ainda nao tinha). A versao do AquaPark, mais completa, virou canonica.

### Adicionado (Added)
- `README.md`, `specification.md`, `prompt-alinhamento.md` (markdown livre), `architecture-review.md`, `template-especialidade.md`, `COMO-INTERAGIR-COM-ROBSON.md`, `CHANGELOG.md`.

### Limitacao reconhecida em retrospecto

- Nao previa a existencia de um paradigma mais formal ja em uso no Delivery System. A auditoria posterior levou a v3.0.0.

---

*Formato de futuras entradas: `## [X.Y.Z] — YYYY-MM-DD` com secoes `### Adicionado`, `### Alterado`, `### Removido`, `### Corrigido`, e um resumo de uma linha do "por que" no topo da versao.*
