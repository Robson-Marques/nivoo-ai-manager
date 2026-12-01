/** References selected from the Liquid Glass Design Prompt Library. */
export type LiquidReferenceKind='mobile-ui'|'navigation'|'button'|'toggle'|'analytics'|'image-overlay'|'controls';
export interface LiquidGlassReference{
  id:string;
  name:string;
  author:string;
  kind:LiquidReferenceKind;
  sourceUrl:string;
  imageUrl:string;
  description:string;
  /** Complete local preset applied when this reference is selected. */
  paletteId:'ocean-blue'|'emerald'|'violet'|'graphite'|'ruby'|'amber'|'teal'|'magenta'|'indigo'|'bordeaux';
  /** Reference-specific chromatic anchor; the palette remains editable afterward. */
  accentColor?:string;
  backgroundId:'neutral-mineral'|'aurora-turquoise'|'violet-luminous'|'midnight-orbit'|'ruby-nocturne'|'citrus-sunset'|'electric-azure';
  glassVariantId:'crystal-glass'|'frosted-glass'|'dark-glass'|'prism-glass';
  glassCompositionId:'crystal-bubble'|'glossy-dark'|'frosted-white'|'tinted-nature'|'aurora-navigation'|'analytics-glass';
  theme:'light'|'dark'|'system';
  density:'compact'|'balanced'|'spacious';
  usage:'desktop'|'mobile'|'both';
}
const source=(slug:string)=>'https://liquidglassdesign.com/gallery/'+slug;
export const LIQUID_GLASS_REFERENCES:readonly LiquidGlassReference[]=[
 {id:'pink-menu',name:'pink-menu',author:'Amr Abdelaziz',kind:'mobile-ui',sourceUrl:source('pink-menu'),imageUrl:'/visual-references/pink-menu.jpg',description:'Mobile UI com painéis foscos, brilho suave e gradiente rosa/roxo vibrante.',paletteId:'magenta',accentColor:'#FF36B7',backgroundId:'ruby-nocturne',glassVariantId:'frosted-glass',glassCompositionId:'aurora-navigation',theme:'dark',density:'spacious',usage:'mobile'},
 {id:'get-button',name:'get-button',author:'Enrico',kind:'button',sourceUrl:source('get-button'),imageUrl:'/visual-references/get-button.jpg',description:'Botão glossy minimalista com bordas suaves e iluminação controlada.',paletteId:'emerald',accentColor:'#9FE6C2',backgroundId:'neutral-mineral',glassVariantId:'frosted-glass',glassCompositionId:'frosted-white',theme:'light',density:'balanced',usage:'both'},
 {id:'ios-liquid-glass-effect',name:'IOS Liquid glass effect',author:'Roohi Koohi ✦',kind:'mobile-ui',sourceUrl:source('ios-liquid-glass-effect'),imageUrl:'/visual-references/ios-liquid-glass-effect.png',description:'Interface mobile com vidro fosco, highlights glossy e contraste amarelo/preto.',paletteId:'amber',accentColor:'#F4EF00',backgroundId:'midnight-orbit',glassVariantId:'dark-glass',glassCompositionId:'glossy-dark',theme:'dark',density:'balanced',usage:'mobile'},
 {id:'tab-icon-bar-design',name:'tab icon bar design',author:'Onyekachi Mbaike',kind:'navigation',sourceUrl:source('tab-icon-bar-design'),imageUrl:'/visual-references/tab-icon-bar-design.jpg',description:'Barra de navegação em cápsula com ícones claros, espaçamento e vidro fosco.',paletteId:'ocean-blue',accentColor:'#79AFFF',backgroundId:'neutral-mineral',glassVariantId:'frosted-glass',glassCompositionId:'frosted-white',theme:'light',density:'balanced',usage:'mobile'},
 {id:'energy-analytics-app',name:'Energy Analytics App',author:'Dtail Studio',kind:'analytics',sourceUrl:source('energy-analytics-app-ui-ux-charts-mobile-app-design'),imageUrl:'/visual-references/energy-analytics-app.jpg',description:'Analytics mobile verde/preto com gráficos e cartões translúcidos em camadas.',paletteId:'emerald',accentColor:'#43E4A2',backgroundId:'aurora-turquoise',glassVariantId:'dark-glass',glassCompositionId:'analytics-glass',theme:'dark',density:'balanced',usage:'mobile'},
 {id:'ai-powered-finance-mobile-app',name:'AI-Powered Finance Mobile App',author:'Ui Sufian',kind:'analytics',sourceUrl:source('ai-powered-finance-mobile-app'),imageUrl:'/visual-references/ai-powered-finance-mobile-app.png',description:'Dashboard financeiro mobile com painéis foscos, dados e profundidade.',paletteId:'ocean-blue',accentColor:'#76A8FF',backgroundId:'electric-azure',glassVariantId:'frosted-glass',glassCompositionId:'analytics-glass',theme:'light',density:'spacious',usage:'mobile'},
 {id:'glass-green-button',name:'glass green button',author:'Enrico',kind:'button',sourceUrl:source('glass-green-button'),imageUrl:'/visual-references/glass-green-button.jpg',description:'Botão verde claro de vidro fosco com brilho sutil e acabamento pastel.',paletteId:'emerald',accentColor:'#76DFAF',backgroundId:'neutral-mineral',glassVariantId:'frosted-glass',glassCompositionId:'frosted-white',theme:'light',density:'balanced',usage:'both'},
 {id:'home-button-liquid-ui-web3',name:'Home Button Liquid UI Web3',author:'Mobile App Vision',kind:'button',sourceUrl:source('home-button-liquid-ui-web3'),imageUrl:'/visual-references/home-button-liquid-ui-web3.jpg',description:'Botão circular com aro prismático, profundidade e paleta rainbow.',paletteId:'violet',accentColor:'#B78CFF',backgroundId:'midnight-orbit',glassVariantId:'prism-glass',glassCompositionId:'crystal-bubble',theme:'dark',density:'balanced',usage:'mobile'},
 {id:'minimal-navigation-maximum-clarity',name:'Minimal navigation, maximum clarity',author:'freely',kind:'navigation',sourceUrl:source('minimal-navigation-maximum-clarity'),imageUrl:'/visual-references/minimal-navigation-maximum-clarity.jpg',description:'Navegação mínima em vidro fosco, tons quentes, ícones claros e bastante espaço.',paletteId:'amber',accentColor:'#FFB15A',backgroundId:'citrus-sunset',glassVariantId:'frosted-glass',glassCompositionId:'frosted-white',theme:'light',density:'spacious',usage:'mobile'},
 {id:'brett-toggle',name:'Brett (@BrettFromDJ) on X',author:'Shapa',kind:'toggle',sourceUrl:source('brett-(-brettfromdj)-on-x'),imageUrl:'/visual-references/brett-toggle.jpg',description:'Toggle preto glossy com seletor cristalino, brilho de borda e sombra macia.',paletteId:'graphite',accentColor:'#AAB7D0',backgroundId:'midnight-orbit',glassVariantId:'dark-glass',glassCompositionId:'glossy-dark',theme:'dark',density:'compact',usage:'mobile'},
 {id:'found-on-cosmos',name:'Found on Cosmos',author:'cosmos',kind:'toggle',sourceUrl:source('found-on-cosmos'),imageUrl:'/visual-references/found-on-cosmos.jpg',description:'Toggle branco fosco com seletor elevado e contraste monocromático.',paletteId:'graphite',accentColor:'#D3DCE8',backgroundId:'neutral-mineral',glassVariantId:'frosted-glass',glassCompositionId:'frosted-white',theme:'light',density:'compact',usage:'mobile'},
 {id:'glass-on-image',name:'Glass on image',author:'Dribbble',kind:'image-overlay',sourceUrl:source('glass-on-image'),imageUrl:'/visual-references/glass-on-image.jpg',description:'Elementos circulares de vidro sobre uma fotografia, com tons verdes naturais.',paletteId:'emerald',accentColor:'#72D65D',backgroundId:'aurora-turquoise',glassVariantId:'crystal-glass',glassCompositionId:'tinted-nature',theme:'system',density:'spacious',usage:'mobile'},
 {id:'smart-home-ui',name:'iOS Liquid Glass Effect - Smart Home UI',author:'Expert App Devs',kind:'controls',sourceUrl:source('ios-liquid-glass-effect-smart-home-ui'),imageUrl:'/visual-references/smart-home-ui.jpg',description:'Controles domésticos em vidro sobre imagem, com botões circulares e cápsulas.',paletteId:'magenta',accentColor:'#FF32C8',backgroundId:'violet-luminous',glassVariantId:'crystal-glass',glassCompositionId:'crystal-bubble',theme:'dark',density:'balanced',usage:'mobile'},
];
export function findLiquidGlassReference(id:string):LiquidGlassReference|undefined{return LIQUID_GLASS_REFERENCES.find(x=>x.id===id);}
export function visualLiquidGlassReferences(){return {version:1,source:'https://liquidglassdesign.com/prompts',references:LIQUID_GLASS_REFERENCES};}
