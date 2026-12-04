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
    for (const n of ['src/IconeAnimado.tsx', 'src/components/animate-ui/icons/layout-dashboard.tsx', 'src/components/animate-ui/icons/users-round.tsx', 'src/components/animate-ui/icons/log-out.tsx'])
      expect(names).toContain(n);
    const manifest=JSON.parse(files.find((f)=>f.name==='package.json')!.content);
    expect(manifest.dependencies).toMatchObject({'@animate-ui/react':'2.4.6',motion:'14.14.0',react:'19.3.1','react-dom':'19.3.1'});
    expect(manifest.devDependencies).toMatchObject({'@types/react':'19.3.3','@types/react-dom':'19.3.0'});
    const app = files.find((f) => f.name === 'src/App.tsx')!.content;
    expect(app).not.toContain('design-system/liquid-glass/engine/nivoo');
    expect(app).toContain("from '@liqui-design/glass'");
    expect(app).toContain('export function Surface');
    expect(app).toContain('export function GlassControl');
    expect(app).toContain('export function GlassInput');
    expect(app).toContain('className="lg-nav"');
    expect(app).toContain('aria-current={active ? \'page\' : undefined}');
    expect(app).toContain('<IconeAnimado nome="layout-dashboard" />');
    expect(app).not.toMatch(/[◈◎✎⇦]/);
    const adapter = files.find((f) => f.name === 'src/IconeAnimado.tsx')!.content;
    expect(adapter).toContain("from '@animate-ui/react/icons'");
    for (const icon of ['layout-dashboard', 'users-round', 'plus', 'log-out']) {
      expect(files.find((f) => f.name === `src/components/animate-ui/icons/${icon}.tsx`)!.content).toContain('IconWrapper');
    }
    const main=files.find((f)=>f.name==='src/main.tsx')!.content;
    expect(main).toContain('<MotionConfig reducedMotion="user">');
    expect(files.find((f) => f.name === 'src/app.css')!.content).toContain('.lg-side-inner button');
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
      expect(lines.join('\n')).toContain('dados fictícios');
      // Gravou o App do esqueleto em algum lugar do contexto do worktree.
      const found = fs.readdirSync(root, { recursive: true } as any) as string[];
      expect(found.some((p) => String(p).endsWith('App.tsx'))).toBe(true);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });
});
