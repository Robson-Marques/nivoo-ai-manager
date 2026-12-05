# Planejador: seleção visual e reparo de validação

Estado: correção local; ainda precisa de publicação no Nivoo e de comprovação em uma conversa real.

## Falhas observadas

- O planejador podia pedir um print mesmo quando o projeto já fornecia um perfil visual estruturado. A regra dizia para respeitar o perfil, mas não dizia que a ausência de uma imagem citada não bloqueia o plano.
- Quando o validador rejeitava uma etapa de IA sem `verifyCommand`, o reparo interno recebia apenas instruções genéricas. Na execução observada, a tentativa de reparo repetiu a falha.

## Correções

- `planner/contract.ts` agora manda consultar perfil visual e respostas estruturadas recentes antes de pedir imagem. Um perfil válido e sem escolha posterior conflitante é suficiente; imagem só é solicitada para um detalhe essencial que não esteja representado nos dados estruturados.
- O reparo do `PlannerService` recebe instruções específicas para a etapa que não tem verificação: adicionar comando determinístico que confira seu resultado, ou representar avaliação exclusivamente subjetiva como `MANUAL_APPROVAL`, preservando verificações técnicas e escopo.
- O contrato não permite comandos de sucesso vazio, scripts inventados ou evidência fabricada para contornar a validação.

## Verificação e limites

- O teste unitário verifica que a regra visual chega ao prompt e que o reparo é específico para a rejeição de `verifyCommand` ausente.
- O teste não comprova que um modelo seguirá a regra em uma conversa real. Isso depende de atualização do servidor e de um plano gerado com o perfil do projeto disponível.
- A identidade do perfil só pode ser considerada correta se os dados persistidos corresponderem à escolha do responsável; este ajuste evita pedir um print redundante, mas não reescreve seleções antigas.
