export type VisualTheme='light'|'dark'|'system';
export type VisualDensity='compact'|'balanced'|'spacious';
export type VisualUsage='desktop'|'mobile'|'both';
export type VisualColorOverrides={scene?:string;surface?:string;control?:string;rim?:string};
export type VisualProfile={schemaVersion:1;mode:'guided';styleId?:string;glassVariantId?:string;glassCompositionId?:string;glassOpacity?:number;paletteId?:string;accentColor?:string;colorOverrides?:VisualColorOverrides;backgroundId?:string;fonts?:{heading?:string;body?:string;mono?:string};theme?:VisualTheme;density?:VisualDensity;usage?:VisualUsage};
export type VisualQuestion={id:string;pergunta:string;opcoes:{id:string;rotulo:string;descricao:string}[];visualDiscovery:{version:1;projectId:string;revision:number}};
export type Style={id:string;name:string;description:string;preferredTheme:VisualTheme};
export type GlassFinish='classic'|'prism';
export type GlassOptics={frost:number;blur:number;refraction:number;bezel:number;specular:number;dispersion:number;finish:GlassFinish;tintFloor:number;saturation:number;brightness:number;profile:'squircle'|'convex'|'rim'};
export type GlassVariant={id:string;name:string;description:string;preferredTheme:VisualTheme;tintOpacity:number;blurPx:number;highlight:string;optics:GlassOptics};
export type GlassComposition={id:string;name:string;description:string;componentKit:string;scene:'neutral'|'gradient'|'photographic';preferredTheme:VisualTheme;guidance:string;optics:Partial<GlassOptics>};
export type Font={id:string;name:string;stack:string;description:string;license:'OFL-1.1'|'Apache-2.0'|null;availability:'system'|'optional-local';roles:string[]};
export type Colors={background:string;surface:string;surfaceRaised:string;text:string;muted:string;border:string;controlBorder:string;accent:string;onAccent:string;focus?:string;success:string};
export type Palette={id:string;name:string;description:string;light:Colors;dark:Colors};
export type Background={id:string;name:string;description:string;light:{base:string;secondary:string;glow:string};dark:{base:string;secondary:string;glow:string}};
export type Density={id:VisualDensity;name:string;spacing:{xs:number;sm:number;md:number;lg:number;xl:number};controlMinHeight:number};
export type Foundation={styleId:string;radius:{control:number;panel:number;overlay:number};shadow:{panel:string;overlay:string}};
export type Catalog={styles:Style[];glassVariants:GlassVariant[];glassCompositions:GlassComposition[];fonts:Font[];palettes:Palette[];backgrounds:Background[];densities:Density[];foundations:Foundation[]};
export type Choices={style:string;glassVariant:string;glassComposition:string;glassOpacity:number;usage:string;typography:string;theme:string;palette:string;accentColor:string;sceneColor:string;surfaceColor:string;controlColor:string;rimColor:string;background:string;density:string};
export const emptyChoices:Choices={style:'',glassVariant:'',glassComposition:'',glassOpacity:.32,usage:'',typography:'',theme:'',palette:'',accentColor:'',sceneColor:'',surfaceColor:'',controlColor:'',rimColor:'',background:'',density:''};

