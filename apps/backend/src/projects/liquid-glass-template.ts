import { writeSessionContextFile } from '../common/session-context-file';

export const LIQUID_GLASS_TEMPLATE_VERSION=5;
export const LIQUID_GLASS_SOURCE='https://github.com/leefanv/liqui-design';
export const LIQUI_UPSTREAM_COMMIT='27fea1b66069fcb8dcce133486c6fe5f49744db9';
const GUIDE=`# Liquid Glass — kernel oficial Liqui Design
Este pacote usa o kernel oficial \`@liqui-design/glass\` e os primitives \`LiquiGlass\`, \`LiquiBackdrop\` e \`LiquiThemeProvider\`. A seleção aprovada fornece a paleta, o fundo, o material, a densidade e as fontes; o produto usa esses dados nas superfícies reais em todas as telas.
Não substitua LiquiGlass por gradientes, bordas, sombras ou uma implementação paralela. Não copie uma imagem da referência para dentro do produto. Use a composição catalogada como contrato de hierarquia, geometria e distribuição, mantendo componentes semânticos, foco, teclado, toque, contraste, zoom e responsividade.
O pacote oficial usa o kernel de refração do Liqui Design. Ajuste material, profile, finish, frost, blur, refraction, bezel, dispersion, specular, radius e elevated conforme o perfil aprovado. O adaptador normaliza os valores catalogados pelos padrões do kernel (refraction 140, bezel 26 e blur 2) e mapeia lightAngle, edgeShade, hairline e brightness para a iluminação oficial. \`glassOpacity\` é a opacidade final selecionada para a tinta; derive \`tintFloor\` para que o frost não aplique a opacidade uma segunda vez. No Crystal, use tinta branca sólida com essa opacidade calculada, refração, specular e frost mínimo do catálogo. O custo e o comportamento do material devem ser definidos pelos props oficiais, não por efeitos artesanais.
`;
const ENGINE=`import * as React from 'react';
import { defaultGlassTheme, defaultTokens, LiquiBackdrop, LiquiGlass, LiquiThemeProvider, type LiquiTokens } from '@liqui-design/glass';
import '@liqui-design/glass/tokens.css';
import '@liqui-design/glass/styles.css';

const join=(...parts:Array<string|false|undefined>)=>parts.filter(Boolean).join(' ');
export type NivooGlassOptics={frost?:number;blur?:number;refraction?:number;bezel?:number;specular?:number;dispersion?:number;finish?:'classic'|'prism';tintFloor?:number;saturation?:number;brightness?:number;profile?:'squircle'|'convex'|'rim';lightAngle?:number;edgeShade?:number;hairline?:number};
export type NivooGlassRootProps=React.HTMLAttributes<HTMLDivElement>&{children?:React.ReactNode;backdrop?:React.ReactNode;variant?:string;dark?:boolean;optics?:NivooGlassOptics;tintOpacity?:number;themeTokens?:{light?:Partial<LiquiTokens>;dark?:Partial<LiquiTokens>};accent?:string;textColor?:string;mutedColor?:string};
export type NivooGlassSurfaceProps=React.ComponentProps<typeof LiquiGlass>&{children?:React.ReactNode;contentClassName?:string};

/** Scene content supplied to the official LiquiBackdrop. */
export function NivooGlassBackdrop({className='',...props}:React.HTMLAttributes<HTMLDivElement>){
  return <div aria-hidden="true" {...props} className={join('nv-glass-backdrop',className)} />;
}
export function NivooGlassRoot({children,backdrop,className='',style,accent,textColor,mutedColor,variant,dark,optics={},tintOpacity,themeTokens,...props}:NivooGlassRootProps){
  const tokens={
    light:{...defaultTokens.light,...themeTokens?.light,...(accent?{accent}:{}),...(textColor?{text:textColor}:{}),...(mutedColor?{'text-dim':mutedColor}:{})},
    dark:{...defaultTokens.dark,...themeTokens?.dark,...(accent?{accent}:{}),...(textColor?{text:textColor}:{}),...(mutedColor?{'text-dim':mutedColor}:{})},
  };
  const prism=optics.finish==='prism';
  const frost=optics.frost??defaultGlassTheme.frost;
  const selectedTintFloor=tintOpacity==null?optics.tintFloor:frost>=1?1:Math.min(1,Math.max(0,(tintOpacity-frost)/(1-frost)));
  const glass={...defaultGlassTheme,material:'auto' as const,profile:optics.profile??'squircle',finish:optics.finish??'classic',
    frost,specular:optics.specular??defaultGlassTheme.specular,
    dispersion:optics.dispersion??defaultGlassTheme.dispersion,saturation:optics.saturation??defaultGlassTheme.saturation,
    lightAngle:optics.lightAngle??(prism?1:0),edgeShade:optics.edgeShade??(prism?.48:.8),hairline:optics.hairline??(prism?.35:0),brightness:optics.brightness??(prism?1.14:1),
    tintFloor:selectedTintFloor??defaultGlassTheme.tintFloor,
    radiusScale:1,
    refractionScale:optics.refraction!=null?optics.refraction/140:1,
    bezelScale:optics.bezel!=null?optics.bezel/26:1,
    blurScale:optics.blur!=null?optics.blur/2:1};
  return <LiquiThemeProvider theme={{glass,...tokens}}><LiquiBackdrop {...props} data-nivoo-glass-variant={variant} data-nivoo-theme={dark?'dark':'light'} className={join('nv-glass-root',className)} style={style} backdrop={backdrop??<NivooGlassBackdrop />}>
    {children}
  </LiquiBackdrop></LiquiThemeProvider>;
}
export function NivooGlassSurface({children,className='',contentClassName='',elevated,...props}:NivooGlassSurfaceProps){
  return <LiquiGlass {...props} elevated={elevated} className={join('nv-glass-surface',className)} contentClassName={join('nv-glass-surface-content',contentClassName)}>{children}</LiquiGlass>;
}
`;
const STYLES=`.nv-glass-root{min-height:100%;background:var(--nv-scene-base,#10141c);color:var(--nv-color-text,#152033);isolation:isolate}
.nv-glass-backdrop{position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at 85% 78%,var(--nv-scene-glow,#6387c9),transparent 45%),linear-gradient(135deg,var(--nv-scene-base,#10141c) 0%,var(--nv-scene-secondary,#283c58) 100%)}
.nv-glass-surface{position:relative}
.nv-glass-surface-content{position:relative;z-index:1}
`;
export function liquidGlassTemplate(){
  return {id:'liquid-glass',version:LIQUID_GLASS_TEMPLATE_VERSION,engine:'liqui-official-kernel',upstreamCommit:LIQUI_UPSTREAM_COMMIT,files:[
    {name:'README.md',content:GUIDE},
    {name:'engine/nivoo.tsx',content:ENGINE},
    {name:'engine/glass.css',content:STYLES},
  ]};
}
export function liquidGlassTemplateContext(worktree?:string):string[]{
  if(!worktree)return [];
  for(const file of liquidGlassTemplate().files)writeSessionContextFile(worktree,'templates-nivoo/liquid-glass/'+file.name,file.content);
  return ['Liquid Glass baseado no kernel oficial Liqui Design: contexto/templates-nivoo/liquid-glass/README.md e engine/nivoo.tsx. Instale @liqui-design/glass e use os primitives oficiais; não crie uma implementação alternativa.'];
}
