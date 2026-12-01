import { writeSessionContextFile } from '../common/session-context-file';

export const LIQUID_GLASS_TEMPLATE_VERSION=3;
export const LIQUID_GLASS_SOURCE='https://liquidglassdesign.com/prompts';
export const LIQUI_UPSTREAM_COMMIT='static-css-dom-v1';
const GUIDE=`# Liquid Glass — implementação estática Nivoo
Este pacote é o contrato local que a seleção visual entrega para projetos novos e adaptações. Ele usa somente React, DOM e CSS estático. Não há dependência de site externo em runtime e não há WebGL, WebGPU, Canvas, shader, filtro SVG, displacement map, backdrop-filter ou loop de animação.
NivooGlassRoot, NivooGlassSurface e NivooGlassBackdrop preservam os nomes de compatibilidade do contrato, mas são camadas semânticas de DOM. A aparência vem de tokens, gradientes, bordas, sombras e transparências estáticas. Use a paleta, o fundo, o material, a densidade e as fontes do approved-profile.json; não invente outra identidade.
Use NivooGlassSurface nas superfícies reais do produto e elementos nativos semânticos nos controles. Botões, filtros, tabs e navegação devem usar a matriz de materiais do perfil; sólido fica reservado a destruição, estado crítico ou dado denso. Mantenha navegação alcançável, foco, teclado, toque, contraste, zoom, responsividade e fallback de acessibilidade.
`;
const ENGINE=`import * as React from 'react';

const join=(...parts:Array<string|false|undefined>)=>parts.filter(Boolean).join(' ');
type StyleVars=React.CSSProperties&Record<string,string|number>;
export type NivooGlassRootProps=React.HTMLAttributes<HTMLDivElement>&{children?:React.ReactNode;backdrop?:React.ReactNode;variant?:string;dark?:boolean;accent?:string;textColor?:string;mutedColor?:string};
export type NivooGlassSurfaceProps=React.HTMLAttributes<HTMLDivElement>&{children?:React.ReactNode;contentClassName?:string;radius?:number;bezel?:number;blur?:number;frost?:number;refraction?:number;specular?:number;elevated?:boolean};

export function NivooGlassBackdrop({className='',...props}:React.HTMLAttributes<HTMLDivElement>){
  return <div aria-hidden="true" {...props} className={join('nv-glass-backdrop',className)} />;
}
export function NivooGlassRoot({children,backdrop,className='',style,accent,textColor,mutedColor,variant:_variant,dark:_dark,...props}:NivooGlassRootProps){
  const vars={...style,'--nv-glass-accent':accent??'var(--nv-color-accent, #2f80ed)','--nv-glass-text':textColor??'var(--nv-color-text, #152033)','--nv-glass-muted':mutedColor??'var(--nv-color-muted, #667085)'} as StyleVars;
  return <div {...props} className={join('nv-glass-root',className)} style={vars}>{backdrop}{children}</div>;
}
export function NivooGlassSurface({children,className='',contentClassName='',elevated,...props}:NivooGlassSurfaceProps){
  return <div {...props} className={join('nv-glass-surface',elevated&&'is-elevated',className)}><div className={join('nv-glass-surface-content',contentClassName)}>{children}</div></div>;
}
`;
const CSS=`.nv-glass-root{--nv-glass-text:#152033;--nv-glass-muted:#667085;--nv-glass-accent:#2f80ed;position:relative;min-height:100%;isolation:isolate;color:var(--nv-glass-text);background:var(--nv-scene-base,var(--nv-color-background,#eef4fb));}
.nv-glass-backdrop{position:absolute;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(circle at 12% 0%,color-mix(in srgb,var(--nv-scene-glow,var(--nv-glass-accent)) 24%,transparent),transparent 36%),radial-gradient(circle at 90% 100%,color-mix(in srgb,var(--nv-scene-secondary,var(--nv-color-success,#39b982)) 20%,transparent),transparent 34%);}
.nv-glass-surface{border:1px solid color-mix(in srgb,var(--nv-glass-text) 14%,transparent);border-radius:var(--nv-radius-panel,22px);background:linear-gradient(145deg,color-mix(in srgb,#fff 58%,transparent),color-mix(in srgb,var(--nv-glass-accent) var(--nv-glass-tint-opacity,10%),transparent));box-shadow:var(--nv-shadow-panel,0 16px 36px rgba(19,35,58,.14)),var(--nv-glass-highlight,inset 0 1px 0 rgba(255,255,255,.58));}
.nv-glass-surface.is-elevated{box-shadow:var(--nv-shadow-panel,0 20px 44px rgba(19,35,58,.18));}
.nv-glass-surface-content{min-width:0;}
.nv-glass-root button,.nv-glass-root input,.nv-glass-root select,.nv-glass-root textarea{font:inherit;color:inherit;}
@media (prefers-color-scheme:dark){.nv-glass-root{background:var(--nv-scene-base,var(--nv-color-background,#101722));color:var(--nv-color-text,#eff6ff)}.nv-glass-surface{background:linear-gradient(145deg,color-mix(in srgb,#fff 10%,transparent),color-mix(in srgb,var(--nv-glass-accent) var(--nv-glass-tint-opacity,14%),transparent));border-color:color-mix(in srgb,#fff 24%,transparent);}}
`;
export function liquidGlassTemplate(){
  return {id:'liquid-glass',version:LIQUID_GLASS_TEMPLATE_VERSION,engine:'static-css-dom',upstreamCommit:LIQUI_UPSTREAM_COMMIT,files:[
    {name:'README.md',content:GUIDE},
    {name:'engine/nivoo.tsx',content:ENGINE},
    {name:'engine/glass.css',content:CSS},
  ]};
}
export function liquidGlassTemplateContext(worktree?:string):string[]{
  if(!worktree)return [];
  for(const file of liquidGlassTemplate().files)writeSessionContextFile(worktree,'templates-nivoo/liquid-glass/'+file.name,file.content);
  return ['Liquid Glass estático local: contexto/templates-nivoo/liquid-glass/README.md, engine/nivoo.tsx e engine/glass.css. Reutilize os tokens e presets da prévia; não adicione motor óptico.'];
}
