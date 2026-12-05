import { codexReasoningEffortArgs,modelEffortKey,projectModelReasoningEffort,supportedReasoningEfforts } from '../../src/providers/model-effort';

describe('preferência de esforço do modelo',()=>{
  it('usa somente os níveis que o catálogo do CLI anunciou',()=>{
    expect(supportedReasoningEfforts({supported_reasoning_levels:[
      {effort:'low'},{effort:'high'},{effort:'xhigh'},{effort:'xhigh'},{effort:'!invalid'},null,
    ]})).toEqual(['low','high','xhigh']);
    expect(supportedReasoningEfforts({supported_reasoning_levels:'xhigh'})).toBeUndefined();
    expect(supportedReasoningEfforts({})).toBeUndefined();
  });

  it('isola a preferência por conector e pelo modelo exato',()=>{
    const project={aiModelEfforts:{
      [modelEffortKey('codex-cli','gpt-6-luna')]: 'xhigh',
      [modelEffortKey('codex-cli','gpt-6.2')]: 'high',
      [modelEffortKey('codex-cli--second','gpt-6-luna')]: 'medium',
    }};
    expect(projectModelReasoningEffort(project,'codex-cli','gpt-6-luna')).toBe('xhigh');
    expect(projectModelReasoningEffort(project,'codex-cli','gpt-6.2')).toBe('high');
    expect(projectModelReasoningEffort(project,'codex-cli','gpt-6.3')).toBeUndefined();
    expect(projectModelReasoningEffort(project,'codex-cli--second','gpt-6-luna')).toBe('medium');
    expect(projectModelReasoningEffort({aiModelEfforts:['xhigh']},'codex-cli','gpt-6-luna')).toBeUndefined();
  });

  it('produces a quoted Codex CLI override and rejects malformed configuration',()=>{
    expect(codexReasoningEffortArgs('xhigh')).toEqual(['-c','model_reasoning_effort="xhigh"']);
    expect(codexReasoningEffortArgs()).toEqual([]);
    expect(()=>codexReasoningEffortArgs('high"\nweb_search="enabled')).toThrow('inválido');
  });
});
