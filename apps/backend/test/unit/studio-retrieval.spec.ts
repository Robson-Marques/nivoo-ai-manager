import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { STUDIO_GLOSSARY } from '../../src/knowledge/studio-glossary';
import { rankStudioTerms,expandStudioDependencies,studioKnowledgeContext } from '../../src/knowledge/studio-retrieval';

describe('recuperação de conhecimento do Studio Workflow',()=>{
  it('mantém identificadores e dependências resolvidos sem inventar fontes',()=>{
    const ids=new Set(STUDIO_GLOSSARY.map(term=>term.id));
    expect(ids.size).toBe(STUDIO_GLOSSARY.length);
    for(const term of STUDIO_GLOSSARY){
      for(const id of term.dependsOn)expect(ids.has(id)).toBe(true);
      for(const source of term.sources)expect(fs.existsSync(path.resolve(__dirname,'../../../..',source))).toBe(true);
    }
  });
  it('expande sinônimos até a dependência óptica e distingue prévia de motor visual',()=>{
    const selected=rankStudioTerms('O Prism Glass não distorce o fundo atrás do card');
    expect(selected.map(term=>term.id)).toContain('variante-vidro');
    const expanded=expandStudioDependencies(selected);
    expect(expanded.map(term=>term.id)).toEqual(expect.arrayContaining(['kernel-liqui','cena','optica']));
    expect(rankStudioTerms('Prévia antiga do trabalho').map(term=>term.id)).toContain('previa');
  });
  it('distingue RAG local, vetor esparso e embedding neural no glossário',()=>{
    const ids=expandStudioDependencies(rankStudioTerms('RAG com busca semântica vetorial e embeddings')).map(term=>term.id);
    expect(ids).toEqual(expect.arrayContaining(['rag-studio','vetor-esparso','embedding-neural','glossario-studio']));
  });
  it('recupera trecho da base no alinhamento e exclui docs do código antes de Fazer',()=>{
    const root=fs.mkdtempSync(path.join(os.tmpdir(),'nivoo-retrieval-'));
    try{
      fs.mkdirSync(path.join(root,'contexto','base'),{recursive:true});
      fs.mkdirSync(path.join(root,'docs'),{recursive:true});
      fs.writeFileSync(path.join(root,'contexto','base','glass.md'),'# Liquid Glass\nA composição Glossy Dark depende de controles catalogados e da cena de fundo real.');
      fs.writeFileSync(path.join(root,'contexto','base','oversized.md'),'# Limite\n'+('conteúdo de teste '.repeat(9000)));
      fs.writeFileSync(path.join(root,'docs','hidden.md'),'# Liquid Glass\nCódigo ainda não autorizado na fase de alinhamento.');
      const context=studioKnowledgeContext(root,'Glossy Dark no Liquid Glass','alignment');
      expect(context.join('\n')).toContain('glossario-studio.md');
      const retrieved=fs.readFileSync(path.join(root,'contexto','acervo','recuperacao-studio.md'),'utf8');
      expect(retrieved).toContain('contexto/base/glass.md');
      expect(retrieved).not.toContain('docs/hidden.md');
      expect(retrieved).toContain('Arquivos grandes ignorados: 1');
      expect(retrieved).toContain('A cobertura da recuperação é parcial');
    }finally{fs.rmSync(root,{recursive:true,force:true});}
  });
});
