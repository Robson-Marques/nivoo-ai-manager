import * as React from 'react';
import { LiquiBackdrop,LiquiGlass,LiquiThemeProvider,defaultGlassTheme,prismGlassTheme,defaultTokens,LIQUI_TOKENS,type LiquiGlassTheme,type LiquiGlassProps } from './index';
import './nivoo-layout.css';

export const GLASS_PRESETS={
  'crystal-glass':{...defaultGlassTheme,frost:0.16,material:'auto',specular:0.95},
  'frosted-glass':defaultGlassTheme,
  'dark-glass':{...defaultGlassTheme,frost:0.64,material:'auto'},
  'prism-glass':prismGlassTheme,
} satisfies Record<string,LiquiGlassTheme>;
export type NivooGlassVariant=keyof typeof GLASS_PRESETS;
export function glassPreset(id?:string):LiquiGlassTheme{
  return id&&Object.prototype.hasOwnProperty.call(GLASS_PRESETS,id)?GLASS_PRESETS[id as NivooGlassVariant]:defaultGlassTheme;
}
function rgba(hex:string,alpha:number):string{
  const m=/^#([0-9a-f]{6})$/i.exec(hex.trim());
  if(!m)return `rgba(0,136,255,${alpha})`;
  const n=parseInt(m[1],16);
  return `rgba(${n>>16},${(n>>8)&255},${n&255},${alpha})`;
}
export function NivooGlassRoot({variant,dark,accent,textColor,mutedColor,backdrop,children,className,style,...rest}:React.HTMLAttributes<HTMLDivElement>&{variant?:string;dark:boolean;accent?:string;textColor?:string;mutedColor?:string;backdrop:React.ReactNode}){
  const tokens=defaultTokens[dark?'dark':'light'];
  const vars:Record<string,string>={};
  for(const key of LIQUI_TOKENS)vars['--lq-'+key]=tokens[key];
  if(accent){
    vars['--lq-accent']=accent;
    // Accent is also the selected glass colour. Controls keep the solid
    // accent, while each material receives its own translucent response.
    const tone=variant==='crystal-glass'
      ? {light:.26,dark:.38,deepLight:.12,deepDark:.22,highlightLight:.30,highlightDark:.34}
      : variant==='frosted-glass'
        ? {light:.34,dark:.46,deepLight:.18,deepDark:.28,highlightLight:.22,highlightDark:.28}
        : variant==='dark-glass'
          ? {light:.28,dark:.56,deepLight:.15,deepDark:.34,highlightLight:.20,highlightDark:.32}
          : {light:.24,dark:.40,deepLight:.10,deepDark:.24,highlightLight:.36,highlightDark:.42};
    vars['--lq-tint']=rgba(accent,dark?tone.dark:tone.light);
    vars['--lq-tint-deep']=rgba(accent,dark?tone.deepDark:tone.deepLight);
    vars['--lq-highlight']=rgba(accent,dark?tone.highlightDark:tone.highlightLight);
  }
  if(textColor)vars['--lq-text']=textColor;
  if(mutedColor)vars['--lq-text-dim']=mutedColor;
  return <LiquiThemeProvider theme={{glass:glassPreset(variant)}} injectTokens={false}>
    <LiquiBackdrop {...rest} className={['nv-liqui-root',className].filter(Boolean).join(' ')} data-theme={dark?'dark':'light'} data-glass-variant={variant??'frosted-glass'} backdrop={backdrop} style={{...vars,...style} as React.CSSProperties}>{children}</LiquiBackdrop>
  </LiquiThemeProvider>;
}
/** Same backdrop supplied to the optical engine in the visual selector.
 * This paints a background only; the original LiquiGlass performs refraction. */
export function NivooGlassBackdrop({dark,background,accent,secondary,image}:{dark:boolean;background?:string;accent?:string;secondary?:string;image?:string}){
  const base=background??(dark?'#070c19':'#f4f8fc');
  const glow=rgba(accent??(dark?'#4f8ac4':'#7da7d6'),dark?0.58:0.42);
  const glowSoft=rgba(secondary??accent??(dark?'#315875':'#b9cce5'),dark?0.34:0.30);
  const referenceImage=image?`url("${image}")`:'';
  const backgroundLayers=`radial-gradient(circle at 14% 8%,${glow} 0%,transparent 36%),radial-gradient(circle at 88% 76%,${glowSoft} 0%,transparent 42%),linear-gradient(145deg,${base} 0%,${glowSoft} 46%,${base} 100%)${referenceImage?','+referenceImage:''}`;
  return <div aria-hidden="true" style={{position:'absolute',inset:0,zIndex:-1,pointerEvents:'none',background:backgroundLayers,backgroundSize:referenceImage?'cover,cover,cover,cover':undefined,backgroundPosition:referenceImage?'center':undefined,backgroundBlendMode:referenceImage?'screen,screen,normal,soft-light':undefined}}/>;
}
/** Original optical surface; content and native control semantics are supplied by the consumer. */
export function NivooGlassSurface(props:LiquiGlassProps){return <LiquiGlass {...props}/>;}
export { LiquiGlass,LiquiBackdrop,LiquiThemeProvider,defaultGlassTheme,prismGlassTheme,defaultTokens } from './index';
