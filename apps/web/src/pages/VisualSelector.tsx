import { useEffect,useRef,useState,type CSSProperties,type ReactNode } from 'react';
import { api } from '../api';
import { buildVisualSelection,emptyChoices,resolveVisualPalette,resolveVisualBackground,type Catalog,type Choices,type VisualProfile,type VisualQuestion,type Style,type Palette,type Font,type GlassVariant,type GlassComposition,type GlassReference } from './visual-selection';
import './VisualSelector.css';
import './VisualFonts.css';
import { LOCAL_FONTS,loadImportedVisualFont,loadVisualFont,previewGoogleVisualFont,type FontStates } from './visual-fonts';

type Props={questions:VisualQuestion[];onConfirm:(profile:VisualProfile)=>Promise<void>};
type GoogleFontEntry={id:string;name:string;license:string;source:string;installed:boolean};
const VISUAL_CHOICES_SESSION_KEY='nivoo.visual-selector.choices.v3';
function readSessionChoices():Choices{
  if(typeof window==='undefined')return {...emptyChoices};
  try{
    const raw=window.sessionStorage.getItem(VISUAL_CHOICES_SESSION_KEY);
    if(!raw)return {...emptyChoices};
    const parsed=JSON.parse(raw) as Partial<Choices>;
    return {...emptyChoices,...parsed};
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
function ReferenceGallery({references,value,onChange}:{references:GlassReference[];value:string;onChange:(id:string)=>void}){
  const selected=references.find(reference=>reference.id===value);
  return <div className="nv-vs-reference-gallery" aria-label="Referências reais do Liquid Glass Design">
    <div className="nv-vs-reference-heading"><strong>Referência visual</strong><InfoTip text="A referência aplica um preset local completo: paleta, fundo, material, composição, tema, densidade e uso. Depois você pode ajustar a paleta e o fundo."/></div>
    <label><select aria-label="Referência visual catalogada" value={value} onChange={e=>onChange(e.target.value)}><option value="" disabled>Selecione uma referência pelo nome…</option>{references.map(reference=><option key={reference.id} value={reference.id}>{reference.name} · {reference.author}</option>)}</select></label>
    {selected&&<div className="nv-vs-reference-selected"><img src={selected.imageUrl} alt={'Prévia da referência selecionada: '+selected.name}/><div><strong>{selected.name}</strong><small>{selected.author} · {selected.kind}</small><small>{selected.description}</small><small className="nv-vs-reference-preset">Preset aplicado: {selected.paletteId} · {selected.backgroundId} · {selected.glassVariantId} · {selected.glassCompositionId}</small><small className="nv-vs-reference-local">Referência local empacotada no sistema</small></div></div>}
  </div>;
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
type GlassOptics={frost:number;blur:number;refraction:number;bezel:number;specular?:number;dispersion?:number;finish?:'classic'|'prism'};
function SampleSurface({glass,kind,children,optics}:{glass:boolean;kind:'nav'|'side'|'metric'|'chart'|'data'|'form'|'dock';children:ReactNode;optics?:GlassOptics}){
  const content='nv-vs-surface-content nv-vs-demo-'+kind;
  if(!glass)return <div className="nv-vs-surface nv-vs-demo-plain"><div className={content}>{children}</div></div>;
  return <div className="nv-vs-surface nv-vs-glass-surface"><div className={content}>{children}</div></div>;
}
function GlassControl({children,className='',optics}:{children:ReactNode;className?:string;optics:GlassOptics}){
  return <span className={['nv-vs-glass-control',className].filter(Boolean).join(' ')}><span className="nv-vs-glass-control-content">{children}</span></span>;
}
function GlassFaux({children,optics,className=''}:{children:ReactNode;optics:GlassOptics;className?:string}){
  return <GlassControl optics={optics} className={['nv-vs-faux-input-shell',className].filter(Boolean).join(' ')}><span className="nv-vs-faux-input">{children}</span></GlassControl>;
}
function SampleStatus({status}:{status:string}){
  return <span className="nv-vs-sample-status" data-status={status}>{status}</span>;
}
function ReferenceComposition({reference,optics}:{reference:GlassReference;optics:GlassOptics}){
  const control=(children:ReactNode,className='')=><GlassControl optics={optics} className={className}>{children}</GlassControl>;
  switch(reference.layout){
    case 'pink-menu':
      return <div className="nv-vs-reference-stage nv-vs-ref-pink-menu">
        <div className="nv-ref-pink-menu-panel">
          <div className="nv-ref-pink-profile"><span className="nv-ref-avatar">FD</span><div><strong>Figma Designs</strong><small>figma@designs.com</small></div><b>CREATOR</b></div>
          <div className="nv-ref-pink-list">
            <div className="nv-ref-pink-row"><span>♧</span><strong>Team Members</strong><small>18</small></div>
            <div className="nv-ref-pink-row"><span>◎</span><strong>Project Goals</strong><small className="nv-ref-pink-status">● In Progress</small></div>
            <div className="nv-ref-pink-row nv-ref-pink-row-active"><span>♜</span><strong>Milestones</strong><small>5 NEW</small></div>
            <div className="nv-ref-pink-row"><span>▣</span><strong>Inbox</strong><small>2 Unread</small></div>
            <div className="nv-ref-pink-row"><span>♧</span><strong>Notification</strong><small>3</small></div>
          </div>
          <div className="nv-ref-pink-divider" />
          <div className="nv-ref-pink-row"><span>♙</span><strong>Security Settings</strong><small>Manage Access&nbsp; ›</small></div>
          <div className="nv-ref-pink-row"><span>☼</span><strong>Dark Mode</strong><i className="nv-ref-pink-toggle" /></div>
        </div>
      </div>;
    case 'ios-finance':
      return <div className="nv-vs-reference-stage nv-vs-ref-ios-finance">
        <div className="nv-ref-ios-orbit nv-ref-ios-orbit-a"/><div className="nv-ref-ios-orbit nv-ref-ios-orbit-b"/>
        <div className="nv-ref-ios-module nv-ref-ios-module-left"><strong>DATA</strong><b>56.000</b><div className="nv-ref-ios-dots"><i/><i/><i/><i/><i/><i/></div><span className="nv-ref-ios-pill">$100</span></div>
        <div className="nv-ref-ios-module nv-ref-ios-module-yellow"><div className="nv-ref-ios-tabs"><b>1D</b><b>1W</b><span>4M</span><span>8M</span></div><strong>VALUE</strong><b className="nv-ref-ios-yellow-value">$50+</b><svg viewBox="0 0 180 70" aria-hidden="true"><path d="M2 50 C22 20 38 58 58 38 S92 25 110 44 S145 14 178 28"/></svg><small>Jan&nbsp;&nbsp; Feb&nbsp;&nbsp; Mar&nbsp;&nbsp; Apr&nbsp;&nbsp; May&nbsp;&nbsp; Jun</small></div>
        <div className="nv-ref-ios-module nv-ref-ios-module-calendar"><div className="nv-ref-ios-calendar-head"><strong>Period</strong><span>‹&nbsp;&nbsp;›</span></div><div className="nv-ref-ios-calendar-grid">{Array.from({length:28},(_,i)=><i key={i} className={i===15||i===17?'is-active':''}>{i+1}</i>)}</div></div>
        <div className="nv-ref-ios-module nv-ref-ios-module-stats"><strong>Overview</strong><small>Selected period</small><div className="nv-ref-ios-stat-bars">{[45,70,53,88,62,78].map((height,i)=><i key={i} style={{height:height+'%'}} className={i===1||i===4?'is-accent':''}/>)}</div><div className="nv-ref-ios-legend"><span>● Income</span><span>● Spending</span></div></div>
        <div className="nv-ref-ios-action"><span>✓</span><strong>Continue</strong><b>››</b></div>
      </div>;
    case 'glass-button':
      return <div className="nv-vs-reference-stage nv-vs-ref-glass-button"><div className="nv-ref-button-haze"/><div className="nv-ref-single-button">{control(<strong>{reference.id==='glass-green-button'?'Send':'Get'}</strong>,'nv-ref-button-control')}</div></div>;
    case 'tab-bar':
      return <div className="nv-vs-reference-stage nv-vs-ref-tab-bar"><div className="nv-ref-tab-ghost"/><div className="nv-ref-tab-capsule">{['⌂','▣','✈','▤'].map((glyph,i)=><span key={glyph} className={i===1?'is-active':''}>{glyph}</span>)}</div></div>;
    case 'energy-analytics':
    case 'finance-mobile':
      return <div className={['nv-vs-reference-stage',reference.layout==='energy-analytics'?'nv-vs-ref-energy':'nv-vs-ref-finance-mobile'].join(' ')}>{[0,1,2].map((index)=><div key={index} className="nv-ref-phone"><div className="nv-ref-phone-top"><span>{index===1?'Analytics':'Overview'}</span><i/></div><strong>{reference.layout==='energy-analytics'?(index===1?'€17.30':'€2.21'):(index===1?'€12,480':'€128.45')}</strong><div className="nv-ref-phone-chart">{[25,52,38,72,44,84,62].map((height,i)=><i key={i} style={{height:height+'%'}}/>)}</div><div className="nv-ref-phone-list"><span/><span/><span/><span/></div><div className="nv-ref-phone-dock"><b>⌂</b><b>◉</b><b>⌁</b><b>▣</b></div></div>)}</div>;
    case 'home-bubble':
      return <div className="nv-vs-reference-stage nv-vs-ref-home-bubble"><div className="nv-ref-bubble-scene"/>{['⌂','⌂'].map((glyph,i)=><div key={i} className="nv-ref-home-bubble">{control(<><b>{glyph}</b><span>Home</span></>,'nv-ref-home-control')}</div>)}</div>;
    case 'minimal-navigation':
      return <div className="nv-vs-reference-stage nv-vs-ref-minimal-nav"><div className="nv-ref-minimal-capsule">{['⌂','◎','▣','⚙'].map((glyph,i)=><span key={glyph} className={i===0?'is-active':''}>{glyph}</span>)}<span className="nv-ref-minimal-search">⌕</span></div></div>;
    case 'toggle':
      return <div className="nv-vs-reference-stage nv-vs-ref-toggle"><div className="nv-ref-toggle-track"><span className="nv-ref-toggle-knob">›</span></div></div>;
    case 'nature-controls':
      return <div className="nv-vs-reference-stage nv-vs-ref-nature"><div className="nv-ref-nature-blur"/><div className="nv-ref-nature-controls">{['◉','●','◐','☼','◌','◍'].map((glyph,i)=><span key={i} className={i===1?'is-active':''}>{glyph}</span>)}</div></div>;
    case 'smart-home':
      return <div className="nv-vs-reference-stage nv-vs-ref-smart-home"><div className="nv-ref-smart-title"><strong>Home</strong><span>⌁</span></div><div className="nv-ref-smart-controls">{['⌂','☼','◒','♫','◌','◉'].map((glyph,i)=><span key={i} className={i===0?'is-active':''}>{glyph}<small>{['Home','Light','Climate','Music','Focus','Media'][i]}</small></span>)}</div><div className="nv-ref-smart-slider"><i/><b/></div></div>;
    default:
      return null;
  }
}
function Preview({style,palette,background,dark,mobile,density,heading,body,mono,catalog,variant,composition,reference,fontStates,screen}:{style:Style;variant?:GlassVariant;composition?:GlassComposition;reference?:GlassReference;fontStates:FontStates;palette:Palette;background:Catalog['backgrounds'][number];dark:boolean;mobile:boolean;density?:string;heading?:Font;body?:Font;mono?:Font;catalog:Catalog;screen:PreviewScreen}){
  const colors=dark?palette.dark:palette.light;
  const scene=dark?background.dark:background.light;
  const glass=style.id==='liquid-glass';
  const material=glass?(variant??catalog.glassVariants.find(v=>v.id==='frosted-glass')):undefined;
  const f=catalog.foundations.find(x=>x.styleId===style.id);
  const d=catalog.densities.find(x=>x.id===density);
  const variantId=material?.id??'frosted-glass';
  let optics:GlassOptics=variantId==='crystal-glass'
    ? {frost:.18,blur:2,refraction:146,bezel:24,specular:.96,dispersion:.04,finish:'classic'}
    : variantId==='frosted-glass'
      ? {frost:.72,blur:9,refraction:104,bezel:18,specular:.62,finish:'classic'}
      : variantId==='dark-glass'
        ? {frost:.54,blur:8,refraction:96,bezel:23,specular:.78,finish:'classic'}
        : {frost:.22,blur:3,refraction:118,bezel:16,specular:.95,dispersion:.38,finish:'prism'};
  if(composition?.id==='crystal-bubble')optics={...optics,refraction:176,bezel:30,dispersion:.68,finish:'prism'};
  if(composition?.id==='glossy-dark')optics={...optics,frost:.42,blur:5,bezel:26,specular:1};
  if(composition?.id==='frosted-white')optics={...optics,frost:.82,blur:12,bezel:22,specular:.55,dispersion:0,finish:'classic'};
  if(composition?.id==='tinted-nature')optics={...optics,frost:.48,blur:7,bezel:28,specular:.88};
  if(composition?.id==='aurora-navigation')optics={...optics,frost:.38,blur:6,bezel:26,specular:1,dispersion:.3,finish:'prism'};
  if(reference?.kind==='button')optics={...optics,bezel:28,specular:.95};
  if(reference?.kind==='toggle')optics={...optics,frost:.42,blur:5,bezel:24,specular:1};
  if(reference?.kind==='navigation')optics={...optics,frost:.38,blur:6,bezel:28,specular:.96};
  if(reference?.kind==='analytics')optics={...optics,frost:.54,blur:8,bezel:20,specular:.76};
  if(reference?.kind==='image-overlay')optics={...optics,refraction:178,bezel:32,dispersion:.5,finish:'prism'};
  if(reference?.id==='pink-menu')optics={...optics,frost:.36,blur:7,refraction:132,bezel:24,specular:.9,dispersion:.16,finish:'prism'};
  if(reference?.id==='ai-powered-finance-mobile-app')optics={...optics,frost:.62,blur:10,refraction:108,bezel:20,specular:.72,finish:'classic'};
  if(reference?.id==='energy-analytics-app')optics={...optics,frost:.48,blur:7,refraction:124,bezel:22,specular:.84,finish:'classic'};
  if(reference?.id==='home-button-liquid-ui-web3')optics={...optics,frost:.22,blur:4,refraction:188,bezel:34,specular:1,dispersion:.72,finish:'prism'};
  const vars={
    '--vs-bg':colors.background,'--vs-surface':colors.surface,'--vs-raised':colors.surfaceRaised,'--vs-text':colors.text,'--vs-muted':colors.muted,'--vs-border':colors.border,'--vs-accent':colors.accent,'--vs-on-accent':colors.onAccent,'--vs-success':colors.success,
    '--vs-radius':(f?.radius.panel??10)+'px','--vs-control-radius':(f?.radius.control??6)+'px','--vs-shadow':f?.shadow.panel??'none',
    '--vs-gap':Math.max(4,d?.spacing.sm??8)+'px','--vs-control-h':(d?.controlMinHeight??40)+'px','--vs-heading':fontPreview(heading,fontStates).stack,'--vs-body':fontPreview(body,fontStates).stack,'--vs-mono':fontPreview(mono,fontStates).stack,
    '--nv-liqui-solid':colors.surface,'--nv-liqui-text':colors.text,'--nv-vs-scene':scene.base,'--nv-vs-scene-secondary':scene.secondary,'--nv-vs-scene-glow':scene.glow,
    '--nv-glass-frost':String(optics.frost),'--nv-glass-blur':optics.blur+'px','--nv-glass-bezel':optics.bezel+'px','--nv-glass-specular':String(optics.specular??.72),'--nv-glass-dispersion':String(optics.dispersion??0),
    '--nv-glass-reference-accent':reference?.accentColor??colors.accent,
  } as CSSProperties;
  const kit=composition?.componentKit;
  const className='nv-vs-preview nv-vs-sample'+(glass?' nv-vs-finance-glass':'')+(composition?' nv-vs-composition-'+composition.id:'')+(kit?' nv-vs-kit-'+kit:'')+(reference?' nv-vs-reference-'+reference.kind+' nv-vs-reference-'+reference.id+(reference.layout?' nv-vs-layout-'+reference.layout:''):'')+(mobile?' nv-vs-mobile':' nv-vs-desktop');
  const navItems=[{id:'dashboard',label:'Resumo',glyph:'◈'},{id:'clients',label:'Clientes',glyph:'◎'},{id:'reports',label:'Relatórios',glyph:'▥'}];
  const navLinks=navItems.map(item=>{
    const active=screen===item.id||(screen==='form'&&item.id==='clients');
    const content=<><span aria-hidden="true">{item.glyph}</span> {item.label}</>;
    return glass?<GlassControl key={item.id} optics={optics} className={['nv-vs-nav-control',active?'nv-vs-nav-active':''].filter(Boolean).join(' ')}><span className="nv-vs-nav-label">{content}</span></GlassControl>:<span key={item.id} className={active?'nv-vs-active':undefined}>{content}</span>;
  });
  const title=screen==='dashboard'?'Visão geral':screen==='clients'?'Clientes':'Novo cliente';
  const sampleData=<div className="nv-vs-demo-data-inner"><div className="nv-vs-data-toolbar">{glass?<><GlassFaux optics={optics}>⌕ Buscar cliente</GlassFaux><GlassFaux optics={optics}>Todos os status ▾</GlassFaux></>:<><span className="nv-vs-faux-input">⌕ Buscar cliente</span><span className="nv-vs-faux-input">Todos os status ▾</span></>}</div><div className="nv-vs-table-scroll"><table><thead><tr><th scope="col">Cliente</th><th scope="col">Status</th>{screen==='clients'&&<><th scope="col">Cadastro</th><th scope="col">Ações</th></>}</tr></thead><tbody>{CLIENTS.slice(0,screen==='dashboard'?3:4).map(client=><tr key={client.id}><td><strong>{client.name}</strong><small className="nv-vs-client-id">{client.id}</small>{screen==='clients'&&<small>{client.email}</small>}</td><td><SampleStatus status={client.status}/></td>{screen==='clients'&&<><td>{client.date}</td><td>Editar · ⋯</td></>}</tr>)}</tbody></table></div>{screen==='clients'&&<small>Mostrando 4 de 24 clientes · Página 1 de 6</small>}</div>;
  const referenceComposition=reference?.layout?<ReferenceComposition reference={reference} optics={optics}/>:null;
  const children=referenceComposition??<>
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
    <div className="nv-vs-sample-dock"><SampleSurface glass={glass} kind="dock">{navLinks}</SampleSurface></div>
  </>;
  if(glass)return <div className={className} data-style={style.id} data-mode={dark?'dark':'light'} data-nivoo-glass-variant={variantId} data-nivoo-glass-composition={composition?.id} data-nivoo-glass-reference={reference?.id} data-nivoo-glass-kind={reference?.kind} data-nivoo-glass-kit={kit} style={vars} aria-label="Demonstração visual com dados fictícios">{children}</div>;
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
      api<{version:number;references:Catalog['glassReferences']}>('/projects/visual-liquid-references'),
      api<{version:number;fonts:Catalog['fonts']}>('/projects/visual-typography'),
      api<{version:number;palettes:Catalog['palettes'];densities:Catalog['densities'];foundations:Catalog['foundations']}>('/projects/visual-tokens'),
      api<{version:number;backgrounds:Catalog['backgrounds']}>('/projects/visual-backgrounds'),
    ]).then(([s,c,r,f,t,b])=>{
      if(!live)return;
      if(s.version!==1||c.version!==1||r.version!==1||f.version!==1||t.version!==1||b.version!==1||!s.styles.length||!Array.isArray(s.glassVariants)||!s.glassVariants.length||!c.compositions.length||!r.references.length||!t.palettes.length||!b.backgrounds.length)throw Error('Catálogo visual incompatível. Atualize a página.');
      setCatalog({styles:s.styles,glassVariants:s.glassVariants,glassCompositions:c.compositions,glassReferences:r.references,fonts:f.fonts,palettes:t.palettes,backgrounds:b.backgrounds,densities:t.densities,foundations:t.foundations});
      setChoices(current=>current.glassReference&&!r.references.some(reference=>reference.id===current.glassReference)?{...current,glassReference:''}:current);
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
      if(key==='style'&&id!=='liquid-glass')Object.assign(next,{glassVariant:'',glassComposition:'',glassReference:''});
      // A palette choice is the explicit color override, so discard a previous
      // manual seed instead of letting an old color mask the new palette.
      if(key==='palette')next.accentColor='';
      if(key==='palette'&&!c.background)next.background=autoBackground;
      return next;
    });
    if(key==='style')setDark(catalog?.styles.find(s=>s.id===id)?.preferredTheme==='dark');
    if(key==='theme')setDark(id==='dark');
    if(autoBackground)setDark(DARK_BACKGROUND_IDS.has(autoBackground));
    if(key==='background')setDark(DARK_BACKGROUND_IDS.has(id));
  };
  const applyReference=(id:string)=>{
    const selected=catalog?.glassReferences.find(reference=>reference.id===id);
    if(!selected)return;
    setChoices(current=>({...current,
      style:'liquid-glass',
      glassReference:selected.id,
      glassVariant:selected.glassVariantId,
      glassComposition:selected.glassCompositionId,
      palette:selected.paletteId,
      accentColor:selected.accentColor??'',
      background:selected.backgroundId,
      theme:selected.theme,
      density:selected.density,
      usage:selected.usage,
    }));
    setDark(selected.theme==='dark'||(selected.theme==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches));
    if(selected.usage==='mobile')setDevice('mobile');
    if(selected.usage==='desktop')setDevice('desktop');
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
  const palette=resolveVisualPalette(basePalette,choices.accentColor||undefined);
  const backgroundPreset=catalog.backgrounds.find(b=>b.id===choices.background)??catalog.backgrounds.find(b=>b.id==='neutral-mineral')??catalog.backgrounds[0];
  const background=resolveVisualBackground(backgroundPreset,palette.light.accent);
  const variant=catalog.glassVariants.find(v=>v.id===choices.glassVariant);
  const composition=catalog.glassCompositions.find(v=>v.id===choices.glassComposition);
  const reference=catalog.glassReferences.find(v=>v.id===choices.glassReference);
  const selectedFont=catalog.fonts.find(f=>f.id===choices.typography);
  const heading=catalog.fonts.find(f=>f.id===(selectedFont?.roles.includes('heading')?selectedFont.id:'system-sans'));
  const body=catalog.fonts.find(f=>f.id===(selectedFont?.roles.includes('body')?selectedFont.id:'system-sans'));
  const mono=catalog.fonts.find(f=>f.id===(selectedFont?.roles.includes('mono')?selectedFont.id:'system-mono'));
  const previewDark=choices.theme==='dark'||(choices.theme!=='light'&&dark);
  const previewMobile=choices.usage==='mobile'||(choices.usage!=='desktop'&&device==='mobile');
  const activeColors=previewDark?palette.dark:palette.light;
  const activeScene=previewDark?background.dark:background.light;
  const liveVars={'--nv-live-scene':activeScene.base,'--nv-live-scene-secondary':activeScene.secondary,'--nv-live-scene-glow':activeScene.glow,'--nv-live-accent':activeColors.accent} as CSSProperties;
  const googleFontRows=googleFonts.map(font=>{const previewReady=googlePreviewStates[font.id]==='ready';return <div key={font.id} className="nv-vs-google-font"><div className="nv-vs-google-font-info"><strong>{font.name}</strong><small>{font.license} · fonte oficial</small><span className={'nv-vs-google-sample'+(previewReady?' is-ready':'')} style={previewReady?{fontFamily:'"'+font.name+'", system-ui, sans-serif'}:undefined}>Aa — Você verá a fonte aqui antes de instalar.</span></div><div className="nv-vs-google-font-actions"><button type="button" className="secondary" onClick={()=>void previewGoogle(font)} disabled={!!googlePreviewing||!!googleImporting}>{googlePreviewing===font.id?'Carregando…':previewReady?'Atualizar prévia':'Pré-visualizar'}</button>{font.installed?<><span className="nv-vs-google-installed">Já instalada</span><button type="button" className="danger secondary" onClick={()=>void removeGoogle(font)} disabled={!!googleImporting||!!googlePreviewing}>Excluir</button></>:<button type="button" className="secondary" onClick={()=>void importGoogle(font.id)} disabled={!!googleImporting||!!googlePreviewing}>{googleImporting===font.id?'Salvando…':'Instalar e usar'}</button>}</div></div>;});
  return <section className="nv-visual-selector" aria-label="Identidade visual do software">
    <div className="nv-vs-header"><h3>Identidade visual por template</h3><p>Escolha somente referências do catálogo e compare a composição na prévia antes de produzir o software. Fontes, textos de demonstração, ícones, imagens, fundos e componentes seguem referências catalogadas.</p></div>
    <div className="nv-vs-workspace">
    <div className="nv-vs-controls">
    <fieldset className="nv-vs-config" disabled={saving} aria-label="Preferências visuais">
      {visualQuestions.map(q=><div key={q.id} className="nv-vs-question">
        <ChoiceField label={({style:'Estilo visual',usage:'Dispositivo',typography:'Tipografia catalogada',theme:'Tema'} as Record<string,string>)[q.id]??q.pergunta} value={choices[q.id as keyof Choices]} options={q.opcoes.map(o=>({id:o.id,label:o.rotulo,description:o.descricao}))} onChange={id=>choose(q.id as keyof Choices,id)}/>
        {q.id==='style'&&choices.style==='liquid-glass'&&<ReferenceGallery references={catalog.glassReferences} value={choices.glassReference} onChange={applyReference}/>}
      </div>)}
      <div className="nv-vs-field nv-vs-google-field"><span className="nv-vs-label-row"><strong>Adicionar fonte do catálogo Google Fonts</strong><InfoTip text="Pesquise e veja um exemplo da família sem instalá-la. Só Instalar e usar grava a fonte e a licença no servidor."/></span><button type="button" className="secondary" onClick={()=>{setGoogleOpen(v=>!v);if(!googleOpen&&!googleFonts.length)void searchGoogle();}}>{googleOpen?'Fechar catálogo':'Abrir catálogo'}</button>{googleOpen&&<div className="nv-vs-google-catalog"><div className="nv-vs-google-search"><input value={googleQuery} onChange={e=>setGoogleQuery(e.target.value)} placeholder="Pesquisar família"/><button type="button" className="secondary" onClick={()=>void searchGoogle()} disabled={googleLoading}>{googleLoading?'Buscando…':'Pesquisar'}</button></div>{googleFontRows}</div>}</div>
      <ChoiceField label="Paleta de cores (padrão cromático)" value={choices.palette} options={catalog.palettes.map(p=>({id:p.id,label:p.name,description:p.description}))} onChange={id=>choose('palette',id)}><div className="nv-vs-swatches" aria-label="Cores da prévia">{[activeColors.background,activeColors.surface,activeColors.accent,activeColors.border].map((color,i)=><span key={i} style={{background:color}}/>)}</div></ChoiceField>
      <div className="nv-vs-field nv-vs-color-field"><label><span className="nv-vs-label-row"><strong>Cor base ajustável</strong><InfoTip text="A cor escolhida gera automaticamente fundos, superfícies, bordas, texto, glow e contraste claro/escuro dentro do padrão selecionado."/></span><input type="color" value={choices.accentColor||activeColors.accent} onChange={e=>setChoices(c=>({...c,accentColor:e.target.value}))}/></label></div>
      <ChoiceField label="Fundo de cena" value={choices.background} options={catalog.backgrounds.map(b=>({id:b.id,label:b.name,description:b.description}))} onChange={id=>choose('background',id)}><div className="nv-vs-scene-swatch" style={{background:`linear-gradient(135deg,${activeScene.base},${activeScene.secondary},${activeScene.glow})`}} aria-label="Amostra do fundo escolhido"/></ChoiceField>
      <ChoiceField label="Densidade" value={choices.density} options={catalog.densities.map(d=>({id:d.id,label:d.name,description:'Controles: '+d.controlMinHeight+'px'}))} onChange={id=>choose('density',id)}/>
    </fieldset>
    <div className="nv-vs-confirm"><button type="button" disabled={!profile||saving||missingFonts.length>0} onClick={()=>profile&&!missingFonts.length&&send(profile)}>{saving?'Confirmando…':'Confirmar identidade e continuar'}</button>{missingFonts.length>0&&<small role="status">As fontes originais escolhidas ainda não carregaram. Recarregue se necessário ou escolha outra combinação.</small>}{!profile&&<small>Escolha todas as referências do catálogo para habilitar a confirmação.</small>}</div>
    </div>
    <div className="nv-vs-live" style={liveVars}><div className="nv-vs-live-heading"><h4>Prévia da combinação</h4><small>{style?.name??'Aguardando estilo visual'}{style?.id==='liquid-glass'?' · '+(variant?.name??'Frosted Glass (amostra)')+(reference?' · '+reference.name:'')+(composition?' · '+composition.name:''):''}</small></div>
      <div className="nv-vs-toolbar">
        <label className="nv-vs-screen-select">Tela de exemplo<select value={screen} onChange={e=>setScreen(e.target.value as PreviewScreen)}>{SCREENS.map(s=><option key={s.id} value={s.id}>{s.label}</option>)}</select></label>
        <button type="button" className="secondary" aria-label={`Mudar a prévia para o tema ${previewDark?'claro':'escuro'}`} title={`Mudar para ${previewDark?'claro':'escuro'}`} disabled={choices.theme==='light'||choices.theme==='dark'} onClick={()=>setDark(v=>!v)}>{previewDark?'Claro':'Escuro'}</button>
        <button type="button" className="secondary" aria-label={`Mudar a prévia para ${previewMobile?'computador':'celular'}`} title={`Mudar para ${previewMobile?'computador':'celular'}`} disabled={choices.usage==='desktop'||choices.usage==='mobile'} onClick={()=>setDevice(v=>v==='desktop'?'mobile':'desktop')}>{previewMobile?'Computador':'Celular'}</button>
      </div>
      {style?<Preview fontStates={fontStates} style={style} variant={variant} composition={composition} reference={reference} palette={palette} background={background} dark={previewDark} mobile={previewMobile} density={choices.density} heading={heading} body={body} mono={mono} catalog={catalog} screen={screen}/>:<div className="nv-vs-empty-preview"><strong>Selecione um estilo visual para iniciar a prévia.</strong><small>Escolha Liquid Glass para abrir as referências catalogadas.</small></div>}
      {selectedFont&&<small>Tipografia: {[...new Set([fontPreview(heading,fontStates).label,fontPreview(body,fontStates).label,fontPreview(mono,fontStates).label])].join(' · ')}</small>}
      <small>Dados fictícios do template. A prévia usa somente componentes, tokens e referências do catálogo.{style?.id==='liquid-glass'?' Acabamento Liquid Glass estático, leve e baseado em CSS/DOM.':''}</small>
    </div>
    </div>
    {erro&&<p role="alert" className="nv-vs-error">{erro}</p>}
  </section>;
}
