import { useState, type InputHTMLAttributes, type ReactNode } from 'react';
import {
  NivooGlassRoot,
  NivooGlassBackdrop,
  NivooGlassSurface,
} from '../design-system/liquid-glass/engine/nivoo';
import { Login } from './screens/Login';
import { Dashboard, Clients, ClientForm } from './screens/Workspace';

/** Thin wrapper over the optical surface so every panel in the app uses the
 * same original engine — never a hand-rolled CSS card. Tune radius/refraction
 * per surface size as the visual selector preview does. */
export function Surface({
  children,
  className,
  contentClassName,
  small,
}: {
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  small?: boolean;
}) {
  return (
    <NivooGlassSurface
      className={className}
      contentClassName={contentClassName}
      radius={small ? 18 : 22}
      refraction={small ? 80 : 110}
      bezel={small ? 16 : 22}
      blur={small ? 3 : 4}
      frost={small ? 0.38 : 0.42}
      specular={1}
      elevated
    >
      {children}
    </NivooGlassSurface>
  );
}

/** Interactive controls are real optical surfaces too. A CSS gradient may
 * style the native button, but it must not replace the engine's glass layer. */
export function GlassControl({ children, className, small = false }: { children: ReactNode; className?: string; small?: boolean }) {
  return (
    <NivooGlassSurface
      className={['lg-control', className].filter(Boolean).join(' ')}
      radius={small ? 10 : 12}
      refraction={small ? 48 : 58}
      bezel={small ? 9 : 11}
      blur={2}
      frost={0.34}
      specular={1}
      elevated
      contentClassName="lg-control-inner"
    >
      {children}
    </NivooGlassSurface>
  );
}

export function GlassInput(props: InputHTMLAttributes<HTMLInputElement>) {
  const { className, ...inputProps } = props;
  return (
    <NivooGlassSurface
      className="lg-control lg-input-shell"
      radius={11}
      refraction={44}
      bezel={9}
      blur={2}
      frost={0.28}
      specular={1}
      elevated
      contentClassName="lg-control-inner"
    >
      <input {...inputProps} className={['lg-input', className].filter(Boolean).join(' ')} />
    </NivooGlassSurface>
  );
}

function NavItem({ active, children, onClick }: { active: boolean; children: ReactNode; onClick: () => void }) {
  return (
    <GlassControl small className={['lg-nav-control', active ? 'active' : ''].filter(Boolean).join(' ')}>
      <a onClick={onClick}>{children}</a>
    </GlassControl>
  );
}

type View = 'dashboard' | 'clients' | 'form';

export function App() {
  const [logged, setLogged] = useState(false);
  const [dark, setDark] = useState(false);
  const [view, setView] = useState<View>('dashboard');
  const accent = '#1d4ed8';

  return (
    <NivooGlassRoot
      className="lg-root"
      variant="crystal-glass"
      dark={dark}
      accent={accent}
      backdrop={<NivooGlassBackdrop dark={dark} />}
    >
      {!logged ? (
        <Login onLogin={() => setLogged(true)} />
      ) : (
        <div className="lg-shell">
          <Surface small className="lg-nav" contentClassName="lg-nav-inner">
              <span className="lg-brand">
                <GlassControl className="lg-brand-mark" small><i>N</i></GlassControl>
              <strong>Gestão de Clientes</strong>
            </span>
            <span className="lg-spacer" />
            <GlassControl className="lg-control-fit" small>
              <button className="lg-btn secondary" onClick={() => setDark((v) => !v)}>
                {dark ? 'Tema claro' : 'Tema escuro'}
              </button>
            </GlassControl>
            <GlassControl className="lg-avatar-shell" small><span className="lg-avatar">JD</span></GlassControl>
          </Surface>

          <div className="lg-body">
            <Surface small className="lg-side" contentClassName="lg-side-inner">
              <NavItem active={view === 'dashboard'} onClick={() => setView('dashboard')}>
                ◈ Visão geral
              </NavItem>
              <NavItem active={view === 'clients'} onClick={() => setView('clients')}>
                ◎ Clientes
              </NavItem>
              <NavItem active={view === 'form'} onClick={() => setView('form')}>
                ✎ Novo cliente
              </NavItem>
              <NavItem active={false} onClick={() => setLogged(false)}>⇦ Sair</NavItem>
            </Surface>

            <div className="lg-main">
              {view === 'dashboard' && <Dashboard onNew={() => setView('form')} />}
              {view === 'clients' && <Clients onNew={() => setView('form')} />}
              {view === 'form' && <ClientForm onDone={() => setView('clients')} />}
            </div>
          </div>
        </div>
      )}
    </NivooGlassRoot>
  );
}
