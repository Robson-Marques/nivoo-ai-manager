import type { Skill } from '../skills';
import { frontendIntent } from './frontend';

/** Original Nivoo engineering guidance, inspired by public visual references,
 * not a copy of the prompt library or Apple's proprietary rendering technology. */
export const LIQUID_GLASS_SKILL:Skill={
  id:'software-liquid-glass',domain:'software',description:'Liquid Glass com kernel Liqui Design e catálogo aprovado',
  source:'https://github.com/leefanv/liqui-design/tree/27fea1b66069fcb8dcce133486c6fe5f49744db9',
  sourceAttribution:'Núcleo Liqui Design MIT fixado no catálogo Nivoo; seleções e adaptador pertencem ao Nivoo.',
  action:'Integre o kernel Liqui Design ao perfil aprovado, incluindo variante, composição, kit e cena nas telas reais; confira suporte e legibilidade.',
  body:[
    'Leia o glossário recuperado, o pacote approved-design e o kernel fixado antes de implementar. A galeria visual é referência, enquanto o núcleo Liqui Design é a fonte do motor óptico. Confira a versão e as props disponíveis na cópia real.',
    'Aplique a identidade em TODAS as telas no escopo — shell, navegação, painéis, controles, listas, formulários, menus, modais, estados E a tela de login/entrada. Use os componentes reais do projeto; não entregue uma amostra decorativa isolada nem um painel chapado fora do padrão.',
    'Use o adaptador e os componentes oficiais compatíveis com a pilha existente. Se houver incompatibilidade, registre a lacuna e peça decisão no gate apropriado; não substitua o efeito óptico por um CSS que apenas simula vidro.',
    'Use uma matriz de materiais, não uma cor única: superfície neutra para conteúdo, vidro tonalizado para a identidade, vidro elevado/destacado para a ação primária e vidro discreto para ações secundárias, filtros, tabs e navegação. Ações comuns NÃO devem virar botões chapados só porque usam a cor accent; sólido fica reservado a destruição, estado crítico ou dados que exigem estabilidade. Não imponha translucidez a todo pixel nem abandone a identidade fora de um cartão.',
    'Navegação é parte da funcionalidade: mantenha o menu principal alcançável durante o scroll (sticky ou shell persistente), reserve espaço para ele nos alvos de âncora com scroll-margin-top, preserve foco/teclado e ofereça retorno claro ao topo e às outras seções. Nunca deixe uma seção longa esconder a única navegação.',
    'A cena fica atrás das superfícies e fornece contornos e contraste para a refração aparecer. Faça variante, composição e óptica chegarem aos props do kernel; o identificador data-* ou o nome do kit, isoladamente, não aplica o material.',
    'Verifique o resultado no navegador e nos temas pertinentes; teste contraste composto, teclado, toque, zoom, responsividade, redução de transparência/movimento, consumo de CPU/GPU e funcionamento dos controles. Não declare equivalência Apple nem teste não executado.',
    'Não crie um renderizador paralelo nem copie telas fictícias para o produto. Verifique a dependência oficial, seus componentes e licença no pacote aprovado. Não use artefatos visuais não licenciados.'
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
  {id:'refracao',match:/\b(?:refra\w*|distorc\w*|displacement|svg|webgl|webgpu|shaders?|canvas|optica)\b/,rule:'Refração: confira o material, a cena atrás da superfície e os props suportados pelo kernel Liqui Design. Meça o resultado real e o fallback no navegador; translucidez e blur sozinhos não comprovam distorção.'},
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
    phase==='planner'?'No plano, vincule variante, composição, kit, cena e kernel oficial ao perfil aprovado. Identifique dependências da pilha e critérios de verificação da refração, legibilidade e operação.':'Na etapa atual, aplique a identidade em toda a interface no escopo, inclusive login/entrada, com componentes reais sobre a cena aprovada. Verifique props, dependências, contraste, fallback e comportamento no navegador.',
    ...FACETS.filter(f=>ids.has(f.id)).map(f=>'- '+f.rule),
    'Não trate blur como refração. Use o núcleo oficial fixado e o perfil aprovado; não consulte site externo em runtime nem crie motor paralelo. Se o kit catalogado não estiver disponível para a pilha real, registre a lacuna. A entrega deve continuar operável em navegador normal; captura não substitui inputs e cliques reais.',
  ];
}
