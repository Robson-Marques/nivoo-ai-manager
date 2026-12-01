# Referências tipográficas Nivoo

Metadados catalogados localmente, sem recomendações geradas por IA. Opções de sistema referenciam fontes disponíveis no SO, sem redistribuição. O catálogo Google Fonts pode ser pesquisado por metadados; uma família só fica disponível após download explícito dos arquivos oficiais e da licença para o armazenamento local.

- Inter: Rasmus Andersson — https://github.com/rsms/inter — SIL OFL 1.1.
- Manrope: Mikhail Sharanda e colaboradores — edição OFL publicada em https://github.com/google/fonts/tree/main/ofl/manrope (https://github.com/google/fonts/blob/main/ofl/manrope/OFL.txt). Outras versões, inclusive Manrope V5, podem ter licença diferente.
- IBM Plex Sans, Serif e Mono: IBM — https://github.com/IBM/plex — SIL OFL 1.1.

Antes de incorporar arquivos, verificar versão e licença correspondente, preservar copyright e texto de licença exigidos, respeitar nomes reservados, usar formatos e pesos necessários e conferir glifos em português. Utilize arquivos locais autorizados; não carregue CDN. O download sob demanda é iniciado somente pela escolha explícita do usuário. Fallback não garante presença da fonte nominal. A prévia distingue fonte efetivamente disponível de fallback.

## Fontes originais locais

Os ativos TTF originais (Inter, Manrope, IBM Plex Sans, IBM Plex Serif regular/semibold e IBM Plex Mono regular) estão em apps/web/public/visual-fonts, com licenças OFL 1.1 individuais, hashes de blob e commit exato em SOURCES.json. A interface carrega apenas do próprio servidor. A execução de frontend recebe somente os arquivos selecionados e as licenças, em contexto descartável; copie ao produto se pertinente. Pesos e estilos não incluídos usam a configuração normal do navegador; não alegar cobertura integral da família.
