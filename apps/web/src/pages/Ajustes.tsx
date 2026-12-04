import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useProjetos } from '../Layout';
import { api, apiBlob, nomeUsuario } from '../api';
import { EditorDeRegras, Materiais, SeletorModelo } from '../Pecas';
import { IconeAnimado } from '../Icones';

const ESTADO: Record<string, string> = { PENDENTE: 'na fila', EXECUTANDO: 'trabalhando', AGUARDANDO_RECURSO: 'esperando a IA', AGUARDANDO_APROVACAO: 'esperando sua confirmação' };

/** "Fine-tune" do projeto em linguagem simples: regras próprias, conhecimento, IA e limite de gasto. */
export function Ajustes({ projeto, onMudou }: { projeto: any; onMudou: () => void }) {
  const [contas, setContas] = useState<any[]>([]);
  const [limite, setLimite] = useState(projeto.maxCostUsd === null ? '' : String(Number(projeto.maxCostUsd)));
  const [msg, setMsg] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const nav = useNavigate();
  const { recarregar } = useProjetos();
  useEffect(() => {
    api<any[]>('/accounts').then(setContas).catch(() => undefined);
  }, []);
  const [trabalhos, setTrabalhos] = useState<any[]>([]);
  const carregarTrabalhos = useCallback(async () => {
    const lista = await api<any[]>(`/projects/${projeto.id}/jobs`);
    setTrabalhos(lista.filter((j) => ['PENDENTE', 'EXECUTANDO', 'AGUARDANDO_RECURSO', 'AGUARDANDO_APROVACAO'].includes(j.status)));
  }, [projeto.id]);
  useEffect(() => {
    carregarTrabalhos().catch(() => undefined);
    const t = setInterval(() => carregarTrabalhos().catch(() => undefined), 5000);
    return () => clearInterval(t);
  }, [carregarTrabalhos]);
  const listar = useCallback(async () => (await api(`/projects/${projeto.id}`)).knowledgeFiles, [projeto.id]);
  const salvar = async (dados: Record<string, unknown>, ok: string) => {
    setErro(null);
    try {
      await api(`/projects/${projeto.id}`, 'PATCH', dados);
      setMsg(ok);
      onMudou();
    } catch (e: any) {
      setErro(e.message);
    }
  };
  return (
    <div className="lista ajustes">
      <EditorDeRegras
        titulo="Regras deste projeto"
        ajuda={`Escreva como a IA deve se comportar NESTE projeto: escopo, o que pode e o que não pode, padrões, tom. Vale junto com as regras do agente "${projeto.area?.name}". Em todo trabalho, uma IA separada confere se as regras foram seguidas.`}
        placeholder={'Ex.: Este é o sistema da Pizzaria do Zé.\nSó trate de pedidos, cardápio e entregas.\nNunca altere preços sem eu pedir.'}
        inicial={projeto.rules?.text ?? ''}
        versao={projeto.rules?.version}
        onSalvar={(texto) => api(`/projects/${projeto.id}/rules`, 'POST', { text: texto, author: nomeUsuario() }).then(onMudou)}
      />
      <Materiais
        titulo="Conhecimento do projeto"
        ajuda="Documentos que a IA deve conhecer: manuais, especificações, cardápios, identidade visual… PDF, Word, Excel, PowerPoint e LibreOffice são guardados como texto (o original não fica), para qualquer IA ler. A IA consulta, mas nunca altera estes arquivos."
        listar={listar}
        rotaEnvio={`/projects/${projeto.id}/knowledge/import`}
        rotaArquivo={(p) => `/projects/${projeto.id}/knowledge/file?path=${encodeURIComponent(p)}`}
        rotaRemover={(p) => `/projects/${projeto.id}/knowledge/file?path=${encodeURIComponent(p)}&by=${encodeURIComponent(nomeUsuario())}`}
      />
      <VariaveisDaConferencia projeto={projeto} />
      <TrocarAgente projeto={projeto} onMudou={onMudou} />
      <div className="campo">
        <b>IA que trabalha neste projeto</b>
        <div className="tipos">
          {contas.map((c) => (
            <button key={c.id} className={projeto.provider === c.id ? 'tipo on' : 'tipo'} onClick={() => salvar({ provider: c.id }, `Agora quem trabalha neste projeto é: ${c.nome}.`)}>
              <b>{c.nome}</b>
              <span>{c.conectado ? 'conectada' : 'não conectada'}</span>
            </button>
          ))}
        </div>
        <div className="row">
          <SeletorModelo projeto={projeto} onMudou={onMudou} />
        </div>
        <span className="muted small">Qualquer IA escolhida recebe as mesmas regras, conhecimento e memória. O modelo fica guardado para cada IA. <Link to="/contas">Conexões</Link></span>
      </div>
      <IasReserva projeto={projeto} contas={contas} onSalvar={(reserva, ok) => salvar({ reserva }, ok)} />
      <div className="campo">
        <b>Seguir sozinho até terminar</b>
        <label style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <input
            type="checkbox"
            style={{ width: 'auto' }}
            checked={projeto.seguirSozinho !== false}
            onChange={(e) => salvar({ seguirSozinho: e.target.checked }, e.target.checked ? 'A IA segue sozinha com o que falta do pedido.' : 'Cada plano novo vai esperar o seu "Fazer".')}
          />
          Depois que você aprova um pedido, a próxima parte dele (ou a continuação depois das suas respostas) começa sem esperar o "Fazer"
        </label>
        <span className="muted small">Pedido novo sempre espera a sua aprovação. Depois de 8 planos seguidos sem você falar nada, o próximo espera o "Fazer".</span>
      </div>
      <VideoDoProjeto projeto={projeto} onMudou={onMudou} />
      <div className="campo">
        <b>Limite de gasto do projeto (US$)</b>
        <span className="muted small">Opcional: só trava se você definir. Vazio = sem trava (o trabalho vai até o fim). Já gasto: US$ {Number(projeto.custoGastoUsd ?? 0).toFixed(2)} — nas IAs pela conta (assinatura) é só uma referência do que custaria pela API, não cobrança.</span>
        <div className="row">
          <input type="number" min="0" step="1" value={limite} onChange={(e) => setLimite(e.target.value)} style={{ maxWidth: 140 }} />
          <button className="secondary" onClick={() => salvar({ maxCostUsd: limite === '' ? null : Number(limite) }, 'Limite salvo.')}>Salvar limite</button>
        </div>
      </div>
      <div className="campo">
        <b>Trabalhos em andamento</b>
        {trabalhos.length === 0 && <span className="muted small">Nenhum.</span>}
        {trabalhos.map((j) => (
          <div key={j.id} className="row" style={{ justifyContent: 'space-between' }}>
            <span className="small">{j.title} — {ESTADO[j.status] ?? j.status}</span>
            <button
              className="secondary"
              onClick={async () => {
                setErro(null);
                try {
                  await api(`/projects/${projeto.id}/jobs/${j.id}/pause`, 'POST', { by: nomeUsuario() });
                  await carregarTrabalhos();
                  setMsg(`Trabalho "${j.title}" pausado. Tudo fica salvo; para seguir, clique em "Continuar" no trabalho, na conversa.`);
                } catch (e: any) {
                  setErro(e.message);
                }
              }}
            >
              Pausar
            </button>
          </div>
        ))}
      </div>
      <div className="campo">
        <b>{projeto.archivedAt ? 'Projeto arquivado' : 'Arquivar projeto'}</b>
        <span className="muted small">
          {projeto.archivedAt
            ? 'Este projeto está fora da lista principal. Desarquive para ele voltar.'
            : 'Tira o projeto da lista principal sem apagar nada. Ele fica em "Arquivados", no rodapé do menu.'}
        </span>
        <div className="row">
          <button className="secondary" onClick={() => salvar({ archived: !projeto.archivedAt }, projeto.archivedAt ? 'Projeto desarquivado.' : 'Projeto arquivado.')}>
            {projeto.archivedAt ? 'Desarquivar projeto' : 'Arquivar projeto'}
          </button>
        </div>
      </div>
      <div className="campo">
        <b>Excluir projeto</b>
        <span className="muted small">Para o que estiver rodando e apaga as conversas, a memória, as regras, o conhecimento e os arquivos deste projeto. Não dá para desfazer.</span>
        <div className="row">
          <button
            className="danger"
            onClick={async () => {
              if (window.prompt(`Para excluir, digite o nome do projeto: ${projeto.name}`) !== projeto.name) return;
              setErro(null);
              try {
                await api(`/projects/${projeto.id}`, 'DELETE');
                await recarregar();
                nav('/');
              } catch (e: any) {
                setErro(e.message);
              }
            }}
          >
            Excluir este projeto
          </button>
        </div>
      </div>
      {msg && <div className="ok-msg">{msg}</div>}
      {erro && <div className="error">{erro}</div>}
    </div>
  );
}

