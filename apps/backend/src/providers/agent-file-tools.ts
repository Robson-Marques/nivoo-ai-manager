import * as fs from 'node:fs';
import * as path from 'node:path';
import { sha256 } from '../common/hash';
import { parseAgentNotes } from '../worker/executor/session-notes';

const MAX_WRITE=320_000,MAX_READ=1_000_000,MAX_RESULT=23_000;
const BLOCKED=/^(node_modules|\.git|\.env(?:\..*)?|\.claude|\.codex|\.gemini|segredos\.json|conexoes\.json|id_rsa|id_ed25519)$/i;
const BINARY_EXT=/\.(?:png|jpe?g|webp|gif|avif|ico|pdf|docx?|xlsx?|pptx?|zip|gz|7z|rar|mp[34]|wav|m4a|ogg|webm|mov|ttf|otf|woff2?|exe|dll|so|bin)$/i;
const INTERNAL=/^(?:contexto|\.nivoo)(?:\/|$)/;
const READ_ONLY=/^(?:contexto\/(?:skills-nivoo|base|conhecimento|repositorio|resultados|fontes-anteriores|anexos|acervo)(?:\/|$)|contexto\/(?:estado-etapa\.md|tentativas-da-etapa\.md|conversa-do-pedido\.md|historico-git\.txt|publicacao-midia\.json)|\.nivoo\/(?:memoria\.md|ultima-conferencia\.txt))$/;
function contextAllowed(rel:string):boolean{
  // The Elephant handoff and pinned originals are generated, read-only
  // context. HTTP agents previously could not read these paths.
  if(/^contexto\/egm(?:\/original(?:\/.*)?|\/(?:handoff\.json|egm_lite_checklist\.md))?$/.test(rel)||rel==='contexto/escopo-aprovado.md')return true;
  return rel==='contexto'||rel==='.nivoo'||READ_ONLY.test(rel)||/^contexto\/(?:skills-nivoo|base|conhecimento|repositorio|resultados|fontes-anteriores|anexos|acervo)\//.test(rel);
}
function safe(cwd:string,input:unknown,mode:'read'|'write'|'list'){
  const root=fs.realpathSync(cwd);
  if(typeof input!=='string'||!input.trim()||input.includes('\0'))throw Error('Informe o caminho relativo.');
  let rel=input.trim().replace(/\\/g,'/');
  if(path.isAbsolute(rel)){
    rel=path.relative(root,path.resolve(rel)).split(path.sep).join('/');
    if(!rel)rel='.';
  }
  if(rel==='.'&&mode==='list')return {root,rel,abs:root};
  const parts=rel.split('/');
  if(parts.some(p=>!p||p==='..'||p==='.'||BLOCKED.test(p)||/[\x00-\x1f]/.test(p)))throw Error('Caminho protegido ou inválido.');
  if(INTERNAL.test(rel)&&(mode==='write'||!contextAllowed(rel)))throw Error('Contexto do sistema somente para leitura autorizada.');
  if(parts.slice(1).some(p=>p==='.nivoo'||p==='contexto'))throw Error('Pasta interna protegida.');
  let abs=root;
  for(let i=0;i<parts.length;i++){
    abs=path.join(abs,parts[i]);
    try{
      const st=fs.lstatSync(abs);
      if(st.isSymbolicLink())throw Error('Links simbólicos não são permitidos nas ferramentas de texto.');
      if(i<parts.length-1&&!st.isDirectory())throw Error('Ancestral não é uma pasta.');
    }catch(e){if((e as NodeJS.ErrnoException).code!=='ENOENT')throw e;}
  }
  return {root,rel,abs};
}
function readText(abs:string,max=MAX_READ):{text:string;mode:number;hash:string}{
  const fd=fs.openSync(abs,fs.constants.O_RDONLY|fs.constants.O_NOFOLLOW|fs.constants.O_NONBLOCK);
  try{
    const st=fs.fstatSync(fd);
    if(!st.isFile()||st.size>max)throw Error('Arquivo não regular ou acima do limite de leitura.');
    const bytes=Buffer.alloc(st.size);
    let n=0;
    while(n<bytes.length){const r=fs.readSync(fd,bytes,n,bytes.length-n,n);if(!r)break;n+=r;}
    const data=bytes.subarray(0,n),text=data.toString('utf8');
    if(n!==st.size||data.includes(0)||!Buffer.from(text,'utf8').equals(data))throw Error('Arquivo binário, não UTF-8 ou alterado durante a leitura.');
    return {text,mode:st.mode&0o777,hash:sha256(data)};
  }finally{fs.closeSync(fd);}
}
function atomicText(abs:string,text:string,mode=0o644){
  if(Buffer.byteLength(text)>MAX_WRITE||text.includes('\0'))throw Error('Conteúdo inválido ou acima de 320 KB.');
  const dir=path.dirname(abs);
  fs.mkdirSync(dir,{recursive:true});
  const tmp=fs.mkdtempSync(path.join(dir,'.nivoo-text-'));
  try{
    const f=path.join(tmp,'file');
    fs.writeFileSync(f,text,{flag:'wx',encoding:'utf8',mode});
    fs.chmodSync(f,mode);
    fs.renameSync(f,abs);
  }finally{fs.rmSync(tmp,{recursive:true,force:true});}
}
function integer(value:unknown,def:number,max:number,min=0):number{
  if(value===undefined)return def;
  if(typeof value!=='number'||!Number.isSafeInteger(value)||value<min||value>max)throw Error('Parâmetro numérico fora do limite.');
  return value;
}
function json(value:unknown):string{return JSON.stringify(value);}
export function executeFileTool(cwd:string,name:string,args:Record<string,unknown>,readOnly=false):string{
  if(readOnly&&name!=='ler_arquivo'&&name!=='listar_arquivos')throw Error('O planejador possui somente leitura; proponha a execução no plano.');
  if(name==='registrar_progresso'){
    const parsed=parseAgentNotes(JSON.stringify(args));
    if(parsed.invalid||parsed.notes.length!==1)throw Error('Nota inválida: informe tipo, titulo e conteudo.');
    const n=parsed.notes[0];
    const dir=path.join(fs.realpathSync(cwd),'.nivoo');
    try{fs.mkdirSync(dir);}catch(e){if((e as NodeJS.ErrnoException).code!=='EEXIST')throw e;}
    if(!fs.lstatSync(dir).isDirectory())throw Error('Pasta de notas inválida.');
    const target=path.join(dir,'notas.jsonl');
    let previous='';
    try{previous=readText(target,8*1024*1024).text;}catch(e){if((e as NodeJS.ErrnoException).code!=='ENOENT')throw e;}
    if(parseAgentNotes(previous).notes.some(p=>p.canonicalHash===n.canonicalHash))return json({ok:true,alterado:false,aviso:'Nota já registrada.'});
    const line=json({tipo:n.tipo,titulo:n.titulo,conteudo:n.conteudo,arquivos:n.arquivos})+'\n';
    if(Buffer.byteLength(previous)+Buffer.byteLength(line)+1>8*1024*1024)throw Error('Diário de notas atingiu o limite; preservado.');
    const fd=fs.openSync(target,fs.constants.O_WRONLY|fs.constants.O_CREAT|fs.constants.O_APPEND|fs.constants.O_NOFOLLOW|fs.constants.O_NONBLOCK,0o600);
    try{if(!fs.fstatSync(fd).isFile())throw Error('Diário não regular.');fs.writeFileSync(fd,(previous&&!previous.endsWith('\n')?'\n':'')+line);}finally{fs.closeSync(fd);}
    return json({ok:true,alterado:true});
  }
  if(!['listar_arquivos','ler_arquivo','escrever_arquivo','substituir_texto'].includes(name))throw Error('Ferramenta não autorizada: '+name);
  const mode=name==='listar_arquivos'?'list':name==='ler_arquivo'?'read':'write';
  const p=safe(cwd,args.caminho??args.pasta??(mode==='list'?'.':undefined),mode);
  if(mode==='list'){
    if(!fs.lstatSync(p.abs).isDirectory())throw Error('Não é uma pasta.');
    const entries=fs.readdirSync(p.abs,{withFileTypes:true}).filter(e=>{
      if(e.isSymbolicLink()||BLOCKED.test(e.name)||(!e.isDirectory()&&!e.isFile()))return false;
      try{safe(cwd,(p.rel==='.'?'':p.rel+'/')+e.name,'list');return true;}catch{return false;}
    }).sort((a,b)=>a.name.localeCompare(b.name));
    const inicio=integer(args.inicio,0,Number.MAX_SAFE_INTEGER),limite=integer(args.limite,100,150,1);
    const arquivos:string[]=[];
    for(const e of entries.slice(inicio,inicio+limite)){
      const item=(p.rel==='.'?'':p.rel+'/')+e.name+(e.isDirectory()?'/':'');
      if(json([...arquivos,item]).length>MAX_RESULT-500)break;
      arquivos.push(item);
    }
    return json({arquivos,inicio,total:entries.length,proximo:inicio+arquivos.length,temMais:inicio+arquivos.length<entries.length});
  }
  if(mode==='read'){
    let source=p,aviso:string|undefined;
    if(!fs.existsSync(p.abs)&&/\.js$/i.test(p.rel)&&!INTERNAL.test(p.rel)){
      const alternative=safe(cwd,p.rel.replace(/\.js$/i,'.ts'),'read');
      if(fs.existsSync(alternative.abs)){source=alternative;aviso='Arquivo .js ausente; foi lido o arquivo TypeScript (.ts) correspondente.';}
    }
    const {text,hash}=readText(source.abs);
    const inicio=Math.min(text.length,integer(args.inicio,0,Number.MAX_SAFE_INTEGER));
    let limite=integer(args.limite,18000,18000,1);
    while(true){
      const conteudo=text.slice(inicio,inicio+limite),proximo=inicio+conteudo.length;
      const result=json({caminho:source.rel,inicio,total:text.length,proximo,conteudo,temMais:proximo<text.length,sha256:hash,...(aviso?{aviso}:{})});
      if(result.length<=MAX_RESULT)return result;
      limite=Math.max(1,Math.floor(limite/2));
    }
  }
  if(BINARY_EXT.test(p.rel))throw Error('Formato binário exige executor apropriado; não grave texto com esta extensão.');
  let old:{text:string;mode:number;hash:string}|undefined;
  try{old=readText(p.abs,MAX_WRITE);}catch(e){if((e as NodeJS.ErrnoException).code!=='ENOENT')throw e;}
  if(args.sha256!==undefined&&(!old||args.sha256!==old.hash))throw Error('Arquivo mudou desde a leitura; leia novamente.');
  let text:string;
  if(name==='substituir_texto'){
    if(!old||typeof args.antes!=='string'||!args.antes||typeof args.depois!=='string')throw Error('Informe trecho original único e substituição.');
    const i=old.text.indexOf(args.antes);
    if(i<0||old.text.indexOf(args.antes,i+1)>=0)throw Error('Trecho ausente ou ambíguo; leia novamente e escolha texto único.');
    text=old.text.slice(0,i)+args.depois+old.text.slice(i+args.antes.length);
  }else{
    if(typeof args.conteudo!=='string')throw Error('Conteúdo inválido.');
    text=args.conteudo;
  }
  const changed=!old||old.text!==text;
  if(changed){safe(cwd,p.rel,'write');atomicText(p.abs,text,old?.mode);}
  return json({ok:true,alterado:changed,caminho:p.rel,caracteres:text.length,sha256:sha256(text)});
}

