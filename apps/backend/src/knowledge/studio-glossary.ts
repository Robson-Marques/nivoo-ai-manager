/** First party vocabulary for retrieval. Source paths are navigation hints,
 * never evidence that a runtime contract has been implemented. */
import { GLASS_VARIANTS } from '../projects/visual-style-catalog';
import { VISUAL_GLASS_COMPOSITIONS } from '../projects/visual-glass-composition-catalog';
export interface StudioTerm {
  id:string;
  name:string;
  aliases:readonly string[];
  meaning:string;
  dependsOn:readonly string[];
  sources:readonly string[];
}

const CORE_GLOSSARY:readonly StudioTerm[]=[
  {id:'studio-workflow',name:'Studio Workflow',aliases:['workflow','fluxo do estúdio'],meaning:'Método de alinhamento, aprovação, execução, conferência e incorporação de trabalhos.',dependsOn:[],sources:['apps/backend/modelos-prontos/studio-workflow/README.md','apps/backend/src/areas/area-templates.ts']},
  {id:'regra-de-comportamento',name:'Regra de comportamento',aliases:['regra','regras do sistema','comportamento da IA','prompt do planejador','prompt do executor'],meaning:'Instrução versionada que muda uma decisão recorrente do planejador ou executor e precisa de teste comportamental ligado ao ponto de injeção.',dependsOn:['planejador','executor','perfil-projeto'],sources:['apps/backend/src/worker/planner/prompt.ts','apps/backend/src/worker/executor/context.ts','apps/backend/test/unit']},
  {id:'fonte-da-verdade',name:'Fonte da verdade',aliases:['fonte autoritativa','documentação oficial','código real','contrato vigente'],meaning:'Implementação, contrato versionado e documentação vigente que governam uma decisão; busca e recibos são índices e não substituem a leitura da fonte.',dependsOn:['perfil-projeto'],sources:['docs/architecture/index.md','apps/backend/src/worker/executor/context.ts']},
  {id:'leitura-estrutural',name:'Leitura estrutural',aliases:['ler código inteiro','causa raiz','imports','consumidores','busca cega'],meaning:'Rastrear componente dono, implementação, contratos, consumidores, configuração e caminhos de execução antes de concluir a causa.',dependsOn:['executor','fonte-da-verdade'],sources:['apps/backend/src/specialties/software/architecture-context.ts','apps/backend/src/worker/executor/context.ts']},
  {id:'evidencia-de-verificacao',name:'Evidência de verificação',aliases:['teste','testes','validação técnica','aceitação','prova'],meaning:'Resultado observado de uma verificação executada no comportamento relevante; presença de arquivo ou texto declarado não comprova funcionamento.',dependsOn:['executor','conferencia-regras'],sources:['apps/backend/src/jobs/workflow/capability-criteria.ts','apps/backend/src/jobs/completion.service.ts']},
  {id:'rag-studio',name:'RAG do Studio Workflow',aliases:['RAG','retrieval augmented generation','recuperação aumentada','busca semântica','busca vetorial','grounding','recuperação de contexto'],meaning:'Recupera conceitos do glossário e trechos de documentos permitidos antes de compor o prompt; os resultados guiam a leitura e não substituem fontes autoritativas.',dependsOn:['glossario-studio','vetor-esparso','expansao-dependencias','fonte-da-verdade'],sources:['apps/backend/src/knowledge/studio-retrieval.ts','apps/backend/src/worker/planner/prompt.ts','apps/backend/src/worker/executor/context.ts']},
  {id:'glossario-studio',name:'Glossário do Studio Workflow',aliases:['glossário interno','vocabulário catalogado','termos e dependências'],meaning:'Índice versionado de nomes, sinônimos, significados, dependências e fontes; variantes e composições visuais derivam dos catálogos de código.',dependsOn:['fonte-da-verdade'],sources:['apps/backend/src/knowledge/studio-glossary.ts']},
  {id:'vetor-esparso',name:'Busca por vetor esparso local',aliases:['sparse vector','cosine similarity','cosine','vetorização local','busca vetorial lexical'],meaning:'Representa tokens e aliases curados em vetores de frequência e usa similaridade cosseno. Não é embedding neural e pode não reconhecer paráfrases sem sinônimo catalogado.',dependsOn:['glossario-studio'],sources:['apps/backend/src/knowledge/studio-retrieval.ts']},
  {id:'embedding-neural',name:'Embedding neural',aliases:['embedding','embeddings','vetor semântico neural','modelo de embedding'],meaning:'Vetor aprendido por um modelo externo. O endpoint NVIDIA do Nivoo é uma operação de conta isolada; não está ligado à recuperação do planejador, e usá-lo para documentos exige decidir privacidade, custo, modelo, cache e atualização do índice.',dependsOn:['rag-studio','fonte-da-verdade'],sources:['apps/backend/src/accounts/accounts.controller.ts','apps/backend/src/providers/nvidia-specialized.service.ts']},
  {id:'expansao-dependencias',name:'Expansão de dependências',aliases:['grafo de dependências','fechamento de dependências','dependências transitivas'],meaning:'A recuperação segue os IDs de dependsOn do termo selecionado por profundidade limitada, para incluir pré-requisitos sem despejar todo o acervo no prompt.',dependsOn:['glossario-studio'],sources:['apps/backend/src/knowledge/studio-retrieval.ts','apps/backend/src/knowledge/studio-glossary.ts']},
  {id:'skill',name:'Skill',aliases:['skills','especialidade','roteamento de habilidade'],meaning:'Orientação selecionada por intenção e fase; seleção e inclusão no prompt precisam ser auditáveis e não substituem fonte de verdade nem teste.',dependsOn:['planejador','executor'],sources:['apps/backend/src/specialties/software/catalog.ts','apps/backend/src/specialties/skills.ts']},
  {id:'react-19',name:'React 19',aliases:['React latest','react-dom','atualizar React','versão mais nova do React'],meaning:'Versão principal do runtime de interface do Nivoo Manager; a atualização exige sincronizar react, react-dom, tipos e lockfile no workspace web e conferir os demais workspaces antes de propagar a dependência.',dependsOn:['workspace-web'],sources:['apps/web/package.json','package-lock.json']},
  {id:'animate-ui-icons',name:'Ícones animados Animate UI',aliases:['animate-ui.com','animate ui icons','ícones animados','animação de ícones','lucide animado'],meaning:'Componentes React animados obtidos do registry oficial Animate UI; cada ícone é adicionado pelo source file correspondente e deve respeitar reduced motion, sem desenhar SVG ou usar emoji como substituto.',dependsOn:['react-19','motion-runtime','acessibilidade-interface'],sources:['apps/web/package.json','apps/web/src/Icones.tsx','apps/web/src/components/animate-ui/icons']},
  {id:'motion-runtime',name:'Motion runtime',aliases:['motion/react','Framer Motion','animação React'],meaning:'Runtime peer usado pelos ícones Animate UI; a versão instalada precisa satisfazer o peer range publicado pelo registry e o lockfile.',dependsOn:['react-19'],sources:['apps/web/package.json','package-lock.json']},
  {id:'workspace-web',name:'Workspace web',aliases:['apps/web','frontend Manager','interface do Nivoo'],meaning:'Aplicação React/Vite do Manager, com dependências versionadas no manifesto do workspace e lockfile da raiz.',dependsOn:[],sources:['apps/web/package.json','package-lock.json']},
  {id:'acessibilidade-interface',name:'Acessibilidade de interface',aliases:['reduced motion','prefers-reduced-motion','movimento reduzido'],meaning:'Ícones em controles mantêm nome acessível no controle pai, ficam ocultos da árvore quando decorativos e respeitam a preferência de movimento reduzido do sistema.',dependsOn:[],sources:['apps/web/src/Icones.tsx','apps/web/src/styles.css']},
  {id:'planejador',name:'Planejador',aliases:['planner','alinhamento','plano'],meaning:'Monta o plano e o contexto da conversa antes do gate Fazer; não executa a alteração.',dependsOn:['studio-workflow','perfil-projeto'],sources:['apps/backend/src/worker/planner/prompt.ts','apps/backend/src/worker/planner/context.ts']},
  {id:'executor',name:'Executor',aliases:['worker','execução','etapa'],meaning:'Executa a etapa aprovada no worktree do trabalho e registra tentativas e verificações.',dependsOn:['studio-workflow','perfil-projeto','worktree'],sources:['apps/backend/src/worker/executor/context.ts','apps/backend/src/worker/step-executor.service.ts']},
  {id:'perfil-projeto',name:'Perfil do projeto',aliases:['regras do projeto','regras da base','contexto do projeto'],meaning:'Combina regras versionadas da base e do projeto, conhecimento e perfil visual; as fontes precisam ser lidas na versão vigente.',dependsOn:[],sources:['apps/backend/src/projects/project-profile.service.ts','apps/backend/src/storage/workspace.service.ts']},
  {id:'worktree',name:'Worktree do trabalho',aliases:['revisão do trabalho','branch do trabalho','snapshot do trabalho'],meaning:'Cópia isolada da revisão produzida; a versão principal só muda após incorporação.',dependsOn:['studio-workflow'],sources:['apps/backend/src/storage/workspace.service.ts','apps/backend/src/jobs/completion.service.ts']},
  {id:'conferencia-regras',name:'Conferência de regras',aliases:['revisão independente','conforme','critério de regras'],meaning:'Revisão técnica das regras do projeto; falhas de infraestrutura devem ser distinguidas de violações corrigíveis.',dependsOn:['executor','perfil-projeto'],sources:['apps/backend/src/jobs/rule-review.ts','apps/backend/src/jobs/completion.service.ts']},
  {id:'previa',name:'Prévia',aliases:['preview','avaliar','versão atual','versão principal'],meaning:'Servidor de avaliação da revisão selecionada; a versão do trabalho e a principal podem ser diferentes.',dependsOn:['worktree'],sources:['apps/backend/src/previa/previa.service.ts','apps/backend/src/jobs/completion.service.ts']},
  {id:'liquid-glass',name:'Liquid Glass',aliases:['vidro líquido','liqui design','liqui-glass'],meaning:'Estilo visual cuja implementação aprovada usa o kernel oficial Liqui Design e superfícies reais da aplicação.',dependsOn:['perfil-visual','kernel-liqui','cena','fallback'],sources:['apps/backend/src/projects/liquid-glass-template.ts','docs/third-party/liquid-glass/README.md']},
  {id:'perfil-visual',name:'Perfil visual aprovado',aliases:['approved design','approved profile','identidade visual'],meaning:'Seleção versionada de variante, composição, paleta, fundo, tema, densidade e tipografia.',dependsOn:['variante-vidro','composicao-vidro','cena'],sources:['apps/backend/src/projects/approved-design.ts','apps/backend/src/projects/visual-profile.ts']},
  {id:'variante-vidro',name:'Variante de vidro',aliases:['crystal glass','frosted glass','dark glass','prism glass','material liquid glass'],meaning:'Preset óptico do catálogo; Crystal, Frosted, Dark e Prism têm parâmetros distintos.',dependsOn:['kernel-liqui','optica'],sources:['apps/backend/src/projects/visual-style-catalog.ts']},
  {id:'composicao-vidro',name:'Composição de vidro',aliases:['glass composition','glossy dark','crystal bubble','frosted white','tinted nature','aurora navigation','analytics glass'],meaning:'Receita catalogada de hierarquia e controles; seu kit e suas ópticas devem chegar ao produto, não só ao seletor.',dependsOn:['variante-vidro','kit-controles','optica'],sources:['apps/backend/src/projects/visual-glass-composition-catalog.ts','apps/backend/src/projects/approved-design.ts']},
  {id:'kit-controles',name:'Kit de controles',aliases:['component kit','glossy-dark-controls','crystal-controls','frosted-controls','tinted-image-controls','bubble-lens-controls','aurora-navigation'],meaning:'Conjunto de componentes e estados correspondente à composição; o identificador sozinho não implementa o kit.',dependsOn:['kernel-liqui','composicao-vidro'],sources:['apps/backend/src/projects/visual-glass-composition-catalog.ts','apps/backend/src/projects/liquid-glass-components.ts']},
  {id:'kernel-liqui',name:'Kernel Liqui Design',aliases:['@liqui-design/glass','LiquiGlass','LiquiBackdrop','LiquiThemeProvider'],meaning:'Núcleo React oficial usado para material e refração; exige integração com a pilha e as dependências do projeto.',dependsOn:['cena','fallback'],sources:['apps/backend/src/projects/liquid-glass-template.ts','docs/third-party/liquid-glass/README.md']},
  {id:'optica',name:'Óptica do vidro',aliases:['frost','blur','refraction','bezel','specular','dispersion','profile','finish','distorção','refração'],meaning:'Parâmetros de material que o adaptador transforma em dials oficiais do Liqui; confira as unidades e os padrões na versão fixada e valide o efeito no navegador.',dependsOn:['kernel-liqui','cena'],sources:['apps/backend/src/projects/visual-style-catalog.ts','apps/backend/src/projects/visual-glass-composition-catalog.ts','apps/backend/src/projects/liquid-glass-template.ts']},
  {id:'cena',name:'Cena e fundo',aliases:['background','backdrop','fundo','scene','paleta','tema escuro','tema claro'],meaning:'Camada atrás das superfícies; fornece contraste e conteúdo visual para a refração ser perceptível.',dependsOn:[],sources:['apps/backend/src/projects/visual-background-catalog.ts','apps/backend/src/projects/approved-design.ts']},
  {id:'fallback',name:'Fallback de vidro',aliases:['navegador','compatibilidade','redução de transparência','contraste','acessibilidade'],meaning:'Comportamento legível quando a refração não é suportada ou a transparência prejudica uso e leitura.',dependsOn:['kernel-liqui','cena'],sources:['apps/backend/src/projects/liquid-glass-template.ts','apps/backend/modelos-prontos/studio-workflow/doctrine/disciplines/visual-interface-quality.md']},
];

