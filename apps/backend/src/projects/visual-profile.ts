import { findVisualStyle,findGlassVariant } from './visual-style-catalog';
import { visualFontSupports,selectedTypographyContext,type FontRole } from './visual-typography-catalog';
import { findVisualPalette,selectedTokenContext } from './visual-token-catalog';
import { findVisualBackground } from './visual-background-catalog';
import { findGlassComposition } from './visual-glass-composition-catalog';
import { findLiquidGlassReference } from './visual-liquid-references';

/** Stable contract for visual preferences. Style membership is validated on
 * new writes, as are font roles and palette IDs; layout follows later.
 * A null DB value means the user has not defined a visual profile. */
export interface VisualProfileV1 {
  schemaVersion: 1;
  mode: 'guided' | 'delegated';
  styleId?: string;
  glassVariantId?: string;
  glassCompositionId?: string;
  glassReferenceId?: string;
  paletteId?: string;
  /** Optional user-selected seed. The catalog remains the structural pattern;
   * this color deterministically derives the complete light/dark family. */
  accentColor?: string;
  backgroundId?: string;
  layoutId?: string;
  fonts?: { heading?: string; body?: string; mono?: string };
  theme?: 'light' | 'dark' | 'system';
  density?: 'compact' | 'balanced' | 'spacious';
  usage?: 'desktop' | 'mobile' | 'both';
}

