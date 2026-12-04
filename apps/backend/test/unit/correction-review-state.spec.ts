import { canContinueFromReview } from '../../src/jobs/correction-review-state';

const review = {
  status: 'AGUARDANDO_APROVACAO',
  steps: [{ status: 'CONCLUIDO' }],
  approvals: [{ status: 'PENDENTE', kind: 'CRITERIO_SUBJETIVO' }],
};

describe('continuação de correção durante avaliação', () => {
  it('permite corrigir o mesmo trabalho quando só resta a avaliação subjetiva', () => {
    expect(canContinueFromReview(review)).toBe(true);
  });

  it('não interrompe etapa ativa nem aprovação de ação destrutiva', () => {
    expect(canContinueFromReview({ ...review, steps: [{ status: 'EXECUTANDO' }] })).toBe(false);
    expect(canContinueFromReview({ ...review, approvals: [{ status: 'PENDENTE', kind: 'ACAO_DESTRUTIVA' }] })).toBe(false);
    expect(canContinueFromReview({ ...review, approvals: [{ status: 'APROVADO', kind: 'CRITERIO_SUBJETIVO' }] })).toBe(false);
  });
});
