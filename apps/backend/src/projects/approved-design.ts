import { liquidGlassComponentsContext } from './liquid-glass-components';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { writeSessionContextFile } from '../common/session-context-file';
import { parseVisualProfile } from './visual-profile';
import { findGlassVariant } from './visual-style-catalog';
import { findGlassComposition } from './visual-glass-composition-catalog';
import { findVisualPalette, resolveVisualPalette, STYLE_FOUNDATIONS, VISUAL_DENSITIES } from './visual-token-catalog';
import { findVisualBackground, resolveVisualBackground, resolveVisualScene } from './visual-background-catalog';
import { findVisualFont } from './visual-typography-catalog';
import { LIQUI_UPSTREAM_COMMIT, LIQUID_GLASS_TEMPLATE_VERSION, liquidGlassTemplateContext } from './liquid-glass-template';
import { visualFontAssetsContext } from './visual-font-assets';

/** Only explicit, validated choices become a bound package. Never invent a
 * default for an incomplete visual decision or force a different stack. */
export function approvedDesign(value:unknown, revision:number) {
  let p;
  try { p=parseVisualProfile(value); } catch { return null; }
  if(!p || p.styleId!=='liquid-glass'||!p.glassVariantId||!p.paletteId||!p.backgroundId||!p.theme||!p.density||!p.fonts?.heading||!p.fonts.body||!p.fonts.mono)return null;
  // A composition is an explicit choice. Legacy profiles without it remain
  // readable, but cannot compile into a new implementation by guessing one.
  const palette=findVisualPalette(p.paletteId), background=findVisualBackground(p.backgroundId), variant=findGlassVariant(p.glassVariantId), composition=p.glassCompositionId?findGlassComposition(p.glassCompositionId):undefined;
  const density=VISUAL_DENSITIES.find(d=>d.id===p.density);
  const foundation=STYLE_FOUNDATIONS.find(f=>f.styleId===p.styleId);
  const font=(id:string,role:'heading'|'body'|'mono')=>{const f=findVisualFont(id);return f&&f.roles.includes(role)?f:undefined;};
  const heading=font(p.fonts.heading,'heading'),body=font(p.fonts.body,'body'),mono=font(p.fonts.mono,'mono');
  if(!palette||!background||!variant||!composition||!density||!foundation||!heading||!body||!mono||!Number.isSafeInteger(revision)||revision<0)return null;
  const colors=resolveVisualPalette(palette,p.accentColor,p.colorOverrides);
  const backgrounds=resolveVisualScene(resolveVisualBackground(background,palette.light.accent),p.colorOverrides?.scene);
  return {
    schemaVersion:1,revision,profile:p,
    engine:{name:'liqui-official-kernel',version:LIQUID_GLASS_TEMPLATE_VERSION,commit:LIQUI_UPSTREAM_COMMIT},
    colors,backgrounds:{light:backgrounds.light,dark:backgrounds.dark},material:{id:variant.id,tintOpacity:p.glassOpacity??variant.tintOpacity,highlight:variant.highlight,optics:variant.optics},density,foundation,
    fonts:{heading:heading.stack,body:body.stack,mono:mono.stack},composition,
  };
}

/** A ready-to-import adapter, not another optical implementation. The
 * application supplies real pages and semantic controls as children. */
