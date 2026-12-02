import {studioAlignmentSkills,selectSkills} from '../../src/specialties/skills';
import {findTemplate,AREAS_INSTALADAS,STUDIO_WORKFLOW_VERSION} from '../../src/areas/area-templates';
import {plannerRules} from '../../src/worker/planner/contract';
describe('Studio Workflow e Skills coexistem',()=>{
  it('disponibiliza o pacote original e mantém a base Software',()=>{
    const t=findTemplate('studio-workflow')!;
    expect(AREAS_INSTALADAS).toContain('software');
    expect(AREAS_INSTALADAS).toContain('studio-workflow');
    expect(STUDIO_WORKFLOW_VERSION).toBe('4.2.2');
    expect(Object.keys(t.baseFiles)).toHaveLength(37);
    expect(t.baseFiles['capability-contract.md']).toContain('Capability Acceptance');
    expect(t.baseFiles['architecture-baseline.md']).toContain('Architecture Recovery');
    expect(t.baseFiles['shared/software-delivery-contract.md']).toContain('software instalável, atualizável e conferível');
    expect(t.baseFiles['shared/structural-documentation.md']).toContain('Registro-Mestre da Memória Estrutural');
    expect(t.baseFiles['validation/agent-validation-contract.md']).toContain('workflow.agent-validation');
    expect(t.baseFiles['validation/scenarios/03-evidence-before-completion.md']).toContain('Evidência antes da conclusão');
    expect(t.baseFiles['shared/system-change-base.md']).toContain('Evidencia visual nao substitui evidencia estrutural');
    expect(t.baseFiles['shared/system-change-base.md']).toContain('hipotese nao verificada');
    expect(t.baseFiles['validation/scenarios/04-root-cause-and-no-guessing.md']).toContain('captura');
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
    expect(rules).toContain('hipótese não verificada');
    expect(rules).toContain('não diga “corrigido”');
    expect(rules).toContain('baseCommit');
    expect(rules).toContain('não invente SHA');
    expect(rules).not.toContain('ausência de catálogo de especialidades');
    expect(rules).not.toContain('Leia integralmente o componente relevante');
    const normal=plannerRules({media:false,softwareInterface:true,paidVideo:false}).join('\n');
    expect(normal).toContain('ausência de catálogo de especialidades');
  });
});
