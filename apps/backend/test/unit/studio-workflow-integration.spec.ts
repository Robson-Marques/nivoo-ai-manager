import {studioAlignmentSkills,selectSkills} from '../../src/specialties/skills';
import {findTemplate,AREAS_INSTALADAS,STUDIO_WORKFLOW_VERSION} from '../../src/areas/area-templates';
import {plannerRepairRules,plannerRules} from '../../src/worker/planner/contract';
describe('Studio Workflow e Skills coexistem',()=>{
  it('disponibiliza o pacote original e mantém a base Software',()=>{
    const t=findTemplate('studio-workflow')!;
    expect(AREAS_INSTALADAS).toContain('software');
    expect(AREAS_INSTALADAS).toContain('studio-workflow');
    expect(STUDIO_WORKFLOW_VERSION).toBe('4.2.2');
    expect(Object.keys(t.baseFiles)).toHaveLength(38);
    expect(t.baseFiles['capability-contract.md']).toContain('Capability Acceptance');
    expect(t.baseFiles['architecture-baseline.md']).toContain('Architecture Recovery');
    expect(t.baseFiles['shared/software-delivery-contract.md']).toContain('software instalável, atualizável e conferível');
    expect(t.baseFiles['shared/structural-documentation.md']).toContain('Registro-Mestre da Memória Estrutural');
    expect(t.baseFiles['validation/agent-validation-contract.md']).toContain('workflow.agent-validation');
    expect(t.baseFiles['validation/scenarios/03-evidence-before-completion.md']).toContain('Evidência antes da conclusão');
    expect(t.baseFiles['validation/scenarios/07-interface-regression.md']).toContain('Regressão de interface móvel');
  });
  it('ativa requisitos e especificação no alinhamento e preserva as três orientações na capacidade',()=>{
    expect(studioAlignmentSkills().map(s=>s.id)).toEqual(expect.arrayContaining(['software-requisitos','software-especificacao']));
    expect(studioAlignmentSkills()).toHaveLength(2);
    const ids=selectSkills({phase:'execution',text:'Entregar dashboard',software:true,media:false,capabilityWork:true}).map(s=>s.id);
    expect(ids).toEqual(expect.arrayContaining(['software-requisitos','software-especificacao','software-contexto-arquitetural']));
    expect(ids).not.toContain('software-revisao-independente');
  });
  it('não contradiz alinhamento, escopo ou aceitação do método',()=>{
    const rules=plannerRules({media:false,softwareInterface:true,studioWorkflow:true,paidVideo:false}).join('\n');
    expect(rules).toContain('Ausência de especialidade segue specialty-creation.md');
    expect(rules).toContain('Não repita aceitação global por slice');
    // Criar um produto no Studio Workflow vai até o FIM (produto completo faseado), não para num piloto.
    expect(rules).toContain('produto COMPLETO E FUNCIONAL');
    expect(rules).toContain('NUNCA entregue só um piloto');
    expect(rules).toContain('NÃO é construção parcial');
    expect(rules).toContain('O campo texto do plano É o Relatório de alinhamento');
    expect(rules).toContain('STUDIO WORKFLOW 4.2.2');
    expect(rules).toContain('shared/software-delivery-contract.md');
    expect(rules).toContain('shared/structural-documentation.md');
    expect(rules).toContain('validação comportamental em validation/');
    expect(rules).toContain('REGRA DE NÃO-SUPOSIÇÃO VISUAL');
    expect(rules).toContain('PROTOCOLO DE COMPREENSÃO');
    expect(rules).toContain('paginando até EOF');
    expect(rules).toContain('hipótese não verificada');
    expect(rules).toContain('não diga “corrigido”');
    expect(rules).toContain('FONTES INDICADAS SÃO OBRIGATÓRIAS');
    expect(rules).toContain('FONTE DA SELEÇÃO VISUAL');
    expect(rules).toContain('A ausência do anexo mencionado não bloqueia o trabalho');
    expect(rules).toContain('não preencha o espaço com comportamento inventado pela IA');
    expect(rules).toContain('build e typecheck não comprovam layout ou interação');
    expect(rules).toContain('asserções objetivas sobre o comportamento alterado e os fluxos adjacentes');
    expect(rules).toContain('Playwright/Chromium e nivoo-roteiros existentes podem ser usados');
    expect(rules).toContain('aprovação estética final pertence ao USUÁRIO');
    expect(rules).not.toContain('NÃO gere etapa cuja verifyCommand abra navegador');
    expect(rules).toContain('baseCommit');
    expect(rules).toContain('não invente SHA');
    expect(rules).not.toContain('ausência de catálogo de especialidades');
    expect(rules).not.toContain('Leia integralmente o componente relevante');
    const normal=plannerRules({media:false,softwareInterface:true,paidVideo:false}).join('\n');
    expect(normal).toContain('ausência de catálogo de especialidades');
  });

  it('corrige especificamente etapas de IA sem verificação determinística',()=>{
    const repair=plannerRepairRules('Etapa conferir-previa usa conector de IA e exige verifyCommand (verificação determinística)').join('\n');
    expect(repair).toContain('"conferir-previa"');
    expect(repair).toContain('comando Bash determinístico');
    expect(repair).toContain('MANUAL_APPROVAL');
    expect(plannerRepairRules('Outro erro de contrato')).toEqual([]);
  });

  it('corrige adoptionFamilies para a Capability estrutural sem alterar critérios alheios',()=>{
    const repair=plannerRepairRules('Critério aceitar: adoptionFamilies deve apontar famílias do contrato estrutural na mesma Capability.').join('\n');
    expect(repair).toContain('mesmo capability.id e capability.contract');
    expect(repair).toContain('somente em um critério COMMAND de phase acceptance');
    expect(repair).toContain('config.adoption.families');
    expect(repair).toContain('Preserve comandos e critérios de outras Capabilities');
    expect(repair).toContain('mantenha explícito esse bloqueio');
  });
});
