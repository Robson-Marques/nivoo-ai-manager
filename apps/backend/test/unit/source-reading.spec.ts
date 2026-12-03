import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { execFileSync } from 'node:child_process';
import { sha256 } from '../../src/common/hash';
import { hasCodeChanges, validateStructuralReadManifest } from '../../src/worker/executor/source-reading';

describe('recibo de leitura estrutural', () => {
  function fixture() {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'nivoo-source-reading-'));
    const source = 'export const answer = 42;\n';
    const target = path.join(root, 'src');
    fs.mkdirSync(target, { recursive: true });
    fs.writeFileSync(path.join(target, 'answer.ts'), source);
    fs.mkdirSync(path.join(root, 'out'));
    return { root, source };
  }

  it('aceita somente intervalos consecutivos do início ao EOF', () => {
    const { root, source } = fixture();
    fs.writeFileSync(path.join(root, 'out', 'leitura-estrutural.json'), JSON.stringify({
      versao: 1,
      status: 'leitura-integral-concluida-antes-da-edicao',
      arquivos: [{ caminho: 'src/answer.ts', papel: 'componente', totalCaracteres: source.length, intervalos: [{ inicio: 0, fim: source.length }], sha256: sha256(source) }],
    }));
    expect(validateStructuralReadManifest(root)).toEqual({ ok: true, files: ['src/answer.ts'] });
  });

  it('rejeita localização sem leitura integral', () => {
    const { root, source } = fixture();
    fs.writeFileSync(path.join(root, 'out', 'leitura-estrutural.json'), JSON.stringify({
      versao: 1,
      status: 'leitura-integral-concluida-antes-da-edicao',
      arquivos: [{ caminho: 'src/answer.ts', papel: 'componente', totalCaracteres: source.length, intervalos: [{ inicio: 0, fim: 10 }], sha256: sha256(source) }],
    }));
    expect(validateStructuralReadManifest(root)).toMatchObject({ ok: false });
  });

  it('aceita edição que mudou o tamanho após a leitura declarada', () => {
    const { root, source } = fixture();
    const changed = source + 'export const extra = true;\n';
    fs.writeFileSync(path.join(root, 'src', 'answer.ts'), changed);
    fs.writeFileSync(path.join(root, 'out', 'leitura-estrutural.json'), JSON.stringify({
      versao: 1,
      status: 'leitura-integral-concluida-antes-da-edicao',
      arquivos: [{ caminho: 'src/answer.ts', papel: 'componente', totalCaracteres: source.length,
        intervalos: [{ inicio: 0, fim: source.length }], sha256: sha256(source), sha256Atual: sha256(changed) }],
    }));
    expect(validateStructuralReadManifest(root)).toEqual({ ok: true, files: ['src/answer.ts'] });
  });

  it('rejeita edição posterior sem hash atualizado', () => {
    const { root, source } = fixture();
    fs.writeFileSync(path.join(root, 'src', 'answer.ts'), source + 'mudança');
    fs.writeFileSync(path.join(root, 'out', 'leitura-estrutural.json'), JSON.stringify({
      versao: 1,
      status: 'leitura-integral-concluida-antes-da-edicao',
      arquivos: [{ caminho: 'src/answer.ts', papel: 'componente', totalCaracteres: source.length,
        intervalos: [{ inicio: 0, fim: source.length }], sha256: sha256(source) }],
    }));
    expect(validateStructuralReadManifest(root)).toMatchObject({ ok: false });
  });

  it('não exige recibo de leitura quando a sessão só escreveu documentação ou relatório', () => {
    const { root, source } = fixture();
    const git = (...args: string[]) => execFileSync('git', args, { cwd: root, stdio: 'pipe' });
    git('init', '-q');
    git('-c', 'user.name=Teste', '-c', 'user.email=teste@example.invalid', 'add', 'src/answer.ts');
    git('-c', 'user.name=Teste', '-c', 'user.email=teste@example.invalid', 'commit', '-qm', 'base');
    expect(hasCodeChanges(root)).toBe(false);
    fs.mkdirSync(path.join(root, 'docs'));
    fs.writeFileSync(path.join(root, 'docs', 'revisao.md'), 'revisão');
    expect(hasCodeChanges(root)).toBe(false);
    fs.writeFileSync(path.join(root, 'src', 'answer.ts'), source + 'mudança');
    expect(hasCodeChanges(root)).toBe(true);
  });
});
