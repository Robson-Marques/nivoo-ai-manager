# Revisao Arquitetural — Prompt Engineering Framework

**Versao do framework avaliada:** 1.0.0 (paradigma) / v3.0.0 do repositorio `STUDIO-WORKFLOW`
**Data:** 2026-07-23
**Escopo:** padrao organizacional agnostico de produto, modelo e linguagem, para pedidos feitos por pessoas a IAs que trabalham nos projetos do Robson.
**Fora de escopo:** prompts runtime, agentes SDR, atendimento, automacoes e IA interna de qualquer produto.

## Historico e origem

O `STUDIO-WORKFLOW` nasceu em 2026-07-23 como pasta local para eliminar divergencia silenciosa entre copias do metodo de intake espalhadas pelos projetos do Robson (AquaPark, Studio UX, IA Studio, Financas Pessoais, Delivery System).

Na primeira versao (v2.1.0), o repositorio adotou como canonico o formato do AquaPark v2.1.0 — documental puro, sem schema formal. Poucas horas depois, a auditoria do Delivery System revelou que **naquele repositorio** o framework havia evoluido para um paradigma mais formal (v1.0.0 do "Prompt Engineering Framework"), com schema YAML, tipos (`core/domain/capability/task/shared`), heranca linear via `extends`, reuso via `uses`, SemVer por ativo, ciclo de vida (`draft -> reviewed -> released -> deprecated`) e casos de aceite tabulados.

Diante da escolha entre manter o formato mais leve (v2.1.0) ou promover o mais formal, a decisao foi **adotar o paradigma do Delivery como novo canonico** — evoluindo `STUDIO-WORKFLOW` para v3.0.0. O AquaPark era mais leve; o Delivery era mais formal e ja produziu resultados consistentes em producao. Downgrade seria regressao; convivencia entre paradigmas seria divergencia silenciosa por outro nome.

## Diagnostico

O repositorio de cada projeto concentra instrucoes de trabalho em regras, documentacao e contexto de tarefa. Essas instrucoes governam como a IA analisa, altera e valida o sistema; elas sao diferentes dos prompts runtime que atendem clientes ou chamam modelos dentro do produto.

Sem um contrato comum agnostico, cada projeto reproduzia sua propria versao do metodo — que divergia no tempo. O framework deve referenciar as fontes de verdade de cada projeto sem copia-las nem interferir no comportamento runtime, e deve ser um contrato **unico** para todos os projetos.

## Fragilidades que o framework resolve

| Fragilidade | Consequencia | Decisao no framework |
|---|---|---|
| Instrucoes repetidas em varios prompts | Divergencia e manutencao cara | Heranca linear e blocos reutilizaveis com versao fixa (`extends`/`uses`) |
| Regras fixas misturadas com pedido pontual | Contexto grande, desatualizado e dificil de revisar | Separacao entre contrato do ativo, contexto da tarefa e politica externa |
| Ordem de composicao implicita | Conflitos silenciosos entre instrucoes | Precedencia e algoritmo de resolucao definidos (framework §4) |
| Mudanca textual sem classificacao | Quebra comportamental sem aviso | SemVer por ativo, registro de alteracao e revisao obrigatoria |
| Regras locais copiadas para a base comum | Framework deixa de ser portavel | Referencias a politicas externas via `policy_refs`, nunca copia de conteudo |
| Especialistas criados por variacao livre | Responsabilidades misturadas | Taxonomia de especializacoes e criterio de coesao (framework §6) |
| Alinhador dispara trabalho antes do acordo | Auditoria ou agente executa fora do escopo aprovado | Gate explicito: apenas regras, handoff, catalogo e Git minimo antes do relatorio |
| Alinhador e executor no mesmo ativo | Classificacao pode ser confundida com permissao para alterar | Alinhador (`workflow.prompt-alignment`) independente e especialidades executoras com base comum (`workflow.system-change-base`) |
| Metodo copiado entre repositorios | Divergencia silenciosa entre projetos do mesmo ecossistema | SSOT central agnostico (`STUDIO-WORKFLOW`); cada projeto consome via stubs |

