import * as fs from 'node:fs';
import * as path from 'node:path';
import { writeSessionContextFile } from '../common/session-context-file';

/** Buildable React/Vite reference for NEW projects only. Its fictional domain
 * and login are never a replacement for an existing product. */
export const LIQUID_GLASS_STARTER_VERSION = 4;
const ROOT = path.resolve(__dirname, '../../assets/liquid-glass-starter');
const STARTER_FILES = [
  'README.md',
  'package.json',
  'vite.config.ts',
  'tsconfig.json',
  'index.html',
  'src/main.tsx',
  'src/IconeAnimado.tsx',
  'src/components/animate-ui/icons/layout-dashboard.tsx',
  'src/components/animate-ui/icons/users-round.tsx',
  'src/components/animate-ui/icons/plus.tsx',
  'src/components/animate-ui/icons/log-out.tsx',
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
    '## Referência de partida Liquid Glass para projeto novo',
    'Em contexto/templates-nivoo/liquid-glass-starter/ há uma fundação React 19 + Vite + TypeScript com Motion e Animate UI prontos. Ícones vêm do registry animado oficial e entram por callsite; não desenhe ícones nem use emoji como substitutos. Login, clientes e textos são dados fictícios de demonstração e nunca representam o domínio aprovado de outro projeto.',
    'Use somente em projeto novo e vazio, substituindo fluxo fictício por requisitos, API, telas e dados reais antes da entrega. Preserve a navegação alcançável, a cena atrás das superfícies e o contrato óptico aprovado. Não copie o login de demonstração para um produto existente.',
  ];
}