/** Shared tool contract; independent of the hosted provider. */
export const AGENT_FILE_TOOLS: Array<Record<string, unknown>> = [
  { type: 'function', function: {
    name: 'listar_arquivos', description: 'Liste uma pasta de trabalho por vez; use proximo como inicio para paginar. Não acessa caminhos externos.',
    parameters: { type: 'object', properties: { pasta: { type: 'string', description: 'Pasta relativa, ou "."' }, inicio:{type:'integer'},limite:{type:'integer'} }, required: ['pasta'] },
  } },
  { type: 'function', function: {
    name: 'ler_arquivo', description: 'Leia texto UTF-8 do trabalho ou contexto autorizado. Para uma fonte relevante, comece em inicio=0 e repita usando proximo até temMais=false; uma página, head/tail ou trecho encontrado por busca não é leitura integral. Retorna sha256 para edições.',
    parameters: { type: 'object', properties: { caminho: { type: 'string' }, inicio: { type: 'integer', description: 'Posição inicial em caracteres (padrão 0)' }, limite: { type: 'integer', description: 'Máximo de caracteres (padrão 18000)' } }, required: ['caminho'] },
  } },
  { type: 'function', function: {
    name: 'escrever_arquivo', description: 'Crie ou substitua um arquivo de texto do trabalho, sem acessar diretórios protegidos.',
    parameters: { type: 'object', properties: { caminho: { type: 'string' }, conteudo: { type: 'string' },sha256:{type:'string',description:'Hash retornado pela leitura para evitar sobrescrever alterações'} }, required: ['caminho', 'conteudo'] },
  } },
  { type: 'function', function: {
    name: 'substituir_texto', description: 'Troque UMA ocorrência exata de texto em um arquivo já lido. Não permite substituição ambígua.',
    parameters: { type: 'object', properties: { caminho: { type: 'string' }, antes: { type: 'string' }, depois: { type: 'string' },sha256:{type:'string'} }, required: ['caminho', 'antes', 'depois'] },
  } },
  {type:'function',function:{name:'registrar_progresso',description:'Registre uma nota nova útil à retomada no diário interno; não é entrega nem aprovação.',parameters:{type:'object',properties:{tipo:{type:'string',enum:['PROGRESSO','PENDENCIA','EVIDENCIA','DECISAO_PROPOSTA']},titulo:{type:'string'},conteudo:{type:'string'},arquivos:{type:'array',items:{type:'string'}}},required:['tipo','titulo','conteudo']}}},
];

