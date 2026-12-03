import { credenciaisDeTesteParaEntrega, TEXTO_CREDENCIAIS_DE_TESTE } from '../../src/common/test-credentials';
import { removerPortaoVisualLegado, ruleReviewStep } from '../../src/jobs/rule-review';

describe('credenciais sintéticas da prévia', () => {
  it('aceita o formato reservado e prepara o bloco da entrega', () => {
    const texto = [
      '# Credenciais de teste da prévia',
      'Ambiente: prévia',
      'Origem: sintética',
      'Usuário: demo@exemplo.test',
      'Senha: Demo-1234!',
      'Perfil: administrador',
    ].join('\n');
    expect(credenciaisDeTesteParaEntrega(texto)).toContain('Usuário: demo@exemplo.test');
    expect(credenciaisDeTesteParaEntrega(texto)).toContain('Senha: Demo-1234!');
  });

  it('recusa arquivo sem origem sintética ou sem senha', () => {
    expect(credenciaisDeTesteParaEntrega('# Credenciais de teste\nAmbiente: prévia\nUsuário: demo')).toBeNull();
    expect(credenciaisDeTesteParaEntrega('# Credenciais de teste\nAmbiente: produção\nOrigem: sintética\nUsuário: demo\nSenha: x')).toBeNull();
  });

  it('mantém o contrato textual entregue ao executor', () => {
    expect(TEXTO_CREDENCIAIS_DE_TESTE).toContain('out/credenciais-de-teste.md');
    expect(TEXTO_CREDENCIAIS_DE_TESTE).toContain('nunca credenciais de produção');
    expect(TEXTO_CREDENCIAIS_DE_TESTE).toContain('Usuário: previa e Senha: previa');
  });

  it('não transforma a conferência visual em portão automático e limpa o sufixo legado ao retomar', () => {
    expect(removerPortaoVisualLegado('( npm test ) && ( nivoo-conferir-telas --se-houver )')).toBe('( npm test )');
    expect(removerPortaoVisualLegado('( comando-do-projeto ) && ( nivoo-conferir-telas )')).toBe('( comando-do-projeto ) && ( nivoo-conferir-telas )');
  });

  it('separa a revisão técnica da aprovação visual do usuário', () => {
    const prompt = ruleReviewStep([], 'codex-cli').instructions;
    expect(prompt).toContain('a conferência visual da interface pertence ao usuário');
    expect(prompt).toContain('NÃO transforme fotos, capturas');
    expect(prompt).toContain('saúde HTTP');
  });
});
