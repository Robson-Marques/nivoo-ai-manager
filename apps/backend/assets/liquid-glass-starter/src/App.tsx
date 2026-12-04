import { useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { defaultGlassTheme, LiquiBackdrop, LiquiGlass, LiquiThemeProvider } from '@liqui-design/glass';
import { Login } from './screens/Login';
import { Dashboard, Clients, ClientForm } from './screens/Workspace';
import { IconeAnimado } from './IconeAnimado';

/** Official Liqui surface shared by every real screen. The selector's approved
 * profile supplies the tokens; this wrapper only defines product layout. */
export function Surface({ children, className, contentClassName, small }: { children: ReactNode; className?: string; contentClassName?: string; small?: boolean }) {
  return <LiquiGlass material="auto" profile="squircle" finish="classic" frost={small ? .48 : .58} blur={2} refraction={small ? 92 : 120} bezel={small ? 14 : 22} specular={.84} radius={small ? 18 : 22} elevated contentClassName={['lg-surface-content', contentClassName].filter(Boolean).join(' ')} className={['lg-surface', small ? 'lg-surface-small' : '', className].filter(Boolean).join(' ')}>{children}</LiquiGlass>;
}

export function GlassControl({ children, className, small = false }: { children: ReactNode; className?: string; small?: boolean }) {
  return <LiquiGlass material="auto" profile="squircle" finish="classic" frost={.38} blur={1} refraction={78} bezel={small ? 10 : 12} specular={.9} radius={small ? 10 : 12} contentClassName="lg-control-inner" className={['lg-control', small ? 'lg-control-small' : '', className].filter(Boolean).join(' ')}>{children}</LiquiGlass>;
}

export function GlassInput(props: InputHTMLAttributes<HTMLInputElement>) {
  const { className, ...inputProps } = props;
  return <LiquiGlass material="auto" profile="squircle" finish="classic" frost={.46} blur={1} refraction={82} bezel={12} specular={.86} radius={12} contentClassName="lg-control-inner" className="lg-control lg-input-shell"><input {...inputProps} className={['lg-input', className].filter(Boolean).join(' ')} /></LiquiGlass>;
}

function NavItem({ active, children, onClick }: { active: boolean; children: ReactNode; onClick: () => void }) {
  return <GlassControl small className={['lg-nav-control', active ? 'active' : ''].filter(Boolean).join(' ')}><button type="button" aria-current={active ? 'page' : undefined} onClick={onClick}>{children}</button></GlassControl>;
}

type View = 'dashboard' | 'clients' | 'form';

export function App() {
  const [logged, setLogged] = useState(false);
  const [dark, setDark] = useState(false);
  const [view, setView] = useState<View>('dashboard');

  return <LiquiThemeProvider theme={{ glass: { ...defaultGlassTheme, material: 'auto', profile: 'squircle', finish: 'classic', saturation: 1.35 } }}>
    <LiquiBackdrop className={['lg-root', dark ? 'is-dark' : ''].filter(Boolean).join(' ')} backdrop={<div className="lg-backdrop" aria-hidden="true" />}>
    {!logged ? <Login onLogin={() => setLogged(true)} /> : <div className="lg-shell">
      <Surface small className="lg-nav" contentClassName="lg-nav-inner">
        <span className="lg-brand"><GlassControl className="lg-brand-mark" small><i>N</i></GlassControl><strong>Gestão de Clientes</strong></span>
        <span className="lg-spacer" />
        <GlassControl className="lg-control-fit" small><button className="lg-btn secondary" onClick={() => setDark((v) => !v)}>{dark ? 'Tema claro' : 'Tema escuro'}</button></GlassControl>
        <GlassControl className="lg-avatar-shell" small><span className="lg-avatar">JD</span></GlassControl>
      </Surface>
      <div className="lg-body">
        <Surface small className="lg-side" contentClassName="lg-side-inner">
          <NavItem active={view === 'dashboard'} onClick={() => setView('dashboard')}><IconeAnimado nome="layout-dashboard" /> Visão geral</NavItem>
          <NavItem active={view === 'clients'} onClick={() => setView('clients')}><IconeAnimado nome="users-round" /> Clientes</NavItem>
          <NavItem active={view === 'form'} onClick={() => setView('form')}><IconeAnimado nome="plus" /> Novo cliente</NavItem>
          <NavItem active={false} onClick={() => setLogged(false)}><IconeAnimado nome="log-out" /> Sair</NavItem>
        </Surface>
        <div className="lg-main">
          {view === 'dashboard' && <Dashboard onNew={() => setView('form')} />}
          {view === 'clients' && <Clients onNew={() => setView('form')} />}
          {view === 'form' && <ClientForm onDone={() => setView('clients')} />}
        </div>
      </div>
    </div>}
    </LiquiBackdrop>
  </LiquiThemeProvider>;
}
