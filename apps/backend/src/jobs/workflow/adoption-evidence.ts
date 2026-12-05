import * as fs from 'node:fs';
import * as path from 'node:path';
import { resolveInside,caminhoDoProjeto } from '../../common/path-guard';
import { liquidGlassTemplate } from '../../projects/liquid-glass-template';
import type { Adoption } from './adoption-contract';
import { approvedDesign,approvedDesignSource } from '../../projects/approved-design';
import { selectedVisualStyleId } from '../../projects/visual-profile';

type Row={id?:unknown;callsites?:unknown;notApplicable?:unknown;components?:unknown};
const file=(root:string,p:string)=>{const f=resolveInside(root,p);if(!fs.statSync(f).isFile())throw Error('Não é arquivo: '+p);return fs.readFileSync(f,'utf8');};
/** O inventário aponta para o adaptador de identidade que o callsite importa.
 * O engine estático é uma dependência interna, não uma escolha da IA. */
function officialComponentNames():string[]{
  return ['approved-design.tsx'];
}
export function officialAdoptionComponents():string[]{
  return officialComponentNames();
}
/** Especificação canônica do inventário, gravada no worktree para a IA ler em
 * vez de supor o formato. Conjunto fechado de nomes e regras reais da conferência. */
export function adoptionInventorySpec(a:Adoption):string{
  const ativas=a.families.filter(f=>!a.pending.includes(f));
  const pkg=a.packagePath??'design-system/liquid-glass';
  return [
    '# Formato do inventário de adoção Liquid Glass',
    '',
    'Arquivo conferido pela verificação nativa "mapa-de-adocao": `'+a.manifest+'`.',
    'Preencha EXATAMENTE este formato. Não invente campos nem nomes; declare só o que existe no código.',
    '',
    '## Estrutura',
    '```json',
    '{',
    '  "artifact": "'+a.artifact+'",',
    '  "source": "'+a.source+'",',
    '  "revision": "'+a.revision+'",',
    '  "families": [',
    '    { "id": "shell", "callsites": ["<arquivo-consumidor>"], "components": ["approved-design.tsx"] }',
    '  ]',
    '}',
    '```',
    '',
    '## Regras',
    '- Uma entrada por família contratada (campo `id`): '+ativas.join(', ')+'.',
    '- `callsites`: arquivos do CONSUMIDOR (fora de `'+pkg+'/`) que de fato importam o componente; caminhos relativos do projeto, nunca `out/`, `midia/` ou `node_modules/`.',
    '- `components`: apenas nomes do conjunto fechado abaixo. Cada componente precisa ser importado por um dos `callsites` da mesma família.',
    '- `shell` e `controls` exigem `callsites` reais (não aceitam `notApplicable`). Controles e formulários usam elementos semânticos reais e o adaptador aprovado.',
    '- Família sem uso pertinente: `"callsites": []` e `"notApplicable": "<justificativa, mínimo 15 caracteres>"`.',
    '',
    '## Nomes oficiais aceitos em `components` (conjunto fechado)',
    '- `approved-design.tsx`',
    '',
    '## Evidência de adoção na aceitação integrada',
    'O critério de aceitação (COMMAND, ex.: `npm run test:acceptance`) precisa IMPRIMIR no **stdout**, depois que as asserções reais de cada família passarem, uma linha por família contratada, EXATAMENTE neste formato:',
    '```',
    'NIVOO_ADOPTION_EVIDENCE {"family":"shell","passed":true,"scenario":"<cenário real exercitado>"}',
    '```',
    '- Uma linha por família: '+ativas.join(', ')+'.',
    '- `family`: o id da família. `passed`: `true` (só após o teste real passar). `scenario`: texto não-vazio do fluxo exercitado.',
    '- Tem de sair no **stdout do comando** de aceitação. O avaliador lê o stdout — um arquivo em `out/` ou `adoption-coverage.json` NÃO é lido para isso.',
    '- A linha pode vir prefixada por `# ` (comentário TAP do node:test); ambos funcionam. O JSON precisa ser válido e caber em uma linha.',
    '- Emita a evidência a partir das asserções já executadas; não imprima família que o teste não exercitou de verdade.',
    '',
  ].join('\n');
}
export function verifyAdoptionInventory(root:string,a:Adoption,visual?:{profile:unknown;revision:number}):{families:string[];callsites:number;originalFiles:number}{
  const raw=JSON.parse(file(root,a.manifest));
  if(raw.artifact!==a.artifact||raw.source!==a.source||raw.revision!==a.revision||!Array.isArray(raw.families))throw Error('Inventário '+a.manifest+' não corresponde à identidade aprovada. Use exatamente artifact="'+a.artifact+'", source="'+a.source+'", revision="'+a.revision+'" e um array "families".');
  const rows=raw.families as Row[];
  if(rows.length!==a.families.length||new Set(rows.map(r=>r.id)).size!==rows.length||rows.some(r=>typeof r.id!=='string'||!a.families.includes(r.id)))throw Error('Inventário deve cobrir exatamente as famílias contratadas, uma entrada por família (campo "id"): '+a.families.join(', ')+'.');
  const original=a.artifact==='liquid-glass'?liquidGlassTemplate().files.filter(f=>f.name.startsWith('engine/')):[];
  const officialNames=officialComponentNames();
  for(const f of original){
    if(file(root,a.packagePath+'/'+f.name)!==f.content)throw Error('Fonte original divergiu: '+f.name+'. Preserve o pacote e adapte o consumidor.');
  }
  if(a.artifact==='liquid-glass'&&visual){
    const design=approvedDesign(visual.profile,visual.revision);
    if(selectedVisualStyleId(visual.profile)==='liquid-glass'&&!design)throw Error('O perfil Liquid Glass aprovado não pôde ser compilado integralmente; não aceite inventar ou substituir material, composição ou tokens.');
    if(design){
      if(file(root,a.packagePath+'/approved-design.tsx')!==approvedDesignSource(design))throw Error('Raiz do design aprovado foi alterada. Adapte o consumidor, não a identidade aprovada.');
      const profile=JSON.parse(file(root,a.packagePath+'/approved-profile.json'));
      if(JSON.stringify(profile)!==JSON.stringify(design))throw Error('Perfil visual não corresponde à revisão aprovada.');
    }
  }
  let callsites=0;
  for(const row of rows){
    if(!Array.isArray(row.callsites)||row.callsites.some(p=>typeof p!=='string'||caminhoDoProjeto(p)!==p||/^(?:out|midia|node_modules)(?:\/|$)/.test(p)))throw Error('Callsites inválidos em '+row.id+': "callsites" deve listar caminhos relativos do projeto (nunca out/, midia/ ou node_modules/) dos arquivos consumidores reais que usam a família.');
    if(!row.callsites.length){
      if(typeof row.notApplicable!=='string'||row.notApplicable.trim().length<15||row.id==='shell'||row.id==='controls')throw Error('Família '+row.id+': informe "callsites" com os arquivos reais que a usam, ou — exceto shell e controls — "callsites":[] com "notApplicable" explicando por que não se aplica (mínimo 15 caracteres). Não suponha: declare só o que existe no código.');
      continue;
    }
    const contents=(row.callsites as string[]).map(p=>{if(a.packagePath&&(p===a.packagePath||p.startsWith(a.packagePath+'/')))throw Error('Callsite deve pertencer ao consumidor, não ao pacote: '+p);return {p,s:file(root,p)};});callsites+=contents.length;
    if(a.artifact==='liquid-glass'){
      const components=Array.isArray(row.components)?row.components:[];
      const invalid=components.filter(c=>typeof c!=='string'||!officialNames.includes(c));
      if(!components.length||invalid.length)throw Error('Família '+row.id+': declare em "components" ao menos "approved-design.tsx" e importe-o por um callsite real'+(invalid.length?'; inválido(s): '+invalid.map(String).join(', '):'')+'.');
      // Check actual import paths in consumer sources; not a substitute for
      // executing the flows or checking visual fidelity.
      for(const c of components as string[]){
        if(!contents.some(({p,s})=>{
          let rel=path.posix.relative(path.posix.dirname(p),a.packagePath+'/'+c).replace(/\.(?:tsx?|jsx?)$/,'');
          if(!rel.startsWith('.'))rel='./'+rel;
          return [...s.matchAll(/\bimport\b\s+(?:[\w$*{},\s]+?)\s*from\s*['"]([^'"]+)['"]/g)].some(m=>m[1].replace(/\.(?:tsx?|jsx?)$/,'')===rel);
        }))throw Error('Componente "'+c+'" declarado na família '+row.id+' não é importado por nenhum dos callsites listados. Liste em "callsites" o arquivo que de fato importa "'+c+'", ou remova o componente. O Nivoo confere o import real.');
      }
    }
  }
  return {families:a.families,callsites,originalFiles:original.length};
}
export function verifyAdoptionCoverage(output:string,families:readonly string[]):string[]{
  const found=new Set<string>();
  for(const line of output.split(/\r?\n/)){
    const m=/^\s*(?:#\s*)?NIVOO_ADOPTION_EVIDENCE\s+(\{.*\})\s*$/.exec(line);
    if(!m)continue;
    try{const r=JSON.parse(m[1]);if(r.passed===true&&typeof r.family==='string'&&typeof r.scenario==='string'&&r.scenario.trim())found.add(r.family);}catch{/* no evidence */}
  }
  return families.filter(f=>!found.has(f));
}
