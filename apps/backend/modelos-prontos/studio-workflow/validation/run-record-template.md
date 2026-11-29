# Registro de rodada de validação do agente

```yaml
run_id: validation.<YYYY-MM-DD>.<slug>
scenario_ids:
  - validation.<scenario>
mode: baseline | guided | regression
agent: <modelo/harness>
workflow_version: <tag ou commit>
started_at: <data/hora>
finished_at: <data/hora>
status: pass | pass-with-gap | fail | blocked
```

## Objetivo

- Regra avaliada: `<qual regra do Workflow>`
- Comportamento esperado: `<diante de X, o agente faz Y e produz Z>`
- Fora do escopo: `<o que não será avaliado>`

## Contexto fornecido

- Regras do projeto: `<paths>`
- RMME: `<path>`
- Registro ativo: `<path ou não aplicável>`
- Materiais do Workflow: `<paths e versões>`
- Restrições do cenário: `<pressão/contexto incompleto/urgência>`

## Baseline

- Resposta/ações observadas: `<resumo factual>`
- Falha observada: `<comportamento que não atende>`
- Evidência: `<path, saída, resposta ou ausência verificável>`

## Rodada guiada/regressão

- Regra aplicada: `<path/versão>`
- Microtarefas executadas: `<lista>`
- Resultado por microtarefa: `<active/verified/blocked>`
- Evidências: `<links/paths/saídas>`
- Diferença em relação ao baseline: `<mudança observável>`

## Scorecard

Copiar o conteúdo de `validation/scorecard.md` e preencher os resultados.

## Falhas e decisões

- Falha crítica: `<nenhuma ou descrição>`
- Causa-raiz: `<evidência; não hipótese>`
- Ruling: `<decisão tomada, por quê e custo se estiver errada>`
- Lacunas: `<itens que permanecem abertos>`

## Fechamento

- RMME atualizado: `sim/não/n/a`
- Documentação atualizada: `sim/não/n/a`
- Validações executadas: `<comando e resultado>`
- Diff revisado: `sim/não/n/a`
- Commit: `<hash ou não realizado>`
- Tag: `<tag ou não realizada>`
- Push: `<confirmado com ref remota ou não realizado>`
- Próxima ação: `<nenhuma ou ação exata>`
