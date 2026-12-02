/** Composições determinísticas de referência para dar matéria ao vidro.
 * Os IDs escolhem a estrutura da cena; as cores reais são derivadas da paleta
 * escolhida, para que o fundo nunca fique preso a um hexadecimal fixo. */
export interface VisualBackground {
  id:string;
  name:string;
  description:string;
  light:{base:string;secondary:string;glow:string};
  dark:{base:string;secondary:string;glow:string};
}

export const VISUAL_BACKGROUNDS:readonly VisualBackground[]=[
  {id:'neutral-mineral',name:'Neutro mineral',description:'Fundo claro e discreto para deixar o vidro e os dados em primeiro plano.',light:{base:'#F3F7FA',secondary:'#DCE7EE',glow:'#FFFFFF'},dark:{base:'#0B111B',secondary:'#1B2938',glow:'#6E8DA7'}},
  {id:'aurora-turquoise',name:'Aurora turquesa',description:'Estrutura de gradiente luminoso; matiz, glow e profundidade vêm da cor-base escolhida.',light:{base:'#DFFFF7',secondary:'#8DE8D3',glow:'#00BFA6'},dark:{base:'#061B1A',secondary:'#0D5B50',glow:'#27E0C2'}},
  {id:'violet-luminous',name:'Violeta luminoso',description:'Estrutura luminosa expressiva; a família cromática é recalculada a partir da cor-base.',light:{base:'#F0ECFF',secondary:'#C9B8FF',glow:'#7C3AED'},dark:{base:'#110B26',secondary:'#3B2370',glow:'#C4B5FD'}},
  {id:'midnight-orbit',name:'Órbita noturna',description:'Estrutura escura de alto contraste; a luz ambiente acompanha a cor-base escolhida.',light:{base:'#EAF3FF',secondary:'#A9CBF5',glow:'#2563EB'},dark:{base:'#050A18',secondary:'#102D58',glow:'#60A5FA'}},
  {id:'ruby-nocturne',name:'Rubi noturno',description:'Estrutura noturna luxuosa; vinho, magenta e glow são derivados da cor-base.',light:{base:'#FFF0F6',secondary:'#FF9BC4',glow:'#FF2F7D'},dark:{base:'#190510',secondary:'#5A1234',glow:'#FF3B8D'}},
  {id:'citrus-sunset',name:'Pôr do sol cítrico',description:'Estrutura energética de luz e calor; âmbar, coral e laranja seguem a cor-base.',light:{base:'#FFF7E8',secondary:'#FFD39A',glow:'#FF7A18'},dark:{base:'#1B0D03',secondary:'#6A2C0F',glow:'#FF9A3D'}},
  {id:'electric-azure',name:'Azul elétrico',description:'Estrutura tecnológica cristalina; azul, ciano e contraste são derivados da cor-base.',light:{base:'#EAF5FF',secondary:'#8FD0FF',glow:'#2563EB'},dark:{base:'#040D1F',secondary:'#103A77',glow:'#4DB7FF'}},
];

type Hsl=[number,number,number];
function hexRgb(hex:string):[number,number,number]{const n=parseInt(hex.slice(1),16);return [n>>16,(n>>8)&255,n&255];}
function rgbHsl(hex:string):Hsl{const [r0,g0,b0]=hexRgb(hex).map(v=>v/255),max=Math.max(r0,g0,b0),min=Math.min(r0,g0,b0),d=max-min,l=(max+min)/2;if(!d)return [0,0,l];const s=d/(1-Math.abs(2*l-1));let h=0;if(max===r0)h=((g0-b0)/d)%6;else if(max===g0)h=(b0-r0)/d+2;else h=(r0-g0)/d+4;return [(h*60+360)%360,s,l];}
function hslHex([h,s,l]:Hsl):string{const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2,[r,g,b]=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];return '#'+[r,g,b].map(v=>Math.round((v+m)*255).toString(16).padStart(2,'0')).join('').toUpperCase();}
function clamp(value:number,min:number,max:number):number{return Math.min(max,Math.max(min,value));}
function sceneColor(seed:string,offset:number,saturation:number,lightness:number):string{const [h,s]=rgbHsl(seed);return hslHex([(h+offset+360)%360,clamp(Math.max(s,saturation),.14,.96),clamp(lightness,.035,.97)]);}
export function resolveVisualBackground(background:VisualBackground,accentColor?:string):VisualBackground{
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
export function resolveVisualScene(background:VisualBackground,sceneSeed?:string):VisualBackground{
  if(!sceneSeed||!/^#[0-9A-F]{6}$/i.test(sceneSeed))return background;
  const [h,s,l]=rgbHsl(sceneSeed);
  const neutral=Math.min(s,.2);
  return {...background,
    light:{base:sceneSeed,secondary:hslHex([h,neutral,clamp(l+.14,.08,.9)]),glow:hslHex([h,Math.min(s,.42),clamp(l+.32,.18,.95)])},
    dark:{base:sceneSeed,secondary:hslHex([h,neutral,clamp(l+.09,.05,.38)]),glow:hslHex([h,Math.min(s,.42),clamp(l+.24,.10,.62)])},
    description:background.description+' Fundo ajustado pelo papel de cena.'
  };
}

export function findVisualBackground(id:string):VisualBackground|undefined{return VISUAL_BACKGROUNDS.find(x=>x.id===id);}
export function visualBackgroundCatalog(){return {version:1,backgrounds:VISUAL_BACKGROUNDS};}
