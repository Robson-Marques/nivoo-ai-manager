import { useEffect,useRef,useState,type CSSProperties,type ReactNode } from 'react';
import { LiquiBackdrop,LiquiGlass,LiquiThemeProvider,type LiquiTheme } from '@liqui-design/glass';
import { api } from '../api';
import { buildVisualSelection,emptyChoices,resolveVisualPalette,resolveVisualBackground,resolveVisualScene,type Catalog,type Choices,type VisualProfile,type VisualQuestion,type Style,type Palette,type Font,type GlassVariant,type GlassComposition } from './visual-selection';
import './VisualSelector.css';
import './VisualFonts.css';
import { LOCAL_FONTS,loadImportedVisualFont,loadVisualFont,previewGoogleVisualFont,type FontStates } from './visual-fonts';

type Props={questions:VisualQuestion[];onConfirm:(profile:VisualProfile)=>Promise<void>};
type GoogleFontEntry={id:string;name:string;license:string;source:string;installed:boolean};
const VISUAL_CHOICES_SESSION_KEY='nivoo.visual-selector.choices.v5';
function readSessionChoices():Choices{
  if(typeof window==='undefined')return {...emptyChoices};
  try{
    const raw=window.sessionStorage.getItem(VISUAL_CHOICES_SESSION_KEY);
    if(!raw)return {...emptyChoices};
    const parsed=JSON.parse(raw) as Partial<Choices>;
    const opacity=typeof parsed.glassOpacity==='number'&&Number.isFinite(parsed.glassOpacity)?Math.min(.82,Math.max(.08,parsed.glassOpacity)):emptyChoices.glassOpacity;
    return {...emptyChoices,...parsed,glassOpacity:opacity};
  }catch{return {...emptyChoices};}
}

