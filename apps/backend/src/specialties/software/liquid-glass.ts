import type { Skill } from '../skills';
import { frontendIntent } from './frontend';

/** Original Nivoo engineering guidance, inspired by public visual references,
 * not a copy of the prompt library or Apple's proprietary rendering technology. */
export const LIQUID_GLASS_SKILL:Skill={
  id:'software-liquid-glass',domain:'software',description:'Liquid Glass estático com CSS/DOM de baixo custo',
  source:'https://liquidglassdesign.com/prompts',
  sourceAttribution:'Referências visuais catalogadas; a implementação do Nivoo usa CSS/DOM local e não depende de motor óptico externo.',
  action:'Reutilize a variante aprovada em toda a identidade do software usando somente CSS/DOM estático, preservando legibilidade, semântica e desempenho.',
  body:[
    'A galeria liquidglassdesign.com é referência visual, não biblioteca de código nem dependência de execução. Reproduza a direção visual com componentes semânticos locais, tokens, gradientes, bordas, sombras e transparências estáticas.',
    'Aplique a identidade em TODAS as telas no escopo — shell, navegação, painéis, controles, listas, formulários, menus, modais, estados E a tela de login/entrada. Use os componentes reais do projeto; não entregue uma amostra decorativa isolada nem um painel chapado fora do padrão.',
    'Quando o Liquid Glass é o estilo aprovado, essa escolha autoriza uma implementação CSS/DOM local e independente de sites, CDN, WebGL ou bibliotecas ópticas. Use a pilha do projeto existente; não troque framework nem adicione motor gráfico.',
    'Use uma matriz de materiais, não uma cor única: superfície neutra para conteúdo, vidro tonalizado para a identidade, vidro elevado/destacado para a ação primária e vidro discreto para ações secundárias, filtros, tabs e navegação. Ações comuns NÃO devem virar botões chapados só porque usam a cor accent; sólido fica reservado a destruição, estado crítico ou dados que exigem estabilidade. Não imponha translucidez a todo pixel nem abandone a identidade fora de um cartão.',
    'Navegação é parte da funcionalidade: mantenha o menu principal alcançável durante o scroll (sticky ou shell persistente), reserve espaço para ele nos alvos de âncora com scroll-margin-top, preserve foco/teclado e ofereça retorno claro ao topo e às outras seções. Nunca deixe uma seção longa esconder a única navegação.',
    'O fundo deve ter camadas ambientais estáticas, contraste e pontos de luz suficientes para revelar a translucidez sem amostragem do backdrop. Não use WebGL, WebGPU, Canvas para mapas, shaders, filtros SVG, backdrop-filter, displacement maps, loops de animação ou borda conic animada no Liquid Glass.',
    'Verifique o resultado no navegador e nos temas pertinentes; teste contraste composto, teclado, toque, zoom, responsividade, redução de transparência/movimento, consumo de CPU/GPU e funcionamento dos controles. Não declare equivalência Apple nem teste não executado.',
    'Não crie especialidades, novos renderizadores, novas sessões, CI ou revisões redundantes. Não instale dependências externas sem necessidade real e autorização; não use artefatos visuais não licenciados.'
  ].join('\n'),
};

const normalize=(text:string)=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/_/g,' ');
const GLASS=/\b(?:liquid[- ]glass|vidro liquido)\b/;
const NEGATED=/\b(?:sem|evitar|evite|remover|remova|retirar|retire|desativar|desative|nao (?:usar|use|aplicar|aplique))\s+(?:o estilo\s+|o\s+)?(?:liquid[- ]glass|vidro liquido)\b/;
const UI=/\b(?:frontend|front-end|ui|ux|interfaces?|telas?|dashboard|dashboards|website|sites?|landing pages?|pwa|aplicativos?|apps?|botoes?|botao|menus?|modais?|modal|componentes?|navbar|sidebar|toolbar|design system|css|layout|temas?|navegacao|formularios?|tabelas?|paineis?|painel|estilo visual|identidade visual)\b/;
const VISUAL=/\b(?:layout|composicao|design system|css|estiliz\w*|estilo visual|identidade visual|aparencia|visual|paleta|tipografia|refin\w*|redesign|responsiv\w*|transparen\w*|refra\w*|vidro|blur|backdrop-filter|borda|sombra|tema|temas|animac\w*|microinterac\w*)\b/;
const BUILD=/\b(?:criar|crie|desenvolver|desenvolva|construir|construa|projetar|projete|implementar|implemente|montar|monte|redesenh\w*|adicionar|adicione|refatorar|refatore)\b/;
const MEDIA=/\b(?:video|videos|reels|audiovisual|poster|posters|imagem de pizza|renderizar video|ffmpeg|trilha sonora)\b/;

/** Select from the current request/step and the validated project style.
 * A persisted style alone never triggers guidance on unrelated backend work. */
