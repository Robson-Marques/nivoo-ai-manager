# Exemplo — Índice operacional

```yaml
id: <projeto>.software-delivery
type: software-delivery-contract
status: active
policy_refs:
  - workflow.software-delivery-contract@1.0.0
```

## Matriz mínima

| Item | Fonte autoritativa | Estado |
|---|---|---|
| Stack e versões | `docs/operations/installation.md` | `existente/parcial/desconhecido` |
| Dependências do sistema | `docs/operations/installation.md` | `...` |
| Variáveis sem segredo | `.env.example` | `...` |
| Migrações e persistência | `docs/operations/update.md` | `...` |
| Healthcheck e porta | `docs/operations/preview.md` | `...` |
| Backup e recuperação | `docs/operations/recovery.md` | `...` |

## Comandos reais

- Instalação: `<comando ou procedimento>`
- Desenvolvimento: `<comando>`
- Produção: `<comando>`
- Prévia: `<comando>`
- Verificação: `<comando>`

## Limites

- Código do projeto: `<paths>`
- Infraestrutura: `<paths ou serviço>`
- Ambiente de execução: `<requisitos externos>`
- Rollback/roll-forward: `<procedimento e limite real>`
