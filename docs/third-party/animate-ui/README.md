# Animate UI para ícones

Estado: adotado no Manager e na fundação de novos softwares.

## Fontes oficiais

- [Animate UI — React](https://animate-ui.com/docs/react)
- [Animate UI — Lucide icons](https://animate-ui.com/docs/icons/lucide-icons)
- [Animate UI — início dos ícones](https://animate-ui.com/docs/icons/get-started)
- [React — versões](https://react.dev/versions)

## Versões fixadas nesta revisão

| Pacote | Versão | Uso |
|---|---:|---|
| `react` / `react-dom` | `19.3.1` | Runtime do workspace `apps/web` e do starter Liquid Glass |
| `@types/react` | `19.3.3` | Tipos React do workspace web e starter |
| `@types/react-dom` | `19.3.0` | Tipos DOM do workspace web e starter |
| `@animate-ui/react` | `2.4.6` | Provider e primitives animados dos ícones |
| `motion` | `14.14.0` | Peer runtime compatível com a versão fixada do Animate UI |

Motion 15 não foi escolhido: o peer range da versão de Animate UI usada pede Motion 14. O `package-lock.json` registra a resolução do Manager; o starter fixa as mesmas versões no seu manifesto.

## Integração e manutenção

- `apps/web/src/components/animate-ui/icons/` contém apenas os componentes copiados do registry oficial e efetivamente usados pela interface.
- `apps/web/src/Icones.tsx` centraliza os nomes aceitos e oferece compatibilidade aos callsites existentes.
- Cada novo ícone vem do source file correspondente no registry oficial; não desenhe paths, não use emoji e não importe uma coleção inteira sem uso.
- Ícones decorativos ficam fora da árvore acessível; o controle pai fornece o nome acessível. Respeite a preferência de movimento reduzido.
- `apps/backend/assets/liquid-glass-starter/package.json` fornece React 19, Motion e Animate UI aos projetos novos. `src/IconeAnimado.tsx` encaminha ícones para os componentes locais copiados do registry, e `MotionConfig reducedMotion="user"` respeita a preferência do dispositivo. O planejador exige o mesmo registry para software web e para o Manager.
- Estilos visuais antigos ficam legíveis para perfis persistidos, mas só Liquid Glass aparece em novas escolhas. As famílias selecionáveis vêm do catálogo Google Fonts; as stacks do sistema são fallback.

## Escopo

A atualização de React está isolada ao workspace `apps/web` e ao starter que cria projetos React. O backend NestJS não depende de React e não teve sua árvore de runtime alterada. Veja também o [registro arquitetural da adoção](../../architecture/records/2026-12-04-react-animate-ui.md).
