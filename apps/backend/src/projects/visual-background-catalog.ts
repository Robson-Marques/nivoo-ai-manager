/** Fundos determinísticos de referência para dar matéria ao vidro.
 * Não são imagens geradas: cada opção é um cenário local, versionado e
 * reproduzível, com base, cor secundária e glow definidos por tema. */
export interface VisualBackground {
  id:string;
  name:string;
  description:string;
  light:{base:string;secondary:string;glow:string};
  dark:{base:string;secondary:string;glow:string};
}

export const VISUAL_BACKGROUNDS:readonly VisualBackground[]=[
  {id:'neutral-mineral',name:'Neutro mineral',description:'Fundo claro e discreto para deixar o vidro e os dados em primeiro plano.',light:{base:'#F3F7FA',secondary:'#DCE7EE',glow:'#FFFFFF'},dark:{base:'#0B111B',secondary:'#1B2938',glow:'#6E8DA7'}},
  {id:'aurora-turquoise',name:'Aurora turquesa',description:'Gradiente luminoso turquesa com profundidade para refração e reflexos.',light:{base:'#DFFFF7',secondary:'#8DE8D3',glow:'#00BFA6'},dark:{base:'#061B1A',secondary:'#0D5B50',glow:'#27E0C2'}},
  {id:'violet-luminous',name:'Violeta luminoso',description:'Campo violeta e azul com glow elegante para uma interface mais expressiva.',light:{base:'#F0ECFF',secondary:'#C9B8FF',glow:'#7C3AED'},dark:{base:'#110B26',secondary:'#3B2370',glow:'#C4B5FD'}},
  {id:'midnight-orbit',name:'Órbita noturna',description:'Fundo escuro com luz azul e ciano para Crystal Glass de alto contraste.',light:{base:'#EAF3FF',secondary:'#A9CBF5',glow:'#2563EB'},dark:{base:'#050A18',secondary:'#102D58',glow:'#60A5FA'}},
];

export function findVisualBackground(id:string):VisualBackground|undefined{return VISUAL_BACKGROUNDS.find(x=>x.id===id);}
export function visualBackgroundCatalog(){return {version:1,backgrounds:VISUAL_BACKGROUNDS};}
