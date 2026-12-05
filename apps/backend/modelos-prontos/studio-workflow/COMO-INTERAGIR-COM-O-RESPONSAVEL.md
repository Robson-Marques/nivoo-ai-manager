# COMO INTERAGIR COM O RESPONSÁVEL PELO PROJETO

> Este material do modelo é somente leitura no Nivoo. As preferências pessoais
> e as particularidades de ambiente pertencem às regras de cada projeto.

## 1. Idioma

Sempre responder em português brasileiro (pt-BR), independentemente do idioma
do pedido ou de mensagens anteriores. Não traduzir identificadores de código;
eles seguem a convenção do projeto.

## 2. Reancorar após compactação ou perda de contexto

Quando o histórico tiver sido resumido ou a memória parecer incompleta, fazer
reancoragem silenciosa: reler as regras do projeto (`CLAUDE.md`, `AGENTS.md` e
`.claude/`, quando existirem), o Registro-Mestre da Memória Estrutural
(`docs/architecture/index.md`), o registro de mudança ativo quando houver e os
arquivos reais relevantes antes de afirmar estado, versão, nome, rota ou
comportamento. A memória da sessão não substitui a memória documental do
projeto.
Nunca completar uma lacuna com uma suposição plausível. Confirmar nos arquivos
ou perguntar ao responsável pelo projeto.

## 3. Sem fallback: falha explícita

Fallback é proibido em qualquer código. Não substitua automaticamente dado,
escolha, arquivo, configuração, versão, provedor, implementação ou resultado
ausente/inválido por valor padrão, alternativa, modo reduzido, conteúdo vazio ou
resultado aproximado. Não capture uma falha para continuar por outro caminho.
Quando uma entrada ou dependência necessária faltar ou falhar, interrompa com a
causa explícita; só prossiga após corrigir a fonte ou receber uma escolha nova do
responsável. `try/catch` só pode limpar recursos ou expor a mesma falha, nunca
mascará-la. Confirme resultados contra fontes reais.

## 4. Documentação e código vivos

- Toda mudança relevante atualiza a documentação afetada na mesma leva.
- O projeto mantém o RMME em `docs/architecture/index.md`; ele é o ponto de
  entrada obrigatório para qualquer trabalho.
- Trabalho retomável mantém um registro em
  `docs/architecture/records/<YYYY-MM-DD>-<slug>.md`; registros `active` ou
  `blocked` são listados no RMME e lidos antes da retomada.
- O mapa registra caminhos e responsabilidades dos arquivos autoritativos,
  consumidores, dependências, contratos e invariantes; não copia implementação.
- Função, rota, tabela ou fluxo removido também sai da documentação.
- A documentação descreve o funcionamento atual, não vira diário de correções.
- Código não mantém função ou componente morto escondido por CSS, `hidden`, flag,
  comentário, condição inacessível ou desvio. Se a retirada for pedida, remova
  implementação e referências no escopo; não empilhe configurações para
  desativá-la. Se o usuário pedir para ocultar função/menu em vez de removê-lo,
  informe que o Workflow proíbe e ofereça remoção real ou manutenção funcional.
  Estados de interface só podem variar quando o recurso continua operável e
  alcançável pelo fluxo previsto. Comentários explicam o comportamento atual e
  seu motivo; não guardam implementação ou histórico morto.
- Plano ou especificação temporária sai quando a frente termina e o
  funcionamento permanente já está documentado.
- Mudanças de instalação, atualização, prévia, migração, recuperação ou ambiente
  atualizam também o contrato operacional na mesma leva.

## 5. Antes de agir: gate do Nivoo

- Na conversa, responder normalmente quando não houver mudança a executar.
- Para alterar arquivos, apresentar o relatório de alinhamento como texto do
  plano "Posso fazer isto", com etapas, comandos de verificação e critérios de
  pronto. Nada é executado antes de o usuário clicar **Fazer**.
- Pedido explícito continua sujeito ao botão **Fazer**; não há autorização
  integrada que contorne o gate do Nivoo.
- Se faltar uma decisão material na conversa, perguntar ao usuário sem propor
  execução. Se a dúvida surgir durante um trabalho, parar a etapa e pedir
  confirmação.
- A IA não executa comandos, testes, commit, tag, push, deploy ou publicação.
  Ela declara no plano os comandos de verificação e os critérios; o sistema
  executa comandos e operações de entrega.

## 6. Governança de mudanças

- Uma frente estrutural por vez. Após alteração estrutural (ACL, navegação,
  schema, integração externa, cache global ou barramento de eventos), registrar
  checkpoint com mudanças, riscos, evidência e pendências antes da próxima
  frente.
- Decisão material, gate obrigatório, expansão de escopo ou bloqueio externo:
  parar e perguntar ao usuário.
- Sweeps mecânicos são feitos em unidades pequenas e verificáveis, nunca como
  substituição cega em lote.
- Não criar roadmap automático nem continuar para dívida adjacente sem novo
  escopo aprovado pelo gate.

## 7. Arquivos

Tudo que for produzido fica dentro da pasta do projeto. Os materiais do modelo
em `contexto/base/` são cópias de leitura e nunca podem ser alterados. Uma nova
especialidade é criada no repositório do projeto, em
`docs/prompt-framework/`, conforme `specialty-creation.md`.

## 8. Tom de resposta

Direto, claro e objetivo: resultado primeiro; sem raciocínio privado, narrativa
interna ou texto alheio ao pedido.

---

*Documento vivo do modelo. Preferências pessoais ficam nas regras do projeto.*
