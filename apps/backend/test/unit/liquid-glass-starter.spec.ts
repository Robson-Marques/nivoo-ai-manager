import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { liquidGlassStarterFiles, liquidGlassStarterContext } from '../../src/projects/liquid-glass-starter';

describe('Esqueleto Liquid Glass', () => {
  it('entrega uma fundação React que usa o motor de vidro em todas as telas', () => {
    const files = liquidGlassStarterFiles();
    const names = files.map((f) => f.name);
    for (const n of ['README.md', 'package.json', 'index.html', 'src/App.tsx', 'src/screens/Login.tsx', 'src/screens/Workspace.tsx'])
      expect(names).toContain(n);
    const app = files.find((f) => f.name === 'src/App.tsx')!.content;
    expect(app).not.toContain('design-system/liquid-glass/engine/nivoo');
    expect(app).toContain('Static DOM surface');
    expect(app).toContain('export function Surface');
    expect(app).toContain('export function GlassControl');
    expect(app).toContain('export function GlassInput');
    expect(app).toContain('className="lg-nav"');
    // Login usa a MESMA superfície de vidro, não um card chapado.
    const login = files.find((f) => f.name === 'src/screens/Login.tsx')!.content;
    expect(login).toContain('Surface');
    expect(login).not.toMatch(/<div className="card"/);
    // README fixa a regra de todas as telas, inclusive login.
    const readme = files.find((f) => f.name === 'README.md')!.content;
    expect(readme).toMatch(/login/i);
    expect(readme).toContain('Surface');
    expect(readme).toContain('navegação persistente');
    expect(readme).toContain('Ações comuns continuam em vidro');
  });

  it('materializa no worktree e instrui o uso, mas é inerte sem worktree', () => {
    expect(liquidGlassStarterContext(undefined)).toEqual([]);
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'nivoo-starter-'));
    try {
      const lines = liquidGlassStarterContext(root);
      expect(lines.length).toBeGreaterThan(0);
      expect(lines.join('\n')).toContain('liquid-glass-starter');
      // Gravou o App do esqueleto em algum lugar do contexto do worktree.
      const found = fs.readdirSync(root, { recursive: true } as any) as string[];
      expect(found.some((p) => String(p).endsWith('App.tsx'))).toBe(true);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });
});
