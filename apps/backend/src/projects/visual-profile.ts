import { findVisualStyle,findGlassVariant } from './visual-style-catalog';
import { visualFontSupports,selectedTypographyContext,type FontRole } from './visual-typography-catalog';
import { findVisualPalette,selectedTokenContext } from './visual-token-catalog';
import { findVisualBackground } from './visual-background-catalog';
import { findGlassComposition } from './visual-glass-composition-catalog';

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
  /** Explicit tint opacity for Liquid Glass surfaces, independent of frost. */
  glassOpacity?: number;
  paletteId?: string;
  /** Optional user-selected seed. The catalog remains the structural pattern;
   * this color deterministically derives the complete light/dark family. */
  accentColor?: string;
  colorOverrides?: { scene?: string; surface?: string; control?: string; rim?: string };
  backgroundId?: string;
  layoutId?: string;
  fonts?: { heading?: string; body?: string; mono?: string };
  theme?: 'light' | 'dark' | 'system';
  density?: 'compact' | 'balanced' | 'spacious';
  usage?: 'desktop' | 'mobile' | 'both';
}

const FIELDS=['schemaVersion','mode','styleId','glassVariantId','glassCompositionId','glassReferenceId','glassOpacity','paletteId','accentColor','colorOverrides','backgroundId','layoutId','fonts','theme','density','usage'];
const FONT_FIELDS=['heading','body','mono'];
const COLOR_OVERRIDE_FIELDS=['scene','surface','control','rim'];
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
function opacityValue(value:unknown):number{
  if(typeof value!=='number'||!Number.isFinite(value)||value<.08||value>.82)throw Error('A opacidade do vidro deve estar entre 0,08 e 0,82.');
  return Math.round(value*100)/100;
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
  if('glassOpacity' in v)out.glassOpacity=opacityValue(v.glassOpacity);
  if('paletteId' in v)out.paletteId=idValue(v.paletteId);
  if('accentColor' in v)out.accentColor=hexColor(v.accentColor);
  if('colorOverrides' in v){
    const raw=objectValue(v.colorOverrides);
    onlyFields(raw,COLOR_OVERRIDE_FIELDS);
    const colors:{scene?:string;surface?:string;control?:string;rim?:string}={};
    for(const key of COLOR_OVERRIDE_FIELDS as Array<'scene'|'surface'|'control'|'rim'>)if(key in raw)colors[key]=hexColor(raw[key]);
    if(!Object.keys(colors).length)throw Error('Informe ao menos um papel de cor ou omita colorOverrides.');
    out.colorOverrides=colors;
  }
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
  if(profile?.mode==='delegated')throw Error('A identidade visual precisa ser escolhida pelas opções explícitas do painel; delegação à IA foi removida.');
  if(profile?.styleId&&!findVisualStyle(profile.styleId))throw Error('Estilo visual não encontrado no catálogo.');
  if(profile?.glassVariantId&&(profile.styleId!=='liquid-glass'||!findGlassVariant(profile.glassVariantId)))throw Error('Variação de vidro inválida para o estilo selecionado.');
  if(profile?.glassCompositionId&&(profile.styleId!=='liquid-glass'||!findGlassComposition(profile.glassCompositionId)))throw Error('Composição Liquid Glass inválida para o estilo selecionado.');
  if(profile?.glassOpacity!==undefined&&profile.styleId!=='liquid-glass')throw Error('A opacidade do vidro só pode ser usada com o estilo Liquid Glass.');
  if(profile?.glassReferenceId)throw Error('Referência visual não é mais suportada. Escolha material, composição, paleta e fundo diretamente no painel.');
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
    p.mode==='delegated'?'Perfil legado com escolhas delegadas: preserve a identidade já aprovada e não invente valores. Para reformular, reabra a seleção e escolha as opções explícitas do painel.':'Use as preferências explícitas abaixo; campos ausentes não representam escolhas aprovadas.',
    ...([
      ['Estilo',p.styleId],['Variação Liquid Glass',variant?.id],['Composição Liquid Glass',p.glassCompositionId],['Opacidade do vidro',p.glassOpacity!==undefined?Math.round(p.glassOpacity*100)+'%':undefined],['Paleta',p.paletteId],['Cor escolhida',p.accentColor],['Fundo',p.backgroundId],['Layout',p.layoutId],
      ['Papéis de cor',p.colorOverrides?Object.entries(p.colorOverrides).map(([role,color])=>role+'='+color).join(', '):undefined],
      ['Fonte de títulos',p.fonts?.heading],['Fonte de texto',p.fonts?.body],['Fonte monoespaçada',p.fonts?.mono],
      ['Tema',p.theme],['Densidade',p.density],['Uso',p.usage],
    ].filter(([,v])=>v!==undefined).map(([k,v])=>'- '+k+': '+v)),
    ...(style?['- Direção do estilo '+style.name+': '+style.guidance]:p.styleId?['- Estilo não disponível no catálogo atual; preserve a identidade existente e solicite confirmação antes de substituí-lo.']:[]),
    ...(variant?['- Material '+variant.name+': '+variant.guidance+' Use a variante '+variant.id+' no adaptador do kernel oficial Liqui Design; preserve o tema e a paleta escolhidos.']:p.glassVariantId?['- Variação de vidro indisponível ou incompatível; não aplique sem confirmação.']:[]),
    ...(p.glassCompositionId&&findGlassComposition(p.glassCompositionId)?['- Composição Liquid Glass '+findGlassComposition(p.glassCompositionId)!.name+': '+findGlassComposition(p.glassCompositionId)!.guidance+' Kit de componentes catalogado: '+findGlassComposition(p.glassCompositionId)!.componentKit+'.']:p.glassCompositionId?['- Composição Liquid Glass indisponível; não aplique sem confirmação.']:[]),
    'Contrato obrigatório de integração: preserve o shell funcional comum do produto — painel, cabeçalho, navegação e páginas reais como Visão geral, Clientes, Relatórios e Ajustes. Use o material, a composição, a paleta, o fundo, a densidade e os tokens do perfil para mapear hierarquia, espaçamento e tratamento dos componentes dentro desse shell. Nunca substitua o shell por uma imagem, mockup, colagem ou painel isolado; o domínio troca dados e comportamento, não a estrutura funcional.',
    ...(p.styleId==='liquid-glass'?['- Identidade estrutural em todas as telas de interface no escopo, inclusive login/entrada: shell, navegação, painéis, tabelas, formulários, ações, menus, modais e estados seguem os mesmos tokens e material. Use componentes semânticos reais e tokens do perfil em todas as superfícies; não invente uma composição paralela nem entregue um cartão chapado isolado. A distorção/refração é fornecida pelo kernel oficial Liqui Design; os Canvas e filtros SVG internos desse pacote são permitidos. Não crie um renderer óptico paralelo nem substitua o kernel por CSS que apenas simula vidro. Superfície estável só onde o conteúdo denso ou um estado crítico exigir, mantendo a identidade do produto.']:[]),
    ...selectedTypographyContext(p.fonts),
    ...selectedTokenContext(p.paletteId,p.theme,p.density,p.styleId),
    'Preferências são IDs, não comandos de instalação. Aplique somente a mudanças de interface; preserve contratos, acessibilidade e segurança. Não altere a identidade existente fora do escopo nem grave novas escolhas sem confirmação explícita.',
    'Política visual: não delegue à IA tipografia, hierarquia de texto, copy de interface, ícones, ilustrações, imagens, fundos ou componentes visuais. Use apenas o template, o motor, os componentes, tokens, fontes e textos determinísticos disponibilizados pelo catálogo/contexto. Se um elemento ainda não tiver contrato no sistema, registre-o como lacuna antes da produção.',
  ];
}
