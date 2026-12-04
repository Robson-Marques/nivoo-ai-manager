import { VISUAL_FONTS,findVisualFont,selectableGoogleFonts,visualFontSupports,visualTypographyCatalog,selectedTypographyContext,type FontRole } from '../../src/projects/visual-typography-catalog';
import { parseVisualProfileUpdate,visualProfileContext } from '../../src/projects/visual-profile';

describe('Catálogo de tipografia Nivoo',()=>{
  const roles:readonly FontRole[]=['heading','body','mono'];
  it('fornece IDs únicos, papéis, fallback e referência de licença',()=>{
    const c=visualTypographyCatalog();
    expect(c.version).toBe(1);
    expect(c.fonts.length).toBeGreaterThan(0);
    expect(c.fonts.every(f=>f.source?.startsWith('https://github.com/google/fonts/'))).toBe(true);
    expect(c.fonts.some(f=>f.id.startsWith('system-'))).toBe(false);
    expect(c.fonts).toEqual(selectableGoogleFonts());
    expect(new Set(c.fonts.map(f=>f.id)).size).toBe(c.fonts.length);
    for(const f of VISUAL_FONTS){
      expect(findVisualFont(f.id)).toBe(f);
      expect(f.stack).toBeTruthy();
      expect(f.roles.length).toBeGreaterThan(0);
      if(f.availability==='system'){
        expect(f.source).toBeNull();expect(f.license).toBeNull();
      }else{
        expect(f.source).toMatch(/^https:\/\/github\.com\//);expect(f.license).toBe('OFL-1.1');
      }
      for(const role of roles)expect(visualFontSupports(f.id,role)).toBe(f.roles.includes(role));
    }
    expect(findVisualFont('__proto__')).toBeUndefined();
    expect(visualFontSupports('unknown','body')).toBe(false);
  });
  it('usa uma família real escolhida para os papéis tipográficos',()=>{
    const profile=parseVisualProfileUpdate({expectedRevision:0,profile:{schemaVersion:1,mode:'guided',fonts:{heading:'inter',body:'inter',mono:'system-mono'}}}).profile!;
    expect(profile.fonts).toEqual({heading:'inter',body:'inter',mono:'system-mono'});
  });
  it('deduplica famílias escolhidas sem carregar fontes não selecionadas',()=>{
    const lines=selectedTypographyContext({heading:'inter',body:'inter',mono:'system-mono'});
    expect(lines.filter(l=>l.includes('Família Inter:'))).toHaveLength(1);
    expect(lines.join('\n')).not.toContain('Manrope');
    expect(lines.join('\n')).not.toContain('https://');
    expect(lines.join('\n')).toContain('fallback');
    expect(selectedTypographyContext(undefined)).toEqual([]);
    expect(visualProfileContext({schemaVersion:1,mode:'delegated'},1).join('\n')).not.toContain('Família ');
    expect(selectedTypographyContext({body:'ibm-plex-mono'}).join('\n')).toContain('incompatível');
  });
});