function fontPreview(font:Font|undefined,states:FontStates):{stack:string;label:string}{
  if(!font)return {stack:'system-ui, sans-serif',label:'Fonte do sistema'};
  if(font.availability==='system')return {stack:font.stack,label:font.name+' (sistema)'};
  const state=states[font.id]??'loading';
  return {stack:font.stack,label:font.name+(state==='ready'?' · original local':state==='failed'?' · falha ao carregar':' · carregando')};
}
type PreviewScreen='dashboard'|'clients'|'form';
type SelectOption={id:string;label:string;description?:string};
function InfoTip({text}:{text?:string}){
  if(!text)return null;
  return <span className="nv-vs-info" tabIndex={0} role="img" aria-label={text} data-tip={text}>i</span>;
}
function ChoiceField({label,value,options,onChange,children}:{label:string;value:string;options:SelectOption[];onChange:(id:string)=>void;children?:ReactNode}){
  const selected=options.find(o=>o.id===value);
  return <div className="nv-vs-field"><label><span className="nv-vs-label-row"><strong>{label}</strong><InfoTip text={selected?.description}/></span><select value={value} onChange={e=>onChange(e.target.value)}><option value="" disabled>Selecione…</option>{options.map(o=><option key={o.id} value={o.id}>{o.label}</option>)}</select></label>{children}</div>;
}
function ColorRoleField({label,value,fallback,description,onChange}:{label:string;value:string;fallback:string;description:string;onChange:(value:string)=>void}){
  return <div className="nv-vs-color-role"><label><span className="nv-vs-label-row"><strong>{label}</strong><InfoTip text={description}/></span><input type="color" value={value||fallback} onChange={e=>onChange(e.target.value)}/><code>{value||fallback}</code></label></div>;
}
const CLIENTS=[
  {id:'CLI-0024',name:'Mariana Costa',email:'mariana@example.test',status:'Ativo',date:'24/11/2026'},
  {id:'CLI-0023',name:'Rafael Lima',email:'rafael@example.test',status:'Ativo',date:'23/11/2026'},
  {id:'CLI-0022',name:'Beatriz Alves',email:'beatriz@example.test',status:'Pendente',date:'22/11/2026'},
  {id:'CLI-0021',name:'Lucas Ribeiro',email:'lucas@example.test',status:'Inativo',date:'20/11/2026'},
] as const;
const SCREENS:readonly {id:PreviewScreen;label:string}[]=[{id:'dashboard',label:'Visão geral'},{id:'clients',label:'Clientes'},{id:'form',label:'Formulário'}];
const RECOMMENDED_BACKGROUNDS:Record<string,string>={
  'ocean-blue':'electric-azure',emerald:'aurora-turquoise',violet:'violet-luminous',graphite:'neutral-mineral',ruby:'ruby-nocturne',amber:'citrus-sunset',teal:'aurora-turquoise',magenta:'ruby-nocturne',indigo:'electric-azure',bordeaux:'ruby-nocturne'
};
const DARK_BACKGROUND_IDS=new Set(['ruby-nocturne','midnight-orbit','electric-azure']);
type GlassOptics={frost:number;blur:number;refraction:number;bezel:number;specular?:number;dispersion?:number;finish?:'classic'|'prism';tintFloor?:number};
function liquiSurfaceProps(optics:GlassOptics,kind:'nav'|'side'|'metric'|'chart'|'data'|'form'|'dock',nested=false){
  const radiusBase={nav:18,side:18,metric:16,chart:18,data:18,form:18,dock:22}[kind];
  return {material:nested?('frost' as const):('auto' as const),profile:'squircle' as const,corner:'squircle' as const,finish:optics.finish??'classic' as const,tintFloor:optics.tintFloor??.12,frost:nested?Math.min(.34,Math.max(.08,optics.frost)):optics.frost,blur:nested?1:optics.blur,refraction:nested?45:optics.refraction,bezel:nested?11:optics.bezel,dispersion:0,specular:optics.specular??.72,saturation:1.35,radius:nested?12:radiusBase,elevated:kind==='nav'||kind==='side'||kind==='data'||kind==='form'};
}
function SampleSurface({glass,kind,children,optics}:{glass:boolean;kind:'nav'|'side'|'metric'|'chart'|'data'|'form'|'dock';children:ReactNode;optics?:GlassOptics}){
  const content='nv-vs-surface-content nv-vs-demo-'+kind;
  if(!glass)return <div className="nv-vs-surface nv-vs-demo-plain"><div className={content}>{children}</div></div>;
  const crystal=optics!.frost<=.03?' nv-vs-crystal-surface':'';
  return <LiquiGlass {...liquiSurfaceProps(optics!,kind)} className={'nv-vs-surface nv-vs-glass-surface'+crystal} contentClassName={content}>{children}</LiquiGlass>;
}
function GlassControl({children,className='',optics}:{children:ReactNode;className?:string;optics:GlassOptics}){
  const crystal=optics.frost<=.03?'nv-vs-crystal-control':'';
  return <LiquiGlass {...liquiSurfaceProps(optics,'metric',true)} className={["nv-vs-glass-control",crystal,className].filter(Boolean).join(' ')} contentClassName="nv-vs-glass-control-content">{children}</LiquiGlass>;
}
function GlassFaux({children,optics,className=''}:{children:ReactNode;optics:GlassOptics;className?:string}){
  // The handbook explicitly forbids a lens inside another lens for fields.
  // Keep the field on the parent surface; this is only the transparent control.
  return <span className={['nv-vs-faux-input-shell','nv-vs-flat-control',className].filter(Boolean).join(' ')}><span className="nv-vs-faux-input">{children}</span></span>;
}
function SampleStatus({status}:{status:string}){
  return <span className="nv-vs-sample-status" data-status={status}>{status}</span>;
}
function buildLiquiTheme(light:Palette['light'],dark:Palette['dark'],optics:GlassOptics,glassOpacity:number):LiquiTheme{
  // The kernel applies this token again through its frost/tintFloor curve.
  // Passing the raw slider value here double-tints every surface and makes a
  // crystal surface read like a painted card. Keep the slider as the user's
  // tint budget, then leave the remaining work to the official kernel.
  const tintPercent=`${Math.round(glassOpacity*.48*100)}%`;
  const tintDeepPercent=`${Math.round(glassOpacity*.20*100)}%`;
  const tokens=(colors:Palette['light']|Palette['dark'])=>({
    text:colors.text,
    'text-dim':colors.muted,
    // The tint is a veil, not a replacement background. A high-alpha token
    // turns every surface into an opaque coloured card and hides the backdrop.
    tint:`color-mix(in srgb, ${colors.surface} ${tintPercent}, transparent)`,
    'tint-deep':`color-mix(in srgb, ${colors.surfaceRaised} ${tintDeepPercent}, transparent)`,
    'rim-hi':`color-mix(in srgb, ${colors.border} 74%, white)`,
    'rim-lo':`color-mix(in srgb, ${colors.border} 58%, black)`,
    shadow:`0 24px 60px color-mix(in srgb, ${colors.background} 58%, transparent), 0 4px 14px color-mix(in srgb, ${colors.accent} 18%, transparent)`,
    highlight:`color-mix(in srgb, ${colors.border} 66%, white)`,
    control:`color-mix(in srgb, ${colors.accent} 42%, transparent)`,
    'control-rim':`color-mix(in srgb, ${colors.controlBorder} 72%, transparent)`,
    accent:colors.accent,
    danger:'#ff383c',
    'danger-text':'#e0262b',
    scrim:`color-mix(in srgb, ${colors.background} 48%, transparent)`,
  });
  return {glass:{material:'auto',profile:'squircle',finish:optics.finish??'classic',frost:optics.frost,specular:optics.specular??.72,dispersion:optics.dispersion??0,saturation:1.35,radiusScale:1,refractionScale:1,bezelScale:1,blurScale:1},light:tokens(light),dark:tokens(dark)};
}
function Preview({style,palette,background,dark,mobile,density,heading,body,mono,catalog,variant,composition,fontStates,screen,glassOpacity}:{style:Style;variant?:GlassVariant;composition?:GlassComposition;fontStates:FontStates;palette:Palette;background:Catalog['backgrounds'][number];dark:boolean;mobile:boolean;density?:string;heading?:Font;body?:Font;mono?:Font;catalog:Catalog;screen:PreviewScreen;glassOpacity:number}){
  const colors=dark?palette.dark:palette.light;
  const scene=dark?background.dark:background.light;
  const glass=style.id==='liquid-glass';
  const material=glass?(variant??catalog.glassVariants.find(v=>v.id==='frosted-glass')):undefined;
  const f=catalog.foundations.find(x=>x.styleId===style.id);
  const d=catalog.densities.find(x=>x.id===density);
  const variantId=material?.id??'frosted-glass';
  let optics:GlassOptics=variantId==='crystal-glass'
    ? {frost:.025,blur:0,refraction:160,bezel:22,specular:.94,dispersion:0,finish:'prism',tintFloor:0}
    : variantId==='frosted-glass'
      ? {frost:.34,blur:4,refraction:104,bezel:18,specular:.68,finish:'classic',tintFloor:.12}
      : variantId==='dark-glass'
        ? {frost:.28,blur:4,refraction:96,bezel:23,specular:.8,finish:'classic',tintFloor:.1}
      : {frost:.16,blur:2,refraction:118,bezel:16,specular:.95,dispersion:0,finish:'prism',tintFloor:.06};
  if(composition?.id==='crystal-bubble')optics={...optics,frost:Math.min(optics.frost,.12),tintFloor:.03,refraction:176,bezel:30,dispersion:0,finish:'prism'};
  if(composition?.id==='glossy-dark')optics={...optics,frost:Math.min(optics.frost,.3),tintFloor:.08,blur:5,bezel:26,specular:1};
  if(composition?.id==='frosted-white')optics={...optics,frost:Math.min(optics.frost,.4),tintFloor:.16,blur:6,bezel:22,specular:.62,dispersion:0,finish:'classic'};
  if(composition?.id==='tinted-nature')optics={...optics,frost:Math.min(optics.frost,.3),tintFloor:.1,blur:5,bezel:28,specular:.88};
  if(composition?.id==='aurora-navigation')optics={...optics,frost:Math.min(optics.frost,.24),tintFloor:.06,blur:4,bezel:26,specular:1,dispersion:0,finish:'prism'};
  const vars={
    '--vs-bg':colors.background,'--vs-surface':colors.surface,'--vs-raised':colors.surfaceRaised,'--vs-text':colors.text,'--vs-muted':colors.muted,'--vs-border':colors.border,'--vs-accent':colors.accent,'--vs-on-accent':colors.onAccent,'--vs-success':colors.success,
    '--vs-radius':(f?.radius.panel??10)+'px','--vs-control-radius':(f?.radius.control??6)+'px','--vs-shadow':f?.shadow.panel??'none',
    '--vs-gap':Math.max(4,d?.spacing.sm??8)+'px','--vs-control-h':(d?.controlMinHeight??40)+'px','--vs-heading':fontPreview(heading,fontStates).stack,'--vs-body':fontPreview(body,fontStates).stack,'--vs-mono':fontPreview(mono,fontStates).stack,
    '--nv-liqui-solid':colors.surface,'--nv-liqui-text':colors.text,'--nv-vs-scene':scene.base,'--nv-vs-scene-secondary':scene.secondary,'--nv-vs-scene-glow':scene.glow,
    '--nv-glass-frost':String(optics.frost),'--nv-glass-blur':optics.blur+'px','--nv-glass-bezel':optics.bezel+'px','--nv-glass-specular':String(optics.specular??.72),'--nv-glass-dispersion':String(optics.dispersion??0),'--nv-glass-control-percent':`${Math.round(Math.min(.52,.08+glassOpacity*.55)*100)}%`,'--nv-glass-control-deep-percent':`${Math.round(Math.min(.34,.05+glassOpacity*.30)*100)}%`,
  } as CSSProperties;
  const kit=composition?.componentKit;
  const className='nv-vs-preview nv-vs-sample'+(glass?' nv-vs-finance-glass':'')+(composition?' nv-vs-composition-'+composition.id:'')+(kit?' nv-vs-kit-'+kit:'')+(mobile?' nv-vs-mobile':' nv-vs-desktop');
  const navItems=[{id:'dashboard',label:'Resumo',glyph:'◈'},{id:'clients',label:'Clientes',glyph:'◎'},{id:'reports',label:'Relatórios',glyph:'▥'}];
  const navLinks=navItems.map(item=>{
    const active=screen===item.id||(screen==='form'&&item.id==='clients');
    const content=<><span aria-hidden="true">{item.glyph}</span> {item.label}</>;
    return glass?<GlassControl key={item.id} optics={optics} className={['nv-vs-nav-control',active?'nv-vs-nav-active':''].filter(Boolean).join(' ')}><span className="nv-vs-nav-label">{content}</span></GlassControl>:<span key={item.id} className={active?'nv-vs-active':undefined}>{content}</span>;
  });
  const title=screen==='dashboard'?'Visão geral':screen==='clients'?'Clientes':'Novo cliente';
  const sampleData=<div className="nv-vs-demo-data-inner"><div className="nv-vs-data-toolbar">{glass?<><GlassFaux optics={optics}>⌕ Buscar cliente</GlassFaux><GlassFaux optics={optics}>Todos os status ▾</GlassFaux></>:<><span className="nv-vs-faux-input">⌕ Buscar cliente</span><span className="nv-vs-faux-input">Todos os status ▾</span></>}</div><div className="nv-vs-table-scroll"><table><thead><tr><th scope="col">Cliente</th><th scope="col">Status</th>{screen==='clients'&&<><th scope="col">Cadastro</th><th scope="col">Ações</th></>}</tr></thead><tbody>{CLIENTS.slice(0,screen==='dashboard'?3:4).map(client=><tr key={client.id}><td><strong>{client.name}</strong><small className="nv-vs-client-id">{client.id}</small>{screen==='clients'&&<small>{client.email}</small>}</td><td><SampleStatus status={client.status}/></td>{screen==='clients'&&<><td>{client.date}</td><td>Editar · ⋯</td></>}</tr>)}</tbody></table></div>{screen==='clients'&&<small>Mostrando 4 de 24 clientes · Página 1 de 6</small>}</div>;
  // The preview is one functional product surface. Its visual contract comes
  // only from explicit controls; it never imports or interprets artwork.
  // The app frame is layout only. Making it a glass surface would put every
  // card behind a second opaque lens and prevent the cards from refracting the
  // selected scene directly.
  const children=<div className="nv-vs-app-shell"><div className="nv-vs-app-shell-content"><>
    <SampleSurface glass={glass} kind="nav" optics={optics}><span className="nv-vs-brand">{glass?<GlassControl optics={optics} className="nv-vs-brand-mark"><img src="/logo.png" alt="" className="nv-vs-brand-logo" /></GlassControl>:<i>N</i>}<strong>Workspace</strong></span><span className="nv-vs-online"><span className="nv-vs-dot"/> Online</span>{glass?<GlassControl optics={optics} className="nv-vs-avatar-shell"><span className="nv-vs-avatar">JD</span></GlassControl>:<span className="nv-vs-avatar">JD</span>}</SampleSurface>
    <div className="nv-vs-app-layout">
      <div className="nv-vs-sample-sidebar"><SampleSurface glass={glass} kind="side" optics={optics}>{navLinks}{glass?<GlassControl optics={optics} className="nv-vs-nav-control"><span className="nv-vs-nav-label">⚙ Ajustes</span></GlassControl>:<span>⚙ Ajustes</span>}</SampleSurface></div>
      <div className="nv-vs-app-main">
        <div className="nv-vs-preview-title"><div><small>GESTÃO DE CLIENTES</small><strong>{title}</strong></div>{glass?<GlassControl optics={optics} className="nv-vs-action-shell"><span className="nv-vs-preview-action">{screen==='form'?'Salvar':'+ Novo'}</span></GlassControl>:<span className="nv-vs-preview-action">{screen==='form'?'Salvar':'+ Novo'}</span>}</div>
        {screen==='dashboard'&&<>
          <div className="nv-vs-preview-stats nv-vs-demo-stats">{[{title:'Clientes',value:'24',detail:'+4 neste mês'},{title:'Ativos',value:'18',detail:'75% da base'},{title:'Pendentes',value:'4',detail:'Aguardando ação'},{title:'Inativos',value:'2',detail:'8% da base'}].map(stat=><SampleSurface key={stat.title} glass={glass} kind="metric" optics={optics}><span>{stat.title}</span><strong>{stat.value}</strong><small>{stat.detail}</small></SampleSurface>)}</div>
          <SampleSurface glass={glass} kind="chart" optics={optics}><div className="nv-vs-chart-head"><strong>Novos clientes</strong><small>Últimos 7 dias</small></div><div className="nv-vs-bars" aria-hidden="true">{[30,56,42,78,61,90,72].map((n,i)=><i key={i} style={{height:n+'%'}}/>)}</div><div className="nv-vs-chart-days" aria-hidden="true">{['Q','Q','S','S','D','S','T'].map((day,i)=><span key={i}>{day}</span>)}</div></SampleSurface>
        </>}
        {screen!=='form'&&<SampleSurface glass={glass} kind="data" optics={optics}><strong>{screen==='dashboard'?'Clientes recentes':'Lista de clientes'}</strong>{sampleData}</SampleSurface>}
        {screen==='form'&&<SampleSurface glass={glass} kind="form" optics={optics}><strong>Informações cadastrais</strong><div className="nv-vs-demo-data-inner nv-vs-sample-form"><div><small>Nome completo</small>{glass?<GlassFaux optics={optics}>Mariana Costa</GlassFaux>:<span className="nv-vs-faux-input">Mariana Costa</span>}</div><div><small>E-mail</small>{glass?<GlassFaux optics={optics}>mariana@example.test</GlassFaux>:<span className="nv-vs-faux-input">mariana@example.test</span>}</div><div><small>Telefone</small>{glass?<GlassFaux optics={optics}>(00) 90000-0000</GlassFaux>:<span className="nv-vs-faux-input">(00) 90000-0000</span>}</div><div><small>Status</small>{glass?<GlassFaux optics={optics}>Ativo ▾</GlassFaux>:<span className="nv-vs-faux-input">Ativo ▾</span>}</div><div><small>Observações</small>{glass?<GlassFaux optics={optics}>Preferência de contato: e-mail</GlassFaux>:<span className="nv-vs-faux-input">Preferência de contato: e-mail</span>}</div><div className="nv-vs-form-actions">{glass?<><GlassFaux optics={optics}>Cancelar</GlassFaux><GlassControl optics={optics} className="nv-vs-action-shell"><span className="nv-vs-preview-action">Salvar cliente</span></GlassControl></>:<><span className="nv-vs-faux-input">Cancelar</span><span className="nv-vs-preview-action">Salvar cliente</span></>}</div></div></SampleSurface>}
      </div>
    </div>
    <div className="nv-vs-sample-dock"><SampleSurface glass={glass} kind="dock" optics={optics}>{navLinks}</SampleSurface></div>
  </></div></div>;
  if(glass){
    const liquiTheme=buildLiquiTheme(palette.light,palette.dark,optics,glassOpacity);
    return <LiquiThemeProvider theme={liquiTheme}>
      <LiquiBackdrop className={className} data-theme={dark?'dark':'light'} data-style={style.id} data-mode={dark?'dark':'light'} data-liqui-kernel="official" data-nivoo-glass-variant={variantId} data-nivoo-glass-composition={composition?.id} data-nivoo-glass-kit={kit} style={vars} backdrop={<div className="nv-vs-liqui-backdrop" aria-hidden="true"/>} aria-label="Demonstração visual com dados fictícios">
        <div className="nv-vs-liqui-content">{children}</div>
      </LiquiBackdrop>
    </LiquiThemeProvider>;
  }
  return <div className={className} data-style={style.id} data-mode={dark?'dark':'light'} style={vars} aria-label="Demonstração visual com dados fictícios">{children}</div>;
}

