import * as fs from 'node:fs';
import * as path from 'node:path';
import { execFileSync } from 'node:child_process';
import { sha256 } from '../../common/hash';

export const STRUCTURAL_READ_MANIFEST = 'out/leitura-estrutural.json';

/** A skill may be selected for a review or report without a source edit. */
export function hasCodeChanges(worktree: string): boolean {
  const status = execFileSync('git', ['status', '--porcelain', '-z', '--untracked-files=all'], { cwd: worktree, encoding: 'utf8' });
  return status.split('\0').some(entry => {
    const rel = entry.slice(3).replace(/\\/g, '/');
    return !/^(?:out|contexto|\.nivoo|docs)\//.test(rel) &&
      /\.(?:[cm]?[jt]sx?|css|scss|html?|vue|svelte|py|go|rs|java|kt|sql|php|rb|sh)$/i.test(rel);
  });
}

type ReadRange = { inicio: number; fim: number };
type ReadFile = {
  caminho: string;
  papel: string;
  totalCaracteres: number;
  intervalos: ReadRange[];
  sha256: string;
  sha256Atual?: string;
  consumidores?: string[];
};

type StructuralReadManifest = {
  versao: 1;
  status: 'leitura-integral-concluida-antes-da-edicao';
  arquivos: ReadFile[];
};

function invalid(reason: string): { ok: false; reason: string } {
  return { ok: false, reason };
}

function fullRead(intervals: ReadRange[], total: number): boolean {
  if (!intervals.length || intervals[0].inicio !== 0) return false;
  let cursor = 0;
  for (const range of intervals) {
    if (!Number.isSafeInteger(range.inicio) || !Number.isSafeInteger(range.fim)) return false;
    if (range.inicio !== cursor || range.fim <= range.inicio || range.fim > total) return false;
    cursor = range.fim;
  }
  return cursor === total;
}

/**
 * The model must produce this receipt before a code session can be accepted.
 * This checks the consistency of the agent's declared ranges and the current
 * file hash. A self-reported receipt cannot prove that the agent actually read
 * or understood a source; behavioral verification remains separate evidence.
 */
export function validateStructuralReadManifest(worktree: string): { ok: true; files: string[] } | { ok: false; reason: string } {
  const file = path.join(worktree, STRUCTURAL_READ_MANIFEST);
  if (!fs.existsSync(file)) return invalid(`faltou ${STRUCTURAL_READ_MANIFEST}; busca textual não substitui leitura integral`);

  let value: unknown;
  try {
    value = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return invalid(`${STRUCTURAL_READ_MANIFEST} não é JSON válido`);
  }
  const manifest = value as Partial<StructuralReadManifest>;
  if (manifest.versao !== 1 || manifest.status !== 'leitura-integral-concluida-antes-da-edicao') {
    return invalid(`${STRUCTURAL_READ_MANIFEST} precisa declarar a versão 1 e a leitura integral antes da edição`);
  }
  if (!Array.isArray(manifest.arquivos) || manifest.arquivos.length === 0) {
    return invalid(`${STRUCTURAL_READ_MANIFEST} não lista os arquivos lidos`);
  }

  const seen = new Set<string>();
  for (const item of manifest.arquivos) {
    if (!item || typeof item !== 'object') return invalid('entrada inválida no recibo de leitura estrutural');
    const read = item as ReadFile;
    const rel = read.caminho?.replace(/\\/g, '/');
    if (!rel || rel.startsWith('/') || rel.includes('..') || rel.startsWith('out/') || rel.startsWith('contexto/') || rel.startsWith('.nivoo/')) {
      return invalid(`caminho inválido no recibo de leitura: ${String(read.caminho)}`);
    }
    if (seen.has(rel)) return invalid(`arquivo repetido no recibo de leitura: ${rel}`);
    seen.add(rel);
    if (typeof read.papel !== 'string' || !read.papel.trim()) return invalid(`papel ausente no recibo de leitura: ${rel}`);
    const absolute = path.resolve(worktree, rel);
    if (!absolute.startsWith(path.resolve(worktree) + path.sep) || !fs.existsSync(absolute)) return invalid(`arquivo declarado não existe: ${rel}`);
    let source: string;
    try {
      source = fs.readFileSync(absolute, 'utf8');
    } catch {
      return invalid(`arquivo declarado não é texto UTF-8 legível: ${rel}`);
    }
    if (source.includes('\0')) return invalid(`arquivo binário declarado como fonte: ${rel}`);
    if (!Number.isSafeInteger(read.totalCaracteres) || read.totalCaracteres <= 0) return invalid(`total de caracteres inválido em ${rel}`);
    const currentHash = sha256(source);
    if (typeof read.sha256 !== 'string' || !/^[a-f0-9]{64}$/i.test(read.sha256)) return invalid(`hash da leitura inválido em ${rel}`);
    const hashMatchesRead = read.sha256.toLowerCase() === currentHash && read.totalCaracteres === source.length;
    const hashMatchesAfterEdit = typeof read.sha256Atual === 'string' && /^[a-f0-9]{64}$/i.test(read.sha256Atual) && read.sha256Atual.toLowerCase() === currentHash;
    if (!hashMatchesRead && !hashMatchesAfterEdit) return invalid(`hash divergente em ${rel}; registre sha256Atual se o arquivo mudou depois da leitura`);
    if (!Array.isArray(read.intervalos) || !fullRead(read.intervalos, read.totalCaracteres)) return invalid(`intervalos incompletos em ${rel}; a leitura precisa cobrir 0..${read.totalCaracteres}`);
    if (read.consumidores !== undefined && (!Array.isArray(read.consumidores) || read.consumidores.some(c => typeof c !== 'string'))) return invalid(`consumidores inválidos em ${rel}`);
  }
  return { ok: true, files: [...seen] };
}
