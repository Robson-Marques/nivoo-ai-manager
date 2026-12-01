import { writeSessionContextFile } from '../common/session-context-file';
import { LIQUID_GLASS_SOURCE,LIQUI_UPSTREAM_COMMIT,LIQUID_GLASS_TEMPLATE_VERSION } from './liquid-glass-template';

export const LIQUID_GLASS_COMPONENTS_VERSION=4;
const IDS=["button","checkbox","field","accordion","alert-dialog","context-menu","dialog","popover","tooltip","switch","slider","select","tabs","tab-bar","toggle","toggle-group","menu","radio-group","progress","menubar","number-field","toast","separator","avatar","collapsible","meter","input","fieldset","form","checkbox-group","scroll-area","toolbar","preview-card","navigation-menu","combobox","autocomplete","drawer","otp-field"] as const;
const GUIDE=`# Componentes Liquid Glass — base oficial Liqui Design
O catálogo visual molda a composição funcional, e a camada de componentes usa os primitives oficiais do pacote \`@liqui-design/glass\` com elementos semânticos do projeto. Não crie um renderer artesanal em paralelo ao kernel.

Quando houver referência visual aprovada, approvedDesign.reference.layout e approvedDesign.reference.structure são o contrato de composição. Eles definem distribuição, quantidade de módulos, hierarquia e geometria. O produto troca apenas conteúdo e comportamento de domínio; não deve substituir a composição por um dashboard genérico nem reduzir a referência a uma borda colorida.

Famílias catalogadas: ${IDS.join(', ')}.
Para cada família, use o componente correspondente do registro oficial Liqui quando ele existir (Button, Input, Select, Tabs, Tab Bar, Toolbar, Dialog etc.) e componha o elemento nativo dentro de ApprovedDesignSurface quando a família for específica do produto. Aplique os tokens do perfil e preserve estados reais, foco, teclado, toque e acessibilidade. Não achate botões comuns: use a superfície oficial do perfil; sólido só para destruição, estado crítico ou dado denso.
`;
const MANIFEST=JSON.stringify({name:'nivoo-liquid-glass-official',homepage:LIQUID_GLASS_SOURCE,items:IDS.map(name=>({name,type:'component',title:name,description:'Componente semântico baseado no kernel oficial Liqui Design.',dependencies:['@liqui-design/glass'],registryDependencies:[],files:[]}))},null,2)+'\n';

/** The selector's second layer is a contract over the official Liqui source,
 * preserving the catalog of semantic component families without duplicating
 * an optical renderer in this repository. */
export function liquidGlassComponents(){
  return {id:'liquid-glass-components',version:LIQUID_GLASS_COMPONENTS_VERSION,requires:{id:'liquid-glass',version:LIQUID_GLASS_TEMPLATE_VERSION},upstreamCommit:LIQUI_UPSTREAM_COMMIT,components:IDS.map(id=>({id,name:id})),files:[
    {name:'components.md',content:GUIDE},
    {name:'components.json',content:MANIFEST},
  ]};
}

/** Kept as an adoption boundary: component source comes from Liqui's official
 * registry, while the project keeps its approved composition contract here. */
export function liquidGlassIntegratedFiles():Array<{name:string;content:string}>{return [];}

export function liquidGlassComponentsContext(worktree?:string):string[]{
  if(!worktree)return [];
  writeSessionContextFile(worktree,'templates-nivoo/liquid-glass/components.md',GUIDE);
  writeSessionContextFile(worktree,'templates-nivoo/liquid-glass/components.json',MANIFEST);
  return ['Componentes Liquid Glass oficiais: contexto/templates-nivoo/liquid-glass/components.md e components.json. Use a base Liqui Design com approved-design.tsx; não crie um renderer alternativo.'];
}