## Arquitetura recomendada

O framework adota quatro camadas de instrucao, resolvidas da mais geral para a mais especifica:

```text
core -> domain -> capability -> task
```

- **core:** principios universais de colaboracao e seguranca que a organizacao realmente controla.
- **domain:** regras comuns a uma area (engenharia, produto).
- **capability:** especialidade coesa (backend, QA, acessibilidade). O ativo agnostico `workflow.system-change-base@1.0.0` e a capability base que todos os projetos herdam.
- **task:** objetivo executavel, entradas, saidas e criterios de aceite. Exemplos: `workflow.prompt-alignment@2.0.0` (agnostico); `aquapark.billing-invoice@X.Y.Z`, `delivery.backend-modules@1.0.0` (especificos por projeto).

Cada ativo possui no maximo um pai em `extends`. Reuso transversal acontece por `uses`, com dependencias nomeadas e versionadas. Essa restricao evita diamantes de heranca e torna a origem de cada instrucao auditavel.

Em qualquer projeto consumidor, a entrada segue duas fases:

```text
pedido natural -> workflow.prompt-alignment -> catalogo local do projeto -> relatorio + selecao -> ok do dono -> especialidade local do projeto (extends workflow.system-change-base)
```

Antes do relatorio, o alinhador le somente framework agnostico (STUDIO-WORKFLOW), regras do projeto, handoff, catalogo local e Git minimo; nao cria agentes, nao abre codigo/pacotes, nao audita o sistema e nao edita arquivos. Cada especialidade executora herda `workflow.system-change-base@1.0.0`, que concentra as regras comuns sem duplicar as regras do repositorio.

## Separacao agnostico x especifico

Consequencia direta da promocao: o repositorio central mantem apenas o que e ortogonal a qualquer projeto; catalogo e especialidades ficam em cada projeto consumidor.

| Camada | Onde vive | Exemplos |
|---|---|---|
| Metodo agnostico (framework) | `STUDIO-WORKFLOW/` | `framework.md`, `prompt-alinhamento.md`, `shared/system-change-base.md`, `COMO-INTERAGIR-COM-ROBSON.md` |
| Catalogo especifico do projeto | `docs/prompt-framework/catalogo-especialidades.md` no repo do projeto | `aquapark`, `delivery`, `studio-ux`, etc. — cada um com seu proprio |
| Especialidade executora do projeto | `docs/prompt-framework/especialidades/<slug>.md` no repo do projeto | `delivery.fiscal`, `aquapark.billing-invoice`, etc. |

O catalogo reflete o dominio do produto; dominio nao e compartilhavel. Centralizar catalogo quebraria a coesao por projeto.

## Decisoes e trade-offs

| Decisao | Problema resolvido | Alternativa descartada | Trade-off aceito |
|---|---|---|---|
| Markdown com front matter YAML | Leitura humana e metadados validaveis | Banco proprietario ou JSON puro | Validacao automatica depende de ferramenta futura |
| Heranca unica | Precedencia previsivel | Heranca multipla | Pode exigir um bloco reutilizavel adicional |
| Dependencia fixada por versao exata | Reproducao de comportamento | Intervalos de versao | Atualizacoes exigem alteracao explicita |
| Politicas por referencia (`policy_refs`) | Nao duplica regras de cada produto | Embutir todas as regras no prompt | A invocacao precisa fornecer a politica referenciada |
| Template unico parametrizavel | Padrao comum sem dezenas de arquivos | Template por especialidade | Algumas secoes ficam opcionais conforme o tipo |
| SSOT agnostico centralizado (`STUDIO-WORKFLOW`) | Elimina divergencia entre copias | Copias mantidas por convencao (v2.1.0) | Cross-repo tem custo cognitivo (1 hop extra por sessao) |
| Namespace por projeto (`workflow.*`, `aquapark.*`, `delivery.*`) | Evita colisao de ids entre catalogos independentes | Namespace unico central | Cada projeto declara e mantem seu proprio prefixo |
| `workflow.system-change-base` como capability comum | Elimina duplicacao das regras comuns a todas as especialidades executoras | Cada especialidade define suas restricoes | Alterar a base afeta todos os projetos consumidores (adocao deliberada) |