const FIELDS=['schemaVersion','mode','styleId','glassVariantId','glassCompositionId','glassReferenceId','paletteId','accentColor','backgroundId','layoutId','fonts','theme','density','usage'];
const FONT_FIELDS=['heading','body','mono'];
function objectValue(value:unknown):Record<string,unknown>{
  if(!value||typeof value!=='object'||Array.isArray(value))throw Error('O perfil visual deve ser um objeto.');
  return value as Record<string,unknown>;
}
function onlyFields(value:Record<string,unknown>,fields:readonly string[]):void{
  if(Object.keys(value).some(k=>!fields.includes(k)))throw Error('Campo não permitido no perfil visual.');
}
function idValue(value:unknown):string{
  if(typeof value!=='string'||!/^[a-z0-9][a-z0-9-]{0,63}$/.test(value))throw Error('Identificador visual inválido.');
  return value;
}
function hexColor(value:unknown):string{
  if(typeof value!=='string'||!/^#[0-9a-f]{6}$/i.test(value))throw Error('Cor visual inválida. Use o formato #RRGGBB.');
  return value.toUpperCase();
}
function enumValue<T extends string>(value:unknown,choices:readonly T[]):T{
  if(typeof value!=='string'||!choices.includes(value as T))throw Error('Opção visual inválida.');
  return value as T;
}

/** Null is an explicit reset; undefined is never accepted as a reset. */
export function parseVisualProfile(value:unknown):VisualProfileV1|null{
  if(value===null)return null;
  const v=objectValue(value);
  onlyFields(v,FIELDS);
  if(v.schemaVersion!==1)throw Error('Versão do perfil visual não suportada.');
  const out:VisualProfileV1={schemaVersion:1,mode:enumValue(v.mode,['guided','delegated'] as const)};
  if('styleId' in v)out.styleId=idValue(v.styleId);
  if('glassVariantId' in v)out.glassVariantId=idValue(v.glassVariantId);
  if('glassCompositionId' in v)out.glassCompositionId=idValue(v.glassCompositionId);
  if('glassReferenceId' in v)out.glassReferenceId=idValue(v.glassReferenceId);
  if('paletteId' in v)out.paletteId=idValue(v.paletteId);
  if('accentColor' in v)out.accentColor=hexColor(v.accentColor);
  if('backgroundId' in v)out.backgroundId=idValue(v.backgroundId);
  if('layoutId' in v)out.layoutId=idValue(v.layoutId);
  if('theme' in v)out.theme=enumValue(v.theme,['light','dark','system'] as const);
  if('density' in v)out.density=enumValue(v.density,['compact','balanced','spacious'] as const);
  if('usage' in v)out.usage=enumValue(v.usage,['desktop','mobile','both'] as const);
  if('fonts' in v){
    const f=objectValue(v.fonts);
    onlyFields(f,FONT_FIELDS);
    const fonts:NonNullable<VisualProfileV1['fonts']>={};
    if('heading' in f)fonts.heading=idValue(f.heading);
    if('body' in f)fonts.body=idValue(f.body);
    if('mono' in f)fonts.mono=idValue(f.mono);
    if(!Object.keys(fonts).length)throw Error('Informe ao menos uma fonte ou omita fonts.');
    out.fonts=fonts;
  }
  if(out.mode==='guided'&&Object.keys(out).length===2)throw Error('Informe ao menos uma preferência ou delegue as escolhas.');
  return out;
}

export function parseVisualProfileUpdate(body:unknown):{expectedRevision:number;profile:VisualProfileV1|null}{
  const v=objectValue(body);
  onlyFields(v,['expectedRevision','profile']);
  const revision=v.expectedRevision;
  if(typeof revision!=='number'||!Number.isSafeInteger(revision)||revision<0||revision>=2147483647)throw Error('Informe expectedRevision válido.');
  const profile=parseVisualProfile(v.profile);
  // Delegated profiles remain readable for old projects, but no new write may
  // put the visual identity back under an AI decision.
  if(profile?.mode==='delegated')throw Error('A identidade visual precisa ser escolhida por referências do catálogo; delegação à IA foi removida.');
  if(profile?.styleId&&!findVisualStyle(profile.styleId))throw Error('Estilo visual não encontrado no catálogo.');
  if(profile?.glassVariantId&&(profile.styleId!=='liquid-glass'||!findGlassVariant(profile.glassVariantId)))throw Error('Variação de vidro inválida para o estilo selecionado.');
  if(profile?.glassCompositionId&&(profile.styleId!=='liquid-glass'||!findGlassComposition(profile.glassCompositionId)))throw Error('Composição Liquid Glass inválida para o estilo selecionado.');
  if(profile?.glassReferenceId&&(profile.styleId!=='liquid-glass'||!findLiquidGlassReference(profile.glassReferenceId)))throw Error('Referência Liquid Glass inválida para o estilo selecionado.');
  if(profile?.paletteId&&!findVisualPalette(profile.paletteId))throw Error('Paleta visual não encontrada no catálogo.');
  if(profile?.backgroundId&&!findVisualBackground(profile.backgroundId))throw Error('Fundo visual não encontrado no catálogo.');
  const roles:readonly FontRole[]=['heading','body','mono'];
  for(const role of roles){
    const id=profile?.fonts?.[role];
    if(id&&!visualFontSupports(id,role))throw Error('Fonte visual não encontrada ou incompatível com o papel '+role+'.');
  }
  return {expectedRevision:revision,profile};
}

/** Only a structurally valid, known persisted choice may route visual skills. */
export function selectedVisualStyleId(value:unknown):string|undefined{
  try{const id=parseVisualProfile(value)?.styleId;return id&&findVisualStyle(id)?id:undefined;}catch{return undefined;}
}

/** Compact shared profile context: no external URLs, raw CSS, or new memory. */
export function visualProfileContext(value:unknown,revision:number):string[]{
  let p:VisualProfileV1|null;
  try{p=parseVisualProfile(value);}catch{return ['## Perfil visual inválido','Não aplique o perfil armazenado; informe a inconsistência. Preserve a identidade existente.'];}
  if(!p)return [];
  const style=p.styleId?findVisualStyle(p.styleId):undefined;
  const variant=p.styleId==='liquid-glass'&&p.glassVariantId?findGlassVariant(p.glassVariantId):undefined;
  return [
    '## Perfil visual do projeto — revisão '+revision,
    p.mode==='delegated'?'Perfil legado com escolhas delegadas: preserve a identidade já aprovada e não invente valores. Para reformular, reabra a seleção e escolha referências explícitas do catálogo.':'Use as preferências explícitas abaixo; campos ausentes não representam escolhas aprovadas.',
    ...([
      ['Estilo',p.styleId],['Variação Liquid Glass',variant?.id],['Composição Liquid Glass',p.glassCompositionId],['Referência Liquid Glass',p.glassReferenceId],['Paleta',p.paletteId],['Cor escolhida',p.accentColor],['Fundo',p.backgroundId],['Layout',p.layoutId],
      ['Fonte de títulos',p.fonts?.heading],['Fonte de texto',p.fonts?.body],['Fonte monoespaçada',p.fonts?.mono],
      ['Tema',p.theme],['Densidade',p.density],['Uso',p.usage],
    ].filter(([,v])=>v!==undefined).map(([k,v])=>'- '+k+': '+v)),
    ...(style?['- Direção do estilo '+style.name+': '+style.guidance]:p.styleId?['- Estilo não disponível no catálogo atual; preserve a identidade existente e solicite confirmação antes de substituí-lo.']:[]),
    ...(variant?['- Material '+variant.name+': '+variant.guidance+' Use a variante '+variant.id+' no adaptador CSS/DOM estático; preserve o tema e a paleta escolhidos.']:p.glassVariantId?['- Variação de vidro indisponível ou incompatível; não aplique sem confirmação.']:[]),
    ...(p.glassCompositionId&&findGlassComposition(p.glassCompositionId)?['- Composição Liquid Glass '+findGlassComposition(p.glassCompositionId)!.name+': '+findGlassComposition(p.glassCompositionId)!.guidance+' Kit de componentes catalogado: '+findGlassComposition(p.glassCompositionId)!.componentKit+'.']:p.glassCompositionId?['- Composição Liquid Glass indisponível; não aplique sem confirmação.']:[]),
    ...(p.glassReferenceId&&findLiquidGlassReference(p.glassReferenceId)?['- Referência visual exata: '+findLiquidGlassReference(p.glassReferenceId)!.name+' ('+findLiquidGlassReference(p.glassReferenceId)!.kind+'), autor '+findLiquidGlassReference(p.glassReferenceId)!.author+'. Direção catalogada: '+findLiquidGlassReference(p.glassReferenceId)!.description+' Imagem local empacotada: '+findLiquidGlassReference(p.glassReferenceId)!.imageUrl+'. Contrato estrutural local: layout '+findLiquidGlassReference(p.glassReferenceId)!.layout+'; '+findLiquidGlassReference(p.glassReferenceId)!.structure+'. Preset visual local obrigatório: material '+findLiquidGlassReference(p.glassReferenceId)!.glassVariantId+', composição '+findLiquidGlassReference(p.glassReferenceId)!.glassCompositionId+', paleta '+findLiquidGlassReference(p.glassReferenceId)!.paletteId+', fundo '+findLiquidGlassReference(p.glassReferenceId)!.backgroundId+', tema '+findLiquidGlassReference(p.glassReferenceId)!.theme+', densidade '+findLiquidGlassReference(p.glassReferenceId)!.density+' e uso '+findLiquidGlassReference(p.glassReferenceId)!.usage+'. A origem editorial é apenas crédito, não uma dependência de execução: '+findLiquidGlassReference(p.glassReferenceId)!.sourceUrl+'. Em qualquer novo sistema, aplique primeiro esse contrato de composição e depois substitua apenas o conteúdo pelo domínio real; não transforme a referência em um dashboard genérico nem em um cartão chapado.']:p.glassReferenceId?['- Referência Liquid Glass indisponível; não aplique sem confirmação.']:[]),
    'Contrato obrigatório de integração: preserve o shell funcional comum do produto — painel, cabeçalho, navegação e páginas reais como Visão geral, Clientes, Relatórios e Ajustes. Use layout e structure da referência para mapear material, hierarquia, espaçamento e tratamento dos componentes dentro desse shell. Nunca substitua o shell por uma imagem, mockup, colagem ou painel isolado; o domínio troca dados e comportamento, não a estrutura funcional.',
    ...(p.styleId==='liquid-glass'?['- Identidade estrutural em todas as telas de interface no escopo, inclusive login/entrada: shell, navegação, painéis, tabelas, formulários, ações, menus, modais e estados seguem os mesmos tokens e material. Use componentes semânticos reais e tokens CSS/DOM locais em todas as superfícies; não invente uma composição paralela nem entregue um cartão chapado isolado. Esta escolha não autoriza motor óptico: WebGL, WebGPU, Canvas, shaders, filtros SVG, backdrop-filter e loops de animação são proibidos no Liquid Glass. Superfície opaca só em grade de dados densa e confirmação destrutiva, sem abandonar o tema — nunca uma tela inteira chapada.']:[]),
    ...selectedTypographyContext(p.fonts),
    ...selectedTokenContext(p.paletteId,p.theme,p.density,p.styleId),
    'Preferências são IDs, não comandos de instalação. Aplique somente a mudanças de interface; preserve contratos, acessibilidade e segurança. Não altere a identidade existente fora do escopo nem grave novas escolhas sem confirmação explícita.',
    'Política de referência visual: não invente nem delegue à IA tipografia, hierarquia de texto, copy de interface, ícones, ilustrações, imagens, fundos ou componentes visuais. Use apenas o template, o motor, os componentes, tokens, fontes e textos determinísticos disponibilizados pelo catálogo/contexto. Se um elemento ainda não tiver referência catalogada, não o crie por inferência: registre-o como lacuna para inclusão no catálogo antes da produção.',
  ];
}
