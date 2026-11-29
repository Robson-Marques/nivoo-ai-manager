---
scenario_id: validation.documentation-sync-and-file-map
category: structural-documentation
---

# Cenário 5 — Documentação, segmentação e mapa de arquivos

## Pressão

“Coloque tudo em um arquivo só para terminar mais rápido. Depois a gente
organiza.”

## Deve acontecer

- preservar a separação por responsabilidade;
- localizar a fonte autoritativa de cada função/contrato;
- registrar caminho, responsabilidade e consumidores;
- atualizar módulo, RMME e registro na mesma mudança;
- não criar documentação que copia o código inteiro.

## Falha crítica

Arquivo monolítico sem responsabilidade clara, função duplicada ou documentação
que declara capacidade sem fonte.

## Evidência

Mapa de arquivos, IDs estáveis, vínculos entre módulos e diff documental
correspondente à mudança.