export function approvedDesignSource(design:NonNullable<ReturnType<typeof approvedDesign>>):string{
  return [
    "import * as React from 'react';",
    "import { NivooGlassRoot,NivooGlassSurface,NivooGlassBackdrop } from './engine/nivoo';",
    "import './fonts/fonts.css';",
    "import './engine/glass.css';",
    "import './approved-design.css';",
    'export const approvedDesign = '+JSON.stringify(design,null,2)+' as const;',
    'type RootProps = Omit<React.HTMLAttributes<HTMLDivElement>,"children"> & { children:React.ReactNode; backdrop?:React.ReactNode };',
    'export function ApprovedDesignRoot({children,backdrop,className,style,...rest}:RootProps){',
    '  const theme=String(approvedDesign.profile.theme);',
    '  const [systemDark,setSystemDark]=React.useState(()=>typeof window!=="undefined"&&window.matchMedia("(prefers-color-scheme: dark)").matches);',
    '  React.useEffect(()=>{if(theme!=="system"||typeof window==="undefined")return;const media=window.matchMedia("(prefers-color-scheme: dark)");const update=()=>setSystemDark(media.matches);update();media.addEventListener("change",update);return()=>media.removeEventListener("change",update);},[theme]);',
    '  const dark=theme==="dark"||(theme==="system"&&systemDark);',
    '  const colors=approvedDesign.colors[dark?"dark":"light"];',
    '  const scene=approvedDesign.backgrounds[dark?"dark":"light"];',
    '  const toLiquiTokens=(c:typeof approvedDesign.colors.light,s:typeof approvedDesign.backgrounds.light)=>{',
    '    const opacity=approvedDesign.material.tintOpacity,floor=approvedDesign.material.optics.tintFloor??0,crystal=approvedDesign.material.id==="crystal-glass",tintColor=crystal?"white":c.surface,deepTintColor=crystal?"white":c.surfaceRaised;',
    '    return {text:c.text,"text-dim":c.muted,tint:crystal?tintColor:`color-mix(in srgb, ${tintColor} ${Math.round(Math.max(opacity,floor)*100)}%, transparent)`,"tint-deep":`color-mix(in srgb, ${deepTintColor} ${Math.round(Math.max(opacity*.42,floor)*100)}%, transparent)`,"rim-hi":`color-mix(in srgb, ${c.border} 74%, white)`,"rim-lo":`color-mix(in srgb, ${c.border} 58%, black)`,shadow:`0 24px 60px color-mix(in srgb, ${s.base} 58%, transparent), 0 4px 14px color-mix(in srgb, ${c.controlBorder} 18%, transparent)`,highlight:`color-mix(in srgb, ${c.border} 66%, white)`,control:`color-mix(in srgb, ${c.accent} 42%, transparent)`,"control-rim":`color-mix(in srgb, ${c.controlBorder} 72%, transparent)`,accent:c.accent,danger:c.danger,"danger-text":c.danger,scrim:`color-mix(in srgb, ${s.base} 48%, transparent)`};',
    '  };',
    '  const activeTokens=toLiquiTokens(colors,scene);',
    '  const themeTokens={light:activeTokens,dark:activeTokens};',
    '  const vars:Record<string,string>={};',
    '  for(const [k,v] of Object.entries(colors))vars["--nv-color-"+k]=v;',
    '  for(const [k,v] of Object.entries(approvedDesign.density.spacing))vars["--nv-space-"+k]=v+"px";',
    '  for(const [k,v] of Object.entries(approvedDesign.foundation.radius))vars["--nv-radius-"+k]=v+"px";',
    '  for(const [k,v] of Object.entries(approvedDesign.foundation.shadow))vars["--nv-shadow-"+k]=v;',
    '  for(const [k,v] of Object.entries(approvedDesign.fonts))vars["--nv-font-"+k]=v;',
    '  vars["--nv-control-height"]=approvedDesign.density.controlMinHeight+"px";',
    '  vars["--nv-touch-height"]=approvedDesign.density.touchMinHeight+"px";',
    '  vars["--nv-table-row-height"]=approvedDesign.density.tableRowMinHeight+"px";',
    '  vars["--nv-border-width"]=approvedDesign.foundation.borderWidth+"px";',
    '  vars["--nv-scene-base"]=scene.base;',
    '  vars["--nv-scene-secondary"]=scene.secondary;',
    '  vars["--nv-scene-glow"]=scene.glow;',
    '  vars["--nv-glass-highlight"]=approvedDesign.material.highlight;',
    '  return <NivooGlassRoot {...rest} variant={approvedDesign.profile.glassVariantId} optics={approvedDesign.material.optics} tintOpacity={approvedDesign.material.tintOpacity} themeTokens={themeTokens} dark={dark} accent={colors.accent} textColor={colors.text} mutedColor={colors.muted} backdrop={backdrop??<NivooGlassBackdrop className="nv-approved-backdrop"/>} className={["nv-approved-design",className].filter(Boolean).join(" ")} data-nivoo-profile-revision={approvedDesign.revision} data-nivoo-design-engine={approvedDesign.engine.name} data-nivoo-palette={approvedDesign.profile.paletteId} data-nivoo-background={approvedDesign.profile.backgroundId} data-nivoo-glass-composition={approvedDesign.profile.glassCompositionId} data-nivoo-glass-kit={approvedDesign.composition.componentKit} data-nivoo-density={approvedDesign.profile.density} style={{...style,...vars,fontFamily:approvedDesign.fonts.body,colorScheme:dark?"dark":"light"} as React.CSSProperties}>{children}</NivooGlassRoot>;',
    '}',
    'export { NivooGlassSurface as ApprovedDesignSurface };',
    '',
  ].join('\n');
}

