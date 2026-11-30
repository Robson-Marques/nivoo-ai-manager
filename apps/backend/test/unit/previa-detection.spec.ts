import { PreviaService } from '../../src/previa/previa.service';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';

describe('detecção da prévia', () => {
  it('não serve a raiz de um app Vite como site estático quando há código TSX', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nivoo-previa-vite-'));
    try {
      fs.writeFileSync(path.join(dir, 'index.html'), '<script type="module" src="/src/main.tsx"></script>');
      fs.writeFileSync(path.join(dir, 'vite.config.ts'), 'export default {};');
      fs.writeFileSync(path.join(dir, 'nivoo-previa.json'), JSON.stringify({ tipo: 'estatico', pasta: '.' }));
      fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ scripts: { dev: 'vite' } }));

      expect(PreviaService.comoRodar(dir)).toMatchObject({
        tipo: 'servidor',
        origem: 'package.json (script "dev")',
        comando: 'npm run dev -- --port $PORT --host 127.0.0.1 --strictPort',
      });
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('preserva um site compilado explicitamente apontado para dist', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nivoo-previa-dist-'));
    try {
      fs.mkdirSync(path.join(dir, 'dist'));
      fs.writeFileSync(path.join(dir, 'dist', 'index.html'), '<h1>ok</h1>');
      fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ scripts: { dev: 'vite' } }));
      fs.writeFileSync(path.join(dir, 'nivoo-previa.json'), JSON.stringify({ tipo: 'estatico', pasta: 'dist' }));

      expect(PreviaService.comoRodar(dir)).toMatchObject({ tipo: 'estatico', pasta: 'dist', origem: 'nivoo-previa.json' });
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('preserva o comando e o build de um servidor explicitamente configurado', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nivoo-previa-servidor-'));
    try {
      fs.writeFileSync(path.join(dir, 'nivoo-previa.json'), JSON.stringify({
        install: 'npm ci',
        build: 'npm run build',
        command: 'node server/index.mjs --previa',
        portEnv: 'PORT',
        path: '/',
      }));

      expect(PreviaService.comoRodar(dir)).toMatchObject({
        tipo: 'servidor',
        origem: 'nivoo-previa.json',
        instalar: 'npm ci',
        build: 'npm run build',
        comando: 'node server/index.mjs --previa',
        portEnv: 'PORT',
      });
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