/**
 * IAs reserva, em ordem: se a IA do projeto ficar sem crédito, sem limite ou desconectada, o trabalho (e a
 * conversa) continua sozinho na próxima que estiver conectada, do ponto em que estava.
 */
function IasReserva({ projeto, contas, onSalvar }: { projeto: any; contas: any[]; onSalvar: (reserva: string[], ok: string) => void }) {
  const atual: string[] = Array.isArray(projeto.aiReserva) ? projeto.aiReserva : [];
  const outras = contas.filter((c) => c.id !== projeto.provider);
  const alternar = (id: string) => {
    const nova = atual.includes(id) ? atual.filter((x) => x !== id) : [...atual, id];
    onSalvar(nova, nova.length ? `Reserva salva: ${nova.map((x) => contas.find((c) => c.id === x)?.nome ?? x).join(' → ')}.` : 'Sem IA reserva: se a IA parar, o trabalho espera e pergunta.');
  };
  const mover = (id: string, d: -1 | 1) => {
    const i = atual.indexOf(id);
    const j = i + d;
    if (j < 0 || j >= atual.length) return;
    const nova = [...atual];
    [nova[i], nova[j]] = [nova[j], nova[i]];
    onSalvar(nova, 'Ordem da reserva salva.');
  };
  return (
    <div className="campo">
      <b>Se a IA parar (sem crédito, sem limite ou desconectada), continuar com</b>
      <span className="muted small">O trabalho segue sozinho na próxima IA marcada que estiver conectada, do ponto em que estava (regras, memória e arquivos são do projeto). Sem nenhuma marcada, ele espera a IA voltar e pergunta.</span>
      {outras.length === 0 && <span className="muted small">Conecte outra IA em <Link to="/contas">Conexões</Link> para usar como reserva.</span>}
      <div className="reserva-lista">
        {[...atual.map((id) => outras.find((c) => c.id === id)).filter(Boolean), ...outras.filter((c) => !atual.includes(c.id))].map((c: any) => {
          const pos = atual.indexOf(c.id);
          return (
            <div key={c.id} className="reserva-item">
              <label className="row small" style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <input type="checkbox" style={{ width: 'auto' }} checked={pos >= 0} onChange={() => alternar(c.id)} />
                {pos >= 0 && <span className="reserva-ordem">{pos + 1}º</span>}
                {c.nome} <span className="muted">{c.conectado ? '(conectada)' : '(não conectada)'}</span>
              </label>
              {pos >= 0 && atual.length > 1 && (
                <span>
                  <button className="link" disabled={pos === 0} onClick={() => mover(c.id, -1)} aria-label={`Subir ${c.nome}`}>↑</button>
                  <button className="link" disabled={pos === atual.length - 1} onClick={() => mover(c.id, 1)} aria-label={`Descer ${c.nome}`}>↓</button>
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Trocar o agente (área) do projeto: migra para outro agente sem perder o trabalho (arquivos, memória e histórico ficam). */
function TrocarAgente({ projeto, onMudou }: { projeto: any; onMudou: () => void }) {
  const [agentes, setAgentes] = useState<any[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  useEffect(() => {
    api<any[]>('/areas').then(setAgentes).catch(() => undefined);
  }, []);
  const atual = projeto.area?.slug ?? '';
  const trocar = async (slug: string) => {
    if (!slug || slug === atual) return;
    const nome = agentes.find((a) => a.slug === slug)?.name ?? slug;
    if (!window.confirm(`Mudar este projeto para o agente "${nome}"? Seus arquivos, memória e histórico continuam; muda só o jeito de trabalhar (as regras da base do agente).`)) return;
    setErro(null);
    setMsg(null);
    try {
      await api(`/projects/${projeto.id}`, 'PATCH', { base: slug });
      setMsg(`Agora este projeto é do agente "${nome}".`);
      onMudou();
    } catch (e: any) {
      setErro(e.message);
    }
  };
  return (
    <div className="campo">
      <b>Agente do projeto</b>
      <div className="row">
        <select value={atual} aria-label="Agente do projeto" onChange={(e) => trocar(e.target.value)} style={{ maxWidth: 320 }}>
          {!agentes.some((a) => a.slug === atual) && <option value={atual}>{projeto.area?.name ?? atual}</option>}
          {agentes.map((a) => (
            <option key={a.id} value={a.slug}>{a.name}</option>
          ))}
        </select>
      </div>
      <span className="muted small">Muda o jeito de trabalhar (as regras da base do agente). Seus arquivos, a memória e o histórico do projeto continuam. As regras próprias do projeto também ficam.</span>
      {msg && <span className="ok small">{msg}</span>}
      {erro && <span className="erro small">{erro}</span>}
    </div>
  );
}

/** Vídeo do Google (Gemini Omni): conexão usada, modelo escolhido (lista da própria chave), voz da narração e aviso de custo. */
function VideoDoProjeto({ projeto, onMudou }: { projeto: any; onMudou: () => void }) {
  const [st, setSt] = useState<any>(null);
  useEffect(() => {
    api<any[]>('/providers').then((l) => setSt(l.find((p) => p.id === 'gemini-video') ?? null)).catch(() => undefined);
  }, []);
  return (
    <div className="campo">
      <b>Vídeos (Google — Gemini Omni)</b>
      <span className="muted small">
        Peça na conversa ("crie um vídeo de 8 segundos de…"): a IA escreve a descrição, você aprova em <b>Fazer</b> e o vídeo vai para a pasta do projeto. Usa a conexão
        "Gemini — chave de API" e é cobrado pelo Google por segundo de vídeo (estimativa no gasto do projeto; o limite de gasto vale).
      </span>
      {st && !st.available ? (
        <span className="small">Não disponível: {st.errors?.join('; ')}. <Link to="/contas">Conexões</Link></span>
      ) : (
        <div className="row">
          <SeletorModelo projeto={projeto} onMudou={onMudou} ia="gemini-video" mostrarAviso />
        </div>
      )}
      <SeletorDeVoz projeto={projeto} onMudou={onMudou} />
    </div>
  );
}

/** Locução é separada da trilha: Kokoro local/grátis por padrão ou Gemini paga quando selecionada. */
function SeletorDeVoz({ projeto, onMudou }: { projeto: any; onMudou: () => void }) {
  type Voz = { id: string; motor: 'kokoro' | 'gemini'; idioma: string; genero: string; estilo: string };
  const [vozes, setVozes] = useState<Voz[]>([]);
  const [status, setStatus] = useState<{ disponivel: boolean; vozes: string[]; erro?: string } | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [testando, setTestando] = useState(false);
  const [textoTeste, setTextoTeste] = useState('Nivoo Dev. Sua locução local em português brasileiro.');
  const pronunciasIniciais = () => Object.entries((projeto.pronunciasNarracao ?? {}) as Record<string, string>).map(([a, b]) => `${a} = ${b}`).join('\n');
  const [pronuncias, setPronuncias] = useState(pronunciasIniciais);
  useEffect(() => {
    api<Voz[]>('/projects/vozes-narracao').then(setVozes).catch(() => undefined);
    api<any>('/projects/narracao/status').then(setStatus).catch(() => undefined);
  }, []);
  useEffect(() => setPronuncias(pronunciasIniciais()), [projeto.id, JSON.stringify(projeto.pronunciasNarracao ?? {})]);
  const motor = (projeto.motorNarracao ?? 'kokoro') as 'kokoro' | 'gemini';
  const desteMotor = vozes.filter((v) => v.motor === motor);
  const femininas = desteMotor.filter((v) => v.genero === 'feminina');
  const masculinas = desteMotor.filter((v) => v.genero === 'masculina');
  const atual = projeto.vozNarracao ?? (motor === 'kokoro' ? 'pf_dora' : 'Kore');
  const salvar = async (dados: Record<string, unknown>, mensagem?: string) => {
    setErro(null);
    setMsg(null);
    try {
      await api(`/projects/${projeto.id}`, 'PATCH', dados);
      if (mensagem) setMsg(mensagem);
      onMudou();
    } catch (e: any) {
      setErro(e.message);
    }
  };
  const salvarPronuncias = () => {
    const mapa: Record<string, string> = {};
    for (const linha of pronuncias.split(/\r?\n/).map((x) => x.trim()).filter(Boolean)) {
      const i = linha.indexOf('=');
      if (i < 1 || !linha.slice(i + 1).trim()) {
        setErro(`Pronúncia inválida: "${linha}". Use Original = Como deve falar.`);
        return;
      }
      mapa[linha.slice(0, i).trim()] = linha.slice(i + 1).trim();
    }
    salvar({ pronunciasNarracao: mapa }, 'Pronúncias salvas. O texto original continua preservado.');
  };
  const testar = async () => {
    setErro(null);
    setMsg(null);
    setTestando(true);
    try {
      const blob = await apiBlob(`/projects/${projeto.id}/narracao/teste`, 'POST', { texto: textoTeste });
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audio.onended = () => URL.revokeObjectURL(url);
      audio.onerror = () => URL.revokeObjectURL(url);
      await audio.play();
      setMsg('Amostra gerada localmente, sem token.');
    } catch (e: any) {
      setErro(e.message);
    } finally {
      setTestando(false);
    }
  };
  return (
    <div className="row small" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 4, marginTop: 6 }}>
      <label htmlFor="motor-narracao"><b>Locução / narração</b></label>
      <select id="motor-narracao" value={motor} onChange={(e) => salvar({ motorNarracao: e.target.value })} style={{ maxWidth: 420 }}>
        <option value="kokoro">Kokoro local — grátis, sem token (recomendado)</option>
        <option value="gemini">Gemini TTS — usa token e tem custo</option>
      </select>
      {motor === 'kokoro' && status && (
        <span className={status.disponivel ? 'ok small' : 'muted small'}>
          {status.disponivel ? `Kokoro pronto (${status.vozes.length || 3} vozes brasileiras).` : `Kokoro ainda não respondeu: ${status.erro ?? 'serviço parado'}. No servidor, rode: nivoo kokoro instalar`}
        </span>
      )}
      <label htmlFor="voz-narracao"><b>Voz</b></label>
      <select id="voz-narracao" aria-label="Voz da narração" value={atual} onChange={(e) => salvar({ vozNarracao: e.target.value })} style={{ maxWidth: 360 }}>
        <optgroup label="Feminina">
          {femininas.map((v) => (
            <option key={v.id} value={v.id}>{v.id} — feminina ({v.estilo})</option>
          ))}
        </optgroup>
        <optgroup label="Masculina">
          {masculinas.map((v) => (
            <option key={v.id} value={v.id}>{v.id} — masculina ({v.estilo})</option>
          ))}
        </optgroup>
      </select>
      {motor === 'kokoro' && (
        <>
          <label htmlFor="velocidade-narracao"><b>Velocidade</b></label>
          <select id="velocidade-narracao" value={String(projeto.velocidadeNarracao ?? 1)} onChange={(e) => salvar({ velocidadeNarracao: Number(e.target.value) })}>
            <option value="0.85">0,85× — mais calma</option>
            <option value="0.95">0,95× — levemente calma</option>
            <option value="1">1× — natural</option>
            <option value="1.05">1,05× — levemente rápida</option>
            <option value="1.15">1,15× — mais rápida</option>
          </select>
          <label htmlFor="pronuncias-narracao"><b>Pronúncias personalizadas</b></label>
          <textarea id="pronuncias-narracao" rows={3} value={pronuncias} onChange={(e) => setPronuncias(e.target.value)} placeholder={'Nivoo Dev = Nívoo Dév\nOutra marca = Como deve falar'} style={{ width: 'min(520px, 100%)' }} />
          <button type="button" className="secondary" onClick={salvarPronuncias}>Salvar pronúncias</button>
          <div className="row" style={{ alignItems: 'center' }}>
            <input value={textoTeste} onChange={(e) => setTextoTeste(e.target.value)} aria-label="Texto da amostra de voz" style={{ width: 'min(430px, 100%)' }} />
            <button type="button" className="secondary" disabled={testando || !status?.disponivel} onClick={testar}>{testando ? 'Gerando…' : 'Ouvir amostra'}</button>
          </div>
        </>
      )}
      <label htmlFor="modo-trilha"><b>Música de fundo</b></label>
      <select id="modo-trilha" value={projeto.modoTrilha ?? 'sem-trilha'} onChange={(e) => salvar({ modoTrilha: e.target.value })} style={{ maxWidth: 420 }}>
        <option value="sem-trilha">Sem trilha — adiciono depois no Instagram</option>
        <option value="arquivo">Usar uma música que eu enviar</option>
        <option value="ia">Gerar com IA/Lyria — tem custo</option>
      </select>
      <span className="muted small">A música é independente da locução. Kokoro faz somente voz; não gera trilha.</span>
      {msg && <span className="ok small">{msg}</span>}
      {erro && <span className="erro small">{erro}</span>}
    </div>
  );
}


/**
 * Variáveis da conferência: tokens/segredos que a INSTALAÇÃO e os testes precisam (ex.: GITLAB_PACKAGE_TOKEN de um
 * registro de pacotes privado no .npmrc). O valor vai para o cofre do servidor (nunca ao banco, ao git nem à IA) e
 * entra só no ambiente da conferência. A tela mostra os nomes, nunca o valor.
 */
function VariaveisDaConferencia({ projeto }: { projeto: any }) {
  const [dados, setDados] = useState<{ variaveis: string[]; doGit: any[]; contasGit: any[] }>({ variaveis: [], doGit: [], contasGit: [] });
  const [nome, setNome] = useState('');
  const [valor, setValor] = useState('');
  const [contaId, setContaId] = useState(''); // "" = valor digitado; id = usar o token da conta Git
  const [msg, setMsg] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const carregar = useCallback(async () => setDados(await api(`/projects/${projeto.id}/conferencia-env`)), [projeto.id]);
  useEffect(() => {
    carregar().catch(() => undefined);
  }, [carregar]);
  const gravar = async (corpo: any, ok: string) => {
    setErro(null);
    setMsg(null);
    try {
      setDados(await api(`/projects/${projeto.id}/conferencia-env`, 'POST', corpo));
      setMsg(ok);
    } catch (e: any) {
      setErro(e.message);
    }
  };
  const apagar = (n: string) => window.confirm(`Apagar a variável "${n}"?`) && gravar({ nome: n, valor: null }, `"${n}" apagada.`);
  return (
    <div className="campo">
      <b>Variáveis da conferência</b>
      <span className="muted small">
        Tokens que a instalação e os testes precisam — por exemplo o token de um registro de pacotes privado (o nome que o
        <code> .npmrc</code> usa, como <code>GITLAB_PACKAGE_TOKEN</code>). O valor fica no servidor, nunca aparece na tela nem
        vai para a IA; entra só quando a conferência instala as dependências. Pode digitar o valor ou usar o token de uma
        conta Git que você já conectou em <Link to="/contas">Conexões</Link>.
      </span>
      {(dados.variaveis.length > 0 || dados.doGit.length > 0) && (
        <div className="confenv-lista">
          {dados.variaveis.map((n) => (
            <span key={n} className="confenv-chip">
              <code>{n}</code> <span className="muted small">guardado</span>
              <button type="button" className="link perigo" aria-label={`Apagar ${n}`} onClick={() => apagar(n)}><IconeAnimado nome="x" tamanho={14} /></button>
            </span>
          ))}
          {dados.doGit.map((v) => (
            <span key={v.nome} className="confenv-chip">
              <code>{v.nome}</code> <span className="muted small">token da {v.conta}</span>
              <button type="button" className="link perigo" aria-label={`Apagar ${v.nome}`} onClick={() => apagar(v.nome)}><IconeAnimado nome="x" tamanho={14} /></button>
            </span>
          ))}
        </div>
      )}
      <div className="row confenv-nova">
        <input placeholder="NOME (ex.: GITLAB_PACKAGE_TOKEN)" value={nome} onChange={(e) => setNome(e.target.value)} />
        <select value={contaId} onChange={(e) => setContaId(e.target.value)} aria-label="De onde vem o valor">
          <option value="">digitar o valor</option>
          {dados.contasGit.map((c) => (
            <option key={c.id} value={c.id}>token da {c.nome} ({c.host})</option>
          ))}
        </select>
        {!contaId && <input type="password" placeholder="valor (token/segredo)" value={valor} onChange={(e) => setValor(e.target.value)} autoComplete="off" />}
        <button
          className="secondary"
          disabled={!nome.trim() || (!contaId && !valor)}
          onClick={async () => {
            const n = nome.trim();
            await gravar(contaId ? { nome: n, contaId } : { nome: n, valor }, `"${n}" guardada. O valor fica no servidor, fora do alcance da IA.`);
            setNome('');
            setValor('');
            setContaId('');
          }}
        >
          Guardar
        </button>
      </div>
      {msg && <div className="ok-msg">{msg}</div>}
      {erro && <div className="error">{erro}</div>}
    </div>
  );
}