## Migracao v2.1.0 -> v3.0.0

- `framework.md` (novo): adaptacao agnostica de `delivery/docs/prompt-framework/framework.md` v1.0.0. Adiciona secao 5 sobre namespace por projeto e secao 11 sobre estrutura recomendada no repositorio consumidor.
- `shared/system-change-base.md` (novo): promocao agnostica de `delivery/docs/prompt-framework/pilots/delivery-system-change.md`. Namespace `workflow.system-change-base@1.0.0`; substitui `delivery.system-change@1.0.0` como base capability.
- `prompt-alinhamento.md` (reescrito, v2.0.0): promocao de `delivery.prompt-alignment@2.0.0` para `workflow.prompt-alignment@2.0.0`. Inclui leitura obrigatoria do framework agnostico antes do catalogo local.
- `architecture-review.md` (este arquivo, reescrito): funde ADR do Delivery com o historico da extracao e as decisoes de namespace/SSOT central.
- `README.md` (reescrito): nova estrutura de arquivos e como cada projeto consome.
- `specification.md` (removido): absorvido por `framework.md` (respondia pergunta similar). Remocao registrada no `CHANGELOG.md`.
- `template-especialidade.md` (removido): redundante com `framework.md §3` (contrato do ativo). Remocao registrada no `CHANGELOG.md`.
- `COMO-INTERAGIR-COM-ROBSON.md`: preservado sem mudanca. E ortogonal ao paradigma de prompt (regras de trabalho com o Robson, nao regras de composicao de ativos).

## Recomendacoes de evolucao

1. **Frente 2** (imediata): atualizar stubs de cada projeto consumidor citando os arquivos novos e a versao v3.0.0.
2. **Frente 3** (por projeto, com ok explicito por projeto):
   - Delivery: renomear `extends: delivery.system-change@1.0.0` para `extends: workflow.system-change-base@1.0.0` em cada especialidade local; atualizar `catalogo-especialidades.md` local; deprecar `pilots/delivery-system-change.md` local (o dono do capability agora e o STUDIO-WORKFLOW).
   - AquaPark, Studio UX: migrar catalogo local + especialidades locais do formato markdown livre para o schema YAML `prompt-framework/v1`. Cada especialidade recebe front matter, `extends: workflow.system-change-base@1.0.0`, `inputs/outputs`, criterios de aceite tabulados.
   - Financas, IA Studio: sem catalogo hoje. Nao ha migracao — criam catalogo direto no schema quando fizer sentido.
3. Adotar o schema apenas para novos prompts ou revisoes relevantes; nao migrar tudo em lote.
4. Criar um resolvedor e um validador somente quando houver dois consumidores reais do formato.
5. Armazenar resultados de avaliacao e aprovacoes junto ao ativo, nunca apenas em conversa ou ferramenta externa.
6. Tratar qualquer conflito entre uma politica externa e uma tarefa como falha visivel de revisao, nunca como fallback silencioso.

## Limites deliberados da v3.0.0

Esta versao define o contrato e a governanca de solicitacoes feitas a IA. Ela nao altera comportamento runtime, nao cria banco de prompts, nao introduz dependencia de modelo e nao substitui regras existentes de cada repositorio. Nao ha git remoto proprio para o STUDIO-WORKFLOW; e pasta local em `C:\Users\Flowspec\Documents\STUDIO-WORKFLOW`, consumida por caminho absoluto pelos stubs de cada projeto.
