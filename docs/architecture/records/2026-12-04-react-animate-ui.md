# React 19 e ícones Animate UI

Estado: implementação local concluída; publicação e saúde do servidor ainda precisam ser confirmadas.

## Decisão

- Atualizar o runtime React do Manager web para React e React DOM `19.3.1`, com tipos `19.3.3` e `19.3.0`.
- Adotar ícones animados do registry oficial Animate UI. Fixar `@animate-ui/react` `2.4.6` e Motion `14.14.0`, compatível com o peer range dessa versão.
- Aplicar as mesmas versões e dependências ao starter Liquid Glass usado em projetos novos.
- Manter versões legadas de identidade visual somente para leitura de perfis persistidos; a seleção nova oferece só Liquid Glass. Fontes selecionáveis vêm do catálogo Google Fonts; as stacks de sistema permanecem como fallback.
- Tornar Animate UI a fonte de ícones do Manager e dos novos projetos. Gerar fundos raster por IA fica fora da fase atual.

## Implementação

- `apps/web/package.json` e o lockfile atualizam React, React DOM, tipos, Animate UI e Motion.
- `apps/web/src/Icones.tsx` concentra os componentes usados pelo Manager; os sources do registry ficam em `apps/web/src/components/animate-ui/icons/`.
- `apps/backend/assets/liquid-glass-starter/package.json` e seu README entregam a pilha aos projetos novos. O starter agora empacota o adapter e os quatro componentes copiados do registry usados na navegação, envolve a árvore com `MotionConfig reducedMotion="user"` e usa botões semânticos. `LIQUID_GLASS_STARTER_VERSION` foi incrementado para invalidar snapshots anteriores.
- `apps/backend/src/worker/planner/contract.ts` injeta a regra de identidade, Google Fonts, ícones e fundos raster em pedidos de software.
- O catálogo público e a pergunta de identidade visual expõem apenas Liquid Glass, enquanto os estilos anteriores continuam no catálogo interno para compatibilidade.
- `selectableGoogleFonts()` separa opções Google Fonts das fontes de sistema legadas; a descoberta e o endpoint público usam apenas as opções selecionáveis.

## Limites

- React 19 atualiza apenas os workspaces que entregam aplicações React: `apps/web` e o starter. A API NestJS não usa React.
- O build compila, mas ainda mostra o aviso de chunk JavaScript acima de 500 kB. Não reduzimos o limite nem escondemos o aviso nesta mudança.
- Build e testes não comprovam fluidez visual em aparelho real; o servidor precisa ser atualizado e a tela conferida no browser/aparelho.

## Verificação

- Build de produção de `@nivoo/web`.
- Typecheck do backend e testes direcionados de catálogo visual, descoberta, planejador, glossário e starter.
- Atualização do servidor e verificação da revisão servida após o commit/push.
