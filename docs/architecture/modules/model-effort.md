# Preferência de esforço do modelo

ID: `nivoo.model-effort` · Estado: ativo

## Responsabilidade e limite

Expor e persistir o nível de raciocínio por conexão e modelo, usando somente o
catálogo atual do CLI. A seleção não promete velocidade, qualidade ou cota; ela
encaminha o nível anunciado ao Codex em cada chamada aplicável.

## Fluxo e dependências

1. `ModelCatalogService` lê `codex debug models` e conserva os níveis e o padrão
   anunciados pela conexão.
2. `SeletorModelo` em `apps/web/src/Pecas.tsx` exibe o seletor de esforço quando
   o modelo atual anuncia níveis. “Padrão” limpa a preferência salva.
3. `ProjectsService.update` valida o nível contra o catálogo do modelo exato e
   persiste em `Project.aiModelEfforts`, indexado por conexão e modelo.
4. Planejador, executor e revisão Goldfish leem somente a chave desse conector
   e desse modelo. O Codex CLI recebe `model_reasoning_effort` por configuração
   local da chamada; não altera o arquivo global da conta.

## Fontes autoritativas e consumidores

| Caminho | Responsabilidade | Consumidores |
|---|---|---|
| `apps/backend/src/providers/model-catalog.service.ts` | Níveis reais reportados pelo CLI | endpoint de catálogo e validação do PATCH |
| `apps/backend/src/providers/model-effort.ts` | Chave, leitura segura, parsing e argumento CLI | projeto, planejador, executor, Codex e Goldfish |
| `apps/backend/src/projects/projects.service.ts` | Validação e persistência | PATCH `/projects/:pid` |
| `apps/backend/src/worker/planner.service.ts` | Esforço nas chamadas de planejamento, reparo e revisão | conversa e revisão independente |
| `apps/backend/src/worker/executor/dispatch.ts` | Esforço para o modelo efetivo da etapa | executor de trabalho |
| `apps/web/src/Pecas.tsx` | Seletor e rótulos em português | cabeçalho e ajustes do projeto |
| `apps/backend/prisma/schema.prisma` | Preferências persistidas | banco PostgreSQL |

## Invariantes e verificação

- Não deduzir suporte pelo nome do modelo; somente `supported_reasoning_levels`.
- A validação do servidor usa a conexão e o modelo selecionados, não um nível
  arbitrário enviado pelo navegador.
- Mudar modelo ou conexão não reaplica a preferência de outro modelo.
- `apps/backend/test/unit/model-effort.spec.ts` cobre catálogo, escopo da chave
  e codificação da configuração; `goldfish-cli.spec.ts` cobre a revisão isolada.

## Limites

O catálogo é armazenado em cache por uma hora. Uma mudança recente no CLI pode
levar esse tempo para aparecer; um nível ausente não é inventado pelo Manager.
