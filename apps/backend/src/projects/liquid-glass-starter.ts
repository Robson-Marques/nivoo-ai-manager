import * as fs from 'node:fs';
import * as path from 'node:path';
import { writeSessionContextFile } from '../common/session-context-file';

/** A ready, buildable React + Vite + TypeScript foundation that renders real
 * Liquid Glass on every screen using the engine the platform already ships in
 * design-system/liquid-glass/engine. It is the starting point for new Liquid
 * Glass UIs, not a decorative sample. Verified to compile and render. */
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
    '## Esqueleto Liquid Glass pronto (fundação que já renderiza vidro real)',
    'Em contexto/templates-nivoo/liquid-glass-starter/ há um projeto React + Vite + TypeScript que JÁ renderiza Liquid Glass de verdade em todas as telas (login, shell, dashboard, lista e formulário), usando o motor de design-system/liquid-glass/engine. Ele compila e renderiza como está — não é exemplo decorativo. Leia o README.md dele.',
    'Projeto NOVO de interface Liquid Glass: use esse esqueleto como fundação — copie-o para a raiz do projeto e construa as telas reais ADICIONANDO conteúdo dentro de NivooGlassSurface (use o wrapper Surface de src/App.tsx), com os dados e a API reais. Preserve a navegação persistente, o fundo ambiente em camadas e a matriz de materiais do README. Não troque o layout de vidro por card chapado nem reimplemente o efeito óptico com CSS.',
    'Projeto EXISTENTE: não sobrescreva o que já funciona; migre as telas para o mesmo padrão (NivooGlassRoot/NivooGlassBackdrop/NivooGlassSurface em toda tela, inclusive login).',
  ];
}
