import * as fs from 'node:fs';
import * as path from 'node:path';
import { writeSessionContextFile } from '../common/session-context-file';

/** A ready, buildable React + Vite + TypeScript foundation that renders the
 * selected Liquid Glass identity with static CSS/DOM on every screen. It is
 * the starting point for new UIs, not a decorative sample. */
export const LIQUID_GLASS_STARTER_VERSION = 2;
const ROOT = path.resolve(__dirname, '../../assets/liquid-glass-starter');
const STARTER_FILES = [
  'README.md',
  'package.json',
  'vite.config.ts',
  'tsconfig.json',
  'index.html',
  'src/main.tsx',
  'src/app.css',
  'src/App.tsx',
  'src/screens/Login.tsx',
  'src/screens/Workspace.tsx',
] as const;

export function liquidGlassStarterFiles(): Array<{ name: string; content: string }> {
  return STARTER_FILES.map((name) => ({ name, content: fs.readFileSync(path.join(ROOT, name), 'utf8') }));
}

export function liquidGlassStarterContext(worktree?: string): string[] {
  if (!worktree) return [];
  for (const f of liquidGlassStarterFiles()) writeSessionContextFile(worktree, 'templates-nivoo/liquid-glass-starter/' + f.name, f.content);
  return [
    '## Esqueleto Liquid Glass pronto (fundação CSS/DOM local)',
    'Em contexto/templates-nivoo/liquid-glass-starter/ há um projeto React + Vite + TypeScript que aplica a identidade Liquid Glass em todas as telas (login, shell, dashboard, lista e formulário) com DOM semântico, tokens e CSS estático. Ele compila e renderiza como está — não é exemplo decorativo. Leia o README.md dele.',
    'Projeto NOVO de interface Liquid Glass: use esse esqueleto como fundação — copie-o para a raiz do projeto e construa as telas reais adicionando conteúdo dentro de Surface, com os dados e a API reais. Preserve a navegação persistente, o fundo ambiente em camadas e a matriz de materiais do README. Não adicione WebGL, WebGPU, Canvas, shaders, filtros de backdrop ou loops decorativos.',
    'Projeto EXISTENTE: não sobrescreva o que já funciona; migre as telas para o mesmo padrão de Surface/GlassControl/GlassInput em toda tela, inclusive login.',
  ];
}
