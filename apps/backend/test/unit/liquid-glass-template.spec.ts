import * as fs from 'node:fs';import * as os from 'node:os';import * as path from 'node:path';
import {liquidGlassTemplate,liquidGlassTemplateContext} from '../../src/projects/liquid-glass-template';
describe('Liquid Glass baseado no kernel oficial',()=>{
  it('entrega o contrato Liqui Design sem renderer alternativo',()=>{
    const p=liquidGlassTemplate();
    expect(p.version).toBe(4);expect(p.engine).toBe('liqui-official-kernel');
    expect(p.files.map(f=>f.name)).toEqual(['README.md','engine/nivoo.tsx']);
    const source=p.files.filter(f=>f.name!=='README.md').map(f=>f.content).join('\n');
    expect(source).toContain('NivooGlassSurface');
    expect(source).toContain('LiquiGlass');
    expect(source).toContain('@liqui-design/glass');
    expect(source).not.toMatch(/static-css-dom|renderer artesanal|color-mix/);
  });
  it('copia os mesmos arquivos somente no contexto',()=>{
    expect(liquidGlassTemplateContext()).toEqual([]);
    const dir=fs.mkdtempSync(path.join(os.tmpdir(),'nivoo-liquid-glass-'));
    try{liquidGlassTemplateContext(dir);for(const f of liquidGlassTemplate().files)expect(fs.readFileSync(path.join(dir,'contexto/templates-nivoo/liquid-glass',f.name),'utf8')).toBe(f.content);}
    finally{fs.rmSync(dir,{recursive:true,force:true});}
  });
});
