import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, apiBlob } from '../api';

type Tamanho = 'computador' | 'celular';
type Acao = Record<string, string | number>;
const teclas = new Set(['Enter','Tab','Backspace','Delete','Escape','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','PageUp','PageDown']);
const novoId = () => globalThis.crypto?.randomUUID?.() ?? (Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)+'-'+Math.random().toString(36).slice(2));
const INTERVALO_OCIOSO = { computador: 1000, celular: 1400 } as const;
const INTERVALO_ATIVO = 500;
const PRAZO_QUADRO = 12_000;

export function PreviaRemota({ projetoId, tamanho, geracao, recarga, onVoltarNoSite }: { projetoId: string; tamanho: Tamanho; geracao: string; recarga: number; onVoltarNoSite?: (acao: (() => void) | null) => void }) {
  const caminho = '/projects/'+projetoId+'/previa/visualizador';
  const [imagem,setImagem] = useState('');
  const [erro,setErro] = useState('');
  const [tentativa,setTentativa] = useState(0);
  const atual = useRef<{id:string; ativa:boolean; pronta:boolean; url:string; fila:Promise<unknown>; pendentes:number; ultimaInteracao:number} | null>(null);
  const img = useRef<HTMLImageElement>(null);
  const tela = useRef<HTMLDivElement>(null);
  const entrada = useRef<HTMLInputElement>(null);
  const toque = useRef<{x:number;y:number;px:number;py:number} | null>(null);
  const alvoFoco = useRef<number | null>(null);
  const enviarRef = useRef<(comando:Acao) => Promise<any>>(() => Promise.resolve(null));
  const scroll = useRef({x:0,y:0,dx:0,dy:0,timer:0});
  const ultimaRecarga = useRef(recarga);

  function manterCampoVisivel() {
    const y = alvoFoco.current;
    if (y === null) return;
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
      const container = tela.current;
      const imagem = img.current;
      if (!container || !imagem || alvoFoco.current === null) return;
      const caixa = container.getBoundingClientRect();
      const quadro = imagem.getBoundingClientRect();
      const viewport = window.visualViewport;
      const topoVisivel = Math.max(caixa.top, viewport?.offsetTop ?? 0) + 8;
      const baseVisivel = Math.min(caixa.bottom, (viewport?.offsetTop ?? 0) + (viewport?.height ?? window.innerHeight)) - 8;
      if (baseVisivel <= topoVisivel) return;
      const ponto = quadro.top + alvoFoco.current * quadro.height;
      const destino = topoVisivel + (baseVisivel - topoVisivel) * 0.4;
      container.scrollTop += ponto - destino;
    }));
  }

  useEffect(() => {
    const viewport = window.visualViewport;
    viewport?.addEventListener('resize', manterCampoVisivel);
    viewport?.addEventListener('scroll', manterCampoVisivel);
    window.addEventListener('resize', manterCampoVisivel);
    return () => {
      viewport?.removeEventListener('resize', manterCampoVisivel);
      viewport?.removeEventListener('scroll', manterCampoVisivel);
      window.removeEventListener('resize', manterCampoVisivel);
    };
  }, []);

  useEffect(() => {
    const sessao = { id:novoId(), ativa:true, pronta:false, url:'', fila:Promise.resolve() as Promise<unknown>, pendentes:0, ultimaInteracao:0 };
    atual.current = sessao;
    setImagem(''); setErro('');
    let timer:number|undefined;
    let falhas=0;
    let capturando=false;
    let capturaAtual:AbortController|undefined;
    const proximo = async () => {
      if (!sessao.ativa) return;
      if (document.visibilityState === 'hidden') return;
      if (sessao.pendentes) { timer=window.setTimeout(proximo,200); return; }
      if (capturando) return;
      capturando=true;
      const controlador=new AbortController();
      capturaAtual=controlador;
      const prazo=window.setTimeout(()=>controlador.abort(),PRAZO_QUADRO);
      try {
        const blob = await apiBlob(caminho+'/quadro','POST',{id:sessao.id,tamanho},{signal:controlador.signal});
        if (!sessao.ativa) return;
        const url = URL.createObjectURL(blob);
        if (sessao.url) URL.revokeObjectURL(sessao.url);
        sessao.url=url; sessao.pronta=true;
        falhas=0;
        setErro('');
        setImagem(url);
        const interacaoRecente=Date.now()-sessao.ultimaInteracao<5000;
        timer=window.setTimeout(proximo,interacaoRecente?INTERVALO_ATIVO:INTERVALO_OCIOSO[tamanho]);
      } catch (e) {
        if (sessao.ativa) {
          falhas++;
          sessao.pronta=!!sessao.url;
          setErro(e instanceof Error?e.message:String(e));
          timer=window.setTimeout(proximo,Math.min(6000,1200*2**Math.min(falhas-1,2)));
        }
      } finally {
        window.clearTimeout(prazo);
        if(capturaAtual===controlador)capturaAtual=undefined;
        capturando=false;
      }
    };
    const retomar=()=>{
      if(document.visibilityState!=='visible'||capturando||!sessao.ativa)return;
      if(timer!==undefined)window.clearTimeout(timer);
      timer=window.setTimeout(proximo,0);
    };
    document.addEventListener('visibilitychange',retomar);
    void proximo();
    return () => {
      sessao.ativa=false;
      if(timer!==undefined)window.clearTimeout(timer);
      capturaAtual?.abort();
      document.removeEventListener('visibilitychange',retomar);
      if(scroll.current.timer)window.clearTimeout(scroll.current.timer);
      scroll.current={x:0,y:0,dx:0,dy:0,timer:0};
      if(sessao.url)URL.revokeObjectURL(sessao.url);
      // On cleanup the project stays running; only this browser context is released.
      void api(caminho+'/fechar','POST',{id:sessao.id}).catch(()=>undefined);
      if(atual.current===sessao)atual.current=null;
    };
  }, [caminho,tamanho,geracao,tentativa]);

  function enviar(comando:Acao): Promise<any> {
    const s=atual.current;
    if(!s?.ativa||!s.pronta||s.pendentes>=8)return Promise.resolve(null);
    s.ultimaInteracao=Date.now();
    s.pendentes++;
    const tarefa=s.fila.then(()=>s.ativa?api(caminho+'/acao','POST',{id:s.id,comando}):null);
    s.fila=tarefa.catch(e=>{if(s.ativa)setErro(e instanceof Error?e.message:String(e));return null;}).finally(()=>{s.pendentes--;});
    return tarefa.catch(()=>null);
  }
  enviarRef.current=enviar;
  useEffect(()=>{
    if(!onVoltarNoSite)return;
    const voltar=()=>{void enviarRef.current({tipo:'voltar'});};
    onVoltarNoSite(voltar);
    return ()=>onVoltarNoSite(null);
  },[onVoltarNoSite]);
  useEffect(()=>{
    if(ultimaRecarga.current!==recarga){ultimaRecarga.current=recarga;enviar({tipo:'recarregar'});}
  },[recarga]);
  function posicao(x:number,y:number) {
    const r=img.current?.getBoundingClientRect();
    if(!r||!r.width||!r.height)return null;
    return {x:Math.max(0,Math.min(1,(x-r.left)/r.width)),y:Math.max(0,Math.min(1,(y-r.top)/r.height))};
  }
  function down(e:PointerEvent<HTMLImageElement>) {
    if(e.button!==0)return;
    e.preventDefault();
    const p=posicao(e.clientX,e.clientY);
    if(p){toque.current={...p,px:e.clientX,py:e.clientY};e.currentTarget.setPointerCapture(e.pointerId);}
  }
  function up(e:PointerEvent<HTMLImageElement>) {
    const inicio=toque.current;toque.current=null;
    if(!inicio)return;
    const p=posicao(e.clientX,e.clientY);if(!p)return;
    const dx=inicio.px-e.clientX,dy=inicio.py-e.clientY;
    if(Math.hypot(dx,dy)>8) {
      const r=img.current?.getBoundingClientRect();
      const escala=r?.width?(tamanho==='celular'?390:1366)/r.width:1;
      enviar({tipo:'rolar',x:inicio.x,y:inicio.y,dx:Math.max(-2000,Math.min(2000,dx*escala)),dy:Math.max(-2000,Math.min(2000,dy*escala))});
    }else {
      void enviar({tipo:'clique',x:inicio.x,y:inicio.y}).then(resultado=>{
        if(resultado?.teclado){
          alvoFoco.current=p.y;
          entrada.current?.focus({ preventScroll: true });
          manterCampoVisivel();
        }else{
          alvoFoco.current=null;
          entrada.current?.blur();
        }
      });
    }
  }
  useEffect(()=>{
    const el=img.current;if(!el)return;
    const wheel=(e:WheelEvent)=>{
      e.preventDefault();
      const p=posicao(e.clientX,e.clientY);if(!p)return;
      const s=scroll.current;s.x=p.x;s.y=p.y;
      const mult=e.deltaMode===1?20:e.deltaMode===2?400:1;
      s.dx+=e.deltaX*mult;s.dy+=e.deltaY*mult;
      if(!s.timer)s.timer=window.setTimeout(()=>{
        enviar({tipo:'rolar',x:s.x,y:s.y,dx:Math.max(-2000,Math.min(2000,s.dx)),dy:Math.max(-2000,Math.min(2000,s.dy))});
        s.dx=s.dy=s.timer=0;
      },80);
    };
    el.addEventListener('wheel',wheel,{passive:false});
    return ()=>el.removeEventListener('wheel',wheel);
  },[!!imagem,caminho]);
  function tecla(e:KeyboardEvent<HTMLDivElement>) {
    if(e.nativeEvent.isComposing)return;
    if(e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
      e.preventDefault();enviar({tipo:'texto',texto:e.key});return;
    }
    const mods=[e.ctrlKey?'Control':'',e.metaKey?'Meta':'',e.altKey?'Alt':'',e.shiftKey?'Shift':''].filter(Boolean);
    if(teclas.has(e.key)||(mods.length>0&&/^[a-zA-Z0-9]$/.test(e.key))){
      e.preventDefault();enviar({tipo:'tecla',tecla:[...mods,e.key].join('+')});
    }
  }
  function teclaEntrada(e:KeyboardEvent<HTMLInputElement>) {
    if(e.key==='Enter'||e.key==='Backspace'||e.key==='Delete'||e.key==='Tab'||e.key==='Escape'||e.key==='ArrowLeft'||e.key==='ArrowRight'||e.key==='ArrowUp'||e.key==='ArrowDown'||e.key==='Home'||e.key==='End'||e.key==='PageUp'||e.key==='PageDown'){
      e.preventDefault();enviar({tipo:'tecla',tecla:e.key});
    }
  }
  return <div className={'previa-remota t-'+tamanho}>
    <input
      ref={entrada}
      className="previa-remota-entrada"
      aria-label="Teclado da prévia"
      autoComplete="off"
      autoCapitalize="none"
      spellCheck={false}
      inputMode="text"
      onKeyDown={teclaEntrada}
      onPaste={e=>{
        e.preventDefault();
        const valor=e.clipboardData.getData('text').slice(0,4000);
        if(valor) enviar({tipo:'texto',texto:valor});
      }}
      onChange={e=>{
        const valor=e.currentTarget.value;
        if(valor) enviar({tipo:'texto',texto:valor});
        e.currentTarget.value='';
      }}
    />
    <div className="previa-remota-barra">
      <span className="small muted" title="Toque na tela para interagir e usar o teclado do celular.">{imagem?'Prévia':'Conectando…'}</span>
      <button type="button" className="secondary" disabled={!imagem} aria-label="Voltar no site" title="Voltar no site" onClick={()=>enviar({tipo:'voltar'})}>Voltar no site</button>
    </div>
    {imagem&&<div className="previa-remota-ajuda small muted">Toque no campo da tela para digitar. Enter e o teclado do celular funcionam diretamente.</div>}
    {erro&&<div className="error small previa-remota-erro">{erro} <button type="button" className="secondary" onClick={()=>setTentativa(x=>x+1)}>Reconectar</button></div>}
    <div ref={tela} className="previa-remota-tela" tabIndex={0} aria-label="Tela interativa do software" onKeyDown={tecla} onPaste={e=>{e.preventDefault();enviar({tipo:'texto',texto:e.clipboardData.getData('text').slice(0,4000)});}}>
      {imagem?<img ref={img} draggable={false} alt="Tela do software em execução" src={imagem} onPointerDown={down} onPointerUp={up} onPointerCancel={()=>{toque.current=null;}}/>:<div className="previa-info">{erro?'A conexão falhou.':'Abrindo o software no Chromium do servidor…'}</div>}
    </div>
  </div>;
}

