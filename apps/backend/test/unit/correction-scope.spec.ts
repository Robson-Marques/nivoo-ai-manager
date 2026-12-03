import { approvedScopeDocument,readApprovedScope,type ApprovedScope } from '../../src/jobs/approved-scope';

const base:ApprovedScope={
  version:1,
  projectId:'project',
  conversationId:'conversation',
  planMessageId:'plan',
  cutoff:'2026-12-02T18:00:00.000Z',
  approvedAt:'2026-12-02T18:01:00.000Z',
  approvedBy:'operador',
  areaTemplate:'studio-workflow',
  alignment:'Ajustar a tela existente',
  request:{id:'request',content:'Corrigir a tela existente',kind:null},
  visual:{revision:1,profile:null},
};

describe('correção incremental de trabalho',()=>{
  it('preserva o vínculo do trabalho-base no escopo aprovado',()=>{
    const scope={...base,correctionOfJobId:'11111111-1111-4111-8111-111111111111'};
    expect(readApprovedScope(scope,'project')?.correctionOfJobId).toBe(scope.correctionOfJobId);
    expect(approvedScopeDocument(scope)).toContain('correção incremental do trabalho '+scope.correctionOfJobId);
  });

  it('continua aceitando escopos antigos sem vínculo de correção',()=>{
    expect(readApprovedScope(base,'project')?.correctionOfJobId).toBeUndefined();
  });
});