export function VisualSelector({questions,onConfirm}:Props){
  const [catalog,setCatalog]=useState<Catalog|null>(null);
  const [fontStates,setFontStates]=useState<FontStates>({});
  useEffect(()=>{let live=true;for(const font of LOCAL_FONTS)void loadVisualFont(font).then(state=>{if(live)setFontStates(s=>({...s,[font.id]:state}));});return ()=>{live=false;};},[]);
  const [googleOpen,setGoogleOpen]=useState(false);
  const [googleQuery,setGoogleQuery]=useState('');
  const [googleFonts,setGoogleFonts]=useState<GoogleFontEntry[]>([]);
  const [googleLoading,setGoogleLoading]=useState(false);
  const [googleImporting,setGoogleImporting]=useState('');
  const [googlePreviewing,setGooglePreviewing]=useState('');
  const [googlePreviewStates,setGooglePreviewStates]=useState<FontStates>({});
  const [choices,setChoices]=useState<Choices>(readSessionChoices);
  const [dark,setDark]=useState(false);
  const [device,setDevice]=useState<'desktop'|'mobile'>(()=>typeof window!=='undefined'&&window.matchMedia('(max-width:600px)').matches?'mobile':'desktop');
  const [screen,setScreen]=useState<PreviewScreen>('dashboard');
  const [erro,setErro]=useState('');
  const [loading,setLoading]=useState(true);
  const [retry,setRetry]=useState(0);
  const [saving,setSaving]=useState(false);
  const sending=useRef(false);
  useEffect(()=>{try{window.sessionStorage.setItem(VISUAL_CHOICES_SESSION_KEY,JSON.stringify(choices));}catch{}},[choices]);
  useEffect(()=>{
    let live=true;
    setLoading(true);setErro('');
    Promise.all([
      api<{version:number;styles:Catalog['styles'];glassVariants:Catalog['glassVariants']}>('/projects/visual-styles'),
      api<{version:number;compositions:Catalog['glassCompositions']}>('/projects/visual-glass-compositions'),
      api<{version:number;fonts:Catalog['fonts']}>('/projects/visual-typography'),
      api<{version:number;palettes:Catalog['palettes'];densities:Catalog['densities'];foundations:Catalog['foundations']}>('/projects/visual-tokens'),
      api<{version:number;backgrounds:Catalog['backgrounds']}>('/projects/visual-backgrounds'),
    ]).then(([s,c,f,t,b])=>{
      if(!live)return;
      if(s.version!==1||c.version!==1||f.version!==1||t.version!==1||b.version!==1||!s.styles.length||!Array.isArray(s.glassVariants)||!s.glassVariants.length||!c.compositions.length||!t.palettes.length||!b.backgrounds.length)throw Error('Catálogo visual incompatível. Atualize a página.');
      setCatalog({styles:s.styles,glassVariants:s.glassVariants,glassCompositions:c.compositions,fonts:f.fonts,palettes:t.palettes,backgrounds:b.backgrounds,densities:t.densities,foundations:t.foundations});
    }).catch(e=>{if(live)setErro(e instanceof Error?e.message:'Não foi possível carregar o catálogo visual.');}).finally(()=>{if(live)setLoading(false);});
    return ()=>{live=false;};
  },[retry]);
  useEffect(()=>{let live=true;if(!catalog)return;for(const font of catalog.fonts.filter(f=>f.availability==='optional-local'&&!f.id.startsWith('google-')))void loadVisualFont({family:font.name,weights:[400,600]}).then(state=>{if(live)setFontStates(s=>({...s,[font.id]:state}));});return ()=>{live=false;};},[catalog]);
  useEffect(()=>{let live=true;const font=catalog?.fonts.find(f=>f.id===choices.typography);if(font?.id.startsWith('google-'))void loadImportedVisualFont({id:font.id,family:font.name}).then(state=>{if(live)setFontStates(s=>({...s,[font.id]:state}));});return ()=>{live=false;};},[catalog,choices.typography]);
  const searchGoogle=async()=>{setGoogleLoading(true);setErro('');try{const result=await api<{fonts:GoogleFontEntry[]}>('/projects/visual-typography/google-catalog?q='+encodeURIComponent(googleQuery));setGoogleFonts(result.fonts);}catch(e){setErro(e instanceof Error?e.message:'Não foi possível carregar o catálogo Google Fonts.');}finally{setGoogleLoading(false);}};
  const previewGoogle=async(font:GoogleFontEntry)=>{setGooglePreviewing(font.id);setErro('');try{const state=await previewGoogleVisualFont({id:font.id,family:font.name});setGooglePreviewStates(s=>({...s,[font.id]:state}));if(state==='failed')setErro('Não foi possível carregar a prévia dessa família.');}catch(e){setGooglePreviewStates(s=>({...s,[font.id]:'failed'}));setErro(e instanceof Error?e.message:'Não foi possível carregar a prévia dessa família.');}finally{setGooglePreviewing('');}};
  const importGoogle=async(id:string)=>{setGoogleImporting(id);setErro('');try{const font=await api<{id:string}>('/projects/visual-typography/google-catalog/'+encodeURIComponent(id)+'/import','POST');setChoices(c=>({...c,typography:font.id}));setGoogleFonts(fonts=>fonts.map(item=>item.id===id?{...item,installed:true}:item));setRetry(v=>v+1);}catch(e){setErro(e instanceof Error?e.message:'Não foi possível instalar essa família.');}finally{setGoogleImporting('');}};
  const removeGoogle=async(font:GoogleFontEntry)=>{if(!window.confirm('Excluir '+font.name+' do catálogo local? O arquivo e a licença serão removidos do servidor.'))return;setGoogleImporting(font.id);setErro('');try{await api('/projects/visual-typography/google-catalog/'+encodeURIComponent(font.id),'DELETE');setGoogleFonts(fonts=>fonts.filter(item=>item.id!==font.id));setGooglePreviewStates(states=>{const next={...states};delete next[font.id];return next;});if(choices.typography===font.id)setChoices(c=>({...c,typography:''}));setRetry(v=>v+1);}catch(e){setErro(e instanceof Error?e.message:'Não foi possível excluir essa família.');}finally{setGoogleImporting('');}};
  const choose=(key:keyof Choices,id:string)=>{
    const autoBackground=key==='palette'&&!choices.background?(RECOMMENDED_BACKGROUNDS[id]??'neutral-mineral'):'';
    setChoices(c=>{
      const next={...c,[key]:id};
      if(key==='style'&&id!=='liquid-glass')Object.assign(next,{glassVariant:'',glassComposition:''});
      // A palette is the starting token set. Explicit role colors are cleared
      // when it changes so an old mix cannot silently mask the new palette.
      if(key==='palette')Object.assign(next,{accentColor:'',sceneColor:'',surfaceColor:'',controlColor:'',rimColor:''});
      if(key==='palette'&&!c.background)next.background=autoBackground;
      return next;
    });
    if(key==='style')setDark(catalog?.styles.find(s=>s.id===id)?.preferredTheme==='dark');
    if(key==='theme')setDark(id==='dark');
    if(autoBackground)setDark(DARK_BACKGROUND_IDS.has(autoBackground));
    if(key==='background')setDark(DARK_BACKGROUND_IDS.has(id));
  };
  const send=async(profile:VisualProfile)=>{
    if(sending.current)return;
    sending.current=true;setSaving(true);setErro('');
    try{await onConfirm(profile);}catch(e){setErro(e instanceof Error?e.message:'Não foi possível confirmar.');}
    finally{sending.current=false;setSaving(false);}
  };
  if(!catalog)return <section className="nv-visual-selector" aria-label="Identidade visual"><p role="status">{loading?'Carregando catálogo visual…':erro}</p>{!loading&&<button type="button" className="secondary" onClick={()=>setRetry(v=>v+1)}>Tentar novamente</button>}</section>;
  const visualQuestions=questions.map(q=>q.id==='typography'?{...q,pergunta:'Qual família tipográfica catalogada você prefere?',opcoes:catalog.fonts.map(f=>({id:f.id,rotulo:f.name,descricao:f.description+(f.license?' · '+f.license+' · local':'')}))}:q);
  const profile=buildVisualSelection(choices,visualQuestions,catalog);
  const missingFonts=profile?.fonts?Object.values(profile.fonts).filter(id=>id&&catalog.fonts.some(f=>f.id===id&&f.availability==='optional-local')&&fontStates[id]!=='ready'):[];
  const style=catalog.styles.find(s=>s.id===choices.style);
  const basePalette=catalog.palettes.find(p=>p.id===choices.palette)??catalog.palettes.find(p=>p.id==='ocean-blue')??catalog.palettes[0];
  const palette=resolveVisualPalette(basePalette,choices.accentColor||undefined,{scene:choices.sceneColor||undefined,surface:choices.surfaceColor||undefined,control:choices.controlColor||undefined,rim:choices.rimColor||undefined});
  const backgroundPreset=catalog.backgrounds.find(b=>b.id===choices.background)??catalog.backgrounds.find(b=>b.id==='neutral-mineral')??catalog.backgrounds[0];
  const background=resolveVisualScene(resolveVisualBackground(backgroundPreset,basePalette.light.accent),choices.sceneColor||undefined);
  const variant=catalog.glassVariants.find(v=>v.id===choices.glassVariant);
  const composition=catalog.glassCompositions.find(v=>v.id===choices.glassComposition);
  const selectedFont=catalog.fonts.find(f=>f.id===choices.typography);
  const heading=catalog.fonts.find(f=>f.id===(selectedFont?.roles.includes('heading')?selectedFont.id:'system-sans'));
  const body=catalog.fonts.find(f=>f.id===(selectedFont?.roles.includes('body')?selectedFont.id:'system-sans'));
  const mono=catalog.fonts.find(f=>f.id===(selectedFont?.roles.includes('mono')?selectedFont.id:'system-mono'));
  const previewDark=choices.theme==='dark'||(choices.theme!=='light'&&dark);
  const previewMobile=choices.usage==='mobile'||(choices.usage!=='desktop'&&device==='mobile');
  const activeColors=previewDark?palette.dark:palette.light;
  const activeScene=previewDark?background.dark:background.light;
  const googleFontRows=googleFonts.map(font=>{const previewReady=googlePreviewStates[font.id]==='ready';return <div key={font.id} className="nv-vs-google-font"><div className="nv-vs-google-font-info"><strong>{font.name}</strong><small>{font.license} · fonte oficial</small><span className={'nv-vs-google-sample'+(previewReady?' is-ready':'')} style={previewReady?{fontFamily:'"'+font.name+'", system-ui, sans-serif'}:undefined}>Aa — Você verá a fonte aqui antes de instalar.</span></div><div className="nv-vs-google-font-actions"><button type="button" className="secondary" onClick={()=>void previewGoogle(font)} disabled={!!googlePreviewing||!!googleImporting}>{googlePreviewing===font.id?'Carregando…':previewReady?'Atualizar prévia':'Pré-visualizar'}</button>{font.installed?<><span className="nv-vs-google-installed">Já instalada</span><button type="button" className="danger secondary" onClick={()=>void removeGoogle(font)} disabled={!!googleImporting||!!googlePreviewing}>Excluir</button></>:<button type="button" className="secondary" onClick={()=>void importGoogle(font.id)} disabled={!!googleImporting||!!googlePreviewing}>{googleImporting===font.id?'Salvando…':'Instalar e usar'}</button>}</div></div>;});
  return <section className="nv-visual-selector" aria-label="Identidade visual do software">
    <div className="nv-vs-header"><h3>Identidade visual por template</h3><p>Monte a identidade diretamente pelos controles do catálogo e confira a composição no mesmo painel funcional. Material, composição, paleta, fundo, tipografia, tema, densidade e uso são escolhas independentes.</p></div>
    <div className="nv-vs-workspace">
    <div className="nv-vs-controls">
    <fieldset className="nv-vs-config" disabled={saving} aria-label="Preferências visuais">
      {visualQuestions.map(q=><div key={q.id} className="nv-vs-question">
        <ChoiceField label={({style:'Estilo visual',usage:'Dispositivo',typography:'Tipografia catalogada',theme:'Tema'} as Record<string,string>)[q.id]??q.pergunta} value={String(choices[q.id as keyof Choices]??'')} options={q.opcoes.map(o=>({id:o.id,label:o.rotulo,description:o.descricao}))} onChange={id=>choose(q.id as keyof Choices,id)}/>
      </div>)}
      {choices.style==='liquid-glass'&&<>
        <ChoiceField label="Material Liquid Glass" value={choices.glassVariant} options={catalog.glassVariants.map(v=>({id:v.id,label:v.name,description:v.description}))} onChange={id=>choose('glassVariant',id)}/>
        <ChoiceField label="Composição Liquid Glass" value={choices.glassComposition} options={catalog.glassCompositions.map(v=>({id:v.id,label:v.name,description:v.guidance}))} onChange={id=>choose('glassComposition',id)}/>
        <div className="nv-vs-field nv-vs-opacity-field"><label htmlFor="nv-vs-glass-opacity"><span className="nv-vs-label-row"><strong>Opacidade do vidro</strong><InfoTip text="Controla quanto da tonalidade do vidro entra na superfície. Não altera frost, desfoque, refração ou bezel."/><output htmlFor="nv-vs-glass-opacity">{Math.round(choices.glassOpacity*100)}%</output></span><input id="nv-vs-glass-opacity" type="range" min="0.08" max="0.82" step="0.01" value={choices.glassOpacity} onChange={e=>setChoices(c=>({...c,glassOpacity:Number(e.target.value)}))}/></label><small>Mais transparente ← → mais opaco</small></div>
      </>}
      <div className="nv-vs-field nv-vs-google-field"><span className="nv-vs-label-row"><strong>Adicionar fonte do catálogo Google Fonts</strong><InfoTip text="Pesquise e veja um exemplo da família sem instalá-la. Só Instalar e usar grava a fonte e a licença no servidor."/></span><button type="button" className="secondary" onClick={()=>{setGoogleOpen(v=>!v);if(!googleOpen&&!googleFonts.length)void searchGoogle();}}>{googleOpen?'Fechar catálogo':'Abrir catálogo'}</button>{googleOpen&&<div className="nv-vs-google-catalog"><div className="nv-vs-google-search"><input value={googleQuery} onChange={e=>setGoogleQuery(e.target.value)} placeholder="Pesquisar família"/><button type="button" className="secondary" onClick={()=>void searchGoogle()} disabled={googleLoading}>{googleLoading?'Buscando…':'Pesquisar'}</button></div>{googleFontRows}</div>}</div>
      <ChoiceField label="Paleta de cores (padrão cromático)" value={choices.palette} options={catalog.palettes.map(p=>({id:p.id,label:p.name,description:p.description}))} onChange={id=>choose('palette',id)}><div className="nv-vs-swatches" aria-label="Cores da prévia">{[activeColors.background,activeColors.surface,activeColors.accent,activeColors.border].map((color,i)=><span key={i} style={{background:color}}/>)}</div></ChoiceField>
      <div className="nv-vs-color-roles" aria-label="Papéis independentes de cor">
        <ColorRoleField label="Fundo do app" value={choices.sceneColor} fallback={activeScene.base} description="Só altera a cena atrás do vidro. Não pinta botões nem cards." onChange={value=>setChoices(c=>({...c,sceneColor:value}))}/>
        <ColorRoleField label="Superfícies e cards" value={choices.surfaceColor} fallback={activeColors.surface} description="Só altera a tonalidade do material das superfícies. O desfoque e a refração continuam sendo do LiquiGlass oficial." onChange={value=>setChoices(c=>({...c,surfaceColor:value}))}/>
        <ColorRoleField label="Botões e ações" value={choices.controlColor} fallback={activeColors.accent} description="Só altera controles ativos, botões, barras e ações. Pode ser amarelo mesmo com fundo preto." onChange={value=>setChoices(c=>({...c,controlColor:value}))}/>
        <ColorRoleField label="Bordas e reflexos" value={choices.rimColor} fallback={activeColors.border} description="Só altera o papel de contorno e reflexo; não força a mesma cor no fundo ou nos controles." onChange={value=>setChoices(c=>({...c,rimColor:value}))}/>
      </div>
      <ChoiceField label="Fundo de cena" value={choices.background} options={catalog.backgrounds.map(b=>({id:b.id,label:b.name,description:b.description}))} onChange={id=>choose('background',id)}><div className="nv-vs-scene-swatch" style={{background:`linear-gradient(135deg,${activeScene.base},${activeScene.secondary},${activeScene.glow})`}} aria-label="Amostra do fundo escolhido"/></ChoiceField>
      <ChoiceField label="Densidade" value={choices.density} options={catalog.densities.map(d=>({id:d.id,label:d.name,description:'Controles: '+d.controlMinHeight+'px'}))} onChange={id=>choose('density',id)}/>
    </fieldset>
    <div className="nv-vs-confirm"><button type="button" disabled={!profile||saving||missingFonts.length>0} onClick={()=>profile&&!missingFonts.length&&send(profile)}>{saving?'Confirmando…':'Confirmar identidade e continuar'}</button>{missingFonts.length>0&&<small role="status">As fontes originais escolhidas ainda não carregaram. Recarregue se necessário ou escolha outra combinação.</small>}{!profile&&<small>Escolha todas as opções visuais obrigatórias para habilitar a confirmação.</small>}</div>
    </div>
    <div className="nv-vs-live"><div className="nv-vs-live-heading"><h4>Prévia da combinação</h4><small>{style?.name??'Aguardando estilo visual'}{style?.id==='liquid-glass'?' · '+(variant?.name??'Selecione o material')+(composition?' · '+composition.name:''):''}</small></div>
      <div className="nv-vs-toolbar">
        <label className="nv-vs-screen-select">Tela de exemplo<select value={screen} onChange={e=>setScreen(e.target.value as PreviewScreen)}>{SCREENS.map(s=><option key={s.id} value={s.id}>{s.label}</option>)}</select></label>
        <button type="button" className="secondary" aria-label={`Mudar a prévia para o tema ${previewDark?'claro':'escuro'}`} title={`Mudar para ${previewDark?'claro':'escuro'}`} disabled={choices.theme==='light'||choices.theme==='dark'} onClick={()=>setDark(v=>!v)}>{previewDark?'Claro':'Escuro'}</button>
        <button type="button" className="secondary" aria-label={`Mudar a prévia para ${previewMobile?'computador':'celular'}`} title={`Mudar para ${previewMobile?'computador':'celular'}`} disabled={choices.usage==='desktop'||choices.usage==='mobile'} onClick={()=>setDevice(v=>v==='desktop'?'mobile':'desktop')}>{previewMobile?'Computador':'Celular'}</button>
      </div>
      {style?<Preview fontStates={fontStates} style={style} variant={variant} composition={composition} palette={palette} background={background} dark={previewDark} mobile={previewMobile} density={choices.density} heading={heading} body={body} mono={mono} catalog={catalog} screen={screen} glassOpacity={choices.glassOpacity}/>:<div className="nv-vs-empty-preview"><strong>Selecione um estilo visual para iniciar a prévia.</strong><small>Escolha o estilo e os parâmetros visuais para montar a composição.</small></div>}
      {selectedFont&&<small>Tipografia: {[...new Set([fontPreview(heading,fontStates).label,fontPreview(body,fontStates).label,fontPreview(mono,fontStates).label])].join(' · ')}</small>}
      <small>Dados fictícios do template. A prévia usa somente componentes e tokens do catálogo; não consulta referências visuais externas.{style?.id==='liquid-glass'?' Acabamento Liquid Glass estático, leve e baseado em CSS/DOM.':''}</small>
    </div>
    </div>
    {erro&&<p role="alert" className="nv-vs-error">{erro}</p>}
  </section>;
}
