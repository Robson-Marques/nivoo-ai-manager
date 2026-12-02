import { writeSessionContextFile } from '../common/session-context-file';

export const LIQUID_GLASS_TEMPLATE_VERSION=4;
export const LIQUID_GLASS_SOURCE='https://github.com/leefanv/liqui-design';
export const LIQUI_UPSTREAM_COMMIT='27fea1b66069fcb8dcce133486c6fe5f49744db9';
const GUIDE=`# Liquid Glass — kernel oficial Liqui Design
Este pacote usa o kernel oficial \`@liqui-design/glass\` e os primitives \`LiquiGlass\`, \`LiquiBackdrop\` e \`LiquiThemeProvider\`. A seleção aprovada fornece a paleta, o fundo, o material, a densidade e as fontes; o produto usa esses dados nas superfícies reais em todas as telas.
Não substitua LiquiGlass por gradientes, bordas, sombras ou uma implementação paralela. Não copie uma imagem da referência para dentro do produto. Use a composição catalogada como contrato de hierarquia, geometria e distribuição, mantendo componentes semânticos, foco, teclado, toque, contraste, zoom e responsividade.
O pacote oficial usa o kernel de refração do Liqui Design. Ajuste material, profile, finish, frost, blur, refraction, bezel, dispersion, specular, radius e elevated conforme o perfil aprovado. O custo e o comportamento do material devem ser definidos pelos props oficiais, não por efeitos artesanais.
`;
const ENGINE=`import * as React from 'react';
import { defaultGlassTheme, LiquiBackdrop, LiquiGlass, LiquiThemeProvider } from '@liqui-design/glass';
import '@liqui-design/glass/tokens.css';
import '@liqui-design/glass/styles.css';

const join=(...parts:Array<string|false|undefined>)=>parts.filter(Boolean).join(' ');
type StyleVars=React.CSSProperties&Record<string,string|number>;
export type NivooGlassRootProps=React.HTMLAttributes<HTMLDivElement>&{children?:React.ReactNode;backdrop?:React.ReactNode;variant?:string;dark?:boolean;accent?:string;textColor?:string;mutedColor?:string};
export type NivooGlassSurfaceProps=React.ComponentProps<typeof LiquiGlass>&{children?:React.ReactNode;contentClassName?:string};

/** Scene content supplied to the official LiquiBackdrop. */
export function NivooGlassBackdrop({className='',...props}:React.HTMLAttributes<HTMLDivElement>){
  return <div aria-hidden="true" {...props} className={join('nv-glass-backdrop',className)} />;
}
export function NivooGlassRoot({children,backdrop,className='',style,accent,textColor,mutedColor,variant:_variant,dark:_dark,...props}:NivooGlassRootProps){
  const vars={...style,
    '--lq-accent':accent??'var(--nv-color-accent, #2f80ed)',
    '--lq-text':textColor??'var(--nv-color-text, #152033)',
    '--lq-text-dim':mutedColor??'var(--nv-color-muted, #667085)',
    '--lq-tint':'color-mix(in srgb, var(--nv-color-surface, rgba(255,255,255,.48)) var(--nv-glass-tint-opacity, 32%), transparent)',
    '--lq-tint-deep':'color-mix(in srgb, var(--nv-color-surfaceRaised, rgba(255,255,255,.14)) var(--nv-glass-tint-deep-opacity, 13%), transparent)',
    '--lq-rim-hi':'color-mix(in srgb, var(--nv-color-border, #fff) 74%, white)',
    '--lq-rim-lo':'color-mix(in srgb, var(--nv-color-border, #334155) 58%, black)',
    '--lq-shadow':'0 24px 60px color-mix(in srgb, var(--nv-scene-base, #10141c) 58%, transparent), 0 4px 14px color-mix(in srgb, var(--nv-color-controlBorder, #64748b) 18%, transparent)',
    '--lq-highlight':'color-mix(in srgb, var(--nv-color-border, #fff) 66%, white)',
    '--lq-control':'color-mix(in srgb, var(--nv-color-accent, #2f80ed) 42%, transparent)',
    '--lq-control-rim':'color-mix(in srgb, var(--nv-color-controlBorder, #64748b) 72%, transparent)',
    '--lq-danger':'var(--nv-color-danger, #ff383c)',
    '--lq-danger-text':'var(--nv-color-danger, #e0262b)',
    '--lq-scrim':'color-mix(in srgb, var(--nv-scene-base, #10141c) 48%, transparent)',
  } as StyleVars;
  return <LiquiThemeProvider theme={{glass:{...defaultGlassTheme,material:'auto',profile:'squircle',finish:'classic',saturation:1.35}}}><LiquiBackdrop {...props} className={join('nv-glass-root',className)} style={vars} backdrop={backdrop??<NivooGlassBackdrop />}>
    {children}
  </LiquiBackdrop></LiquiThemeProvider>;
}
export function NivooGlassSurface({children,className='',contentClassName='',elevated,...props}:NivooGlassSurfaceProps){
  return <LiquiGlass {...props} elevated={elevated} className={join('nv-glass-surface',className)} contentClassName={join('nv-glass-surface-content',contentClassName)}>{children}</LiquiGlass>;
}
`;
export function liquidGlassTemplate(){
  return {id:'liquid-glass',version:LIQUID_GLASS_TEMPLATE_VERSION,engine:'liqui-official-kernel',upstreamCommit:LIQUI_UPSTREAM_COMMIT,files:[
    {name:'README.md',content:GUIDE},
    {name:'engine/nivoo.tsx',content:ENGINE},
  ]};
}
export function liquidGlassTemplateContext(worktree?:string):string[]{
  if(!worktree)return [];
  for(const file of liquidGlassTemplate().files)writeSessionContextFile(worktree,'templates-nivoo/liquid-glass/'+file.name,file.content);
  return ['Liquid Glass baseado no kernel oficial Liqui Design: contexto/templates-nivoo/liquid-glass/README.md e engine/nivoo.tsx. Instale @liqui-design/glass e use os primitives oficiais; não crie uma implementação alternativa.'];
}
