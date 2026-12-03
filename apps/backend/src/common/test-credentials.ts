/**
 * Contrato pequeno e explícito para o acesso de teste de softwares gerados.
 * O arquivo fica em out/ e vira artefato da entrega; nunca é versionado no
 * projeto nem deve conter credenciais de produção.
 */
export const CREDENCIAIS_DE_TESTE_OUTPUT = 'credenciais-de-teste.md';

export const TEXTO_CREDENCIAIS_DE_TESTE = [
  '- ACESSO DE TESTE DA PRÉVIA: se o software tiver login, cadastro ou rotas protegidas, crie uma conta sintética e funcional no banco descartável da conferência.',
  '  Use exatamente as credenciais simples e determinísticas da prévia: Usuário: previa e Senha: previa. Nunca use credenciais de produção, tokens ou segredos do operador.',
  `  Grave em out/${CREDENCIAIS_DE_TESTE_OUTPUT} somente: Ambiente: prévia; Origem: sintética; Usuário ou E-mail; Senha; e, se necessário, Perfil e URL inicial.`,
  '  O arquivo é obrigatório quando houver autenticação e precisa ser entregue para o operador antes de ele abrir a tela protegida. Teste o login com essa conta; não diga apenas “abra a tela de login”.',
].join('\n');

/**
 * Lê somente o formato reservado de credenciais sintéticas. Isso evita copiar
 * um relatório arbitrário ou um .env inteiro para a conversa do usuário.
 */
export function credenciaisDeTesteParaEntrega(texto: string): string | null {
  const linhas = texto.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  if (!linhas.some(l => /credencia(?:l|is) de teste/i.test(l))) return null;
  if (!linhas.some(l => /^[-*]?\s*ambiente\s*:\s*pr[eé]via\s*$/i.test(l))) return null;
  if (!linhas.some(l => /^[-*]?\s*origem\s*:\s*sint[eé]tica\s*$/i.test(l))) return null;

  const campos: string[] = [];
  let temUsuario = false;
  let temSenha = false;
  for (const linha of linhas) {
    const m = linha.match(/^(?:[-*]\s*)?(Usuário|Usuario|E-mail|Email|Username|Login|Senha|Password|Perfil|URL)\s*:\s*(\S.*)$/i);
    if (!m) continue;
    const valor = m[2].trim();
    if (!valor || /^(?:n[ãa]o informado|n[ãa]o gerad[ao]|a definir|changeme)$/i.test(valor)) continue;
    const campo = m[1].toLowerCase();
    if (/^(usuário|usuario|e-mail|email|username|login)$/.test(campo)) temUsuario = true;
    if (/^(senha|password)$/.test(campo)) temSenha = true;
    campos.push(`- ${m[1]}: ${valor.slice(0, 240)}`);
  }
  if (!temUsuario || !temSenha) return null;
  return ['Credenciais sintéticas da prévia:', ...campos].join('\n');
}
