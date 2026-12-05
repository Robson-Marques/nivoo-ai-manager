/** First-party style descriptions. The catalog contains data, not executable
 * CSS, dependencies, remote image URLs or authorization to redesign a project.
 * IDs are durable; never recycle an ID for a different visual identity. */
export type VisualUseCase='operational'|'public-site'|'mobile-app'|'product-app';
export interface VisualStyle {
  id: string;
  name: string;
  description: string;
  suitableFor: readonly VisualUseCase[];
  preferredTheme: 'light'|'dark'|'system';
  preview: {
    surface: 'translucent'|'solid'|'graphite';
    outline: 'luminous'|'subtle'|'defined';
    shape: 'rounded'|'simple'|'structured';
    depth: 'layered'|'flat'|'subtle';
  };
  guidance: string;
}

export const VISUAL_STYLE_CATALOG_VERSION=1;
export const VISUAL_STYLES: readonly VisualStyle[]=[
  {
    "id": "liquid-glass",
    "name": "Liquid Glass",
    "description": "Superfícies translúcidas, profundidade e controles com aparência de vidro.",
    "suitableFor": [
      "mobile-app",
      "public-site",
      "product-app"
    ],
    "preferredTheme": "system",
    "preview": {
      "surface": "translucent",
      "outline": "luminous",
      "shape": "rounded",
      "depth": "layered"
    },
    "guidance": "Use translucidez seletiva, contornos luminosos discretos e camadas com profundidade. Mantenha texto, tabelas e operações críticas sobre superfícies legíveis; ofereça alternativa opaca quando o efeito não estiver disponível ou prejudicar o contraste."
  },
  {
    "id": "minimalist",
    "name": "Minimalista",
    "description": "Hierarquia clara, superfícies discretas e poucos elementos decorativos.",
    "suitableFor": [
      "operational",
      "public-site",
      "mobile-app",
      "product-app"
    ],
    "preferredTheme": "system",
    "preview": {
      "surface": "solid",
      "outline": "subtle",
      "shape": "simple",
      "depth": "flat"
    },
    "guidance": "Priorize tipografia, espaços, alinhamento e contraste; use decoração apenas quando comunicar algo. Não esconda controles ou reduza a densidade útil em nome do minimalismo."
  },
  {
    "id": "corporate",
    "name": "Corporativo",
    "description": "Organização profissional, navegação previsível e componentes funcionais.",
    "suitableFor": [
      "operational",
      "product-app",
      "public-site"
    ],
    "preferredTheme": "system",
    "preview": {
      "surface": "solid",
      "outline": "defined",
      "shape": "structured",
      "depth": "subtle"
    },
    "guidance": "Priorize produtividade, navegação clara, formulários, tabelas e hierarquia de dados. Preserve a marca e a densidade escolhidas; não imponha uma cor corporativa universal."
  },
  {
    "id": "premium-dark",
    "name": "Premium Dark",
    "description": "Superfícies grafite e contraste refinado, com destaque visual contido.",
    "suitableFor": [
      "product-app",
      "mobile-app",
      "operational"
    ],
    "preferredTheme": "dark",
    "preview": {
      "surface": "graphite",
      "outline": "subtle",
      "shape": "rounded",
      "depth": "subtle"
    },
    "guidance": "Use contraste sofisticado e superfícies com hierarquia, sem excesso de brilhos. O modo escuro é a recomendação, não uma imposição: se houver tema claro explícito, adapte a mesma linguagem visual e preserve a preferência."
  }
];

/** Styles available for new visual selections. Legacy foundations stay in the
 * catalog so saved profiles remain readable, but are no longer offered. */
export const SELECTABLE_VISUAL_STYLES:readonly VisualStyle[]=VISUAL_STYLES.filter(style=>style.id==='liquid-glass');

/** Fixed order, stable IDs, no project state or external calls. */
export function findVisualStyle(id:string):VisualStyle|undefined{
  return VISUAL_STYLES.find(style=>style.id===id);
}

