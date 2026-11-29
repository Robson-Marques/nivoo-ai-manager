# Exemplo — Registro de módulo

```yaml
id: <projeto>.module.<slug>
type: module-record
status: active
policy_refs:
  - workflow.structural-documentation@1.0.0
```

## Responsabilidade e limite

`<uma frase sobre o que este módulo possui e o que não possui>`

## Entradas e saídas

- Entradas: `<referências a contratos ou fontes>`
- Saídas: `<referências a contratos, eventos ou efeitos>`

## Dependências e consumidores

- Dependências: `<IDs estáveis e caminhos>`
- Consumidores: `<IDs estáveis e caminhos>`

## Contratos, invariantes e dados

- Contratos: `<IDs e links>`
- Invariantes: `<IDs e links>`
- Dados: `<modelos, tabelas, armazenamento e migrações>`

## Arquivos-fonte autoritativos

| Caminho | Responsabilidade curta | Autoridade |
|---|---|---|
| `src/<arquivo>` | `<o que responde>` | `<contrato/comportamento>` |

## Comandos, testes e riscos

- Comandos relevantes: `<comandos reais>`
- Testes: `<paths e cenários>`
- Riscos/lacunas/drift: `<itens ou “nenhum conhecido”>`
