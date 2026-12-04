# Studio Workflow: recuperação fundamentada e lacunas de integração

Estado: implementação local, pendente de validação no servidor e de aprovação visual do Validar.

## Causa observada

O Nivoo copiava `contexto/base` e `contexto/conhecimento` para cada sessão, mas o planejador e o executor apenas listavam esses arquivos. O endpoint NVIDIA de embeddings era uma operação isolada em Conexões; não fazia recuperação para os prompts. Regras no perfil visual e no contrato do planejador proibiam Canvas/filtros SVG e mandavam copiar um engine CSS/DOM estático, embora o kernel Liqui oficial use Canvas e filtros SVG para refração. O adaptador aprovado marcava variante e composição em atributos, mas descartava parâmetros ópticos, os tokens não chegavam a portais e as escalas geométricas divergiam dos padrões do kernel. O starter com login e dados fictícios era oferecido até a projetos existentes.

## Mudanças nesta revisão

1. `studio-glossary.ts` é a fonte única do vocabulário. Cobre o ciclo do Workflow e, a partir dos catálogos reais, todas as variantes, composições e campos ópticos Liquid Glass. Cada conceito tem sinônimos, definição, dependências por ID e caminhos de origem.
2. `studio-retrieval.ts` faz busca local por vetores esparsos de termos, expansão por sinônimos e fechamento de dependências. Recupera até quatro trechos dos documentos permitidos, com caminho e SHA-256. Grava o glossário e os trechos em `contexto/acervo/` e entrega ao planejador e ao executor uma indicação curta, mantendo o orçamento do prompt.
3. No alinhamento, a busca só lê `contexto/base` e `contexto/conhecimento`. Após Fazer, também pode ler `docs/` do projeto. O glossário cita fontes do repositório Nivoo para auditoria, mas não autoriza leitura de implementação pré-gate. Trechos são dados não confiáveis, nunca novas instruções.
4. A regra do perfil, o planejador e o executor passam a permitir o Canvas e os filtros SVG internos do kernel oficial, proibindo apenas um renderer óptico paralelo. O adaptador mapeia iluminação e óptica para o provider fixado, normaliza refração/bisel/blur por seus padrões oficiais e passa os 14 tokens claro/escuro ao provider global, incluindo menus e diálogos em portais. A cena é materializada em CSS. O starter fictício só é anexado quando o worktree não contém fontes de aplicativo.
5. O glossário também documenta RAG, vetores esparsos, embeddings neurais, expansão de dependências e limites do índice. A recuperação registra quantos arquivos foram lidos, bytes, resultados, limites e truncamentos; zero resultados e varredura parcial não significam ausência.
6. O contrato do planejador agora restringe escolhas novas de software a Liquid Glass, famílias do Google Fonts e componentes do registry Animate UI, inclusive no Manager. O starter React foi atualizado para React 19, e fundos raster gerados por IA foram adiados conforme a direção do produto. O [registro da adoção](2026-12-04-react-animate-ui.md) detalha versões e limites.

## Limites verificados e trabalho pendente

- A busca usa vetores **esparsos com sinônimos curados**, não embeddings neurais. Não depende de uma chave externa nem envia documentos a terceiros, mas pode não reconhecer paráfrases fora do vocabulário. Um índice neural exigirá configuração de modelo, cache por hash e versão, política de dados, custo e medição de recall; o endpoint NVIDIA existente ainda não cobre esse fluxo.
- Trecho recuperado e metadado `data-*` não comprovam aplicação. A sessão precisa ler o código pertinente e os consumidores, depois testar a revisão executada. O recibo de leitura estrutural é uma conferência de coerência, não prova de compreensão.
- O manifesto de 38 componentes Liquid Glass não contém a implementação do registry. Os kits catalogados ainda exigem integração de componentes e cenários reais no produto. Não se pode marcar o trabalho Validar como fiel ao catálogo somente com o identificador do kit.
- O job Validar `103458f5-a78b-4bcf-b492-7de2d078f7f0` teve o conflito de Git resolvido no worktree em `c4ff662`, preservando a aplicação funcional. Isso não incorpora a revisão ao `main`, nem equivale a passar a conferência ou ao aceite visual. A revisão do produto precisa cumprir seus critérios na plataforma antes de ser aprovada.
- O pacote Studio Workflow local não ativa automaticamente a integração com o repositório externo de método. As regras efetivas são as versionadas e injetadas pelo Nivoo; alterações no texto externo não se propagam sozinhas.
- O cenário automatizado verifica a recuperação e os contratos de código, não mede se um modelo segue a regra em uma sessão real. Essa validação comportamental permanece pendente e deve usar evidência do prompt e dos arquivos lidos; não se declara concluída por compilar ou passar testes unitários.

## Verificação necessária

- Conferir que cada caminho do glossário existe, que a expansão de dependências inclui kernel/cena/óptica e que a recuperação pré-gate não lê `docs/` de implementação; verificar que truncamento e ausência de resultados aparecem como cobertura parcial.
- Compilar backend e rodar os testes direcionados do glossário e dos pacotes visuais.
- Após atualização do Nivoo, inspecionar o prompt/`contexto/acervo/` de um trabalho real e verificar a prévia do commit selecionado em computador e celular. Não inferir esse último resultado dos testes unitários.