export interface GlassOptics {
  frost:number; blur:number; refraction:number; bezel:number; specular:number;
  dispersion:number; finish:'classic'|'prism'; tintFloor:number;
  saturation:number; brightness:number; profile:'squircle'|'convex'|'rim';
}
export interface GlassVariant {
  id:string; name:string; description:string; preferredTheme:'light'|'dark'|'system';
  tintOpacity:number; blurPx:number; highlight:string; guidance:string; optics:GlassOptics;
}
export const GLASS_VARIANTS:readonly GlassVariant[]=[
  {
    "id": "crystal-glass",
    "name": "Crystal Glass",
    "description": "Vidro cristalino, contorno polido, transparência e reflexos definidos.",
    "preferredTheme": "light",
    "tintOpacity": 0.56,
    "blurPx": 5,
    "highlight": "inset 0 1px 0 rgba(255,255,255,.95), inset 0 -1px 0 rgba(255,255,255,.36), inset 1px 0 0 rgba(255,255,255,.48)",
    "guidance": "Crystal: vidro claro com difusão mínima, refração catalogada e contorno polido; não aplique dispersão cromática. Preserve a opacidade e a paleta escolhidas.",
    "optics": {"frost":0.025,"blur":0,"refraction":210,"bezel":30,"specular":0.94,"dispersion":0,"finish":"classic","tintFloor":0,"saturation":1.12,"brightness":1.02,"profile":"convex"}
  },
  {
    "id": "frosted-glass",
    "name": "Frosted Glass",
    "description": "Vidro fosco e acetinado, difusão suave, sensação de profundidade.",
    "preferredTheme": "light",
    "tintOpacity": 0.76,
    "blurPx": 20,
    "highlight": "inset 0 1px 0 rgba(255,255,255,.48)",
    "guidance": "Frosted: preset clássico oficial defaultGlassTheme, com difusão e refração automática conforme suporte.",
    "optics": {"frost":0.34,"blur":4,"refraction":104,"bezel":18,"specular":0.68,"dispersion":0,"finish":"classic","tintFloor":0.12,"saturation":1.05,"brightness":1.02,"profile":"squircle"}
  },
  {
    "id": "dark-glass",
    "name": "Dark Glass",
    "description": "Vidro fumê, grafite translúcido e reflexos contrastantes.",
    "preferredTheme": "dark",
    "tintOpacity": 0.68,
    "blurPx": 14,
    "highlight": "inset 0 1px 0 rgba(255,255,255,.36), inset 0 -1px 0 rgba(0,0,0,.25)",
    "guidance": "Dark: adaptação Nivoo do preset clássico com tema escuro recomendado e frost maior. Preserve tema explícito.",
    "optics": {"frost":0.28,"blur":4,"refraction":96,"bezel":23,"specular":0.8,"dispersion":0,"finish":"classic","tintFloor":0.1,"saturation":0.92,"brightness":0.72,"profile":"squircle"}
  },
  {
    "id": "prism-glass",
    "name": "Prism Glass",
    "description": "Reflexos iridescentes nas bordas, luz prismática e vidro em camadas.",
    "preferredTheme": "system",
    "tintOpacity": 0.62,
    "blurPx": 8,
    "highlight": "inset 0 1px 0 rgba(255,255,255,.85), inset 1px 0 0 rgba(96,165,250,.75), inset -1px 0 0 rgba(216,180,254,.75), inset 0 -1px 0 rgba(94,234,212,.55)",
    "guidance": "Prism: preset oficial prismGlassTheme, dispersão cromática e iluminação direcional do núcleo original. Preserve legibilidade e paleta.",
    "optics": {"frost":0.16,"blur":2,"refraction":170,"bezel":24,"specular":0.95,"dispersion":0.35,"finish":"prism","tintFloor":0.06,"saturation":1.62,"brightness":1.08,"profile":"convex"}
  }
];
export function findGlassVariant(id:string):GlassVariant|undefined{
  return GLASS_VARIANTS.find(v=>v.id===id);
}
export function visualStyleCatalog(){
  return {version:VISUAL_STYLE_CATALOG_VERSION,styles:SELECTABLE_VISUAL_STYLES,glassVariants:GLASS_VARIANTS};
}
