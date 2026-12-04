type ReviewState = {
  status: string;
  steps: ReadonlyArray<{ status: string }>;
  approvals: ReadonlyArray<{ status: string; kind: string }>;
};

/** A review is idle only after execution ended and the remaining decision is subjective. */
export function canContinueFromReview(job: ReviewState): boolean {
  const pending = job.approvals.filter((approval) => approval.status === 'PENDENTE');
  return job.status === 'AGUARDANDO_APROVACAO'
    && job.steps.length > 0
    && job.steps.every((step) => step.status === 'CONCLUIDO')
    && pending.length > 0
    && pending.every((approval) => approval.kind === 'CRITERIO_SUBJETIVO');
}