const OPTICAL_FIELDS:readonly [string,string,string][]=[
  ['frost','Difusão do vidro','Controla o aspecto fosco do material.'],
  ['blur','Desfoque','Suaviza a cena atrás da superfície; não prova refração.'],
  ['refraction','Refração','Controla o desvio óptico no catálogo; confirme o mapeamento para o kernel.'],
  ['bezel','Bisel','Modula a borda óptica no catálogo; confirme o mapeamento para o kernel.'],
  ['specular','Reflexo especular','Intensidade do reflexo de luz sobre a superfície.'],
  ['dispersion','Dispersão','Separação cromática da luz, relevante para Prism.'],
  ['finish','Acabamento','Escolha entre classic e prism no catálogo.'],
  ['tintFloor','Piso de tonalidade','Quantidade mínima de tonalidade para manter presença do material.'],
  ['saturation','Saturação','Intensidade cromática do material.'],
  ['brightness','Brilho','Luminosidade relativa do material no catálogo.'],
  ['profile','Perfil óptico','Geometria óptica squircle, convex ou rim.'],
  ['glassOpacity','Opacidade do vidro','Controle de transparência do perfil visual, distinto dos parâmetros ópticos.'],
];
const fieldTerms:StudioTerm[]=OPTICAL_FIELDS.map(([id,name,meaning])=>({
  id:'campo-'+id,name,aliases:[id],meaning,dependsOn:['optica'],sources:['apps/backend/src/projects/visual-style-catalog.ts','apps/backend/src/projects/approved-design.ts'],
}));
const KERNEL_FIELDS:readonly [string,string,string][]=[
  ['refractionScale','Escala global de refração','Multiplica a refração definida em cada superfície; o adaptador normaliza a referência do catálogo pelo padrão oficial de 140.'],
  ['bezelScale','Escala global de bisel','Multiplica o bisel definido em cada superfície; o adaptador normaliza a referência do catálogo pelo padrão oficial de 26.'],
  ['blurScale','Escala global de desfoque','Multiplica o blur de cada superfície; o adaptador normaliza a referência do catálogo pelo padrão oficial de 2.'],
  ['radiusScale','Escala global de raio','Multiplica o raio de cada superfície sem apagar a geometria proporcional dos componentes.'],
  ['lightAngle','Ângulo da luz','Define a direção da iluminação do acabamento clássico ou prismático.'],
  ['edgeShade','Sombra de borda','Controla o sombreamento de borda da iluminação oficial.'],
  ['hairline','Linha especular fina','Controla a faixa de luz fina da iluminação oficial; usada pelo acabamento prismático.'],
];
const kernelFieldTerms:StudioTerm[]=KERNEL_FIELDS.map(([id,name,meaning])=>({
  id:'kernel-'+id,name,aliases:[id],meaning,dependsOn:['kernel-liqui','optica'],sources:['apps/backend/src/projects/liquid-glass-template.ts','docs/third-party/liquid-glass/README.md'],
}));
const variantTerms:StudioTerm[]=GLASS_VARIANTS.map(variant=>({
  id:variant.id,name:variant.name,aliases:[variant.id],meaning:variant.description,
  dependsOn:['variante-vidro','optica'],sources:['apps/backend/src/projects/visual-style-catalog.ts'],
}));
const compositionTerms:StudioTerm[]=VISUAL_GLASS_COMPOSITIONS.map(composition=>({
  id:composition.id,name:composition.name,aliases:[composition.id,composition.componentKit],meaning:composition.description,
  dependsOn:['composicao-vidro','kit-controles','optica'],sources:['apps/backend/src/projects/visual-glass-composition-catalog.ts'],
}));

/** Every catalogued variant, composition and optical field is indexed from its
 * source catalog; new catalog options cannot silently disappear from search. */
export const STUDIO_GLOSSARY:readonly StudioTerm[]=[...CORE_GLOSSARY,...fieldTerms,...kernelFieldTerms,...variantTerms,...compositionTerms];
