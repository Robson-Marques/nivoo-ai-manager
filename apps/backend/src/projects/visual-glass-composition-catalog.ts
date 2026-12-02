import type {GlassOptics} from './visual-style-catalog';

/** Catalogued Liquid Glass compositions. These are explicit reference
 * systems, not AI recommendations or generated visual decisions. */
export type GlassComponentKit='crystal-controls'|'glossy-dark-controls'|'frosted-controls'|'tinted-image-controls'|'bubble-lens-controls'|'aurora-navigation';
export interface GlassComposition{
  id:string;
  name:string;
  description:string;
  componentKit:GlassComponentKit;
  scene:'neutral'|'gradient'|'photographic';
  preferredTheme:'light'|'dark'|'system';
  guidance:string;
  optics:Partial<GlassOptics>;
}

export const VISUAL_GLASS_COMPOSITIONS:readonly GlassComposition[]=[
  {id:'crystal-bubble',name:'Crystal Bubble',description:'Botões circulares cristalinos, bordas prismáticas e refração forte.',componentKit:'bubble-lens-controls',scene:'photographic',preferredTheme:'system',guidance:'Use controles circulares com lente, borda luminosa e distorção do cenário; não transforme o botão em bloco sólido.',optics:{frost:.12,refraction:230,bezel:38,dispersion:.18,finish:'prism',tintFloor:.03,saturation:1.2,brightness:1.05,profile:'convex'}},
  {id:'glossy-dark',name:'Glossy Dark',description:'Controles pretos brilhantes, sombras profundas e seletor com aro cristalino.',componentKit:'glossy-dark-controls',scene:'neutral',preferredTheme:'dark',guidance:'Use cápsulas e toggles escuros com highlight interno, borda especular e sombra suave; preserve texto e ícones legíveis.',optics:{frost:.3,blur:5,bezel:26,specular:1,tintFloor:.08,saturation:.85,brightness:.68}},
  {id:'frosted-white',name:'Frosted White',description:'Cápsulas brancas foscas, sombras suaves e controles segmentados elevados.',componentKit:'frosted-controls',scene:'neutral',preferredTheme:'light',guidance:'Use superfícies claras translúcidas, separação por sombra/reflexo e item ativo elevado dentro da cápsula.',optics:{frost:.4,blur:6,bezel:22,specular:.62,dispersion:0,finish:'classic',tintFloor:.16,saturation:.95,brightness:1.05}},
  {id:'tinted-nature',name:'Tinted Nature',description:'Vidro verde ou colorido sobre uma cena fotográfica, com controles flutuantes.',componentKit:'tinted-image-controls',scene:'photographic',preferredTheme:'system',guidance:'Use matiz derivada da paleta sobre a cena, translucidez suficiente para revelar o fundo e controles circulares ou verticais em camadas.',optics:{frost:.3,blur:5,bezel:28,specular:.88,tintFloor:.1,saturation:1.35,brightness:1.04}},
  {id:'aurora-navigation',name:'Aurora Navigation',description:'Barra de navegação em vidro sobre luzes vibrantes, com item ativo luminoso.',componentKit:'aurora-navigation',scene:'gradient',preferredTheme:'dark',guidance:'Use barra flutuante arredondada, ícones e labels em glass, item ativo com glow e profundidade em múltiplas camadas.',optics:{frost:.24,blur:4,bezel:30,specular:1,dispersion:.28,finish:'prism',tintFloor:.06,saturation:1.55,brightness:1.1,profile:'convex'}},
  {id:'analytics-glass',name:'Analytics Glass',description:'Dashboard escuro translúcido, filtros em cápsulas e dados sobre fundo luminoso.',componentKit:'tinted-image-controls',scene:'gradient',preferredTheme:'dark',guidance:'Use cartões escuros translúcidos, tabs e filtros como cápsulas de vidro; gráficos e dados continuam legíveis sem chapar a tela.',optics:{frost:.22,blur:4,bezel:22,specular:.84,dispersion:0,finish:'classic',tintFloor:.06,saturation:1.2,brightness:.82}},
];

export function findGlassComposition(id:string):GlassComposition|undefined{return VISUAL_GLASS_COMPOSITIONS.find(x=>x.id===id);}
export function visualGlassCompositionCatalog(){return {version:1,compositions:VISUAL_GLASS_COMPOSITIONS};}