export function liquidGlassIntent(text:string,visualStyleId?:string):boolean{
  const t=normalize(text);
  if(NEGATED.test(t))return false;
  const ui=UI.test(t);
  if(GLASS.test(t)){
    if(ui)return true;
    if(MEDIA.test(t))return false;
    return /^(?:liquid[- ]glass|vidro liquido)$/.test(t.trim())||
      /\b(?:aplicar|aplique|usar|use|adotar|adote|estilo|design|template)\s+(?:o\s+)?(?:liquid[- ]glass|vidro liquido)\b/.test(t);
  }
  return visualStyleId==='liquid-glass'&&!MEDIA.test(t)&&(frontendIntent(t)||ui&&(VISUAL.test(t)||BUILD.test(t)));
}

type Focus='material'|'camadas'|'refracao'|'acessibilidade'|'desempenho'|'movimento';
type Facet={id:Focus;match:RegExp;rule:string};
const FACETS:readonly Facet[]=[
  {id:'material',match:/\b(?:vidro|glass|frosted|transluc\w*|transparen\w*|iluminac\w*|reflex\w*|borda|sombra|profundidade|materia\w*|blur|backdrop-filter)\b/,rule:'Material: use tonalidade controlada, contornos e luz discretos; mantenha raios e sombras coerentes com os tokens CSS/DOM locais.'},
  {id:'camadas',match:/\b(?:botoes?|botao|menus?|navbar|toolbar|sidebar|modais?|modal|paineis?|painel|dashboard|tabelas?|formularios?|navegacao|camadas?|overlays?)\b/,rule:'Camadas: identidade estrutural do aplicativo, com material coerente na navegação, painéis, controles, menus e overlays; dados e formulários críticos em superfícies estáveis do mesmo design system. Não entregue um painel comum com uma amostra decorativa de vidro.'},
  {id:'refracao',match:/\b(?:refra\w*|distorc\w*|displacement|svg|webgl|webgpu|shaders?|canvas|optica)\b/,rule:'Refração óptica: não implementar. Use apenas translucidez, gradientes, bordas, sombras e destaques estáticos de CSS/DOM; não há fallback WebGL, Canvas, shader ou filtro de backdrop.'},
  {id:'acessibilidade',match:/\b(?:acessib\w*|a11y|contraste|legibilidade|texto|zoom|teclado|foco|toque|mobile|celular|transparen\w*)\b/,rule:'Acessibilidade: teste contraste composto sobre fundos reais, foco, toque, zoom e alternativa opaca; preserve preferências de redução de movimento/transparência quando aplicáveis.'},
  {id:'desempenho',match:/\b(?:performance|desempenho|fps|gpu|cpu|mobile|celular|navegadores?|safari|firefox|chrome|fallback|compatib\w*)\b/,rule:'Desempenho: limite blur e camadas, use melhoria progressiva, descarte recursos e verifique fallback por navegador. Não prometa FPS sem medir.'},
  {id:'movimento',match:/\b(?:animac\w*|microinterac\w*|motion|transic\w*|movimento|hover|clique|morph\w*)\b/,rule:'Movimento: feedback breve ligado a estado real, sem loops decorativos; preserve operação sem animação e movimento reduzido.'},
];
export function liquidGlassFocus(text:string):Focus[]{
  const t=normalize(text);
  return FACETS.filter(f=>f.match.test(t)).map(f=>f.id);
}
export function liquidGlassContext(phase:'planner'|'execution',text:string):string[]{
  const ids=new Set(liquidGlassFocus(text));
  return [
    '## Liquid Glass — material, profundidade e melhoria progressiva',
    phase==='planner'?'No plano, use o preset aprovado e uma implementação local CSS/DOM; preserve conteúdo legível e identidade estrutural. Não provisionar motor óptico, WebGL, WebGPU, Canvas, shaders ou biblioteca externa de refração.':'Na etapa atual, aplique a identidade em TODA a interface no escopo, inclusive login/entrada; componha os componentes reais sobre um fundo estático com contraste. Reutilize tokens e componentes; superfície opaca só em grade de dados densa e confirmação destrutiva — nunca uma tela inteira. Preserve ações, contraste, fallback e verifique o resultado no navegador.',
    ...FACETS.filter(f=>ids.has(f.id)).map(f=>'- '+f.rule),
    'Não trate blur como refração. Use somente CSS/DOM local; não consulte site externo em runtime, não use motor óptico, não crie loops decorativos nem crie sessão ou revisão extra. Preserve o perfil visual aprovado; se houver conflito, mantenha o padrão e esclareça a decisão. A entrega precisa continuar diretamente operável em navegador normal; captura de tela ou navegador conectado servem para observação, não substituem inputs e cliques reais.',
  ];
}
