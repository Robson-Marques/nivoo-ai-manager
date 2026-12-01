import { useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { Login } from './screens/Login';
import { Dashboard, Clients, ClientForm } from './screens/Workspace';

/** Static DOM surface shared by every real screen. The selector's approved
 * profile supplies the tokens; this wrapper never creates an optical runtime. */
export function Surface({ children, className, contentClassName, small }: { children: ReactNode; className?: string; contentClassName?: string; small?: boolean }) {
  return <div className={['lg-surface', small ? 'lg-surface-small' : '', className].filter(Boolean).join(' ')}><div className={['lg-surface-content', contentClassName].filter(Boolean).join(' ')}>{children}</div></div>;
}

export function GlassControl({ children, className, small = false }: { children: ReactNode; className?: string; small?: boolean }) {
  return <span className={['lg-control', small ? 'lg-control-small' : '', className].filter(Boolean).join(' ')}><span className="lg-control-inner">{children}</span></span>;
}

export function GlassInput(props: InputHTMLAttributes<HTMLInputElement>) {
  const { className, ...inputProps } = props;
  return <span className="lg-control lg-input-shell"><span className="lg-control-inner"><input {...inputProps} className={['lg-input', className].filter(Boolean).join(' ')} /></span></span>;
}

function NavItem({ active, children, onClick }: { active: boolean; children: ReactNode; onClick: () => void }) {
  return <GlassControl small className={['lg-nav-control', active ? 'active' : ''].filter(Boolean).join(' ')}><a onClick={onClick}>{children}</a></GlassControl>;
}

type View = 'dashboard' | 'clients' | 'form';

export function App() {
  const [logged, setLogged] = useState(false);
  const [dark, setDark] = useState(false);
  const [view, setView] = useState<View>('dashboard');

  return <div className={['lg-root', dark ? 'is-dark' : ''].filter(Boolean).join(' ')}>
    <div className="lg-backdrop" aria-hidden="true" />
    {!logged ? <Login onLogin={() => setLogged(true)} /> : <div className="lg-shell">
      <Surface small className="lg-nav" contentClassName="lg-nav-inner">
        <span className="lg-brand"><GlassControl className="lg-brand-mark" small><i>N</i></GlassControl><strong>Gestão de Clientes</strong></span>
        <span className="lg-spacer" />
        <GlassControl className="lg-control-fit" small><button className="lg-btn secondary" onClick={() => setDark((v) => !v)}>{dark ? 'Tema claro' : 'Tema escuro'}</button></GlassControl>
        <GlassControl className="lg-avatar-shell" small><span className="lg-avatar">JD</span></GlassControl>
      </Surface>
      <div className="lg-body">
        <Surface small className="lg-side" contentClassName="lg-side-inner">
          <NavItem active={view === 'dashboard'} onClick={() => setView('dashboard')}>◈ Visão geral</NavItem>
          <NavItem active={view === 'clients'} onClick={() => setView('clients')}>◎ Clientes</NavItem>
          <NavItem active={view === 'form'} onClick={() => setView('form')}>✎ Novo cliente</NavItem>
          <NavItem active={false} onClick={() => setLogged(false)}>⇦ Sair</NavItem>
        </Surface>
        <div className="lg-main">
          {view === 'dashboard' && <Dashboard onNew={() => setView('form')} />}
          {view === 'clients' && <Clients onNew={() => setView('form')} />}
          {view === 'form' && <ClientForm onDone={() => setView('clients')} />}
        </div>
      </div>
    </div>}
  </div>;
}
