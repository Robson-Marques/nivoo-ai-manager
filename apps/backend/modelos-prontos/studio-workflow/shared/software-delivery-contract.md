---
schema: prompt-framework/v1
id: workflow.software-delivery-contract
kind: capability
version: 1.0.0
status: draft
title: Contrato agnostico de software instalavel, atualizavel e conferivel
policy_refs:
  - workflow.framework-spec
  - workflow.structural-documentation@1.0.0
  - project.source-of-truth
owners:
  - project-owner
reviewers:
  - project-owner
change_reason: "Nova capability. Formaliza a entrega operacional minima de qualquer software: instalacao, atualizacao, rollback, dados persistentes, configuracao, healthcheck e previa real. Separa codigo, infraestrutura e ambiente de execucao sem impor stack ou ferramenta."
---

# Contrato de software instalável, atualizável e conferível

## Missão

Definir o que um projeto de software precisa declarar para ser entregue de forma
operável e verificável. O contrato impede que compilação seja confundida com
entrega: um projeto só é considerado pronto quando pode ser instalado, iniciado,
atualizado, conferido e recuperado dentro dos limites que declara.

Este ativo é um contrato do Studio Workflow. Ele não é um instalador, não executa
comandos, não escolhe stack e não transforma o Workflow em dependência de runtime.

## Contexto aceito

O contrato deve ser instanciado no projeto consumidor, com fatos confirmados no
repositório e no ambiente que o projeto declara. Quando um item ainda não existir,
registrar `ausente`, `desconhecido` ou `não-aplicável`; nunca preencher por
suposição.

## Separação de responsabilidades

| Camada | Contém | Não deve esconder |
|---|---|---|
| Código do projeto | aplicação, testes, migrações, scripts próprios e configuração versionada | dependência de serviço externo, segredo ou requisito operacional implícito |
| Infraestrutura | recursos, rede, banco gerenciado, filas, volumes, proxy e políticas de ambiente | comandos de aplicação que só existem na cabeça do operador |
| Ambiente de execução | sistema operacional, runtime, credenciais injetadas, portas, DNS, armazenamento e serviços disponíveis | configuração necessária para instalar ou validar o projeto |

Cada dependência deve apontar para a camada responsável e para a fonte
autoritativa. A mesma informação não deve ser copiada em vários documentos.

## Estrutura recomendada no projeto

Quando o projeto tiver operação própria, preferir esta separação:

```text
docs/operations/
  index.md          # mapa operacional e limites de responsabilidade
  installation.md   # instalação limpa e pré-requisitos
  update.md         # atualização, migração e retorno
  preview.md        # execução para conferência humana
  recovery.md       # backup e recuperação, quando houver persistência
ops/                # scripts/manifestos operacionais reais, quando existirem
```

Os nomes são uma convenção recomendada. O projeto pode usar outra organização se
o índice operacional apontar para as fontes autoritativas e a leitura seletiva
continuar possível.

## Contrato mínimo do software

O índice operacional deve declarar, ou apontar para documento que declare:

| Item | Obrigação |
|---|---|
| Stack e versões | linguagem, runtime, framework e ferramentas em versões verificáveis |
| Dependências do sistema | sistema operacional, serviços, binários, rede e recursos necessários |
| Dependências da aplicação | manifestos, pacotes, serviços externos e versões relevantes |
| Configuração | variáveis esperadas, valores seguros de exemplo e origem; nunca segredos |
| Dados | banco, armazenamento, filas, migrações, retenção e compatibilidade |
| Desenvolvimento | comando real de instalação e comando real de desenvolvimento |
| Produção | comando real de inicialização e modo de execução declarado |
| Saúde | endpoint/comando de healthcheck, dependências verificadas e falha observável |
| Escuta | porta e endereço; porta configurável pelo ambiente quando aplicável |
| Instalação | pré-requisitos, ordem, passos, resultado esperado e diagnóstico de falha |
| Atualização | migrações, preservação de configuração, compatibilidade e validação |
| Rollback | condição de acionamento, procedimento e limites; usar roll-forward quando rollback for impossível |
| Backup/recuperação | política, escopo, restauração testável e perda aceitável, quando houver dados persistentes |