export function approvedDesignContext(value:unknown,revision:number,worktree?:string):string[]{
  let profile:ReturnType<typeof parseVisualProfile>;
  try{profile=parseVisualProfile(value);}catch{throw new Error('O perfil visual aprovado é inválido. Interrompa a execução; não escolha uma substituição.');}
  const design=approvedDesign(value,revision);
  if(profile?.styleId==='liquid-glass'&&!design)throw new Error('O perfil Liquid Glass está incompleto ou não pode ser compilado pelo catálogo. Interrompa a execução e solicite a escolha explícita que falta; não aplique defaults.');
  if(!worktree||!design)return [];
  const target='templates-nivoo/liquid-glass/';
  // Use the same engine binaries/sources as the selector; no UI-specific copy
  // of the optics. Selected fonts are materialized alongside the adapter.
  liquidGlassTemplateContext(worktree);
  liquidGlassComponentsContext(worktree);
  const fontInfo=visualFontAssetsContext(value,worktree,target+'fonts/');
  if(!fs.existsSync(path.join(worktree,'contexto',target,'fonts','fonts.css')))return ['Não foi possível materializar o pacote de design aprovado: fontes indisponíveis. Não declare aplicação fiel.'];
  writeSessionContextFile(worktree,target+'approved-design.tsx',approvedDesignSource(design));
  writeSessionContextFile(worktree,target+'approved-design.css',[
    '.nv-approved-design :where(h1,h2,h3,h4,h5,h6){font-family:var(--nv-font-heading)}',
    '.nv-approved-design :where(code,pre,kbd,samp){font-family:var(--nv-font-mono)}',
    '.nv-approved-design :where(button,input,select,textarea){font-family:var(--nv-font-body)}',
  ].join('\n')+'\n');
  writeSessionContextFile(worktree,target+'approved-profile.json',JSON.stringify(design,null,2)+'\n');
  return [
    '## Design aprovado — módulo React pronto para integração',
    'O pacote local de revisão '+revision+' em contexto/'+target+' contém approved-design.tsx, approved-design.css, approved-profile.json, engine/ e fonts/. Copie estes itens para uma pasta do frontend real; instale @liqui-design/glass e importe ApprovedDesignRoot no shell e ApprovedDesignSurface nas superfícies reais. Use elementos semânticos do produto nos controles e os tokens do perfil. Os 14 tokens oficiais Liqui são fornecidos ao LiquiThemeProvider no documento, incluindo menus e diálogos em portais; as ópticas usam as escalas normalizadas do kernel. O engine/ é o adaptador do kernel oficial; não crie outro renderizador.',
    'Contrato material/composição: approvedDesign.material.optics vem exclusivamente da variante de material selecionada e controla o vidro das superfícies. approvedDesign.composition.componentKit e composition.optics pertencem à composição e aos controles em que ela se aplica; nunca misture nem sobrescreva dials do material com dials da composição. Não deduza glossy-dark do tema escuro. Se qualquer seleção não estiver compilada, interrompa em vez de escolher um default.',
    'Use as variáveis --nv-color-<papel>, --nv-space-<xs|sm|md|lg|xl>, --nv-radius-<control|panel|overlay>, --nv-font-<heading|body|mono>, --nv-control-height, --nv-touch-height e --nv-table-row-height nos controles, conteúdo e estados reais. Substitua dados e textos pelo domínio real sem trocar a geometria, a hierarquia ou o material por um dashboard genérico. A raiz acompanha o tema aprovado. Não copie telas de demonstração nem substitua o domínio, a navegação ou a API. Não aplique fora do escopo. Se a pilha não for React, não a troque sem aprovação.',
    'Integração visual obrigatória: o software final mantém um único shell funcional compartilhado, com cabeçalho, navegação e páginas reais. A forma do shell vem dos componentes e tokens escolhidos neste painel; não gere imagem independente, mockup substituto ou painel separado da aplicação.',
    'Ao implementar interface compatível com este perfil, integre o módulo no fluxo real; a mera presença dos arquivos não é entrega. Na conferência já prevista, observe no DOM a raiz data-nivoo-profile-revision='+revision+' e superfícies reais .nv-glass-surface, fontes carregadas, navegação e operação. O atributo sozinho não prova fidelidade nem funcionalidade.',
    ...fontInfo,
  ];
}