/** Explicit review sessions expose only the existing read/list tools. */
export const AGENT_READ_TOOLS=AGENT_FILE_TOOLS.filter(tool=>['ler_arquivo','listar_arquivos'].includes(String((tool.function as {name?:string})?.name??'')));

export type SkillReadReceipt={path:string;sha256:string;start:number;end:number;total:number};
/** Tool response is produced locally from bytes actually read, not from
 * the model's description. Never log file contents. A page is not a proof
 * that a model understood or applied the skill. */
export function skillReadReceipt(name:string,result:string):SkillReadReceipt|null{
  if(name!=='ler_arquivo')return null;
  let v:any;try{v=JSON.parse(result);}catch{return null;}
  if(typeof v?.caminho!=='string'||!/^contexto\/(?:skills-nivoo\/[a-z0-9-]+\/SKILL\.md|egm\/original\/(?:[A-Za-z0-9._-]+\/)*[A-Za-z0-9._-]+)$/.test(v.caminho)||typeof v.sha256!=='string'||!/^[a-f0-9]{64}$/.test(v.sha256)||![v.inicio,v.proximo,v.total].every(Number.isSafeInteger)||v.inicio<0||v.proximo<=v.inicio||v.proximo>v.total||typeof v.conteudo!=='string'||v.conteudo.length!==v.proximo-v.inicio)return null;
  return {path:v.caminho,sha256:v.sha256,start:v.inicio,end:v.proximo,total:v.total};
}
export function announceSkillRead(name:string,result:string,log:(line:string)=>void,observe?:(event:import('../specialties/skill-evidence').SkillObservation)=>void):void{
  const r=skillReadReceipt(name,result);
  if(r)observe?.({kind:'http-page',...r});
  if(r)log('Skill — conteúdo retornado pela ferramenta: '+r.path+' sha256='+r.sha256+' intervalo='+r.start+'..'+r.end+'/'+r.total+'; leitura não comprova aplicação.');
}
