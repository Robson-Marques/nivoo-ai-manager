# Exemplo — Registro-Mestre da Memória Estrutural

> Template agnóstico. O projeto consumidor deve substituir os exemplos por
> fatos confirmados e manter o índice curto.

```yaml
id: <projeto>.system-memory
type: system-memory
status: active
updated_at: YYYY-MM-DD
policy_refs:
  - workflow.structural-documentation@1.0.0
```

## Sistema

- Propósito: `<o que o sistema faz>`
- Limites: `<o que não pertence ao sistema>`
- Baseline: `<path e estado>`
- Blueprint: `<path e estado>`

## Mapa de módulos

| ID | Responsabilidade | Documento | Consumidores |
|---|---|---|---|
| `<projeto>.module.<slug>` | `<responsabilidade>` | `docs/architecture/modules/<slug>.md` | `<IDs>` |

## Arquivos autoritativos de entrada

| Caminho | Responsabilidade | Fonte autoritativa para | Consumidores |
|---|---|---|---|
| `src/<caminho>` | `<função curta>` | `<contrato/comportamento>` | `<módulos>` |

## Operação

- Índice: `docs/operations/index.md`
- Instalação: `docs/operations/installation.md`
- Atualização: `docs/operations/update.md`
- Prévia: `docs/operations/preview.md`

## Registros ativos

| Record ID | Status | Escopo | Próxima ação |
|---|---|---|---|
| `record.<slug>` | `active` | `<módulos/contratos>` | `<próximo marco verificável>` |

## Lacunas e decisões abertas

- `<lacuna ou decisão, com fonte e responsável>`
