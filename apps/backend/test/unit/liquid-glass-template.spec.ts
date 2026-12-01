import * as fs from 'node:fs';import * as os from 'node:os';import * as path from 'node:path';
import {liquidGlassTemplate,liquidGlassTemplateContext} from '../../src/projects/liquid-glass-template';
describe('Liquid Glass estático local',()=>{
  it('entrega o contrato CSS/DOM sem motor óptico',()=>{
    const p=liquidGlassTemplate();
    expect(p.version).toBe(3);expect(p.engine).toBe('static-css-dom');
    expect(p.files.map(f=>f.name)).toEqual(['README.md','engine/nivoo.tsx','engine/glass.css']);
    const source=p.files.filter(f=>f.name!=='README.md').map(f=>f.content).join('\n');
    expect(source).toContain('NivooGlassSurface');
    expect(source).toContain('color-mix');
    expect(source).not.toMatch(/WebGL|Canvas|shader|backdrop-filter|requestAnimationFrame/);
  });
  it('copia os mesmos arquivos somente no contexto',()=>{
    expect(liquidGlassTemplateContext()).toEqual([]);
    const dir=fs.mkdtempSync(path.join(os.tmpdir(),'nivoo-liquid-glass-'));
    try{liquidGlassTemplateContext(dir);for(const f of liquidGlassTemplate().files)expect(fs.readFileSync(path.join(dir,'contexto/templates-nivoo/liquid-glass',f.name),'utf8')).toBe(f.content);}
    finally{fs.rmSync(dir,{recursive:true,force:true});}
  });
});