type Hsl=[number,number,number];
function hexRgb(hex:string):[number,number,number]{const n=parseInt(hex.slice(1),16);return [n>>16,(n>>8)&255,n&255];}
function rgbHsl(hex:string):Hsl{const [r0,g0,b0]=hexRgb(hex).map(v=>v/255),max=Math.max(r0,g0,b0),min=Math.min(r0,g0,b0),d=max-min,l=(max+min)/2;if(!d)return [0,0,l];const s=d/(1-Math.abs(2*l-1));let h=0;if(max===r0)h=((g0-b0)/d)%6;else if(max===g0)h=(b0-r0)/d+2;else h=(r0-g0)/d+4;return [(h*60+360)%360,s,l];}
function hslHex([h,s,l]:Hsl):string{const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2,[r,g,b]=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];return '#'+[r,g,b].map(v=>Math.round((v+m)*255).toString(16).padStart(2,'0')).join('').toUpperCase();}
function clamp(value:number,min:number,max:number):number{return Math.min(max,Math.max(min,value));}
function familyColor(seed:string,lightness:number,saturation:number):string{const [h,s]=rgbHsl(seed);return hslHex([h,clamp(Math.max(s,saturation),.18,.9),clamp(lightness,.04,.98)]);}
function sceneColor(seed:string,offset:number,saturation:number,lightness:number):string{const [h,s]=rgbHsl(seed);return hslHex([(h+offset+360)%360,clamp(Math.max(s,saturation),.14,.96),clamp(lightness,.035,.97)]);}
function validHex(value?:string):value is string{return !!value&&/^#[0-9A-F]{6}$/i.test(value);}
function lightnessColor(seed:string,delta:number):string{const [h,s,l]=rgbHsl(seed);return hslHex([h,s,clamp(l+delta,.035,.965)]);}
function readableOn(seed:string):string{return rgbHsl(seed)[2]>.58?'#160711':'#FFFFFF';}
export function resolveVisualPalette(palette:Palette,accentColor?:string,overrides?:VisualColorOverrides):Palette{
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
    if(control){light.accent=control;dark.accent=control;light.focus=control;dark.focus=control;light.onAccent=readableOn(control);dark.onAccent=readableOn(control);}
    const backgroundSeed=scene??surface;
    if(backgroundSeed){const text=readableOn(backgroundSeed);light.text=text;dark.text=text;}
    return {...palette,light,dark,description:palette.description+' · papéis de cor independentes'};
  }
  if(!accentColor||!/^#[0-9A-F]{6}$/i.test(accentColor))return palette;
  const [h,s]=rgbHsl(accentColor),seedLight=rgbHsl(accentColor)[2];
  const lightAccent=hslHex([h,clamp(Math.max(s,.72),.5,.95),clamp(seedLight,.42,.60)]),darkAccent=hslHex([h,clamp(Math.max(s,.68),.5,.95),clamp(seedLight+.12,.58,.82)]);
  const light={...palette.light,background:familyColor(accentColor,.975,.30),surface:familyColor(accentColor,.995,.24),surfaceRaised:familyColor(accentColor,.965,.34),text:familyColor(accentColor,.12,.28),muted:familyColor(accentColor,.38,.25),border:familyColor(accentColor,.80,.46),controlBorder:familyColor(accentColor,.58,.62),accent:lightAccent,onAccent:rgbHsl(lightAccent)[2]>.58?'#160711':'#FFFFFF',focus:lightAccent};
  const dark={...palette.dark,background:familyColor(accentColor,.055,.38),surface:familyColor(accentColor,.105,.34),surfaceRaised:familyColor(accentColor,.16,.42),text:familyColor(accentColor,.96,.22),muted:familyColor(accentColor,.72,.28),border:familyColor(accentColor,.30,.48),controlBorder:familyColor(accentColor,.62,.68),accent:darkAccent,onAccent:rgbHsl(darkAccent)[2]>.62?'#160711':'#FFFFFF',focus:darkAccent};
  return {...palette,light,dark,description:palette.description+' · família cromática ajustável'};
}
export function resolveVisualBackground(background:Background,accentColor?:string):Background{
  if(!accentColor||!/^#[0-9A-F]{6}$/i.test(accentColor))return background;
  const profile=background.id==='neutral-mineral'?'neutral':background.id==='aurora-turquoise'?'aurora':background.id==='violet-luminous'?'luminous':background.id==='midnight-orbit'||background.id==='electric-azure'?'night':'accent';
  const scene=profile==='neutral'
    ? {light:[0,.20,.96,0,.52,.88,0,.92,.62],dark:[0,.28,.07,0,.58,.22,0,.96,.64]}
    : profile==='aurora'
      ? {light:[0,.28,.94,18,.72,.78,0,.96,.58],dark:[0,.50,.06,18,.72,.24,0,.96,.66]}
      : profile==='luminous'
        ? {light:[24,.34,.95,24,.75,.78,12,.96,.66],dark:[24,.50,.10,24,.68,.30,12,.96,.72]}
        : profile==='night'
          ? {light:[0,.35,.93,8,.78,.80,0,.96,.60],dark:[0,.62,.045,8,.82,.19,0,.98,.67]}
          : {light:[0,.32,.95,12,.72,.80,0,.96,.62],dark:[0,.46,.07,12,.72,.22,0,.96,.66]};
  const [lb,ls,ll,lc,ls2,ll2,lg,ls3,ll3]=scene.light,[db,ds,dl,dc,ds2,dl2,dg,ds3,dl3]=scene.dark;
  return {...background,light:{base:sceneColor(accentColor,lb,ls,ll),secondary:sceneColor(accentColor,lc,ls2,ll2),glow:sceneColor(accentColor,lg,ls3,ll3)},dark:{base:sceneColor(accentColor,db,ds,dl),secondary:sceneColor(accentColor,dc,ds2,dl2),glow:sceneColor(accentColor,dg,ds3,dl3)},description:background.description+' A cena adapta-se à cor-base escolhida.'};
}
export function resolveVisualScene(background:Background,sceneSeed?:string):Background{
  if(!validHex(sceneSeed))return background;
  const [h,s,l]=rgbHsl(sceneSeed);
  const neutral=Math.min(s,.2);
  return {...background,
    light:{base:sceneSeed,secondary:hslHex([h,neutral,clamp(l+.14,.08,.9)]),glow:hslHex([h,Math.min(s,.42),clamp(l+.32,.18,.95)])},
    dark:{base:sceneSeed,secondary:hslHex([h,neutral,clamp(l+.09,.05,.38)]),glow:hslHex([h,Math.min(s,.42),clamp(l+.24,.10,.62)])},
    description:background.description+' Fundo ajustado pelo papel de cena.'
  };
}
export function validQuestions(raw:unknown,projectId:string):raw is VisualQuestion[]{
  if(!Array.isArray(raw)||raw.length!==4)return false;
  const ids=['style','usage','typography','theme'];
  const revision=raw[0]?.visualDiscovery?.revision;
  return Number.isSafeInteger(revision)&&revision>=0&&raw.every((q,i)=>q?.id===ids[i]&&q.visualDiscovery?.version===1&&q.visualDiscovery.projectId===projectId&&q.visualDiscovery.revision===revision&&Array.isArray(q.opcoes)&&q.opcoes.length>0&&q.opcoes.every((o:any)=>o?.id&&o.id!=='delegated'));
}
export function buildVisualSelection(c:Choices,questions:VisualQuestion[],catalog:Catalog):VisualProfile|null{
  for(const q of questions){
    const id=c[q.id as keyof Choices];
    if(!id||!q.opcoes.some(o=>o.id===id))return null;
  }
  if(!c.style||!c.usage||!c.typography||!c.theme||!c.palette||!c.background||!c.density)return null;
  const out:VisualProfile={schemaVersion:1,mode:'guided'};
  if(!catalog.styles.some(s=>s.id===c.style))return null;out.styleId=c.style;
  if(c.style==='liquid-glass'){if(!c.glassVariant||!catalog.glassVariants.some(v=>v.id===c.glassVariant))return null;if(!c.glassComposition||!catalog.glassCompositions.some(v=>v.id===c.glassComposition))return null;out.glassCompositionId=c.glassComposition;out.glassVariantId=c.glassVariant;}
  if(c.style==='liquid-glass'){if(typeof c.glassOpacity!=='number'||!Number.isFinite(c.glassOpacity)||c.glassOpacity<.08||c.glassOpacity>.82)return null;out.glassOpacity=Math.round(c.glassOpacity*100)/100;}
  if(!['desktop','mobile','both'].includes(c.usage))return null;out.usage=c.usage as VisualUsage;
  if(!['light','dark','system'].includes(c.theme))return null;out.theme=c.theme as VisualTheme;
  const f=catalog.fonts.find(x=>x.id===c.typography);
  if(!f)return null;
  out.fonts={heading:f.roles.includes('heading')?f.id:'system-sans',body:f.roles.includes('body')?f.id:'system-sans',mono:f.roles.includes('mono')?f.id:'system-mono'};
  if(!catalog.palettes.some(p=>p.id===c.palette))return null;out.paletteId=c.palette;
  if(c.accentColor){if(!/^#[0-9a-f]{6}$/i.test(c.accentColor))return null;out.accentColor=c.accentColor.toUpperCase();}
  const colorOverrides:VisualColorOverrides={};
  for(const [key,value] of [['scene',c.sceneColor],['surface',c.surfaceColor],['control',c.controlColor],['rim',c.rimColor]] as const){
    if(value){if(!/^#[0-9a-f]{6}$/i.test(value))return null;colorOverrides[key]=value.toUpperCase();}
  }
  if(Object.keys(colorOverrides).length)out.colorOverrides=colorOverrides;
  if(!catalog.backgrounds.some(b=>b.id===c.background))return null;out.backgroundId=c.background;
  if(!catalog.densities.some(d=>d.id===c.density))return null;out.density=c.density as VisualDensity;
  return out;
}
