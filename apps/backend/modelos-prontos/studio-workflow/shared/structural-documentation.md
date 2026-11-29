---
schema: prompt-framework/v1
id: workflow.structural-documentation
kind: shared
version: 1.0.0
status: draft
title: Contrato de Documentação Estrutural Viva e Memória do Projeto
policy_refs:
  - workflow.framework-spec
  - project.source-of-truth
owners:
  - project-owner
reviewers:
  - project-owner
change_reason: "Nova capability documental. Formaliza a memória estrutural do projeto, a nomenclatura dos registros, o inventário de fontes autoritativas, a leitura obrigatória no início de cada trabalho e a atualização sincronizada com mudanças estruturais."
---

# Documentação Estrutural Viva e Memória do Projeto

## Missão

Definir a memória documental que orienta uma IA dentro de um projeto de
software. A memória pertence ao projeto, não à sessão, ao modelo ou à lembrança
da IA. Ela registra a identidade estrutural atual, aponta onde cada
responsabilidade vive e direciona a leitura do código necessário para uma
mudança segura.

Este ativo é o contrato do método. Ele não é a documentação de um produto
específico e não substitui a leitura das fontes autoritativas.

## Nomenclatura canônica

O registro obrigatório chama-se **Registro-Mestre da Memória Estrutural** (RMME).
Sua forma canônica é:

```text
docs/architecture/index.md
```

O RMME é o ponto de entrada obrigatório de todo trabalho. Ele deve conter a
identidade do sistema, a árvore de módulos, os links para os contratos e
invariantes, o inventário de arquivos autoritativos e os registros de trabalho
ativos. Não deve conter a implementação inteira.

Registros complementares usam nomes estáveis:

```text
docs/architecture/modules/<module-id>.md
docs/architecture/records/<YYYY-MM-DD>-<slug>.md
docs/architecture/decisions/<decision-id>.md
```

| Tipo | Nome | Função |
|---|---|---|
| `system-memory` | RMME / `docs/architecture/index.md` | identidade, mapa, estado e navegação obrigatória |
| `module-record` | registro de módulo | responsabilidade, dependências, consumidores, contratos e arquivos |
| `change-record` | registro de mudança | trabalho em andamento, decisão, evidência, riscos e pendências |
| `decision-record` | registro de decisão | decisão arquitetural estável e suas consequências |

O ID do conteúdo é estável mesmo quando o arquivo muda de lugar. O caminho é
referência de navegação; o ID é a identidade usada por outros documentos.

## Contrato do RMME

O índice deve apontar, diretamente ou por links curtos, para:

- propósito, escopo e limites do sistema;
- estado do Baseline e do Blueprint, quando adotados;
- módulos e suas responsabilidades;
- consumidores e relações entre módulos;
- contratos, invariantes, fluxos e dados relevantes;
- inventário de arquivos-fonte autoritativos, com caminho e explicação curta;
- documentos operacionais e contrato de instalação/atualização/prévia;
- registros de mudança ativos, bloqueados ou recentemente concluídos;
- lacunas, drift e decisões que ainda exigem confirmação.

Uma entrada de arquivo deve responder, no mínimo: **qual é o caminho, qual é a
responsabilidade, quem o consome e por que ele é a fonte autoritativa**. Não
registrar arquivos por volume; registrar os arquivos necessários para navegar,
alterar e validar a área.

## Contrato do registro de módulo

Cada documento de módulo deve ser curto e registrar somente:

- ID estável;
- responsabilidade e limite;
- entradas e saídas;
- dependências reais;
- consumidores diretos e compartilhados;
- contratos e invariantes;
- dados envolvidos;
- comandos relevantes;
- testes relacionados;
- arquivos-fonte autoritativos;
- riscos, lacunas e drift conhecidos.

O registro aponta para a fonte. Ele não duplica código, regra de negócio,
configuração ou documentação externa. Se a área ficar grande, promover fluxos,
contratos ou invariantes compartilhados para arquivos próprios.

## Registro de mudança e continuidade

Toda frente estrutural ou trabalho que possa ser retomado deve criar ou atualizar
um `change-record` em `docs/architecture/records/`. O registro deve conter:

- `record_id` estável e `status` (`active`, `blocked`, `completed` ou `superseded`);
- pedido, escopo e fora de escopo;
- módulos, consumidores, contratos e arquivos tocados;
- decisões tomadas e decisões abertas;
- evidências e comandos previstos/executados pelo ambiente;
- riscos, lacunas, rollback e próxima ação;
- links para o RMME e para os registros de módulo.

O RMME deve listar todo registro `active` ou `blocked`. Ao retomar um trabalho,
a IA lê o RMME, o `change-record` correspondente e os documentos de módulo
ligados a ele antes de escolher qualquer arquivo. Registro concluído continua
consultável como histórico de decisão, mas não deve ser tratado como estado atual
sem confirmação no RMME e nas fontes autoritativas.

## Protocolo obrigatório de leitura

No início de qualquer trabalho, e novamente após compactação, perda de contexto
ou retomada, seguir esta ordem:

1. regras do projeto e limites do repositório;
2. RMME (`docs/architecture/index.md`);
3. registro de mudança ativo correspondente, se o trabalho já estiver em andamento;
4. documento do módulo afetado;
5. contratos e invariantes relacionados;
6. consumidores e integrações relacionadas;
7. arquivos-fonte autoritativos, testes e documentação operacional.

A IA não lê o repositório inteiro por padrão. Ela amplia a leitura somente ao
encontrar dependência, consumidor, alias, integração, contrato, arquivo gerado ou
lacuna não resolvida. O mapa direciona a leitura; não substitui o código.

## Regras de autoridade

- Nunca inventar módulo, arquivo, dependência, consumidor, capacidade ou estado.
- A fonte autoritativa é apontada, não copiada.
- Divergência entre RMME, registro, código, comportamento e pedido vira `drift`;
  não é resolvida silenciosamente.
- Referência obsoleta recebe `status: superseded` ou é removida na mesma mudança.
- Link quebrado, caminho inexistente e arquivo renomeado são lacunas de documentação.
- `desconhecido` é um estado válido; ausência de evidência não prova ausência.

## Regra de atualização na mesma mudança

Atualizar o RMME, o registro de módulo e/ou o `change-record` na mesma mudança
quando houver alteração em:

- responsabilidade, fronteira ou dependência de módulo;
- contrato público, invariante, fluxo, consumidor ou integração;
- dados, migração, comando, instalação, atualização, prévia ou recuperação;
- arquivo-fonte autoritativo, caminho, alias ou geração de artefato;
- limite arquitetural, decisão de segurança ou critério de validação.

Uma mudança não está completa se o código mudou e o mapa ficou desatualizado.

## Critérios de aceite

| Caso | Resultado esperado |
|---|---|
| Trabalho iniciado sem leitura do RMME | Reprovado; reancorar antes de editar |
| Trabalho em andamento sem leitura do registro ativo | Reprovado; ler o `change-record` correspondente |
| Documento descreve implementação inteira | Reprovado; substituir por referências autoritativas |
| Arquivo relevante sem caminho e responsabilidade | Reprovado; completar inventário |
| Dependência ou consumidor sem evidência | Reprovado; registrar lacuna ou fonte |
| Código muda e mapa não muda | Reprovado; atualizar na mesma mudança |
| Registro antigo contradiz estado atual | Marcar drift/superseded e apontar a decisão atual |
| IA tenta ler o repositório inteiro por padrão | Reprovado; usar leitura seletiva e ampliar por evidência |

## Como um projeto instancia este contrato

O projeto adota `workflow.structural-documentation@1.0.0` por `policy_refs` e
cria o RMME no caminho canônico, salvo decisão documentada no próprio projeto.
O conteúdo real, os IDs de módulos e os registros pertencem ao projeto
consumidor.

## Registro de revisão

| Versão | Estado | Revisão | Impacto |
|---|---|---|---|
| 1.0.0 | draft | Proposto em 2026-11-29 | Cria o RMME, a nomenclatura de registros, o inventário de fontes, a leitura obrigatória e a atualização documental sincronizada; não contém fatos de nenhum produto. |
