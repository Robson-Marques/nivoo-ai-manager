import { writeSessionContextFile } from '../common/session-context-file';
import { LIQUID_GLASS_SOURCE,LIQUI_UPSTREAM_COMMIT,LIQUID_GLASS_TEMPLATE_VERSION } from './liquid-glass-template';

export const LIQUID_GLASS_COMPONENTS_VERSION=4;
const IDS=["button","checkbox","field","accordion","alert-dialog","context-menu","dialog","popover","tooltip","switch","slider","select","tabs","tab-bar","toggle","toggle-group","menu","radio-group","progress","menubar","number-field","toast","separator","avatar","collapsible","meter","input","fieldset","form","checkbox-group","scroll-area","toolbar","preview-card","navigation-menu","combobox","autocomplete","drawer","otp-field"] as const;
const GUIDE=`# Componentes Liquid Glass estáticos Nivoo
O catálogo visual molda uma implementação local de baixo custo. A camada de componentes usa elementos semânticos do projeto e as superfícies exportadas por approved-design.tsx; não há registry óptico, dependência @liqui-design/glass, Canvas, WebGL, shader, filtro de backdrop ou animação contínua.

Quando houver referência visual aprovada, approvedDesign.reference.layout e approvedDesign.reference.structure são o contrato de composição. Eles definem distribuição, quantidade de módulos, hierarquia e geometria. O produto troca apenas conteúdo e comportamento de domínio; não deve substituir a composição por um dashboard genérico nem reduzir a referência a uma borda colorida.

Famílias catalogadas: ${IDS.join(', ')}.
Para cada família, componha o elemento nativo correspondente (button, input, select, dialog, nav, form, table etc.) dentro de ApprovedDesignSurface e aplique os tokens --nv-color-*, --nv-radius-*, --nv-shadow-* e --nv-space-*. Preserve estados reais, foco, teclado, toque e acessibilidade. Não achate botões comuns: use a superfície estática do perfil; sólido só para destruição, estado crítico ou dado denso.
`;
const MANIFEST=JSON.stringify({name:'nivoo-liquid-glass-static',homepage:LIQUID_GLASS_SOURCE,items:IDS.map(name=>({name,type:'component',title:name,description:'Componente semântico composto com CSS/DOM estático.',dependencies:[],registryDependencies:[],files:[]}))},null,2)+'\n';

/** The selector's second layer is intentionally a contract, not a runtime UI
 * library. It prevents the old optical registry from being copied into new
 * projects while preserving the catalog of semantic component families. */
export function liquidGlassComponents(){
  return {id:'liquid-glass-components',version:LIQUID_GLASS_COMPONENTS_VERSION,requires:{id:'liquid-glass',version:LIQUID_GLASS_TEMPLATE_VERSION},upstreamCommit:LIQUI_UPSTREAM_COMMIT,components:IDS.map(id=>({id,name:id})),files:[
    {name:'components.md',content:GUIDE},
    {name:'components.json',content:MANIFEST},
  ]};
}

/** Kept as a compatibility export for adoption checks. No optical component
 * source is bundled anymore. */
export function liquidGlassIntegratedFiles():Array<{name:string;content:string}>{return [];}

export function liquidGlassComponentsContext(worktree?:string):string[]{
  if(!worktree)return [];
  writeSessionContextFile(worktree,'templates-nivoo/liquid-glass/components.md',GUIDE);
  writeSessionContextFile(worktree,'templates-nivoo/liquid-glass/components.json',MANIFEST);
  return ['Componentes Liquid Glass estáticos: contexto/templates-nivoo/liquid-glass/components.md e components.json. Use elementos semânticos reais com approved-design.tsx; não copie um motor óptico.'];
}
