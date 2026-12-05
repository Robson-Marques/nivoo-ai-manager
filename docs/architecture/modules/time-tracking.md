# Time tracking de trabalhos e conversas

ID: `nivoo.time-tracking` · Estado: ativo

## Responsabilidade e limite

Registrar o tempo decorrido nas respostas da conversa e somar a duração das
tentativas dos trabalhos. Isto é tempo de execução da IA/agente, não folha de
ponto ou tempo humano de trabalho.

## Métricas

- Cada resposta guarda `createdAt`, `startedAt` e `completedAt`. A interface
  calcula duração total, preparação antes da chamada e intervalo após acioná-la.
- `Job.activeSeconds` acumula `elapsedSec` quando uma tentativa termina e é
  persistida. O limite de tempo do trabalho usa o mesmo contador.
- `GET /projects/:pid/jobs/:jid/report` devolve `tempoAtivoSeg`.
- A tela do trabalho exibe “Tempo ativo da IA”, inclusive após conclusão,
  bloqueio ou espera por aprovação. O andamento também exibe a tentativa atual.
- Espera na fila, espera por serviço e espera de aprovação não entram em
  `activeSeconds`.

## Fontes autoritativas e consumidores

| Caminho | Responsabilidade | Consumidores |
|---|---|---|
| `apps/backend/prisma/schema.prisma` | `Job.activeSeconds` persistido | worker, limites e API |
| `apps/backend/src/worker/step-executor.service.ts` | soma do tempo terminal de cada tentativa | relatório e andamento |
| `apps/backend/src/jobs/jobs.service.ts` | campo `tempoAtivoSeg` do relatório | API e integrações |
| `apps/backend/src/jobs/jobs.controller.ts` | publica `activeSeconds` no evento SSE | interface de andamento |
| `apps/web/src/pages/Projeto.tsx` | duração da conversa e tempo ativo do job | usuário do projeto |
| `docs/API.md` | contrato HTTP | clientes da API |

## Verificação e limites

O registro por trabalho é persistido em segundos e soma tentativas encerradas;
durante uma tentativa em curso, a linha “Rodando há” mostra o intervalo atual.
Não representa tempo de parede contínuo da fila nem mede a atividade humana.
O limite por duração usa `Job.activeSeconds`; a linha de limite explícito é
coberta em `apps/backend/test/unit/executor-boundaries.spec.ts`. Compilação do
backend e web confirma os contratos de API e apresentação.