## Artefatos operacionais

Quando aplicável, a entrega deve incluir artefatos reais equivalentes a:

- instalador ou procedimento automatizável de instalação;
- atualizador idempotente;
- configuração de execução;
- arquivo de variáveis de ambiente de exemplo, sem segredos;
- documentação de operação, diagnóstico e recuperação.

Cada artefato deve ser seguro para execução repetida, declarar pré-requisitos
ausentes, não destruir dados silenciosamente e informar a etapa exata que falhou.
Se um artefato não se aplicar, o contrato registra o motivo e a alternativa
observável — não omite o item.

## Atualização sem destruição silenciosa

Uma atualização só pode ser considerada pronta quando:

1. identifica a versão de origem e a versão de destino;
2. aplica migrações na ordem correta e com repetição segura;
3. preserva dados e configuração existentes, salvo mudança aprovada;
4. valida saúde, compatibilidade e comportamento essencial após a mudança;
5. declara o que acontece se a etapa falhar;
6. possui rollback testável ou um procedimento explícito de recuperação/roll-forward;
7. registra backup e restauração quando a operação puder afetar dados persistentes.

Rollback não significa desfazer uma migração destrutiva por mágica. O limite real
deve ser declarado antes da execução e fazer parte do critério de aceite.

## Contrato de prévia

Todo projeto com interface deve declarar como será apresentado para inspeção
humana:

- comando real de instalação;
- comando real de inicialização;
- porta recebida por variável de ambiente, quando o ambiente fornecer porta;
- endereço, rota ou arquivo inicial;
- healthcheck e dependências mínimas;
- mensagem de erro observável quando a prévia não iniciar;
- critério objetivo para considerar a prévia disponível;
- dados de teste e limites conhecidos, sem simular sucesso.

A prévia deve mostrar o produto real e seus comportamentos declarados. Imagem
estática, mockup ou demonstração fictícia não comprova funcionamento. O Workflow
garante que a execução possa ser preparada e apresentada; não cria revisão visual
paralela nem substitui a decisão humana.

## Processo no Workflow

No alinhamento, verificar quando aplicável:

1. estado do contrato operacional e da prévia;
2. stack, versões, dependências e configuração sem segredo;
3. instalação, atualização, migração, rollback e recuperação;
4. separação entre código, infraestrutura e ambiente;
5. comandos reais de verificação e critérios observáveis de pronto.

Depois do gate, a especialidade lê os documentos operacionais antes de editar
código ou configuração. Mudança em comando, porta, migração, dependência,
instalação, atualização, prévia ou limite de ambiente atualiza o contrato na
mesma mudança.

## Critérios de aceite

| Caso | Resultado esperado |
|---|---|
| Código compila, mas não há instalação reproduzível | Reprovado; registrar a lacuna operacional |
| Projeto persistente sem migração, backup ou recuperação declarados | Reprovado ou explicitamente bloqueado |
| Atualização destrói configuração/dados ou não informa falha | Reprovada |
| Prévia é mockup ou imagem estática | Reprovada como prova de funcionamento |
| Porta, healthcheck ou rota inicial são implícitos | Reprovado; declarar no contrato |
| Dependência pertence à infraestrutura, mas está escondida no código | Reprovado; separar camadas e fonte autoritativa |
| Comando não é executável no ambiente declarado | Reprovado; corrigir ou registrar bloqueio real |
| Rollback impossível por natureza | Aceito somente com limite, backup/recuperação e roll-forward explícitos |

## Como um projeto instancia esta capability

O projeto cria seu índice operacional e aponta a adoção deste contrato por
`policy_refs: [workflow.software-delivery-contract@1.0.0]`. Os detalhes concretos
de stack, comandos, serviços e dados permanecem no projeto consumidor.

## Registro de revisão

| Versão | Estado | Revisão | Impacto |
|---|---|---|---|
| 1.0.0 | draft | Proposto em 2026-11-29 | Cria o contrato agnóstico de software instalável, atualizável, recuperável e conferível; não escolhe stack, não executa comandos e não altera produtos consumidores. |