export function PreviaEmNovaAba() {
  const {pid=''}=useParams();
  const [estado,setEstado]=useState<any>(null);
  const [erro,setErro]=useState('');
  const [tamanho,setTamanho]=useState<Tamanho>(()=>window.matchMedia('(max-width: 900px)').matches?'celular':'computador');
  const [recarga,setRecarga]=useState(0);
  useEffect(()=>{
    let viva=true;
    const carregar=()=>api('/projects/'+pid+'/previa').then(e=>{if(viva){setEstado(e);setErro('');}}).catch(e=>{if(viva)setErro(e.message);});
    void carregar();const timer=window.setInterval(carregar,3000);
    return ()=>{viva=false;window.clearInterval(timer);};
  },[pid]);
  return <main className="previa-pagina">
    <div className="previa-barra">
      <Link to={'/p/'+pid}><span className="desktop-label">Voltar ao projeto</span><span className="mobile-label">Voltar</span></Link>
      <button className={tamanho==='computador'?'secondary ativo':'secondary'} aria-pressed={tamanho==='computador'} onClick={()=>setTamanho('computador')}>Computador</button>
      <button className={tamanho==='celular'?'secondary ativo':'secondary'} aria-pressed={tamanho==='celular'} onClick={()=>setTamanho('celular')}>Celular</button>
      <button className="secondary" onClick={()=>setRecarga(x=>x+1)}>Recarregar</button>
      {estado?.estado==='parada'&&<button onClick={()=>void api('/projects/'+pid+'/previa/ligar','POST').then(setEstado).catch(e=>setErro(e.message))}>Ligar prévia</button>}
    </div>
    {estado?.sourceJobId&&<div className="aviso-sistema previa-versao"><span className="desktop-label">Cópia selecionada para avaliação · {String(estado.sourceCommit??'').slice(0,8)}. A prévia não aprova o trabalho.</span><span className="mobile-label">Resultado em avaliação · {String(estado.sourceCommit??'').slice(0,8)}</span></div>}
    {estado?.credenciais&&<div className="aviso-sistema previa-credenciais" role="status"><strong>Acesso de teste da prévia</strong><pre className="texto-arquivo">{estado.credenciais}</pre><span className="muted small">Use somente nesta prévia; os dados são sintéticos.</span></div>}
    {erro&&<div className="error">{erro}</div>}
    {estado?.estado==='no-ar'&&estado.visualizador?<PreviaRemota projetoId={pid} tamanho={tamanho} geracao={String(estado.ligadaEm)} recarga={recarga}/>:<p className="previa-info">{estado?.mensagem||'Aguardando a prévia do projeto.'}</p>}
  </main>;
}
