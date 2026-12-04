/** First-party design token data. Values are reference tokens for authorized UI
 * work, not global CSS overrides. Opaque color pairs are checked independently
 * of any later glass effect. All lengths are CSS px. */
export type ColorRole='background'|'surface'|'surfaceRaised'|'text'|'muted'|'border'|'controlBorder'|'accent'|'onAccent'|'focus'|'success'|'warning'|'danger'|'info';
export type ColorTokens=Record<ColorRole,string>;
export type VisualColorOverrides={scene?:string;surface?:string;control?:string;rim?:string};
export interface VisualPalette {
  id:string; name:string; description:string;
  light:ColorTokens; dark:ColorTokens;
}

type Hsl=[number,number,number];
function hexRgb(hex:string):[number,number,number]{const n=parseInt(hex.slice(1),16);return [n>>16,(n>>8)&255,n&255];}
function rgbHsl(hex:string):Hsl{
  const [r0,g0,b0]=hexRgb(hex).map(v=>v/255),max=Math.max(r0,g0,b0),min=Math.min(r0,g0,b0),d=max-min,l=(max+min)/2;
  if(!d)return [0,0,l];
  const s=d/(1-Math.abs(2*l-1));let h=0;
  if(max===r0)h=((g0-b0)/d)%6;else if(max===g0)h=(b0-r0)/d+2;else h=(r0-g0)/d+4;
  return [(h*60+360)%360,s,l];
}
function hslHex([h,s,l]:Hsl):string{
  const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2;
  const [r,g,b]=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];
  return '#'+[r,g,b].map(v=>Math.round((v+m)*255).toString(16).padStart(2,'0')).join('').toUpperCase();
}
function clamp(value:number,min:number,max:number):number{return Math.min(max,Math.max(min,value));}
function familyColor(seed:string,lightness:number,saturation:number):string{const [h,s]=rgbHsl(seed);return hslHex([h,clamp(Math.max(s,saturation),.18,.9),clamp(lightness,0.04,.98)]);}
function validHex(value?:string):value is string{return !!value&&/^#[0-9A-F]{6}$/i.test(value);}
function lightnessColor(seed:string,delta:number):string{const [h,s,l]=rgbHsl(seed);return hslHex([h,s,clamp(l+delta,.035,.965)]);}
function readableOn(seed:string):string{
  const dark='#000000',light='#FFFFFF';
  return contrastRatio(seed,dark)>=contrastRatio(seed,light)?dark:light;
}
export function resolveVisualPalette(palette:VisualPalette,accentColor?:string,overrides?:VisualColorOverrides):VisualPalette{
  const hasOverrides=!!overrides&&Object.values(overrides).some(validHex);
  if(hasOverrides){
    const control=validHex(overrides?.control)?overrides.control:accentColor&&validHex(accentColor)?accentColor:undefined;
    const surface=validHex(overrides?.surface)?overrides.surface:undefined;
    const scene=validHex(overrides?.scene)?overrides.scene:undefined;
    const rim=validHex(overrides?.rim)?overrides.rim:undefined;
    const light={...palette.light};
    const dark={...palette.dark};
    if(surface){light.surface=surface;dark.surface=surface;light.surfaceRaised=lightnessColor(surface,.06);dark.surfaceRaised=lightnessColor(surface,.06);}
    if(scene){light.background=scene;dark.background=scene;}
    if(rim){light.border=rim;dark.border=rim;light.controlBorder=rim;dark.controlBorder=rim;}
    if(control){
      light.accent=control;dark.accent=control;
      light.focus=lightnessColor(control,-.24);dark.focus=lightnessColor(control,.24);
      light.onAccent=readableOn(control);dark.onAccent=readableOn(control);
    }
    const backgroundSeed=scene??surface;
    if(backgroundSeed){const text=readableOn(backgroundSeed);light.text=text;dark.text=text;}
    return {...palette,light,dark,description:palette.description+' · papéis de cor independentes'};
  }
  if(!accentColor||!/^#[0-9A-F]{6}$/i.test(accentColor))return palette;
  const [h,s]=rgbHsl(accentColor);
  const lightAccent=hslHex([h,clamp(Math.max(s,.72),.5,.95),clamp(rgbHsl(accentColor)[2],.42,.60)]);
  const darkAccent=hslHex([h,clamp(Math.max(s,.68),.5,.95),clamp(rgbHsl(accentColor)[2]+.12,.58,.82)]);
  const light={...palette.light,
    background:familyColor(accentColor,.975,.30),surface:familyColor(accentColor,.995,.24),surfaceRaised:familyColor(accentColor,.965,.34),
    text:familyColor(accentColor,.12,.28),muted:familyColor(accentColor,.38,.25),border:familyColor(accentColor,.80,.46),controlBorder:familyColor(accentColor,.58,.62),accent:lightAccent,onAccent:readableOn(lightAccent),focus:familyColor(accentColor,.32,.72)};
  const dark={...palette.dark,
    background:familyColor(accentColor,.055,.38),surface:familyColor(accentColor,.105,.34),surfaceRaised:familyColor(accentColor,.16,.42),
    text:familyColor(accentColor,.96,.22),muted:familyColor(accentColor,.72,.28),border:familyColor(accentColor,.30,.48),controlBorder:familyColor(accentColor,.62,.68),accent:darkAccent,onAccent:readableOn(darkAccent),focus:familyColor(accentColor,.76,.70)};
  return {...palette,light,dark,description:palette.description+' · família cromática ajustável'};
}
export interface DensityTokens {
  id:'compact'|'balanced'|'spacious'; name:string;
  spacing:Record<'xs'|'sm'|'md'|'lg'|'xl',number>;
  controlMinHeight:number; touchMinHeight:number; tableRowMinHeight:number;
}
export interface StyleFoundation {
  styleId:string;
  radius:Record<'control'|'panel'|'overlay',number>;
  shadow:Record<'panel'|'overlay',string>;
  borderWidth:number;
}
export const VISUAL_TOKEN_CATALOG_VERSION=1;
export const VISUAL_PALETTES:readonly VisualPalette[]=[
  {
    "id": "ocean-blue",
    "name": "Azul oceano",
    "description": "Tecnologia, produtividade e serviços.",
    "light": {
      "background": "#F5F7FA",
      "surface": "#FFFFFF",
      "surfaceRaised": "#FFFFFF",
      "text": "#172033",
      "muted": "#475569",
      "border": "#CBD5E1",
      "controlBorder": "#64748B",
      "success": "#166534",
      "warning": "#92400E",
      "danger": "#B91C1C",
      "info": "#1D4ED8",
      "accent": "#2563EB",
      "onAccent": "#FFFFFF",
      "focus": "#2563EB"
    },
    "dark": {
      "background": "#10141C",
      "surface": "#1B2330",
      "surfaceRaised": "#263244",
      "text": "#F1F5F9",
      "muted": "#BCC9DB",
      "border": "#435168",
      "controlBorder": "#94A3B8",
      "success": "#86EFAC",
      "warning": "#FCD34D",
      "danger": "#FCA5A5",
      "info": "#93C5FD",
      "accent": "#58B5FF",
      "onAccent": "#10141C",
      "focus": "#58B5FF"
    }
  },
  {
    "id": "emerald",
    "name": "Verde esmeralda",
    "description": "Gestão, saúde, sustentabilidade e serviços.",
    "light": {
      "background": "#F5F7FA",
      "surface": "#FFFFFF",
      "surfaceRaised": "#FFFFFF",
      "text": "#172033",
      "muted": "#475569",
      "border": "#CBD5E1",
      "controlBorder": "#64748B",
      "success": "#166534",
      "warning": "#92400E",
      "danger": "#B91C1C",
      "info": "#1D4ED8",
      "accent": "#00B77B",
      "onAccent": "#000000",
      "focus": "#007A52"
    },
    "dark": {
      "background": "#10141C",
      "surface": "#1B2330",
      "surfaceRaised": "#263244",
      "text": "#F1F5F9",
      "muted": "#BCC9DB",
      "border": "#435168",
      "controlBorder": "#94A3B8",
      "success": "#86EFAC",
      "warning": "#FCD34D",
      "danger": "#FCA5A5",
      "info": "#93C5FD",
      "accent": "#63F5BC",
      "onAccent": "#10141C",
      "focus": "#63F5BC"
    }
  },
  {
    "id": "violet",
    "name": "Violeta",
    "description": "Produtos digitais e identidade criativa.",
    "light": {
      "background": "#F5F7FA",
      "surface": "#FFFFFF",
      "surfaceRaised": "#FFFFFF",
      "text": "#172033",
      "muted": "#475569",
      "border": "#CBD5E1",
      "controlBorder": "#64748B",
      "success": "#166534",
      "warning": "#92400E",
      "danger": "#B91C1C",
      "info": "#1D4ED8",
      "accent": "#8B5CF6",
      "onAccent": "#000000",
      "focus": "#8B5CF6"
    },
    "dark": {
      "background": "#10141C",
      "surface": "#1B2330",
      "surfaceRaised": "#263244",
      "text": "#F1F5F9",
      "muted": "#BCC9DB",
      "border": "#435168",
      "controlBorder": "#94A3B8",
      "success": "#86EFAC",
      "warning": "#FCD34D",
      "danger": "#FCA5A5",
      "info": "#93C5FD",
      "accent": "#C084FC",
      "onAccent": "#10141C",
      "focus": "#C084FC"
    }
  },
  {
    "id": "graphite",
    "name": "Grafite neutro",
    "description": "Sistemas discretos e identidade monocromática.",
    "light": {
      "background": "#F5F7FA",
      "surface": "#FFFFFF",
      "surfaceRaised": "#FFFFFF",
      "text": "#172033",
      "muted": "#475569",
      "border": "#CBD5E1",
      "controlBorder": "#64748B",
      "success": "#166534",
      "warning": "#92400E",
      "danger": "#B91C1C",
      "info": "#1D4ED8",
      "accent": "#334155",
      "onAccent": "#FFFFFF",
      "focus": "#334155"
    },
    "dark": {
      "background": "#10141C",
      "surface": "#1B2330",
      "surfaceRaised": "#263244",
      "text": "#F1F5F9",
      "muted": "#BCC9DB",
      "border": "#435168",
      "controlBorder": "#94A3B8",
      "success": "#86EFAC",
      "warning": "#FCD34D",
      "danger": "#FCA5A5",
      "info": "#93C5FD",
      "accent": "#CBD5E1",
      "onAccent": "#10141C",
      "focus": "#CBD5E1"
    }
  },
  {
    "id": "ruby",
    "name": "Vermelho rubi",
    "description": "Energia, destaque e marcas vibrantes.",
    "light": {
      "background": "#F5F7FA",
      "surface": "#FFFFFF",
      "surfaceRaised": "#FFFFFF",
      "text": "#172033",
      "muted": "#475569",
      "border": "#CBD5E1",
      "controlBorder": "#64748B",
      "success": "#166534",
      "warning": "#92400E",
      "danger": "#B91C1C",
      "info": "#1D4ED8",
      "accent": "#FF2F7D",
      "onAccent": "#000000",
      "focus": "#FF2F7D"
    },
    "dark": {
      "background": "#10141C",
      "surface": "#1B2330",
      "surfaceRaised": "#263244",
      "text": "#F1F5F9",
      "muted": "#BCC9DB",
      "border": "#435168",
      "controlBorder": "#94A3B8",
      "success": "#86EFAC",
      "warning": "#FCD34D",
      "danger": "#FCA5A5",
      "info": "#93C5FD",
      "accent": "#FF8AB8",
      "onAccent": "#10141C",
      "focus": "#FF8AB8"
    }
  },
  {
    "id": "amber",
    "name": "Âmbar",
    "description": "Calor, varejo e chamadas de ação.",
    "light": {
      "background": "#F5F7FA",
      "surface": "#FFFFFF",
      "surfaceRaised": "#FFFFFF",
      "text": "#172033",
      "muted": "#475569",
      "border": "#CBD5E1",
      "controlBorder": "#64748B",
      "success": "#166534",
      "warning": "#92400E",
      "danger": "#B91C1C",
      "info": "#1D4ED8",
      "accent": "#FF7A18",
      "onAccent": "#000000",
      "focus": "#915400"
    },
    "dark": {
      "background": "#10141C",
      "surface": "#1B2330",
      "surfaceRaised": "#263244",
      "text": "#F1F5F9",
      "muted": "#BCC9DB",
      "border": "#435168",
      "controlBorder": "#94A3B8",
      "success": "#86EFAC",
      "warning": "#FCD34D",
      "danger": "#FCA5A5",
      "info": "#93C5FD",
      "accent": "#FFB45C",
      "onAccent": "#10141C",
      "focus": "#FFB45C"
    }
  },
  {
    "id": "teal",
    "name": "Turquesa vibrante",
    "description": "Turquesa luminoso, profundidade tropical e tecnologia premium.",
    "light": {
      "background": "#F0FFFC",
      "surface": "#E6FFFA",
      "surfaceRaised": "#F7FFFE",
      "text": "#062E2B",
      "muted": "#356B66",
      "border": "#9BE8DD",
      "controlBorder": "#00796B",
      "success": "#166534",
      "warning": "#92400E",
      "danger": "#B91C1C",
      "info": "#1D4ED8",
      "accent": "#00BFA6",
      "onAccent": "#032E2B",
      "focus": "#00796B"
    },
    "dark": {
      "background": "#061A19",
      "surface": "#0B2B28",
      "surfaceRaised": "#103B36",
      "text": "#E8FFFB",
      "muted": "#A7E8D9",
      "border": "#1D6D61",
      "controlBorder": "#48D8C0",
      "success": "#86EFAC",
      "warning": "#FCD34D",
      "danger": "#FCA5A5",
      "info": "#93C5FD",
      "accent": "#27E0C2",
      "onAccent": "#062B27",
      "focus": "#27E0C2"
    }
  },
  {
    "id": "magenta",
    "name": "Rosa magenta",
    "description": "Criatividade, moda e produtos jovens.",
    "light": {
      "background": "#F5F7FA",
      "surface": "#FFFFFF",
      "surfaceRaised": "#FFFFFF",
      "text": "#172033",
      "muted": "#475569",
      "border": "#CBD5E1",
      "controlBorder": "#64748B",
      "success": "#166534",
      "warning": "#92400E",
      "danger": "#B91C1C",
      "info": "#1D4ED8",
      "accent": "#E11D8A",
      "onAccent": "#000000",
      "focus": "#E11D8A"
    },
    "dark": {
      "background": "#10141C",
      "surface": "#1B2330",
      "surfaceRaised": "#263244",
      "text": "#F1F5F9",
      "muted": "#BCC9DB",
      "border": "#435168",
      "controlBorder": "#94A3B8",
      "success": "#86EFAC",
      "warning": "#FCD34D",
      "danger": "#FCA5A5",
      "info": "#93C5FD",
      "accent": "#FF8BCE",
      "onAccent": "#10141C",
      "focus": "#FF8BCE"
    }
  },
  {
    "id": "indigo",
    "name": "Índigo",
    "description": "Confiança, finanças e plataformas sérias.",
    "light": {
      "background": "#F5F7FA",
      "surface": "#FFFFFF",
      "surfaceRaised": "#FFFFFF",
      "text": "#172033",
      "muted": "#475569",
      "border": "#CBD5E1",
      "controlBorder": "#64748B",
      "success": "#166534",
      "warning": "#92400E",
      "danger": "#B91C1C",
      "info": "#1D4ED8",
      "accent": "#4F46E5",
      "onAccent": "#FFFFFF",
      "focus": "#4F46E5"
    },
    "dark": {
      "background": "#10141C",
      "surface": "#1B2330",
      "surfaceRaised": "#263244",
      "text": "#F1F5F9",
      "muted": "#BCC9DB",
      "border": "#435168",
      "controlBorder": "#94A3B8",
      "success": "#86EFAC",
      "warning": "#FCD34D",
      "danger": "#FCA5A5",
      "info": "#93C5FD",
      "accent": "#8B9DFF",
      "onAccent": "#10141C",
      "focus": "#8B9DFF"
    }
  },
  {
    "id": "bordeaux",
    "name": "Bordô vinho",
    "description": "Sofisticação, gastronomia e marcas premium.",
    "light": {
      "background": "#F5F7FA",
      "surface": "#FFFFFF",
      "surfaceRaised": "#FFFFFF",
      "text": "#172033",
      "muted": "#475569",
      "border": "#CBD5E1",
      "controlBorder": "#64748B",
      "success": "#166534",
      "warning": "#92400E",
      "danger": "#B91C1C",
      "info": "#1D4ED8",
      "accent": "#D10B4B",
      "onAccent": "#FFFFFF",
      "focus": "#D10B4B"
    },
    "dark": {
      "background": "#10141C",
      "surface": "#1B2330",
      "surfaceRaised": "#263244",
      "text": "#F1F5F9",
      "muted": "#BCC9DB",
      "border": "#435168",
      "controlBorder": "#94A3B8",
      "success": "#86EFAC",
      "warning": "#FCD34D",
      "danger": "#FCA5A5",
      "info": "#93C5FD",
      "accent": "#FF7A9B",
      "onAccent": "#10141C",
      "focus": "#FF7A9B"
    }
  }
];
export const VISUAL_DENSITIES:readonly DensityTokens[]=[
  {
    "id": "compact",
    "name": "Compacta",
    "spacing": {
      "xs": 4,
      "sm": 6,
      "md": 10,
      "lg": 16,
      "xl": 24
    },
    "controlMinHeight": 36,
    "touchMinHeight": 44,
    "tableRowMinHeight": 36
  },
  {
    "id": "balanced",
    "name": "Equilibrada",
    "spacing": {
      "xs": 4,
      "sm": 8,
      "md": 12,
      "lg": 20,
      "xl": 32
    },
    "controlMinHeight": 40,
    "touchMinHeight": 44,
    "tableRowMinHeight": 44
  },
  {
    "id": "spacious",
    "name": "Espaçosa",
    "spacing": {
      "xs": 6,
      "sm": 12,
      "md": 16,
      "lg": 24,
      "xl": 40
    },
    "controlMinHeight": 48,
    "touchMinHeight": 48,
    "tableRowMinHeight": 52
  }
];
export const STYLE_FOUNDATIONS:readonly StyleFoundation[]=[
  {
    "styleId": "liquid-glass",
    "radius": {
      "control": 12,
      "panel": 20,
      "overlay": 24
    },
    "shadow": {
      "panel": "0 8px 24px rgba(0,0,0,0.12)",
      "overlay": "0 16px 48px rgba(0,0,0,0.20)"
    },
    "borderWidth": 1
  },
  {
    "styleId": "minimalist",
    "radius": {
      "control": 6,
      "panel": 8,
      "overlay": 12
    },
    "shadow": {
      "panel": "none",
      "overlay": "0 8px 24px rgba(0,0,0,0.12)"
    },
    "borderWidth": 1
  },
  {
    "styleId": "corporate",
    "radius": {
      "control": 6,
      "panel": 10,
      "overlay": 12
    },
    "shadow": {
      "panel": "0 2px 8px rgba(0,0,0,0.06)",
      "overlay": "0 12px 32px rgba(0,0,0,0.16)"
    },
    "borderWidth": 1
  },
  {
    "styleId": "premium-dark",
    "radius": {
      "control": 10,
      "panel": 16,
      "overlay": 20
    },
    "shadow": {
      "panel": "0 4px 16px rgba(0,0,0,0.16)",
      "overlay": "0 16px 40px rgba(0,0,0,0.24)"
    },
    "borderWidth": 1
  }
];
export function findVisualPalette(id:string):VisualPalette|undefined{
  return VISUAL_PALETTES.find(p=>p.id===id);
}
export function visualTokenCatalog(){
  return {version:VISUAL_TOKEN_CATALOG_VERSION,palettes:VISUAL_PALETTES,densities:VISUAL_DENSITIES,foundations:STYLE_FOUNDATIONS};
}
/** WCAG relative luminance and contrast for opaque #RRGGBB colors only. */
function luminance(hex:string):number{
  if(!/^#[0-9a-f]{6}$/i.test(hex))throw Error('Cor hexadecimal inválida.');
  const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=0.04045?v/12.92:Math.pow((v+0.055)/1.055,2.4));
  return 0.2126*rgb[0]+0.7152*rgb[1]+0.0722*rgb[2];
}
export function contrastRatio(a:string,b:string):number{
  const x=luminance(a),y=luminance(b);
  return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);
}
function tokenLine(label:string,values:Record<string,string|number>):string{
  return '- '+label+': '+Object.entries(values).map(([k,v])=>k+'='+v).join('; ');
}
export function selectedTokenContext(paletteId:string|undefined,theme:'light'|'dark'|'system'|undefined,density:string|undefined,styleId:string|undefined):string[]{
  const lines:string[]=[];
  const p=paletteId?findVisualPalette(paletteId):undefined;
  if(p){
    if(theme!=='dark')lines.push(tokenLine('Paleta '+p.name+' — referência clara',p.light));
    if(theme!=='light')lines.push(tokenLine('Paleta '+p.name+' — referência escura',p.dark));
    if(!theme)lines.push('- Tema não escolhido: as duas referências são opções, não autorização para trocar o tema existente.');
    lines.push('- Cor: preserve contraste, estados semânticos também por texto/ícone e foco visível. A borda decorativa não substitui controlBorder; confira contraste após transparência e sobre fundos reais.');
  }else if(paletteId)lines.push('- Paleta indisponível; preserve a identidade existente e confirme antes de substituir.');
  const d=VISUAL_DENSITIES.find(x=>x.id===density);
  if(d){
    lines.push(tokenLine('Espaçamentos (px)',d.spacing));
    lines.push('- Alturas mínimas (px): controles='+d.controlMinHeight+'; toque='+d.touchMinHeight+'; linha de tabela='+d.tableRowMinHeight+'. Preserve zoom, conteúdo e alvos de toque.');
  }
  const f=STYLE_FOUNDATIONS.find(x=>x.styleId===styleId);
  if(f){
    lines.push(tokenLine('Raios (px)',f.radius),tokenLine('Sombras de referência',f.shadow),'- Borda de referência: '+f.borderWidth+'px.');
  }
  if(lines.length)lines.push('- Reutilize tokens e variáveis do projeto; estes valores são referências para o escopo autorizado, não substituição global da identidade. Não invente escolha ausente.');
  return lines;
}
