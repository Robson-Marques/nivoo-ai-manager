import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { approvedDesign,approvedDesignSource,approvedDesignContext } from '../../src/projects/approved-design';
import { liquidGlassIntent } from '../../src/specialties/software/liquid-glass';
const profile={schemaVersion:1,mode:'guided',styleId:'liquid-glass',glassVariantId:'crystal-glass',paletteId:'violet',backgroundId:'violet-luminous',theme:'system',density:'balanced',usage:'both',fonts:{heading:'ibm-plex-serif',body:'ibm-plex-sans',mono:'system-mono'}};
describe('Módulo de design aprovado',()=>{
  it('resolve escolhas reais e conserva os tokens da paleta sem inventar defaults',()=>{
    const d=approvedDesign(profile,7)!;
    expect(d.profile.glassVariantId).toBe('crystal-glass');
    expect(d.material.id).toBe('crystal-glass');
    expect(d.engine.name).toBe('liqui-official-kernel');
    expect(d.material.optics.frost).toBeGreaterThan(0);
    expect(d.material.tintOpacity).toBeGreaterThan(0);
    expect(d.colors.light.accent).toBe('#8B5CF6');
    expect(d.colors.dark.accent).toBe('#C084FC');
    expect(d.backgrounds.light.glow).not.toBe('#7C3AED');
    expect(d.backgrounds.light.glow).toMatch(/^#[0-9A-F]{6}$/);
    expect(d.fonts.heading).toContain('IBM Plex Serif');
    expect(d.fonts.body).toContain('IBM Plex Sans');
    expect(d.density.controlMinHeight).toBe(40);
    expect(approvedDesign({...profile,theme:undefined},7)).toBeNull();
    expect(approvedDesign({...profile,paletteId:'inexistente'},7)).toBeNull();
    const source=approvedDesignSource(d);
    expect(source).toContain("from './engine/nivoo'");
    expect(source).toContain("import './fonts/fonts.css';");
    expect(source).toContain("import './engine/glass.css';");
    expect(source).toContain('--nv-scene-base');
    expect(source).toContain('variant={approvedDesign.profile.glassVariantId}');
    expect(source).toContain('optics={approvedDesign.material.optics}');
    expect(source).toContain('themeTokens={themeTokens}');
    expect(source).toContain('toLiquiTokens(colors,scene)');
    expect(source).toContain('color-mix(in srgb');
    expect(source).toContain('data-nivoo-profile-revision={approvedDesign.revision}');
  });
  it('encaminha o estilo persistido para alterações de frontend, não de backend',()=>{
    expect(liquidGlassIntent('Ajustar componente React','liquid-glass')).toBe(true);
    expect(liquidGlassIntent('Corrigir consulta SQL no backend','liquid-glass')).toBe(false);
    expect(liquidGlassIntent('Remover Liquid Glass do frontend','liquid-glass')).toBe(false);
  });
  it('deriva uma família cromática completa a partir da cor escolhida',()=>{
    const d=approvedDesign({...profile,accentColor:'#FF2F7D'},7)!;
    expect(d.profile.accentColor).toBe('#FF2F7D');
    expect(d.colors.light.accent).not.toBe('#6D28D9');
    expect(d.colors.light.background).not.toBe('#F5F7FA');
    expect(d.colors.dark.background).not.toBe('#10141C');
  });
  it('leva a opacidade escolhida para o design aprovado e seu adapter',()=>{
    const d=approvedDesign({...profile,glassOpacity:.21},7)!;
    expect(d.material.tintOpacity).toBe(.21);
    const source=approvedDesignSource(d);
    expect(source).toContain('const opacity=approvedDesign.material.tintOpacity');
    expect(source).toContain('themeTokens={themeTokens}');
    expect(source).toContain('Math.max(opacity,floor)');
  });
  it('mantém a óptica do material selecionado separada da composição',()=>{
    const prism=approvedDesign({...profile,glassVariantId:'prism-glass',glassCompositionId:'glossy-dark'},7)!;
    expect(prism.material.optics.dispersion).toBe(.35);
    expect(prism.material.optics.frost).toBe(.16);
    expect(prism.material.optics.specular).toBe(.95);
    expect(prism.composition.componentKit).toBe('glossy-dark-controls');
    expect(approvedDesignSource(prism)).toContain('optics={approvedDesign.material.optics}');
  });
  it('materializa o adaptador, o motor, as fontes e licenças juntos',()=>{
    const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'nivoo-design-'));
    try{
      expect(approvedDesignContext(profile,7,tmp).join('\n')).toContain('ApprovedDesignRoot');
      const root=path.join(tmp,'contexto/templates-nivoo/liquid-glass');
      for(const name of ['approved-design.tsx','approved-design.css','approved-profile.json','engine/nivoo.tsx','engine/glass.css','fonts/fonts.css','fonts/ibm-plex-serif-400.ttf','fonts/ibm-plex-sans.ttf','fonts/ibm-plex-serif-OFL.txt'])expect(fs.existsSync(path.join(root,name))).toBe(true);
      expect(fs.existsSync(path.join(root,'engine/LICENSE'))).toBe(false);
      expect(JSON.parse(fs.readFileSync(path.join(root,'approved-profile.json'),'utf8')).revision).toBe(7);
      expect(fs.existsSync(path.join(root,'fonts/inter.ttf'))).toBe(false);
      expect(fs.readdirSync(tmp)).toEqual(['contexto']);
    }finally{fs.rmSync(tmp,{recursive:true,force:true});}
  });
});
